# AeroSense Podman Deployment Guide

## 🎯 Overview
Your AeroSense application is now running with Podman containers! This is a containerized real-time flight dashboard that provides live flight updates and predicts delays using machine learning.

## 🚀 Services Running

### Backend Service (Flask API + ML)
- **Container**: `aerosense-backend`
- **Image**: `anaghaa699/aerosense-backend:latest`
- **Port**: `8004` (Host) → `8004` (Container)
- **Health Check**: http://localhost:8004/health
- **Features**: Flight delay prediction ML models, API endpoints

### Frontend Service (React + Nginx)
- **Container**: `aerosense-frontend`
- **Image**: `anaghaa699/aerosense-frontend:latest`
- **Port**: `5173` (Host) → `80` (Container)
- **URL**: http://localhost:5173
- **Features**: Real-time dashboard, flight data visualization

## 🌐 Access Your Application

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend Dashboard** | http://localhost:5173 | Main web interface |
| **Backend API** | http://localhost:8004 | REST API endpoints |
| **Health Check** | http://localhost:8004/health | Service status |

## 📋 Management Commands

### Quick Status Check
```powershell
.\status-aerosense.ps1
```

### Start Services
```powershell
.\start-aerosense.ps1
```

### Stop Services
```powershell
.\stop-aerosense.ps1
```

### Manual Container Management
```powershell
# View running containers
podman ps

# Check all containers (including stopped)
podman ps -a

# View logs
podman logs aerosense-backend
podman logs aerosense-frontend

# Access container shell
podman exec -it aerosense-backend /bin/bash

# Restart a service
podman restart aerosense-backend
podman restart aerosense-frontend
```

## 🔧 Configuration

### Environment Variables
**Backend:**
- `FLASK_ENV=production`
- `PYTHONPATH=/app`
- `MODEL_CACHE_SIZE=256`
- `PREDICTION_TIMEOUT=30`

**Frontend:**
- `VITE_API_URL=http://aerosense-backend:8004`
- `NODE_ENV=production`

### Network
- **Network Name**: `aerosense-network`
- **Type**: Bridge network for inter-container communication
- **Internal DNS**: Services can communicate using container names

## 🐛 Troubleshooting

### Service Not Responding
```powershell
# Check container status
podman ps -a

# View recent logs
podman logs --tail 50 aerosense-backend
podman logs --tail 50 aerosense-frontend

# Restart problematic service
podman restart aerosense-backend
```

### Port Conflicts
```powershell
# Check what's using the ports
netstat -ano | findstr 8004
netstat -ano | findstr 5173

# Use different ports if needed
podman run -d --name aerosense-backend -p 8005:8004 ...
```

### Container Won't Start
```powershell
# Remove and recreate
podman rm -f aerosense-backend aerosense-frontend
.\start-aerosense.ps1
```

## 🔄 Updates and Maintenance

### Update Images
```powershell
# Pull latest images
podman pull anaghaa699/aerosense-backend:latest
podman pull anaghaa699/aerosense-frontend:latest

# Restart with new images
.\stop-aerosense.ps1
.\start-aerosense.ps1
```

### Resource Monitoring
```powershell
# Check container resource usage
podman stats

# View container details
podman inspect aerosense-backend
podman inspect aerosense-frontend
```

## 💾 Data and Persistence

### Logs
- Container logs are available via `podman logs <container>`
- For persistent logging, add volume mounts:
```powershell
-v C:\aerosense\logs:/var/log
```

### Configuration
- Current setup uses environment variables
- For persistent config, mount configuration files:
```powershell
-v C:\aerosense\config:/app/config
```

## 🔐 Security Notes

- Services run in isolated containers
- Network communication is restricted to `aerosense-network`
- Only specified ports (5173, 8004) are exposed to host
- Production environment variables are set

## 🎉 Success!

Your AeroSense application is now successfully running with Podman! 

- ✅ Backend API serving ML predictions on port 8004
- ✅ Frontend dashboard running on port 5173
- ✅ Containers networked for internal communication
- ✅ Health checks and monitoring configured
- ✅ Management scripts ready for easy control

Visit http://localhost:5173 to access your real-time flight dashboard with ML-powered delay predictions!