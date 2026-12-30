# Run with PowerShell 7. Project-local editor only, no installer or global PATH changes.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path
$work = Join-Path $root 'output/godot_pilot_v001'
$base = 'Godot_v4.5.1-stable_mono_win64'
$zip = Join-Path $work "$base.zip"
$sha = '8ce2346c05c8a9674ab267b4a0a7e2764a6e47da730713aa932c2a6db774a239'
$editor = Join-Path $work "editor/$base"
$console = Join-Path $editor "${base}_console.exe"
$project = Join-Path $root 'lab'
$profileDir = Join-Path $work 'profile'
New-Item -ItemType Directory -Force -Path $profileDir | Out-Null
if (!(Test-Path -LiteralPath $zip)) {
    Invoke-WebRequest -Uri "https://github.com/godotengine/godot-builds/releases/download/4.5.1-stable/$base.zip" -OutFile $zip
}
if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $sha) {
    throw 'The Godot archive does not match the official build.'
}
if (!(Test-Path -LiteralPath $console)) {
    Expand-Archive -LiteralPath $zip -DestinationPath (Join-Path $work 'editor')
}
if (!(Test-Path -LiteralPath (Join-Path $editor '_sc_'))) {
    New-Item -ItemType File -Path (Join-Path $editor '_sc_') | Out-Null
}
$roaming = $env:APPDATA
try {
    $env:APPDATA = $profileDir
    $version = & $console --version
    if ($LASTEXITCODE -ne 0 -or $version -notmatch '^4\.5\.1\.stable\.mono\.official\.f62fdbde1') {
        throw "Unexpected engine build: $version"
    }
    & $console --headless --path $project --log-file "$work/import.log" --import
    if ($LASTEXITCODE -ne 0) { throw 'Godot import failed' }
    & $console --headless --path $project --log-file "$work/build.log" --script res://build_frames.gd
    if ($LASTEXITCODE -ne 0 -or !(Select-String -SimpleMatch 'images=207 save=0' -Path "$work/build.log")) {
        throw 'SpriteFrames generation failed'
    }
    & $console --headless --path $project --log-file "$work/test.log" --quit-after 120 --script res://tests/pilot_test.gd
    if ($LASTEXITCODE -ne 0 -or !(Select-String -SimpleMatch 'PASS textures=207' -Path "$work/test.log")) {
        throw 'Animation test failed'
    }
    & $console --headless --path $project --fixed-fps 96 --log-file "$work/control.log" --quit-after 150 --script res://tests/input_test.gd
    if ($LASTEXITCODE -ne 0 -or !(Select-String -SimpleMatch 'PASS controls' -Path "$work/control.log")) {
        throw 'Controls test failed'
    }
} finally {
    $env:APPDATA = $roaming
}
