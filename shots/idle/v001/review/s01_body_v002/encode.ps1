$ErrorActionPreference='Stop'
$here=$PSScriptRoot
$can=Join-Path $here '../../paint/S1/v002/canvas'
function Write-AstraPreview([string]$name,[string[]]$inputs,[string]$graph,[int]$length){
    $file=Join-Path $here $name
    if(Test-Path -LiteralPath $file) {throw "Existing file $name"}
    $final=$graph+',scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1[out]'
    ffmpeg -nostdin -v error -n @inputs -filter_complex $final -map '[out]' -frames:v $length -an -c:v libx264 -threads 6 -preset veryfast -crf 13 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart $file
    if ($LASTEXITCODE) {throw "Encode $name"}
    $r=(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,r_frame_rate,duration,nb_read_frames -of json $file | ConvertFrom-Json).streams[0]
    if($LASTEXITCODE -or $r.nb_read_frames -ne $length -or $r.r_frame_rate -ne '24/1' -or [Math]::Abs([double]$r.duration-$length/24) -gt .00001){throw "Check $name"}
    Write-Output "$name  $($r.width) x $($r.height)  $length frames  $($r.duration)s"
}
$full=@('-framerate','24','-start_number','1','-i',"$can/2048/f%04d.png")
$small=@('-framerate','24','-start_number','1','-i',"$can/1024/f%04d.png")
$plate='color=c=0x293247:s=2048x1536:r=24,format=rgb24[b];[b][0:v]overlay=0:0:format=rgb:alpha=straight:shortest=1'
Write-AstraPreview 'Astra_idle_v002.mp4' $full $plate 96
Write-AstraPreview 'Astra_idle_v002_half.mp4' $full ($plate+',settb=1/24,setpts=2*PTS,tpad=stop_mode=clone:stop=2,fps=24:round=near') 192
$loop='color=c=0x293247:s=1024x768:r=24,format=rgb24[b];[b][0:v]overlay=0:0:format=rgb:alpha=straight:shortest=1,loop=loop=4:size=96:start=0,setpts=N/(24*TB)'
Write-AstraPreview 'Astra_idle_v002_loop5.mp4' $small $loop 480
$compare='[0:v]crop=1152:1080:288:0,scale=896:840,format=rgb24[l];color=c=0x808080:s=2048x1536:r=24,format=rgb24[b];[b][1:v]overlay=0:0:format=rgb:alpha=straight:shortest=1,crop=1638:1536:68:0,scale=896:840[r];[l][r]hstack=inputs=2:shortest=1,drawbox=x=895:y=0:w=2:h=ih:color=0x323949:t=fill'
Write-AstraPreview 'Astra_idle_v002_compare.mp4' (@('-i',"$here/../../takes/s01_t01.mp4")+$full) $compare 96
