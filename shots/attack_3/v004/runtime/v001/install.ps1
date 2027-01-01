#requires -Version 7
[CmdletBinding()]
param([ValidateSet('Check','Install','Restore')][string]$Mode='Check',
      [string]$Game="${env:ProgramFiles(x86)}\Steam\steamapps\common\Slay the Spire 2")
$ErrorActionPreference='Stop'
$live=Join-Path $Game 'mods/Astra'
$files='Astra.pck','Astra.dll','Astra.json'
$package=Join-Path $PSScriptRoot 'dist/Astra-v0.1.7.zip'
$backup=Join-Path $PSScriptRoot 'backup/Astra-v0.1.6.zip'
$oldHashes=@{
    'Astra.dll'='9174A5CEF1AD0BDD716514EF2331C2F21D9ECC1C90F71DB3631ACC4406012856'
    'Astra.json'='106340C5579B6EC14908029400B7BF3C2A7047B4D01DEEBE886158C99300E245'
    'Astra.pck'='EF94318BBAF3B7A3AFFCF4A7F748548FED6D18F7CE0C7A9F191F23E9DF76CABA'
}
if ((Get-FileHash -LiteralPath $package).Hash -cne 'E8DC65F98304A40AF3A6F19B846925E001B564BD84575172E9309E5707F6D8D1') {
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
if ($Mode -eq 'Check') { Write-Output 'Verified upgrade from 0.1.6 to 0.1.7';return }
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
