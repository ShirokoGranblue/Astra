#requires -Version 7.0
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('Normal','Fast')][string] $Mode,
    [Parameter(Mandatory)][ValidatePattern('^[A-Za-z][a-zA-Z0-9_\-]{0,24}$')][string] $Take,
    [switch] $NoFilm,
    [switch] $Simple,
    [switch] $Plus,
    [switch] $Preflight
)
$ErrorActionPreference = 'Stop'
$privateDir = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../host')).Path
$game = Join-Path $privateDir 'game'
$exe = Join-Path $game 'SlayTheSpire2.exe'
$run = Join-Path $privateDir "runs/$Take"
if (Test-Path -LiteralPath $run) { throw "Take $Take already exists." }
if ((Get-FileHash -LiteralPath "$game/override.cfg").Hash -ne (Get-FileHash -LiteralPath "$PSScriptRoot/override.cfg").Hash) {
    throw 'Trial override mismatch.'
}
foreach ($path in $exe,"$game/SlayTheSpire2.pck","$game/mods/AstraTrialDriver/AstraTrialDriver.dll","$game/mods/AstraTrialDriver/AstraTrialDriver.json") {
    if (!(Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing $path" }
}
if ($Preflight) { Write-Output 'Trial host and driver present. Game not launched.'; return }
foreach ($item in 'Astra.json','Astra.pck','Astra.dll') {
    if (!(Test-Path -LiteralPath "$game/mods/Astra/$item" -PathType Leaf)) { throw "Missing Astra/$item" }
}
$profile = Join-Path $run 'AstraLocalTrial_v001/default/1'
New-Item -ItemType Directory -Path $profile,"$run/tmp" | Out-Null
Copy-Item -LiteralPath "$PSScriptRoot/settings.save" -Destination $profile
$opts = [System.Diagnostics.ProcessStartInfo]::new($exe)
$opts.UseShellExecute = $false
$opts.CreateNoWindow = $true
$opts.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Hidden
$opts.WorkingDirectory = $game
# The game writes a diagnostic summary to its log. Keep the environment local and minimal.
$opts.Environment.Clear()
foreach ($key in 'SystemRoot','windir','SystemDrive','ProgramFiles','ProgramFiles(x86)','ProgramW6432','CommonProgramFiles','CommonProgramFiles(x86)','PROCESSOR_ARCHITECTURE','NUMBER_OF_PROCESSORS','OS','ComSpec') {
    $value = [Environment]::GetEnvironmentVariable($key)
    if ($value) { $opts.Environment[$key] = $value }
}
$opts.Environment['PATH'] = "$env:SystemRoot\System32;$env:SystemRoot"
foreach ($key in 'APPDATA','LOCALAPPDATA','USERPROFILE','HOME') { $opts.Environment[$key] = $run }
foreach ($key in 'TMP','TEMP') { $opts.Environment[$key] = "$run/tmp" }
$opts.Environment['DOTNET_CLI_TELEMETRY_OPTOUT'] = '1'
$log = Join-Path $run 'godot.log'
foreach ($arg in '--windowed','--position','-3600,-2400','--resolution','1280x720','--audio-driver','Dummy','--max-fps','60','--quit-after','5400','--log-file',$log,'--force-steam=off','--astra-trial','--astra-trace',"--astra-$($Mode.ToLowerInvariant())") { $opts.ArgumentList.Add($arg) }
if (!$NoFilm) { $opts.ArgumentList.Add('--astra-turn-film') }
if (!$Simple) { $opts.ArgumentList.Add('--astra-multi') }
if ($Plus) { $opts.ArgumentList.Add('--astra-upgrade'); $opts.ArgumentList.Add('--astra-whirlwind') }

$proc = [System.Diagnostics.Process]::Start($opts)
Write-Output "Trial PID $($proc.Id) | $Mode | $Take"
try {
    if (!$proc.WaitForExit(160000)) { throw "Check trial PID $($proc.Id), inspect $log before retrying." }
    $code = $proc.ExitCode
} finally { $proc.Dispose() }
if (!(Test-Path -LiteralPath $log)) { throw 'Missing trial log.' }
$lines = Get-Content -LiteralPath $log
$events = @($lines | Where-Object { $_ -match '^(ASTRA(?:\s|_)|\[Astra\])' })
$events | Set-Content -LiteralPath "$run/events.log" -Encoding utf8NoBOM
$events | Where-Object { $_ -match '^(ASTRA_DRIVER \d+ (init|room speed=|turn=|failed |done )|ASTRA_FILM |\[Astra\])' }
if ($code -ne 0 -or !($events -match "^ASTRA_DRIVER \d+ room speed=$Mode") -or !($events -match '^ASTRA_DRIVER \d+ done hp=') -or ($events -match '^ASTRA_DRIVER \d+ failed ')) {
    throw "Trial incomplete or wrong mode. Exit $code. Inspect $log."
}
if (!$NoFilm) {
    if ($events -match '^ASTRA_FILM failed') { throw 'Incomplete recording' }
    $captures=@(Get-ChildItem -LiteralPath "$run/AstraLocalTrial_v001" -Directory -Filter '*_*' | Where-Object Name -Match '^(film|bash|end)_')
    $seen=@()
    foreach ($dir in $captures) {
        node "$PSScriptRoot/expand.mjs" $dir.FullName
        if ($LASTEXITCODE) { throw 'Capture expansion failed' }
        $capture=$dir.FullName
        $rows=@(Import-Csv -LiteralPath "$capture/frames.csv")
        if (!$rows.Count -or (Get-Item -LiteralPath "$capture/capture.rgba").Length -ne ([long]1280*720*4*$rows.Count)) {
            throw "Unexpected viewport dimensions or frame count in $capture"
        }
        $clips=@($rows.clip | Sort-Object -Unique)
        $seen+=$clips
        Write-Output "Film $capture, $($rows.Count) frames, clips $($clips -join ',')"
    }
    if (!$Simple -and !$Plus) {
        foreach ($part in 'film','bash','end') {
            if (@($captures | Where-Object Name -Like "${part}_*").Count -ne 1) { throw "Missing or duplicate $part recording" }
        }
        foreach ($clip in 'idle','attack_2','attack_3') {
            if ($seen -notcontains $clip) { throw "Missing $clip samples in trial" }
        }
    }
}
Write-Output "Trial complete. Events $run/events.log"
