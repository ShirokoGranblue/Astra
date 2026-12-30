#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../../..')).Path
$review = Join-Path $root 'docs/review/trial/runtime/v001'
$all = foreach ($name in 'combat','chain') {
    $log = Get-Content "$review/$name.log"
    if (($log -match '^ASTRA \d+ mounted ').Count -ne 1 -or ($log -match '^ASTRA \d+ detached').Count -ne 1 -or
        !($log -match '^ASTRA_DRIVER \d+ enemy1 died') -or !($log -match '^ASTRA_DRIVER \d+ done hp=')) {
        throw "$name incomplete"
    }
    $requests = @($log -match '^ASTRA_DRIVER \d+ request (StrikeIronclad|TwinStrike|Bash)$')
    $plays = @($log -match '^ASTRA \d+ play type=Attack ')
    if ($plays.Count -ne 7 -or $requests.Count -ne 7 -or ($log -match '^ASTRA \d+ contact ').Count -ne 7 -or
        ($log -match '^ASTRA \d+ swing ').Count -ne 7) { throw "$name attack count" }
    for ($i=0; $i -lt $plays.Count; $i++) {
        $a = $log.IndexOf($plays[$i])
        $b = if ($i+1 -lt $plays.Count) { $log.IndexOf($plays[$i+1])-1 } else { $log.Count-1 }
        $segment = $log[$a..$b]
        $contacts = @($segment -match '^ASTRA \d+ contact ')
        $hp = @($segment -match '^ASTRA_DRIVER \d+ enemy1 hp=')
        $expect = if ($plays[$i].Contains('TWIN_STRIKE')) {2} else {1}
        if ($hp.Count -ne $expect -or $contacts.Count -ne 1) { throw "Unmatched play $i" }
        $time = [int]$contacts[0].Split(' ')[1]
        $request = [int]$requests[$i].Split(' ')[1]
        $play = [int]$plays[$i].Split(' ')[1]
        $diff = $time - [int]$hp[0].Split(' ')[1]
        if ($time -lt $play -or $play -lt $request -or $time - $request -gt 500) { throw "Late or reordered play $i" }
        [pscustomobject]@{
            run=$name; card=$requests[$i].Split(' ')[3]; request_ms=$request; play_ms=$play; contact_ms=$time
            request_to_contact_ms=$time-$request; play_to_contact_ms=$time-$play
            contact_minus_hp_ms=$diff; hp_changes=$hp.Count
        }
    }
}
$all | Export-Csv "$review/timing.csv"
$all | Format-Table -AutoSize
foreach ($clip in 'game','half') {
    $media = ffprobe -v error -show_streams -of json "$review/$clip.mp4" | ConvertFrom-Json
    $v = $media.streams[0]
    if ($media.streams.Count -ne 1 -or $v.width -ne 1280 -or $v.height -ne 720 -or $v.nb_frames -ne 931) { throw $clip }
    ffmpeg -v error -xerror -nostdin -i "$review/$clip.mp4" -f null -
    if ($LASTEXITCODE) { throw "Decode failed $clip" }
}
$frames = Import-Csv "$review/game.csv"
$contacts = @($frames | Where-Object { $_.clip -eq 'attack_3' -and $_.cel -eq 29 } | Select-Object -ExpandProperty source -Unique)
if ($frames.Count -ne 931 -or $contacts.Count -ne 5) { throw 'Video timing evidence' }
foreach($record in (Get-Content "$review/SHA256SUMS.txt")){
    $hash, $file = $record -split '  '
    if ((Get-FileHash "$root/dist/runtime_v001/Astra/$file").Hash -ne $hash){throw "Build mismatch $file"}
}
Write-Host 'PASS two victories, multi-hit events, timings, viewport, package'
