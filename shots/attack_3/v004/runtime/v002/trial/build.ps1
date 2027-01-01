#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$privateDir = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../host')).Path
$env:DOTNET_CLI_HOME = "$privateDir/dotnet"
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
$env:DOTNET_GENERATE_ASPNET_CERTIFICATE = 'false'
$env:DOTNET_NOLOGO = '1'
$env:DOTNET_SKIP_FIRST_TIME_EXPERIENCE = '1'
$env:NUGET_PACKAGES = "$privateDir/dotnet/packages"
$env:TEMP = "$privateDir/dotnet/tmp"
$env:TMP = $env:TEMP
New-Item -ItemType Directory -Path $env:TEMP -Force | Out-Null
dotnet build "$PSScriptRoot/AstraTrialDriver.csproj" -c Release --nologo "-p:RestoreSources=$privateDir" -p:UseSharedCompilation=false
if ($LASTEXITCODE -ne 0) { throw 'Driver build failed.' }
foreach ($file in 'AstraTrialDriver.dll','AstraTrialDriver.json') {
    Copy-Item -LiteralPath "$PSScriptRoot/bin/Release/net9.0/$file" -Destination "$privateDir/game/mods/AstraTrialDriver"
}
