#requires -Version 7.0
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$work = (New-Item -ItemType Directory -Force -Path (Join-Path $PSScriptRoot 'obj/build-env')).FullName
$paths = @{ DOTNET_CLI_HOME=$work; DOTNET_CLI_TELEMETRY_OPTOUT='1'; DOTNET_GENERATE_ASPNET_CERTIFICATE='false'
            DOTNET_ADD_GLOBAL_TOOLS_TO_PATH='0'; DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE='1'
            DOTNET_NOLOGO='1'; NUGET_PACKAGES=$work; TMP=$work; TEMP=$work }
$previous = @{}
try {
    foreach ($key in $paths.Keys) {
        $previous[$key] = [Environment]::GetEnvironmentVariable($key, 'Process')
        [Environment]::SetEnvironmentVariable($key,$paths[$key],'Process')
    }
    dotnet build (Join-Path $PSScriptRoot 'Timing.csproj') -c Release --nologo "-p:RestoreSources=$work" -p:UseSharedCompilation=false
    if ($LASTEXITCODE -ne 0) { throw 'Timing build failed' }
    dotnet (Join-Path $PSScriptRoot 'bin/Release/net9.0/Timing.dll')
    if ($LASTEXITCODE -ne 0) { throw 'Timing tests failed' }
} finally {
    foreach ($key in $previous.Keys) {
        [Environment]::SetEnvironmentVariable($key,$previous[$key],'Process')
    }
}
