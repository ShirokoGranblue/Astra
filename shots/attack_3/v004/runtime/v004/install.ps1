#requires -Version 7
[CmdletBinding()]
param([ValidateSet('Check','Install','Restore')][string]$Mode='Check',
      [string]$Game="${env:ProgramFiles(x86)}\Steam\steamapps\common\Slay the Spire 2")
$ErrorActionPreference='Stop'
$live=Join-Path $Game 'mods/Astra'
$files='Astra.pck','Astra.dll','Astra.json'
$package=Join-Path $PSScriptRoot 'dist/Astra-v0.1.9.zip'
$backup=Join-Path $PSScriptRoot 'backup/Astra-v0.1.8.zip'
$oldHashes=@{
    'Astra.dll'='1E3F415F46A6597D618E5307907980B5A02DB646041B3B013D434602E0CB248B'
    'Astra.json'='737A1D29E14053C58F3C4F2B3493412EC01668745C61DE20F3E0663E650E9280'
    'Astra.pck'='6FAE615CCBF2607F88CB9EFA3EFE6F0869E5BC3A089B8AD83F4EB688262A987C'
}
if ((Get-FileHash -LiteralPath $package).Hash -cne '77465A0C1E9A097E2F0C019BCA8427D4D4296DBEC7D7F8B1D1EDDA3268C66BF3') {
    throw 'Release ZIP mismatch'
}
function Get-AstraPackage([string]$path) {
    $archive=[IO.Compression.ZipFile]::OpenRead($path)
    try {
        if ($archive.Entries.Count -ne 3) {throw 'Unexpected files in archive'}
        $data=@{}
        foreach($name in $files) {
            $entry=$archive.GetEntry("Astra/$name")
            if (!$entry -or $entry.Length -gt 80MB) {throw "Invalid $name"}
            $stream=$entry.Open()
            $buffer=[IO.MemoryStream]::new()
            try { $stream.CopyTo($buffer); $bytes=$buffer.ToArray() }
            finally { $stream.Dispose(); $buffer.Dispose() }
            $data[$name]=@{Bytes=$bytes;Hash=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($bytes))}
        }
        return $data
    } finally { $archive.Dispose() }
}
function Confirm-AstraLive($expected) {
    foreach($folder in $Game,"$Game/mods",$live){
        if ((Get-Item -LiteralPath $folder).LinkType) {throw "Redirected directory $folder"}
    }
    if ((((Get-ChildItem -LiteralPath $live -Force).Name | Sort-Object) -join ',') -cne 'Astra.dll,Astra.json,Astra.pck') {
        throw 'Unexpected contents in mods/Astra'
    }
    foreach($name in $files){
        $target=Join-Path $live $name
        if ((Get-Item -LiteralPath $target).LinkType -or (Get-FileHash -LiteralPath $target).Hash -cne $expected[$name]) {
            throw "Local $name differs from the expected release"
        }
    }
}
$new=Get-AstraPackage $package
$newHashes=@{}
foreach($name in $files){ $newHashes[$name]=$new[$name].Hash }
$restore=$Mode -eq 'Restore'
$expected=if($restore){$newHashes}else{$oldHashes}
Confirm-AstraLive $expected
if ($Mode -eq 'Check') { Write-Output 'Verified upgrade from 0.1.8 to 0.1.9';return }
if (Get-Process -Name SlayTheSpire2 -ErrorAction SilentlyContinue) { throw 'Game running' }
if (!$restore -and !(Test-Path -LiteralPath $backup)) {
    New-Item -ItemType Directory -Path (Split-Path -Parent $backup) -Force | Out-Null
    $archive=[IO.Compression.ZipFile]::Open($backup,[IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach($name in $files) {
            [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,"$live/$name","Astra/$name",[IO.Compression.CompressionLevel]::Fastest) | Out-Null
        }
    } finally { $archive.Dispose() }
}
$old=Get-AstraPackage $backup
foreach($name in $files){ if($old[$name].Hash -cne $oldHashes[$name]){throw 'Backup mismatch'} }
$before,$after,$afterHashes=$old,$new,$newHashes
if($restore){ $before,$after,$afterHashes=$new,$old,$oldHashes }
Confirm-AstraLive $expected
if (Get-Process -Name SlayTheSpire2 -ErrorAction SilentlyContinue) { throw 'Game running' }
$written=[Collections.Generic.List[string]]::new()
try {
    foreach($name in $files){
        $target=Join-Path $live $name
        if ((Get-FileHash -LiteralPath $target).Hash -cne $expected[$name]) {throw "Concurrent update $name"}
        if ($expected[$name] -ceq $afterHashes[$name]) { continue }
        $written.Add($name)
        [IO.File]::WriteAllBytes($target,$after[$name].Bytes)
    }
    Confirm-AstraLive $afterHashes
} catch {
    foreach($name in $written){[IO.File]::WriteAllBytes((Join-Path $live $name),$before[$name].Bytes)}
    Confirm-AstraLive $expected
    throw
}
Write-Output "$Mode verified"
foreach ($name in $files){Write-Output "$($afterHashes[$name])  $name"}
