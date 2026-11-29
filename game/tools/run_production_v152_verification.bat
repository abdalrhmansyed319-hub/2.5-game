@echo off
setlocal
REM ============================================================================
REM VERDANT SIGNAL — V15.2 PRODUCTION R05 BASALT STEPPE INTEGRATION
REM Windows Godot 4.7.2 Verification, Live Capture & Interactive Test Launcher
REM Target Hardware: Windows / Intel HD Graphics 3000 (GL Compatibility, 640x360)
REM ============================================================================
REM Usage:
REM   run_production_v152_verification.bat "C:\Path\To\Godot_v4.7.2-stable_win64.exe"
REM   (If omitted, expects godot on PATH.)

set "GODOT_EXE=%~1"
if "%GODOT_EXE%"=="" set "GODOT_EXE=godot"

set "GAME_DIR=%~dp0.."

echo ============================================================================
echo  VERDANT SIGNAL V15.2 — R05 Basalt Steppe Production Verification Suite
echo  - Redesigned Korrax Basalt-Stalker Apex Predators (12 anim states, 15 AI states)
echo  - Natural Geological Landmark: The Resonance Scar (zero advanced machinery)
echo  - Preserved Rift-Hound Scouts with Predator Avoidance
echo  - Continuous Rimlands NE Exit (1974, 466) -^> R05 Basalt Steppe Integration
echo ============================================================================
echo.

echo [1/3] Running headless Godot 4.7.2 smoke verification across all production regions...
"%GODOT_EXE%" --headless --path "%GAME_DIR%" res://tests/smoke_runner.tscn
if errorlevel 1 (
    echo [ERROR] Headless smoke runner reported failures! Review output above.
    exit /b 1
)

echo.
echo [2/3] Capturing genuine live 640x360 Godot 4.7.2 V15.2 R05 proofs and measuring real FPS...
"%GODOT_EXE%" --path "%GAME_DIR%" res://world/rimlands_prototype.tscn -- --capture-v152-proofs
if errorlevel 1 (
    echo [ERROR] Live V15.2 production capture failed!
    exit /b 1
)
echo Live captures saved to: %GAME_DIR%\godot_runtime_captures\

echo.
echo [3/3] Launching integrated VERDANT SIGNAL V15.2 at Rimlands NE Gateway (-^> R05 Basalt Steppe)...
echo Controls:
echo   WASD / Arrows : 4-Direction Movement (V13.0 Last-Pressed Priority)
echo   Shift         : Sprint / Evade Predator Lunge
echo   C / Ctrl      : Crouch Stealth (cuts predator vision by 46%% and silences footsteps)
echo   R             : Throw Basalt Pebble Lure (distracts nearby Korrax predators)
echo   F             : Field Acoustic Deterrent Burst (staggers / drives back / neutralizes predators)
echo   Q / RMB       : Acoustic Field Lens Scan   ^|  E : Field Sample   ^|  Tab / J : Field Journal
echo   F7            : Cycle R05 Landmarks (NE Bridge, Ravine, L08 Predator, Resonance Scar, R06 Overlook)
echo   1-8 / 9 / 0   : Warp Broken Shore / Living Forest / R05 Gateway
echo   L : Lighting Quality (Low/Med/High) ^| F3 : Telemetry ^| F4 : Collision + AI Vision Debug ^| F9 : Shot
"%GODOT_EXE%" --path "%GAME_DIR%" res://world/rimlands_prototype.tscn -- --r05-start
endlocal
