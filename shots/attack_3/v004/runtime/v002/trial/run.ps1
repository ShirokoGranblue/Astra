#requires -Version 7.0
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('Normal','Fast')][string] $Mode,
    [Parameter(Mandatory)][ValidatePattern('^[A-Za-z][a-zA-Z0-9_\-]{0,24}$')][string] $Take,
    [switch] $Boomerang,
    [switch] $Mixed,
    [switch] $Trace,
    [ValidatePattern('^[A-Za-z][a-zA-Z0-9_\-]{0,24}$')][string] $WarmFrom,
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
$archive = (Resolve-Path -LiteralPath "$PSScriptRoot/../dist/Astra-v0.1.8.zip").Path
if (!(Test-Path -LiteralPath "$game/mods/Astra")) {
    $source=[System.IO.Compression.ZipFile]::OpenRead($archive)
    try {
        if (($source.Entries.FullName | Sort-Object) -join ',' -cne 'Astra/Astra.dll,Astra/Astra.json,Astra/Astra.pck') {
            throw 'Unexpected archive layout'
        }
        [void](New-Item -ItemType Directory -Path "$game/mods/Astra")
        foreach($entry in $source.Entries) {
            [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,(Join-Path "$game/mods/Astra" $entry.Name))
        }
    } finally { $source.Dispose() }
}
$zip = [System.IO.Compression.ZipFile]::OpenRead($archive)
try {
    foreach ($item in 'Astra.json','Astra.pck','Astra.dll') {
        $entry = $zip.GetEntry("Astra/$item")
        if ($null -eq $entry) { throw "Missing archive entry Astra/$item" }
        $stream = $entry.Open()
        try { $digest = [Convert]::ToHexString([System.Security.Cryptography.SHA256]::HashData($stream)) }
        finally { $stream.Dispose() }
        if ((Get-FileHash -LiteralPath "$game/mods/Astra/$item").Hash -ne $digest) { throw "Archive mismatch: $item" }
    }
} finally { $zip.Dispose() }
if ((Get-ChildItem -LiteralPath "$game/mods/Astra" -File).Count -ne 3) {
    throw 'Unexpected file in the trial mod.'
}
$profile = Join-Path $run 'AstraSeamRelease018/default/1'
New-Item -ItemType Directory -Path $profile,"$run/tmp" | Out-Null
Copy-Item -LiteralPath "$PSScriptRoot/settings.save" -Destination $profile
if ($WarmFrom) {
    $warm = Join-Path $privateDir "runs/$WarmFrom"
    if (!(Test-Path -LiteralPath "$warm/events.log")) { throw 'Previous take incomplete.' }
    foreach ($dir in 'shader_cache','vulkan') {
        $src = Join-Path $warm "AstraSeamRelease018/$dir"
        if (Test-Path -LiteralPath $src) {
            Copy-Item -Recurse -LiteralPath $src -Destination "$run/AstraSeamRelease018/$dir"
        }
    }
}
[ordered]@{
    game = (Get-Content -Raw -LiteralPath "$game/release_info.json" | ConvertFrom-Json).version
    archive_sha256 = (Get-FileHash -LiteralPath $archive).Hash.ToLowerInvariant()
    mode = $Mode
    trace = $Trace.IsPresent
    boomerang = $Boomerang.IsPresent
    mixed = $Mixed.IsPresent
    shader_cache_from = $WarmFrom
} | ConvertTo-Json | Set-Content -LiteralPath "$run/config.json" -Encoding utf8NoBOM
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
foreach ($arg in '--windowed','--position','-3600,-2400','--resolution','1280x720','--audio-driver','Dummy','--max-fps','60','--quit-after','5400','--log-file',$log,'--force-steam=off','--astra-trial','--astra-turn-film',"--astra-$($Mode.ToLowerInvariant())") { $opts.ArgumentList.Add($arg) }
if ($Trace) { $opts.ArgumentList.Add('--astra-trace') }
if ($Boomerang) { $opts.ArgumentList.Add('--astra-boomerang') }
if ($Mixed) { $opts.ArgumentList.Add('--astra-mixed') }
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
if ($events -match '^ASTRA_FILM failed') { throw 'Incomplete recording' }
$captures=@(Get-ChildItem -LiteralPath "$run/AstraSeamRelease018" -Directory -Filter 'film_*')
if ($captures.Count -ne 1) { throw 'Expected one capture.' }
$capture = $captures[0].FullName
node "$PSScriptRoot/expand.mjs" $capture
if ($LASTEXITCODE) { throw 'Capture expansion failed' }
$rows=@(Import-Csv -LiteralPath "$capture/frames.csv")
if (!$rows.Count -or (Get-Item -LiteralPath "$capture/capture.rgba").Length -ne ([long]1280*720*4*$rows.Count)) {
    throw 'Unexpected viewport dimensions or frame count'
}
$clips=@($rows.clip | Sort-Object -Unique)
$required=@('idle','attack_2','attack_3')
if ($Mixed) { $required += @('hurt_1','cast_1','die_1') }
foreach ($clip in $required) {
    if ($clips -notcontains $clip) { throw "Missing $clip samples in trial" }
}
Write-Output "Trial complete. $($rows.Count) frames. Clips $($clips -join ',')"
