# Stop AeroSense Services

Write-Host "🛑 Stopping AeroSense Services..."

# Stop and remove containers
Write-Host "Stopping frontend container..."
podman stop aerosense-frontend 2>$null
podman rm aerosense-frontend 2>$null

Write-Host "Stopping backend container..."
podman stop aerosense-backend 2>$null
podman rm aerosense-backend 2>$null

# Optional: Remove network (uncomment if you want to clean up completely)
# Write-Host "Removing network..."
# podman network rm aerosense-network 2>$null

Write-Host ""
Write-Host "✅ AeroSense Services Stopped Successfully!"
Write-Host ""
Write-Host "Use '.\start-aerosense.ps1' to start services again"
Write-Host "Use 'podman ps -a' to verify containers are stopped"