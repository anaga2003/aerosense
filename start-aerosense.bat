@echo off
REM AeroSense Docker Quick Start Script for Windows

echo 🚀 AeroSense Docker Deployment Script
echo ======================================

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not running. Please start Docker and try again.
    exit /b 1
)
echo ✅ Docker is running

REM Handle command line arguments
if "%1"=="dev" goto development
if "%1"=="development" goto development
if "%1"=="test" goto test
if "%1"=="logs" goto logs
if "%1"=="stop" goto stop
if "%1"=="restart" goto restart

:production
echo 🏗️  Building and starting AeroSense in production mode...

REM Stop existing containers
docker-compose down >nul 2>&1

REM Build and start services
docker-compose up --build -d

echo ⏳ Waiting for services to be healthy...
timeout /t 30 /nobreak >nul

echo.
echo 🎉 AeroSense is now running!
echo 📱 Frontend: http://localhost:5173
echo 🔧 Backend API: http://localhost:8004
echo ❤️  Health Check: http://localhost:5173/frontend-health
echo.
echo 📋 Available commands:
echo   docker-compose logs -f              # View logs
echo   docker-compose ps                   # Check status
echo   docker-compose down                 # Stop services
echo   docker-compose restart              # Restart services
goto end

:development
echo 🔧 Starting AeroSense in development mode...

REM Stop existing containers
docker-compose -f docker-compose.dev.yml down >nul 2>&1

REM Build and start development services
docker-compose -f docker-compose.dev.yml up --build -d

echo ⏳ Waiting for development services...
timeout /t 15 /nobreak >nul

echo.
echo 🎉 AeroSense Development Environment is running!
echo 📱 Frontend (Hot Reload): http://localhost:5173
echo 🔧 Backend API: http://localhost:8004
echo.
echo 📋 Development commands:
echo   docker-compose -f docker-compose.dev.yml logs -f    # View logs
echo   docker-compose -f docker-compose.dev.yml down       # Stop services
goto end

:test
echo 🧪 Testing AeroSense deployment...

REM Test backend health
curl -f http://localhost:8004/health >nul 2>&1
if errorlevel 1 (
    echo ❌ Backend health check failed
    goto end
)
echo ✅ Backend health check passed

REM Test frontend health
curl -f http://localhost:5173/frontend-health >nul 2>&1
if errorlevel 1 (
    echo ❌ Frontend health check failed
    goto end
)
echo ✅ Frontend health check passed

echo 🤖 Testing ML prediction API...
REM Test API prediction with PowerShell
powershell -Command "$body = @{crs_dep_time=800; day_of_week=1; month=12; distance=1200; origin='JFK'; dest='LAX'; op_unique_carrier='AA'} | ConvertTo-Json; try { $response = Invoke-RestMethod -Uri http://localhost:8004/predict/flight-delay -Method POST -Body $body -ContentType 'application/json'; if ($response.delay_probability -ne $null) { Write-Host '✅ ML prediction API working'; Write-Host '📊 Sample delay probability:' $response.delay_probability } else { Write-Host '❌ ML prediction API failed' } } catch { Write-Host '❌ ML prediction API failed:' $_.Exception.Message }"

echo.
echo 🎉 Testing complete!
goto end

:logs
echo 📋 Showing AeroSense logs...
docker-compose logs -f
goto end

:stop
echo 🛑 Stopping AeroSense services...
docker-compose down
docker-compose -f docker-compose.dev.yml down >nul 2>&1
echo ✅ All services stopped
goto end

:restart
echo 🔄 Restarting AeroSense services...
call :stop
timeout /t 3 /nobreak >nul
call :production
goto end

:help
echo Usage: %0 [prod^|dev^|test^|logs^|stop^|restart]
echo.
echo Commands:
echo   prod        - Start in production mode (default)
echo   dev         - Start in development mode with hot reload
echo   test        - Test the deployed application
echo   logs        - Show application logs
echo   stop        - Stop all services
echo   restart     - Restart all services
echo.
echo Examples:
echo   %0 prod     # Start production deployment
echo   %0 dev      # Start development environment
echo   %0 test     # Test if everything is working
goto end

:end
if "%1"=="" call :production