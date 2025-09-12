@echo off
echo Starting Bus GPS Simulator for Angul, Odisha
echo ============================================

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    pause
    exit /b 1
)

REM Check if requirements are installed
echo Checking dependencies...
pip show requests >nul 2>&1
if errorlevel 1 (
    echo Installing requirements...
    pip install -r requirements.txt
)

echo.
echo Available startup options:
echo 1. Standard Simulation (3 hours real-time)
echo 2. Fast Test (30 minutes accelerated)
echo 3. Route Deviation Test (focused on alerts)
echo 4. Custom Configuration
echo.

set /p choice="Select option (1-4): "

if "%choice%"=="1" (
    echo Starting standard simulation...
    python simulate_gps_to_node.py
) else if "%choice%"=="2" (
    echo Starting fast test...
    python simulate_gps_to_node.py --config config_fast_test.json
) else if "%choice%"=="3" (
    echo Starting route deviation test...
    python simulate_gps_to_node.py --fast-forward --time-scale 20 --duration 1
) else if "%choice%"=="4" (
    set /p config_file="Enter config file path: "
    echo Starting with custom config...
    python simulate_gps_to_node.py --config "%config_file%"
) else (
    echo Invalid option selected
    pause
    exit /b 1
)

echo.
echo Simulation completed. Check logs/ directory for output files.
pause