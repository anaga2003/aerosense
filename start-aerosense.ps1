# AeroSense Podman Management Scripts

## Start AeroSense Services
$networkName = "aerosense-network"

# Create network if it doesn't exist
try {
    podman network inspect $networkName | Out-Null
    Write-Host "Network $networkName already exists"
} catch {
    Write-Host "Creating network $networkName"
    podman network create $networkName
}

# Start Backend
Write-Host "Starting AeroSense Backend..."
podman run -d --name aerosense-backend `
    --network $networkName `
    -p 8004:8004 `
    -e FLASK_ENV=production `
    -e PYTHONPATH=/app `
    -e MODEL_CACHE_SIZE=256 `
    -e PREDICTION_TIMEOUT=30 `
    --health-cmd="python -c 'import requests; requests.get(\"http://localhost:8004/health\")'" `
    --health-interval=30s `
    anaghaa699/aerosense-backend:latest

# Wait for backend to be ready
Write-Host "Waiting for backend to be ready..."
Start-Sleep -Seconds 10

# Start Frontend
Write-Host "Starting AeroSense Frontend..."
podman run -d --name aerosense-frontend `
    --network $networkName `
    -p 5173:80 `
    -e VITE_API_URL=http://aerosense-backend:8004 `
    -e NODE_ENV=production `
    --entrypoint="" `
    anaghaa699/aerosense-frontend:latest `
    nginx -g "daemon off;"

Write-Host ""
Write-Host "🚀 AeroSense Services Started Successfully!"
Write-Host ""
Write-Host "📊 Frontend Dashboard: http://localhost:5173"
Write-Host "🔧 Backend API: http://localhost:8004"
Write-Host "💚 Health Check: http://localhost:8004/health"
Write-Host ""
Write-Host "Use 'podman ps' to check container status"
Write-Host "Use '.\stop-aerosense.ps1' to stop all services"