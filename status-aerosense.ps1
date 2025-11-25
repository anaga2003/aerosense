# AeroSense Status and Management

Write-Host "📊 AeroSense Container Status" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check container status
$containers = podman ps -a --filter name=aerosense --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
if ($containers) {
    Write-Host $containers
} else {
    Write-Host "No AeroSense containers found" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🌐 Service Endpoints" -ForegroundColor Green
Write-Host "===================" -ForegroundColor Green
Write-Host "Frontend Dashboard: http://localhost:5173"
Write-Host "Backend API:        http://localhost:8004"
Write-Host "Health Check:       http://localhost:8004/health"
Write-Host ""

# Check if services are responding
Write-Host "🔍 Health Check Results" -ForegroundColor Magenta
Write-Host "=======================" -ForegroundColor Magenta

try {
    $healthResponse = Invoke-WebRequest -Uri "http://localhost:8004/health" -TimeoutSec 5 -ErrorAction SilentlyContinue
    if ($healthResponse.StatusCode -eq 200) {
        Write-Host "✅ Backend API: HEALTHY" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Backend API: NOT RESPONDING" -ForegroundColor Red
}

try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:5173" -TimeoutSec 5 -ErrorAction SilentlyContinue
    if ($frontendResponse.StatusCode -eq 200) {
        Write-Host "✅ Frontend: HEALTHY" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Frontend: NOT RESPONDING" -ForegroundColor Red
}

Write-Host ""
Write-Host "📋 Management Commands" -ForegroundColor Blue
Write-Host "======================" -ForegroundColor Blue
Write-Host "Start Services:  .\start-aerosense.ps1"
Write-Host "Stop Services:   .\stop-aerosense.ps1"
Write-Host "View Logs:       podman logs aerosense-backend"
Write-Host "                 podman logs aerosense-frontend"
Write-Host "Container Shell: podman exec -it aerosense-backend /bin/bash"