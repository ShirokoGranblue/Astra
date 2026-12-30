#requires -Version 7.0
[CmdletBinding()]
param([string]$Godot, [switch]$VerifyOnly)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '../../..')).Path
$work = Join-Path $root 'output/runtime_v001/pack'
$package = Join-Path $root 'dist/runtime_v002/Astra/Astra.pck'
$lab = Join-Path $root 'lab/mods/Astra'
if (!$Godot) {
    $Godot = Join-Path $root 'output/godot_pilot_v001/editor/Godot_v4.5.1-stable_mono_win64/Godot_v4.5.1-stable_mono_win64_console.exe'
}
$Godot = (Resolve-Path -LiteralPath $Godot).Path

# Pin the approved input table and script-free scene, allowing native Git line endings.
function Confirm-Text([string]$File, [string]$Digest) {
    $content = [IO.File]::ReadAllText($File).Replace("`r`n", "`n")
    if ([Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($content))) -ne $Digest) {
        throw "Unexpected revision of $File. Check the v001 inputs."
    }
}
$csv = Join-Path $root 'docs/review/trial/godot/v001/sources.csv'
Confirm-Text $csv '01B56B3F18E31C6531BB36832672736B22257E77373A456DE424709F1F4BF0E8'
Confirm-Text "$lab/AstraVisuals.tscn" '79F4E61CE9C54D0F75A76C72388E5AF3D291C89BA0504EDB72063C5310F8A5C2'
$rows = Import-Csv -LiteralPath $csv
$phases = Get-Content -LiteralPath "$lab/phase_map.json" -Raw | ConvertFrom-Json
if ($rows.Count -ne 207 -or $phases.Count -ne 96) { throw 'Unexpected asset count.' }
foreach ($row in $rows) {
    $file = Join-Path $root $row.lab_png
    if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $row.sha256_1024) {
        throw "Changed source image: $file"
    }
    if ($row.clip -eq 'idle' -and $phases[[int]$row.index] -ne [int]$row.entry_phase) {
        throw "Unexpected entry for $($row.lab_png)"
    }
}

$previous = $env:APPDATA
try {
    $env:APPDATA = (New-Item -ItemType Directory -Path "$work/profile" -Force).FullName
    $candidate = if ($VerifyOnly) { $package } else { Join-Path $work 'Astra.pck' }
    $steps = if ($VerifyOnly) { 'verify' } else { 'build', 'verify' }
    foreach ($step in $steps) {
        $project = (New-Item -ItemType Directory -Path "$work/$step" -Force).FullName
        Set-Content -LiteralPath "$project/project.godot" -Value 'config_version=5'
        Copy-Item -LiteralPath "$PSScriptRoot/pack.gd" -Destination $project
        $log = Join-Path $work "$step.log"
        & $Godot --headless --path $project --script res://pack.gd --quit-after 5 --log-file $log -- $step $lab $candidate
        if ($LASTEXITCODE -ne 0 -or !(Select-String -LiteralPath $log -SimpleMatch "ASTRA_PCK $step PASS") -or
                (Select-String -LiteralPath $log -Pattern 'ERROR:')) {
            throw "Godot $step failed. See $log"
        }
    }
    if (!$VerifyOnly) {
        New-Item -ItemType Directory -Path (Split-Path $package) -Force | Out-Null
        Copy-Item -LiteralPath $candidate -Destination $package
        if ((Get-FileHash -LiteralPath $package).Hash -ne (Get-FileHash -LiteralPath $candidate).Hash) {
            throw 'Package copy mismatch.'
        }
    }
    Write-Host "Astra.pck bytes=$((Get-Item -LiteralPath $package).Length) SHA256=$((Get-FileHash -LiteralPath $package).Hash)"
} finally {
    $env:APPDATA = $previous
}
