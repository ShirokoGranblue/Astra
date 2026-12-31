param([Parameter(Mandatory)][ValidatePattern('^[a-z0-9_]+$')][string]$Take,
 [Parameter(Mandatory)][ValidateSet('normal','fast')][string]$Speed,[switch]$Film,[switch]$Phase,[switch]$Buffered,
 [ValidateSet(60,120)][int]$Fps=60,[ValidatePattern('^[a-z0-9_]+$')][string]$CacheFrom)
$ErrorActionPreference='Stop'
$local=(Resolve-Path "$PSScriptRoot/.local").Path
$game=Join-Path $local 'game'
$exe=Join-Path $game 'SlayTheSpire2.exe'
$profile=Join-Path $local $Take
$trial=Join-Path $profile 'AstraHurtTrial04'
$save=Join-Path $trial 'default/1'
$source='output/runtime_v003/profile/AstraLocalTrial_v001/default/1'
if((Test-Path $profile) -or !(Test-Path "$game/AstraHurt_game.pck") -or !(Select-String -LiteralPath "$game/override.cfg" -Pattern 'custom_user_dir_name="AstraHurtTrial04"')){throw 'Check the fresh profile and isolated game path'}
New-Item -ItemType Directory -Path "$save/modded/profile1/saves","$profile/temp" | Out-Null
$settings=Get-Content "$source/settings.save" -Raw | ConvertFrom-Json
$settings.skip_intro_logo=$true
$settings.volume_master=0
$settings.fullscreen=$false
$settings.fps_limit=$Fps
if($CacheFrom){
    $cache=Join-Path $local "$CacheFrom/AstraHurtTrial04/shader_cache"
    if(!(Test-Path -LiteralPath $cache)){throw 'No shader cache from previous trial'}
    Copy-Item -LiteralPath $cache -Destination "$trial/shader_cache" -Recurse
}
$settings.limit_fps_in_background=$false
$settings|ConvertTo-Json -Depth 40|Set-Content "$save/settings.save" -Encoding utf8NoBOM
$prefs=Get-Content "$source/modded/profile1/saves/prefs.save" -Raw|ConvertFrom-Json
$prefs.fast_mode=$Speed
$prefs.upload_data=$false
$prefs|ConvertTo-Json -Depth 20|Set-Content "$save/modded/profile1/saves/prefs.save" -Encoding utf8NoBOM
Copy-Item -LiteralPath "$source/modded/profile1/saves/progress.save" -Destination "$save/modded/profile1/saves"
$env:APPDATA=$profile
$env:LOCALAPPDATA=$profile
$env:TEMP="$profile/temp"
$env:TMP=$env:TEMP
$env:DOTNET_CLI_HOME="$local/dotnet"
$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'
$env:DOTNET_GENERATE_ASPNET_CERTIFICATE='false'
$argList="--force-steam=off --astra-trial --astra-trace --astra-$Speed --windowed --resolution 1280x720 --position -2200,-1100 --max-fps $Fps --audio-driver Dummy --disable-crash-handler --log-file ../logs/$Take.log --quit-after 12000"
if ($Buffered) {
    if ($Film -or !$Phase -or !(Test-Path "$game/mods/AstraViewport/AstraViewport.dll")){throw 'Buffered capture needs phase boundary and viewport module'}
    $argList+=' --capture-buffered'
}
if ($Film) {$argList+=' --astra-film'}
if ($Phase) {$argList+=' --phase-test'}
$log=Join-Path $local "logs/$Take.log"
$proc=Start-Process -FilePath $exe -WorkingDirectory $game -ArgumentList $argList -WindowStyle Hidden -PassThru
Write-Host "Isolated run $Take id=$($proc.Id)"
if(!$proc.WaitForExit(160000)){throw "Trial still open: $($proc.Id)"}
Write-Host "exit=$($proc.ExitCode)"
if(!(Test-Path $log)){throw 'Game did not write trial log'}
Get-Content $log | Where-Object {$_ -match '^(ASTRA |ASTRA_DRIVER |TRIAL_VIEW |\[Astra\])' } | Set-Content "$profile/observed.log" -Encoding utf8NoBOM
Get-Content "$profile/observed.log" | Where-Object {$_ -match 'init|turn=|hp=|onhit|TRIAL_VIEW|done|PASS|failed|rig length'} | Select-Object -Last 42
if ($proc.ExitCode -ne 0 -or !(Select-String -Path "$profile/observed.log" -Pattern ' PASS$')) {throw 'Inspect this isolated run'}
