$ErrorActionPreference='Stop'
$source=Join-Path $PSScriptRoot 'canvas'
$dest=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../../review/s01_s04_v014'))
$base='Astra_S1-S4_v014'
$movie="$dest/$base.mp4"
$slow="$dest/$($base)_half.mp4"
$fps=96
$count=82
$kept=@(0..80) + 86
if($kept.Count -ne $count -or $kept[30] -ne 30 -or $kept[81] -ne 86){throw 'Invalid cut'}
foreach($size in '2048x1536','1024x768'){
    $files=@(Get-ChildItem -LiteralPath $source -Filter "astra_S1-S4_v014_*_$size.png" -File | Sort-Object Name)
    if($files.Count -ne $count){throw "Expected $count cels for $size, got $($files.Count)"}
    for($n=0;$n -lt $count;$n++){
        $expected='astra_S1-S4_v014_{0:D4}_{1}.png' -f $n,$size
        if($files[$n].Name -ne $expected -or !$files[$n].Length){throw "Missing cel $expected"}
    }
}
New-Item -ItemType Directory -Path "$dest/check" -Force | Out-Null
$filter="[0:v]format=rgba[art];color=c=0x293247:s=2048x1536:r=$fps,format=rgb24[bg];[bg][art]overlay=shortest=1:format=rgb:alpha=straight,setsar=1,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p[v]"
$keys='expr:eq(n,1)+eq(n,8)+eq(n,11)+eq(n,12)+eq(n,13)+eq(n,17)+eq(n,30)+eq(n,31)+eq(n,33)+eq(n,49)+eq(n,68)+eq(n,76)+eq(n,80)+eq(n,81)'
ffmpeg -v error -nostdin -n -filter_complex_threads 2 -threads 3 -framerate $fps -start_number 0 -i "$source/astra_S1-S4_v014_%04d_2048x1536.png" -filter_complex $filter -map '[v]' -an -r $fps -fps_mode cfr -frames:v $count -c:v libx264 -preset fast -threads 5 -crf 11 -bf 0 -g 48 -force_key_frames $keys -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -metadata title="Astra | S1 - S4 | v014 | 4x | $fps fps" $movie
if($LASTEXITCODE -ne 0){throw 'Full-speed preview failed'}
# Keep the exact same encoded pictures in the 48 fps review copy.
ffmpeg -v error -nostdin -n -i $movie -an -c:v copy -bsf:v "setts=pts=2*PTS:dts=2*DTS:duration=2*DURATION,h264_metadata=tick_rate=$fps" -movflags +faststart -metadata title="Astra | S1 - S4 | v014 | 4x | half speed" $slow
if($LASTEXITCODE -ne 0){throw 'Half-speed preview failed'}
$results=@()
foreach($file in @($movie,$slow)){
    $hz=if($file -eq $slow){$fps/2}else{$fps}
    $probe=ffprobe -v error -select_streams v:0 -show_entries 'packet=pts_time,duration_time:stream=width,height,avg_frame_rate,nb_frames,duration' -of json $file | ConvertFrom-Json
    if($LASTEXITCODE -ne 0){throw "Probe failed $file"}
    $s=$probe.streams[0]
    if($s.width -ne 2048 -or $s.height -ne 1536 -or [int]$s.nb_frames -ne $count -or $probe.packets.Count -ne $count -or $s.avg_frame_rate -ne "$hz/1" -or [math]::Abs([double]$s.duration-$count/$hz) -gt .000001){throw "Video format $file"}
    $hashes=@(ffmpeg -v error -xerror -nostdin -threads 3 -i $file -map 0:v -fps_mode passthrough -f framemd5 - | Where-Object {$_ -notmatch '^#'} | ForEach-Object {($_ -split ',')[-1].Trim()})
    if($LASTEXITCODE -ne 0 -or $hashes.Count -ne $count -or @($hashes|Sort-Object -Unique).Count -ne $count){throw "Missing or duplicate decoded frames $file"}
    for($j=0;$j -lt $count;$j++){
        $t=$probe.packets[$j]
        if([math]::Abs([double]$t.pts_time-$j/$hz) -gt .000001 -or [math]::Abs([double]$t.duration_time-1/$hz) -gt .000001){throw "Timing $j in $file"}
        if($file -eq $movie){
            $results+=[pscustomobject]@{frame=$j;normal=$t.pts_time;half=[math]::Round(2*$j/$fps,6);decoded_md5=$hashes[$j];v013_frame=$kept[$j]}
        }elseif($results[$j].decoded_md5 -ne $hashes[$j]){throw "Half-speed mismatch $j"}
    }
    Write-Output "$file  $hz fps  $($s.duration)s  $($s.nb_frames) frames"
}
if([math]::Abs([double]$results[30].normal-30/96) -gt .000001){throw 'Frame 030 must begin at 0.312500 s'}
$results | Export-Csv -LiteralPath "$dest/check/playback.csv" -Encoding utf8
ffmpeg -v error -nostdin -n -threads 3 -i $movie -vf 'scale=192:144:in_color_matrix=bt709:flags=lanczos,format=rgb24,tile=18x10:color=0x293247' -frames:v 1 -update 1 -c:v libwebp -quality 94 "$dest/check/strip.webp"
if($LASTEXITCODE -ne 0){throw 'Thumbnail strip failed'}
$choice='eq(n,0)+eq(n,6)+eq(n,12)+eq(n,13)+eq(n,19)+eq(n,24)+eq(n,30)+eq(n,33)+eq(n,43)+eq(n,54)+eq(n,66)+eq(n,74)+eq(n,78)+eq(n,79)+eq(n,80)+eq(n,81)'
$filt="drawtext=fontfile='C\:/Windows/Fonts/consolab.ttf':text='%{n}':x=24:y=22:fontsize=74:fontcolor=white:box=1:boxcolor=0x101828:boxborderw=8,select='$choice',scale=416:312:in_color_matrix=bt709:flags=lanczos,format=rgb24,tile=4x4:padding=3:margin=3:color=0x101828"
ffmpeg -v error -nostdin -n -threads 3 -i $movie -vf $filt -frames:v 1 -update 1 "$dest/check/contact.png"
if($LASTEXITCODE -ne 0){throw 'Contact sheet failed'}
