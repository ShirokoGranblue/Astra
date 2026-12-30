#requires -Version 7.0
[CmdletBinding()]
param(
    [string]$Game = "${env:ProgramFiles(x86)}\Steam\steamapps\common\Slay the Spire 2",
    [switch]$ReusePack
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$work = Join-Path $root 'output/runtime_v001'
$out = Join-Path $root 'dist/runtime_v001/Astra'
$data = Join-Path $Game 'data_sts2_windows_x86_64'
$release = Get-Content (Join-Path $Game 'release_info.json') -Raw | ConvertFrom-Json
$baseline = Get-Content (Join-Path $root 'versions.txt')
foreach ($file in 'sts2.dll','GodotSharp.dll','0Harmony.dll') {
    $sha = (Get-FileHash (Join-Path $data $file)).Hash
    if ($baseline -notcontains "$($file)_sha256=$sha") { throw "Review game API changes before rebuilding against $file" }
}
New-Item -ItemType Directory -Force -Path $work, $out | Out-Null
$env:DOTNET_CLI_HOME = Join-Path $work 'dotnet'
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
$env:DOTNET_GENERATE_ASPNET_CERTIFICATE = 'false'
$env:DOTNET_NOLOGO = '1'

foreach ($project in 'src/runtime_v001/Astra.csproj','tools/runtime_v001/tests/Timing.csproj') {
    dotnet build (Join-Path $root $project) -c Release --nologo "-p:GameData=$data" "-p:RestoreSources=$work" -p:UseSharedCompilation=false
    if ($LASTEXITCODE -ne 0) { throw "Compile failed for $project" }
}
dotnet "$PSScriptRoot/tests/bin/Release/net9.0/Timing.dll" "$root/lab/mods/Astra/phase_map.json"
if ($LASTEXITCODE -ne 0) { throw 'Timing tests failed' }
& "$PSScriptRoot/pack/build.ps1" -VerifyOnly:$ReusePack
$projectOut = Join-Path $root 'src/runtime_v001/bin/Release/net9.0'
foreach ($file in 'Astra.dll','Astra.json') {
    Copy-Item -LiteralPath "$projectOut/$file" -Destination "$out/$file"
}
$names = (Get-ChildItem -LiteralPath $out -Force).Name | Sort-Object
if (($names -join ',') -ne 'Astra.dll,Astra.json,Astra.pck') { throw 'Unexpected files in release directory.' }
$manifest = Get-Content -Raw "$out/Astra.json" | ConvertFrom-Json
if ($manifest.id -ne 'Astra' -or !$manifest.has_dll -or !$manifest.has_pck -or $manifest.affects_gameplay -ne $false) {
    throw 'Bad manifest'
}
$summary = foreach ($file in $names) {
    $hash = Get-FileHash -LiteralPath "$out/$file"
    "$($hash.Hash)  $file"
}
$summary | Set-Content "$out/../SHA256SUMS.txt" -Encoding ascii
$summary
Write-Host "Verified local trial for $($release.version) at $out"
