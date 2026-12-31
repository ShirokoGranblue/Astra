$ErrorActionPreference='Stop'
$local=Join-Path $PSScriptRoot '.local'
$game=Join-Path $local 'game'
if (Test-Path $game) {throw 'Keep previous trial'}
$installed='C:/Program Files (x86)/Steam/steamapps/common/Slay the Spire 2'
$data='data_sts2_windows_x86_64'
$versions=Get-Content versions.txt
foreach($f in 'sts2.dll','0Harmony.dll','GodotSharp.dll') {
  if ("$($f)_sha256=$((Get-FileHash -LiteralPath "$installed/$data/$f").Hash)" -notin $versions) {throw "Version mismatch $f"}
}
New-Item -ItemType Directory -Path "$game/mods/Astra","$game/mods/AstraTrialDriver","$local/dotnet","$local/temp","$local/logs" |Out-Null
foreach ($name in @('SlayTheSpire2.exe','SlayTheSpire2.pck','release_info.json','d3d12.dll','fmod.dll','fmodstudio.dll','libGodotFmod.windows.template_release.x86_64.dll','libspine_godot.windows.template_release.x86_64.dll',$data,'controller_config')) {
    Copy-Item -LiteralPath "$installed/$name" -Destination "$game/$name" -Recurse
}
$old=Get-Content 'output/runtime_v003/game/override.cfg' -Raw
$old.Replace("AstraLocalTrial_v001","AstraHurtTrial04") |Set-Content -LiteralPath "$game/override.cfg" -Encoding utf8NoBOM
foreach($file in 'Astra.json','Astra.pck') {
  $source="dist/runtime_v003/Astra/$file"
  $sha=(Get-FileHash -LiteralPath $source).Hash
  if ("$sha  $file" -notin (Get-Content dist/runtime_v003/SHA256SUMS.txt)) {throw 'Unverified base assets'}
  Copy-Item -LiteralPath $source -Destination "$game/mods/Astra"
}
Copy-Item -LiteralPath "tools/runtime_v001/trial/AstraTrialDriver.json" -Destination "$game/mods/AstraTrialDriver"
Get-Content "$game/release_info.json"
