@echo off
setlocal
rem Godot 4.7.2: run from any directory. Pass the absolute path to the console executable.
set "GODOT=%~1"
if "%GODOT%"=="" set "GODOT=godot"
set "GAME=%~dp0.."
echo [1/3] Import project resources in headless editor...
"%GODOT%" --headless --editor --path "%GAME%" --import
if errorlevel 1 exit /b 1
echo [2/3] Existing production headless smoke...
"%GODOT%" --headless --path "%GAME%" res://tests/smoke_runner.tscn
if errorlevel 1 exit /b 1
echo [3/3] Render production-world V16.1 viewpoints with the actual Godot renderer...
echo A working graphical display is required. Inspect log and images; exit code alone is not visual proof.
"%GODOT%" --path "%GAME%" res://world/rimlands_prototype.tscn -- --capture-v161-proofs
if errorlevel 1 exit /b 1
echo Runtime captures: %GAME%\godot_runtime_captures\v161_runtime_01.png through v161_runtime_05.png
echo Then launch the world normally, press F8 for views or walk from S01 to the north.
echo Verify movement, collision, camera, streaming, layering and existing R01/R05 routes manually.
echo Record adapter, driver, resolution, quality, frame times, FPS and memory on target hardware.
endlocal
