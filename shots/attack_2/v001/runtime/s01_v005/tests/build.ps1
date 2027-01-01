#requires -Version 7.0
[CmdletBinding()]
param(
    [string]$DieMap = (Join-Path $PSScriptRoot 'die_map.json'),
    [string]$Game = "${env:ProgramFiles(x86)}\Steam\steamapps\common\Slay the Spire 2"
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../../../../../..')).Path
$data = Join-Path $Game 'data_sts2_windows_x86_64'
$baseline = Get-Content (Join-Path $root 'versions.txt')
foreach ($file in 'sts2.dll','GodotSharp.dll','0Harmony.dll') {
    $sha = (Get-FileHash (Join-Path $data $file)).Hash
    if ($baseline -notcontains "$($file)_sha256=$sha") { throw "Check the game version for $file" }
}
$work = (New-Item -ItemType Directory -Force -Path (Join-Path $PSScriptRoot 'obj/build-env')).FullName
$paths = @{ DOTNET_CLI_HOME=$work; DOTNET_CLI_TELEMETRY_OPTOUT='1'; DOTNET_GENERATE_ASPNET_CERTIFICATE='false'
            DOTNET_ADD_GLOBAL_TOOLS_TO_PATH='0'; DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE='1'
            DOTNET_NOLOGO='1'; NUGET_PACKAGES=$work; TMP=$work; TEMP=$work }
$previous = @{}
try {
    foreach ($key in $paths.Keys) {
        $previous[$key] = [Environment]::GetEnvironmentVariable($key, 'Process')
        [Environment]::SetEnvironmentVariable($key,$paths[$key],'Process')
    }
    foreach ($project in '../src/Astra.csproj','Timing.csproj') {
        dotnet build (Join-Path $PSScriptRoot $project) -c Release --nologo "-p:GameData=$data" "-p:RestoreSources=$work" -p:UseSharedCompilation=false
        if ($LASTEXITCODE -ne 0) { throw "Compile failed for $project" }
    }
    dotnet "$PSScriptRoot/bin/Release/net9.0/Timing.dll" "$PSScriptRoot/phase_map.json" (Resolve-Path -LiteralPath $DieMap).Path
    if ($LASTEXITCODE -ne 0) { throw 'Timing tests failed' }
} finally {
    foreach ($key in $previous.Keys) {
        [Environment]::SetEnvironmentVariable($key,$previous[$key],'Process')
    }
}
