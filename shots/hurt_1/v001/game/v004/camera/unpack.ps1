param([Parameter(Mandatory)][ValidatePattern('^[a-z0-9_]+$')][string]$Take)
$ErrorActionPreference='Stop'
$dir="$PSScriptRoot/../.local/$Take/AstraHurtTrial04/natural"
$table=Import-Csv "$dir/frames.csv"
$inputFile=[IO.BinaryReader]::new([IO.File]::OpenRead("$dir/frames.brpack"))
try {
    $outputFile=[IO.File]::Open("$dir/capture.rgba",[IO.FileMode]::CreateNew)
    try {
        foreach ($row in $table){
            $size=$inputFile.ReadInt32()
            if ($size -lt 1 -or $size -gt 4096000){throw 'Invalid frame size'}
            $block=[IO.MemoryStream]::new($inputFile.ReadBytes($size))
            $stream=[IO.Compression.BrotliStream]::new($block,[IO.Compression.CompressionMode]::Decompress)
            try {$stream.CopyTo($outputFile)} finally {$stream.Dispose();$block.Dispose()}
            if ($outputFile.Position -ne 3686400L*([int]$row.index+1)){throw 'Inconsistent frame boundaries'}
        }
        if ($inputFile.BaseStream.Position -ne $inputFile.BaseStream.Length){throw 'Unmapped frames'}
        "Decoded $($table.Count) original viewport samples"
    } finally {$outputFile.Dispose()}
} finally {$inputFile.Dispose()}
