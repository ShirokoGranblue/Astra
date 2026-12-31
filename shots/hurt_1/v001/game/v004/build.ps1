$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
$local="$PSScriptRoot/.local"
$game="$local/game"
$env:DOTNET_CLI_HOME="$local/dotnet"
$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'
$env:DOTNET_GENERATE_ASPNET_CERTIFICATE='false'
$env:DOTNET_NOLOGO='1'
$env:TEMP="$local/temp"
$env:TMP=$env:TEMP
foreach($project in 'skin/Astra','driver/AstraTrialDriver'){
    $name=$project.Split('/')[1]
    $dir=Split-Path "$PSScriptRoot/$project"
    dotnet build "$PSScriptRoot/$project.csproj" -c Release --nologo "-p:RestoreSources=$local" "-p:GameData=$game/data_sts2_windows_x86_64" "-p:GamePath=$game/data_sts2_windows_x86_64" -p:UseSharedCompilation=false
    Copy-Item -LiteralPath "$dir/bin/Release/net9.0/$name.dll" -Destination "$game/mods/$name/$name.dll"
}
if(!(Test-Path "$game/AstraHurt_game.pck")){Copy-Item -LiteralPath "$PSScriptRoot/rig/AstraHurt_game.pck" -Destination $game}
if((Get-FileHash "$PSScriptRoot/rig/AstraHurt_game.pck").Hash -ne (Get-FileHash "$game/AstraHurt_game.pck").Hash){throw "Pack mismatch"}
