#requires -Version 7
param([Parameter(Mandatory)][ValidatePattern("^[a-zA-Z0-9_-]+$")][string]$Name,
      [Parameter(Mandatory)][string]$Pack,[switch]$Original,[switch]$Slash)
$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../../../../../..").Path
$godot=(Resolve-Path "$root/output/godot_pilot_v001/editor/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe").Path
$file=(Resolve-Path -LiteralPath $Pack).Path
$dir=(New-Item "$PSScriptRoot/.cache/$Name" -ItemType Directory).FullName
$scene=if($Original){"res://mods/Astra/uppercut/AstraVisuals.tscn"}else{"res://mods/Astra/attack_3/Astra.tscn"}
Copy-Item -LiteralPath "$PSScriptRoot/pose.gd" -Destination $dir
Set-Content "$dir/project.godot" -Value "config_version=5" -Encoding utf8NoBOM
(Get-FileHash $file).Hash | Set-Content "$dir/pack.sha" -Encoding ascii
$mode=if($Slash){"slash"}else{"uppercut"}
$previousAppData=$env:APPDATA
$previousLocal=$env:LOCALAPPDATA
try {
    $env:APPDATA=(New-Item "$dir/.profile" -ItemType Directory).FullName
    $env:LOCALAPPDATA=$env:APPDATA
    & $godot --headless --path $dir --log-file "$dir/log.txt" --script res://pose.gd --quit-after 12 -- $file $scene $mode
    if($LASTEXITCODE -or !(Test-Path "$dir/data.json")){throw "sample failed"}
} finally {
    $env:APPDATA=$previousAppData
    $env:LOCALAPPDATA=$previousLocal
}
