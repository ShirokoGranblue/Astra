#requires -Version 7
[CmdletBinding()]
param([string]$Godot, [string]$Pack)
$ErrorActionPreference='Stop'
$base=(Resolve-Path "$PSScriptRoot/../../..").Path
if (!$Godot) {
    $Godot=(Resolve-Path "$base/../../../output/godot_pilot_v001/editor/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe").Path
}
if (!$Pack) { $Pack="$PSScriptRoot/../.local/pack/Astra.pck" }
$Pack=(Resolve-Path -LiteralPath $Pack).Path
$frames=(Resolve-Path "$base/review/frames").Path
$out=(New-Item "$PSScriptRoot/../.local/pack/render-$([Guid]::NewGuid().ToString('N'))" -ItemType Directory).FullName
Copy-Item "$PSScriptRoot/check_render.gd" "$out/check_render.gd"
Copy-Item "$base/godot/project.godot" "$out/project.godot"
$profileRoot=(New-Item "$out/.profile" -ItemType Directory).FullName
$argsLine='--path . --script res://check_render.gd --audio-driver Dummy --log-file render.log --quit-after 2200 -- "'+$Pack+'" "'+$frames+'"'
$originalAppData=$env:APPDATA
$originalLocal=$env:LOCALAPPDATA
try {
    $env:APPDATA=$profileRoot
    $env:LOCALAPPDATA=$profileRoot
    $job=Start-Process -FilePath $Godot -ArgumentList $argsLine -WorkingDirectory $out -WindowStyle Hidden -PassThru
} finally {
    $env:APPDATA=$originalAppData
    $env:LOCALAPPDATA=$originalLocal
}
if (!$job.WaitForExit(170000)) { throw 'Godot rendering timed out' }
$log=Get-Content "$out/render.log" -Raw
Write-Output $log
if ($job.ExitCode -or !$log.Contains('ASTRA_SEAMS complete') -or !$log.Contains('ASTRA_PIXELS compared=93 matched=93') -or
    !$log.Contains('ASTRA_SHADER compared=28 populated=28') -or
    $log.Replace('ERROR: Failed to read the root certificate store.','').Contains('ERROR:')) {
    throw "GPU test failed. Inspect $out/render.log"
}
Write-Output $out
