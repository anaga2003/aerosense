@echo off
REM Quick start script for Airline Maintenance AI Dashboard
REM This script sets up the environment and launches the dashboard

echo.
echo ========================================
echo   Airline Maintenance AI Dashboard
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8 or later
    pause
    exit /b 1
)

echo Installing/updating dependencies...
pip install -r requirements.txt

if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Starting dashboard...
echo.
echo The dashboard will open in your web browser.
echo Use Ctrl+C to stop the server.
echo.

python main.py dashboard --share --debug

pause