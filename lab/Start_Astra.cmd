@echo off
setlocal
set "ROOT=%~dp0."
set "WORK=%~dp0..\output\godot_pilot_v001"
set "BIN=%WORK%\editor\Godot_v4.5.1-stable_mono_win64\Godot_v4.5.1-stable_mono_win64"
if not exist "%BIN%.exe" (
    echo Godot 4.5.1 .NET is missing. Run tools\godot_pilot_v001\prepare.ps1 from the project root.
    pause
    exit /b 1
)
set "APPDATA=%WORK%\profile"
if not exist "%APPDATA%" mkdir "%APPDATA%"
if not exist "%ROOT%\.godot\imported\*.ctex" (
    "%BIN%_console.exe" --headless --path "%ROOT%" --import --log-file "%WORK%\startup_import.log"
    if errorlevel 1 goto failed
)
if not exist "%ROOT%\mods\Astra\AstraFrames.tres" (
    "%BIN%_console.exe" --headless --path "%ROOT%" --script res://build_frames.gd --log-file "%WORK%\startup_build.log"
    if errorlevel 1 goto failed
)
if /i "%~1"=="--check" (
    "%BIN%_console.exe" --path "%ROOT%" --headless --quit-after 10 --log-file "%WORK%\launch_test.log"
    if errorlevel 1 exit /b 1
    exit /b 0
)
start "Astra" "%BIN%.exe" --path "%ROOT%" --audio-driver Dummy --log-file "%WORK%\player.log"
exit /b 0
:failed
echo Astra preview could not start. See logs in "%WORK%".
pause
exit /b 1
