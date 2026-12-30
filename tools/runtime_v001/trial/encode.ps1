#requires -Version 7.0
param(
    [Parameter(Mandatory)] [string]$Folder,
    [Parameter(Mandatory)] [string]$Destination
)
$ErrorActionPreference = 'Stop'
$rows = Import-Csv (Join-Path $Folder 'frames.csv')
$raw = Join-Path $Folder 'capture.rgba'
$width = 1280
$height = 720
$bytes = $width*$height*4
if ($bytes*$rows.Count -ne (Get-Item $raw).Length) { throw 'Capture stride mismatch' }
$rate = 60
$count = 1 + [int][Math]::Round(([long]$rows[-1].us - [long]$rows[0].us)*$rate/1e6)
$indices = [int[]]::new($count)
$i = 0
for ($n=0;$n -lt $count;$n++) {
    $at = [long]$rows[0].us + ($n*1e6/$rate)
    while($i+1 -lt $rows.Count -and ([long]$rows[$i+1].us - $at) -le ($at - [long]$rows[$i].us)) { $i++ }
    $indices[$n]=$i
}
# If a short contact exposure straddles the resampling grid, use that exact
# rendered viewport at its nearest output time. No artificial in-betweens.
foreach ($frame in $rows) {
    if($frame.clip -eq 'attack_3' -and [int]$frame.cel -eq 29) {
        $idx = [int][Math]::Round(([long]$frame.us - [long]$rows[0].us)*$rate/1e6)
        $indices[$idx]=[int]$frame.index
    }
}
$ff = [Diagnostics.ProcessStartInfo]::new('ffmpeg')
$ff.UseShellExecute = $false
$ff.RedirectStandardInput = $true
$ff.CreateNoWindow = $true
foreach($arg in @('-nostdin','-n','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-framerate','60','-i','pipe:0','-an','-c:v','libx264','-threads','6','-pix_fmt','yuv420p','-preset','veryfast','-crf','14','-movflags','+faststart',$Destination)){ $ff.ArgumentList.Add($arg) }
$proc = [Diagnostics.Process]::Start($ff)
$buf = [byte[]]::new($bytes)
$source = [IO.File]::OpenRead((Resolve-Path $raw).Path)
try {
    $last=-1
    foreach($index in $indices) {
        if ($index -lt $last) { throw 'Frame order' }
        if ($index -ne $last) {
            $source.Position = [long]$index * $bytes
            $source.ReadExactly($buf,0,$bytes)
        }
        $proc.StandardInput.BaseStream.Write($buf,0,$bytes)
        $last=$index
    }
} finally {
    $source.Dispose()
    $proc.StandardInput.Close()
    $proc.WaitForExit()
}
if ($proc.ExitCode) { throw 'Encoding failed' }
$table = for ($j=0;$j -lt $count;$j++) {
    $f = $rows[$indices[$j]]
    [pscustomobject]@{output=$j; source=$f.index; time_us=$f.us; clip=$f.clip; cel=$f.cel}
}
$table | Export-Csv -NoTypeInformation -LiteralPath ([IO.Path]::ChangeExtension($Destination,'.csv'))
