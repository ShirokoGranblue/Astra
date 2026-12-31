$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
$local=(Resolve-Path "$PSScriptRoot/../.local").Path
$dest="$local/game/mods/AstraViewport"
$env:DOTNET_CLI_HOME="$local/dotnet"
$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'
$env:DOTNET_GENERATE_ASPNET_CERTIFICATE='false'
$env:DOTNET_NOLOGO='1'
$env:TEMP="$local/temp"
$env:TMP=$env:TEMP
dotnet build "$PSScriptRoot/AstraViewport.csproj" -c Release --nologo "-p:RestoreSources=$local" -p:UseSharedCompilation=false
if(!(Test-Path $dest)){New-Item -ItemType Directory -Path $dest|Out-Null}
foreach($f in "$PSScriptRoot/bin/Release/net9.0/AstraViewport.dll","$PSScriptRoot/AstraViewport.json"){
    $to=Join-Path $dest (Split-Path $f -Leaf)
    if(!(Test-Path $to)){Copy-Item -LiteralPath $f -Destination $to}
    if((Get-FileHash $f).Hash -ne (Get-FileHash $to).Hash){throw "Camera mismatch"}
}
