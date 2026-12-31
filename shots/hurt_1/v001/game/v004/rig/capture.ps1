param([ValidatePattern('^run\d+$')][string]$Build='run01')
$ErrorActionPreference='Stop'
$dir=(Resolve-Path "$PSScriptRoot/$Build").Path
$god=(Resolve-Path 'output/godot_pilot_v001/editor/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe').Path
$logs="$PSScriptRoot/../.local/$Build-tests"
$env:APPDATA="$logs/profile"
$env:LOCALAPPDATA="$logs/local"
if(Test-Path "$dir/gpu"){throw "Keep previous GPU verification"}
$proc=Start-Process -FilePath $god -WorkingDirectory $dir -WindowStyle Hidden -ArgumentList '--path . --windowed --resolution 1024x768 --position -2200,-1100 --audio-driver Dummy --fixed-fps 36 --log-file "../../.local/run01-tests/capture.log" --script res://capture.gd' -PassThru
if(!$proc.WaitForExit(90000) -or $proc.ExitCode -ne 0 -or !(Test-Path "$dir/capture.json")){throw 'Check GPU verification'}
Get-Content "$logs/capture.log"| Select-Object -Last 5
