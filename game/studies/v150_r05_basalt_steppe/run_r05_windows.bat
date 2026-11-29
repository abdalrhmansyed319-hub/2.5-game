@echo off
setlocal EnableDelayedExpansion
title Verdant Signal V15.0 — R05 Basalt Steppe (Standalone Playable Prototype)

echo ===========================================================================
echo  VERDANT SIGNAL V15.0 — R05 BASALT STEPPE (Steppe of Wind-Carved Basalt)
echo  Standalone Playable Vertical Slice (Isolated from Production Rimlands)
echo  Target: Godot 4.7.2 ^| GL Compatibility ^| Intel HD Graphics 3000 (1366x768)
echo ===========================================================================
echo.

set "PROJECT_DIR=%~dp0"
set "GODOT_EXE="

REM Check explicit GODOT_BIN env var or common Windows install paths
if defined GODOT_BIN if exist "%GODOT_BIN%" set "GODOT_EXE=%GODOT_BIN%"
if not defined GODOT_EXE (
    for %%G in (
        "%~dp0..\..\..\..\Godot_v4.7.2-stable_win64.exe"
        "C:\Godot\Godot_v4.7.2-stable_win64.exe"
        "C:\Program Files\Godot\Godot_v4.7.2-stable_win64.exe"
        "%USERPROFILE%\Downloads\Godot_v4.7.2-stable_win64.exe"
        "%USERPROFILE%\Desktop\Godot_v4.7.2-stable_win64.exe"
    ) do (
        if not defined GODOT_EXE if exist %%~G set "GODOT_EXE=%%~G"
    )
)
if not defined GODOT_EXE (
    for /f "delims=" %%I in ('where godot godot4 2^>nul') do (
        if not defined GODOT_EXE set "GODOT_EXE=%%I"
    )
)

if not defined GODOT_EXE (
    echo [ERROR] Godot 4.7.2 executable not found automatically.
    echo Please set GODOT_BIN or drag your Godot_v4.7.2-stable_win64.exe onto this script,
    echo or run: set GODOT_BIN=C:\path\to\Godot_v4.7.2-stable_win64.exe
    pause
    exit /b 1
)

echo [INFO] Found Godot: "%GODOT_EXE%"
echo [INFO] Project Dir: "%PROJECT_DIR%"
echo.
echo Usage options:
echo   run_r05_windows.bat                  - Play in Medium (Balanced) preset
echo   run_r05_windows.bat --low            - Play in Low (Intel HD 3000 Conservative) preset
echo   run_r05_windows.bat --no-shaders     - Force zero-shader driver fallback mode
echo   run_r05_windows.bat --capture-proofs - Capture live Godot 4.7.2 proof screenshots
echo.
echo In-Game Controls:
echo   WASD / Arrows : Move Mara (4-dir last-pressed)    Shift : Run     C : Crouch
echo   Q             : Acoustic Field Lens Pulse         E / Space : Inspect Landmark
echo   1..9, 0       : Teleport to all 10 R05 Zones      F3 : Toggle Low / Medium
echo   F4            : Toggle Collision Debug Overlay    F5 : Toggle Telemetry HUD
echo.

"%GODOT_EXE%" --rendering-driver opengl3 --path "%PROJECT_DIR%" -- %*
set "EXIT_CODE=%ERRORLEVEL%"

if "%EXIT_CODE%" NEQ "0" (
    echo.
    echo [WARN] Godot exited with code %EXIT_CODE%.
    echo Tip: If your Intel HD 3000 OpenGL driver rejects shaders, retry with:
    echo   run_r05_windows.bat --low --no-shaders
    pause
)
exit /b %EXIT_CODE%
