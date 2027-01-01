#requires -Version 7.0
[CmdletBinding()]
param([string] $Game = 'C:\Program Files (x86)\Steam\steamapps\common\Slay the Spire 2')
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../../../../../..')).Path
$homeDir = (New-Item -ItemType Directory -Path (Join-Path $PSScriptRoot '../host') -Force).FullName
$gameDir = Join-Path $homeDir 'game'
$dataName = 'data_sts2_windows_x86_64'
$baseline = Get-Content -LiteralPath "$root/versions.txt"
foreach ($file in 'sts2.dll','GodotSharp.dll','0Harmony.dll') {
    $hash = (Get-FileHash -LiteralPath "$Game/$dataName/$file").Hash
    if ($baseline -notcontains "$($file)_sha256=$hash") { throw "Unexpected $file. Check the build before testing." }
}
$release = Get-Content -LiteralPath "$Game/release_info.json" -Raw | ConvertFrom-Json
if ($release.version -ne 'v0.115.0' -or $release.commit -ne '5b7e59a8') { throw 'Wrong game version.' }
if (Test-Path "$gameDir/$dataName") { throw 'Already prepared' }
New-Item -ItemType Directory -Path $gameDir -Force | Out-Null
New-Item -ItemType Directory -Path "$gameDir/mods/AstraTrialDriver" -Force | Out-Null
foreach ($name in 'SlayTheSpire2.exe','SlayTheSpire2.pck','release_info.json','crashpad_handler.exe','crashpad_wer.dll','d3d12.dll','fmod.dll','fmodstudio.dll','libGodotFmod.windows.template_release.x86_64.dll','libsentry.windows.release.x86_64.dll','libspine_godot.windows.template_release.x86_64.dll') {
    Copy-Item -LiteralPath "$Game/$name" -Destination $gameDir
}
New-Item -ItemType Directory -Path "$gameDir/$dataName" | Out-Null
foreach ($item in Get-ChildItem -LiteralPath "$Game/$dataName" -File) {
    if ($item.Extension -eq '.dll' -or $item.Name -in 'createdump.exe','sts2.deps.json','sts2.runtimeconfig.json') {
        Copy-Item -LiteralPath $item.FullName -Destination "$gameDir/$dataName"
    }
}
Copy-Item -LiteralPath "$PSScriptRoot/override.cfg" -Destination $gameDir
Write-Output "Isolated copy of $($release.version), $($release.commit)."
