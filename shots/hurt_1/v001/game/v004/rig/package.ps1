param([ValidatePattern('^run\d+$')][string]$Build='run01')
$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
$god=(Resolve-Path 'output/godot_pilot_v001/editor/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe').Path
$dir=(Resolve-Path "$PSScriptRoot/$Build").Path
$logs="$PSScriptRoot/../.local/$Build-tests"
$env:APPDATA="$logs/profile"
$env:LOCALAPPDATA="$logs/local"
New-Item -ItemType Directory -Path $env:APPDATA,$env:LOCALAPPDATA |Out-Null
$hostDir=$dir+'_host'
& .\.venv\Scripts\python.exe -B -X utf8 "$PSScriptRoot/prepare.py" $Build
& $god --headless --path $dir --log-file "$logs/pack.log" --script res://build.gd
& $god --headless --path $dir --log-file "$logs/reload.log" --script res://check.gd
& $god --headless --path $hostDir --log-file "$logs/host.log" --script res://check.gd -- "$dir.pck"
& $god --headless --path $dir --log-file "$logs/preview.log" --fixed-fps 36 --quit-after 80
foreach($item in "validation.json","solved.json"){
    if((Get-FileHash "$dir/$item").Hash -ne (Get-FileHash "$hostDir/$item").Hash){throw "Different pack $item"}
}
if(Get-ChildItem "$logs/*.log" -File | Select-String -Pattern '^(SCRIPT ERROR|ERROR):'){throw 'Check logs'}
[IO.File]::Copy("$dir.pck","$PSScriptRoot/AstraHurt_game.pck",$false)
Get-FileHash "$PSScriptRoot/AstraHurt_game.pck" | Format-List Hash
