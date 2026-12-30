$ErrorActionPreference='Stop'
$base=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../../review'))
$dest="$base/s01_s04_v013"
$old="$base/s01_s04_v012/Astra_S1-S4_v012.mp4"
$new="$dest/Astra_S1-S4_v013.mp4"
$mp4="$dest/Astra_S1-S4_v013_compare.mp4"
$files=@($old,$new)
$labels=@('v012   上一版','v013   本版')
$colors=@('0xe2cdff','0x89ebdb')
$zh="drawtext=fontfile='C\:/Windows/Fonts/msyhbd.ttc'"
$mono="drawtext=fontfile='C\:/Windows/Fonts/consolab.ttf'"
$panes=@()
for($i=0;$i -lt 2;$i++){
    $probe=ffprobe -v error -select_streams v:0 -show_entries 'stream=width,height,avg_frame_rate,nb_frames' -of csv=p=0 $files[$i]
    $count=@(95,87)[$i]
    if($LASTEXITCODE -ne 0 -or $probe -ne "2048,1536,96/1,$count"){throw "Unexpected source $probe"}
    $color=$colors[$i]
    $hit=@(38,30)[$i]
    $clock=@('0.396 s','0.313 s')[$i]
    $chain=@('setpts=PTS-STARTPTS','scale=1200:900:flags=lanczos','setsar=1','pad=1200:1024:0:60:0x151c2b')
    $chain+="$($zh):text='$($labels[$i])':fontcolor=$($color):fontsize=26:x=28:y=16"
    $chain+="$($zh):text='主斩   0$hit   /   $clock':fontcolor=0xeaf0fb:fontsize=24:x=(w-tw)/2:y=18"
    $chain+="$($zh):text='半速   48 fps':fontcolor=0xbccbe2:fontsize=22:x=w-tw-28:y=18"
    $chain+='drawbox=x=125:y=976:w=950:h=4:c=0x42516b:t=fill'
    $chain+="drawbox=x=$(125+10*$hit):y=972:w=10:h=12:c=$($color):t=fill"
    $chain+="$($mono):text='|':fontsize=22:fontcolor=white:x='130+10*n-tw/2':y=968"
    $chain+="$($zh):text='当前帧':fontsize=21:fontcolor=0xbccbe2:x=125:y=992"
    $chain+="$($mono):text='00%{n}  /  0$($count-1)':fontsize=23:fontcolor=white:x=209:y=993:enable='lt(n,10)'"
    $chain+="$($mono):text='0%{n}  /  0$($count-1)':fontsize=23:fontcolor=white:x=209:y=993:enable='gte(n,10)'"
    $chain+="$($zh):text='主斩':fontsize=21:fontcolor=$($color):x=w-tw-125:y=992:enable='eq(n,$hit)'"
    if($i -eq 1){
        $chain+="$($zh):text='切口   012 → 013':fontsize=21:fontcolor=$($color):x=w-tw-125:y=992:enable='between(n,8,17)'"
        # Only this comparison holds the shorter side through the last eight old frames.
        $chain+='tpad=stop_mode=clone:stop=8'
        $chain+="$($zh):text='新版已结束':fontsize=21:fontcolor=$($color):x=w-tw-125:y=992:enable='gte(n,87)'"
    }
    $panes+="[$($i):v]"+($chain -join ',')+"[p$i]"
}
$graph=($panes -join ';')+';[p0][p1]xstack=inputs=2:layout=0_0|1208_0:fill=0x0b0f19:shortest=1,setsar=1,setpts=2*(PTS-STARTPTS)[v]'
ffmpeg -v error -nostdin -n -threads 3 -i $old -threads 3 -i $new -filter_complex_threads 4 -filter_complex $graph -map '[v]' -an -frames:v 95 -r 48 -fps_mode cfr -c:v libx264 -threads 6 -crf 11 -g 24 -bf 0 -force_key_frames 'expr:eq(n,1)+eq(n,10)+eq(n,11)+eq(n,12)+eq(n,13)+eq(n,30)+eq(n,38)+eq(n,41)+eq(n,57)+eq(n,76)+eq(n,94)' -preset fast -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -metadata title='Astra | S1 - S4 | v012 / v013 | timing | half speed' $mp4
if($LASTEXITCODE -ne 0){throw 'Comparison encode failed'}
$check=ffprobe -v error -count_frames -select_streams v:0 -show_entries 'stream=width,height,avg_frame_rate,duration,nb_read_frames' -of csv=p=0 $mp4
if($LASTEXITCODE -ne 0 -or $check -ne '2408,1024,48/1,1.979167,95'){throw "Comparison format $check"}
Write-Output $check
ffmpeg -v error -nostdin -n -i $mp4 -vf "select='eq(n,13)+eq(n,30)+eq(n,38)',scale=1440:-2:in_color_matrix=bt709:flags=lanczos,tile=1x3:padding=6:color=0x0b0f19" -frames:v 1 -update 1 "$dest/check/compare.png"
if($LASTEXITCODE -ne 0){throw 'Comparison sheet failed'}
Get-FileHash -LiteralPath @($new,"$dest/Astra_S1-S4_v013_half.mp4",$mp4) -Algorithm SHA256 | ForEach-Object {
    [pscustomobject]@{name=([IO.Path]::GetRelativePath($dest,$_.Path).Replace('\','/'));sha256=$_.Hash.ToLowerInvariant()}
} | Export-Csv -LiteralPath "$dest/check/videos.csv" -Encoding utf8
