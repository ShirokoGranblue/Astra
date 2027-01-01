#requires -Version 7
[CmdletBinding()]
param([ValidateSet('Check','Install','Restore')][string]$Mode='Check',
      [string]$Game="${env:ProgramFiles(x86)}\Steam\steamapps\common\Slay the Spire 2")
$ErrorActionPreference='Stop'
$live=Join-Path $Game 'mods/Astra'
$files='Astra.pck','Astra.dll','Astra.json'
$package=Join-Path $PSScriptRoot 'dist/Astra-v0.1.5.zip'
$backup=Join-Path $PSScriptRoot 'backup/Astra-v0.1.4.zip'
$oldHashes=@{
    'Astra.dll'='97D7D7CED813A1A666B1303F23F45DFBEF08A556EEC5DF8DCDF79DE1907E5D19'
    'Astra.json'='DFBC6F4BFA6270A70D87AAA23B0DC882BCEADA19C258D3A8B2B908BDE81BA026'
    'Astra.pck'='8BBE60FBEA90EED3860130FF1BD6705BD836FDDF0CF9E6B76DBB41F32781F2C5'
}
if ((Get-FileHash -LiteralPath $package).Hash -cne '61A484D974386F33196E9989CF3A632779218CA9098F0135146400B7880B636A') {
    throw 'Release ZIP mismatch'
}
function Get-AstraPackage([string]$path) {
    $archive=[IO.Compression.ZipFile]::OpenRead($path)
    try {
        if ($archive.Entries.Count -ne 3) {throw 'Unexpected files in archive'}
        $data=@{}
        foreach($name in $files) {
            $entry=$archive.GetEntry("Astra/$name")
            if (!$entry -or $entry.Length -gt 70MB) {throw "Invalid $name"}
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
if ($Mode -eq 'Check') { Write-Output 'Verified upgrade from 0.1.4 to 0.1.5';return }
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
