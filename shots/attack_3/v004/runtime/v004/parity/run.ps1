#requires -Version 7.0
[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
$work=(New-Item -ItemType Directory -Force -Path "$PSScriptRoot/obj/reference").FullName
$old=(Resolve-Path -LiteralPath "$PSScriptRoot/../../v002").Path
$new=(Resolve-Path -LiteralPath "$PSScriptRoot/..").Path
foreach ($name in 'phase_map.json','die_map.json') {
    if ((Get-FileHash "$old/tests/$name").Hash -ne (Get-FileHash "$new/tests/$name").Hash) {
        throw "Timing maps differ: $name"
    }
    Write-Output "$name $((Get-FileHash "$old/tests/$name").Hash) identical"
}
# Put an otherwise untouched copy of 0.1.8 in a separate namespace inside the test executable.
foreach($name in 'AstraDirector.cs','UppercutClock.cs','CastClock.cs') {
    $text=Get-Content -Raw -LiteralPath "$old/src/$name"
    if([regex]::Matches($text,'namespace Astra;').Count -ne 1){throw "Unexpected old namespace in $name"}
    $text.Replace('namespace Astra;','namespace Legacy;') | Set-Content -LiteralPath "$work/$name" -NoNewline -Encoding utf8NoBOM
    Write-Output "$name $((Get-FileHash "$old/src/$name").Hash) -> $((Get-FileHash "$new/src/$name").Hash)"
}
$paths=@{ DOTNET_CLI_HOME=$work; DOTNET_CLI_TELEMETRY_OPTOUT='1'; DOTNET_GENERATE_ASPNET_CERTIFICATE='false'
          DOTNET_ADD_GLOBAL_TOOLS_TO_PATH='0'; DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE='1'
          DOTNET_NOLOGO='1'; NUGET_PACKAGES=$work; TMP=$work; TEMP=$work }
$previous=@{}
try {
    foreach($key in $paths.Keys) {
        $previous[$key]=[Environment]::GetEnvironmentVariable($key,'Process')
        [Environment]::SetEnvironmentVariable($key,$paths[$key],'Process')
    }
    dotnet --version
    dotnet build "$PSScriptRoot/Parity.csproj" -c Release --nologo -v:q "-p:RestoreSources=$work" -p:UseSharedCompilation=false
    if($LASTEXITCODE){throw 'Parity build failed'}
    dotnet "$PSScriptRoot/bin/Release/net9.0/Parity.dll"
    if($LASTEXITCODE){throw 'Parity test failed'}
} finally {
    foreach($key in $previous.Keys){ [Environment]::SetEnvironmentVariable($key,$previous[$key],'Process') }
}
