# AeroSense Frontend v2 - Build and Push Script
# This script builds the frontend image and pushes it to Docker Hub

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   AeroSense Frontend v2 - Build & Push" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Change to frontend directory
Set-Location -Path "c:\Users\AnaghaK\Desktop\aerosense\aerosense-frontend"

# Step 1: Build the image
Write-Host "[1/3] Building frontend image..." -ForegroundColor Yellow
podman build -f Dockerfile -t anaghaa699/aerosense-frontend:v2 -t anaghaa699/aerosense-frontend:latest .

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed!" -ForegroundColor Red
    exit 1
}

Write-Host "âťť Build successful!" -ForegroundColor Green
Write-Host ""

# Step 2: Tag the image
Write-Host "[2/3] Tagging image..." -ForegroundColor Yellow
podman tag anaghaa699/aerosense-frontend:v2 anaghaa699/aerosense-frontend:latest

# Step 3: Push to Docker Hub
Write-Host "[3/3] Pushing to Docker Hub..." -ForegroundColor Yellow
Write-Host "  - Pushing v2 tag..." -ForegroundColor Gray
podman push anaghaa699/aerosense-frontend:v2

if ($LASTEXITCODE -ne 0) {
    Write-Host "Push v2 failed!" -ForegroundColor Red
    exit 1
}

Write-Host "  - Pushing latest tag..." -ForegroundColor Gray
podman push anaghaa699/aerosense-frontend:latest

if ($LASTEXITCODE -ne 0) {
    Write-Host "Push latest failed!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "   âťť Successfully built and pushed!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "Images pushed:" -ForegroundColor Cyan
Write-Host "  - anaghaa699/aerosense-frontend:v2" -ForegroundColor White
Write-Host "  - anaghaa699/aerosense-frontend:latest" -ForegroundColor White
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Update Kubernetes deployment" -ForegroundColor White
Write-Host "  2. Run: kubectl rollout restart deployment/aerosense-frontend -n nikita-aimlapp" -ForegroundColor White
