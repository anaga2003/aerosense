# AeroSense Docker Deployment Guide

This guide explains how to run the AeroSense application using Docker.

## 🐳 Quick Start

### Option 1: All-in-One Container (Recommended)
Run the complete application on port 5173:

```bash
# Build and run the application
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

The application will be available at: http://localhost:5173

### Option 2: Separate Services
Run frontend and backend as separate containers:

```bash
# Run backend only
docker-compose --profile backend-only up aerosense-backend

# Run frontend only (for development)
docker-compose --profile frontend-only up aerosense-frontend
```

## 📋 Prerequisites

- Docker installed and running
- Docker Compose v3.8 or higher
- At least 4GB RAM available for Docker
- Ports 5173, 8004, and 3000 available

## 🏗️ Build Options

### Production Build (All-in-One)
```bash
# Build the production image
docker build -t aerosense:latest .

# Run the container
docker run -p 5173:5173 aerosense:latest
```

### Backend Only
```bash
# Build backend service
docker build -f Dockerfile.backend -t aerosense-backend:latest .

# Run backend
docker run -p 8004:8004 aerosense-backend:latest
```

### Frontend Only (Development)
```bash
# Build frontend service
cd aerosense-frontend
docker build -f Dockerfile.frontend -t aerosense-frontend:latest .

# Run frontend
docker run -p 3000:3000 aerosense-frontend:latest
```

## 🌐 Service Endpoints

| Service | URL | Description |
|---------|-----|-------------|
| **Main App** | http://localhost:5173 | Complete AeroSense application |
| **API Health** | http://localhost:5173/health | Backend health check |
| **Direct API** | http://localhost:8004 | Direct backend access |
| **Frontend Dev** | http://localhost:3000 | Development frontend only |

## 🔧 Configuration

### Environment Variables

You can customize the deployment using environment variables:

```bash
# In docker-compose.yml or as environment variables
NODE_ENV=production          # Frontend environment
FLASK_ENV=production        # Backend environment
PYTHONPATH=/app:/app/ml-models/flight_delay/src  # Python module path
VITE_API_URL=http://localhost:8004  # Frontend API endpoint
```

### Port Configuration

To change the default port from 5173:

```bash
# Change port mapping in docker-compose.yml
ports:
  - "8080:5173"  # Now accessible at http://localhost:8080
```

## 🏥 Health Checks

All services include health checks:

```bash
# Check container health
docker ps
# Look for "(healthy)" status

# Manual health check
curl http://localhost:5173/health
curl http://localhost:8004/health
```

## 📊 Monitoring and Logs

### View Logs
```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs aerosense-app

# Follow logs in real-time
docker-compose logs -f
```

### Resource Usage
```bash
# Check resource usage
docker stats

# Inspect container details
docker inspect aerosense_aerosense-app_1
```

## 🛠️ Development Workflow

### For Frontend Development
```bash
# Run backend in Docker, frontend locally
docker-compose --profile backend-only up -d aerosense-backend

# Then run frontend locally
cd aerosense-frontend
npm run dev
```

### For Backend Development
```bash
# Run frontend in Docker, backend locally
docker-compose --profile frontend-only up -d aerosense-frontend

# Then run backend locally
cd backend
python flask_api.py
```

## 🚀 Production Deployment

### Docker Swarm
```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml aerosense
```

### Kubernetes
```bash
# Generate Kubernetes manifests
docker-compose config > aerosense-k8s.yml

# Apply to cluster
kubectl apply -f aerosense-k8s.yml
```

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Find process using port
   lsof -i :5173
   # Or change port in docker-compose.yml
   ```

2. **Build Fails - Large Files**
   ```bash
   # Ensure .dockerignore excludes large CSV files
   # Build with no cache
   docker-compose build --no-cache
   ```

3. **Backend Can't Load Models**
   ```bash
   # Check if model files exist
   docker exec -it aerosense_aerosense-app_1 ls -la /app/ml-models/flight_delay/models/
   
   # Check Python path
   docker exec -it aerosense_aerosense-app_1 echo $PYTHONPATH
   ```

4. **Frontend Can't Reach Backend**
   ```bash
   # Check API endpoint configuration
   curl http://localhost:5173/api/health
   
   # Check nginx proxy configuration
   docker exec -it aerosense_aerosense-app_1 cat /etc/nginx/sites-available/default
   ```

### Debug Mode

Run containers with debug information:

```bash
# Run with verbose logging
FLASK_DEBUG=1 docker-compose up

# Access container shell
docker exec -it aerosense_aerosense-app_1 /bin/bash
```

## 📦 Image Optimization

The Docker images are optimized for production:

- **Multi-stage builds** reduce final image size
- **Alpine Linux** base images where possible
- **Non-root users** for security
- **Health checks** for reliability
- **.dockerignore** excludes unnecessary files

## 🔒 Security Considerations

- Containers run as non-root users
- No sensitive data in images
- Health checks prevent unhealthy containers
- Network isolation between services
- Regular base image updates recommended

## 📝 Next Steps

1. **Set up CI/CD** pipeline for automated builds
2. **Configure monitoring** with Prometheus/Grafana
3. **Add database** for persistent data storage
4. **Implement load balancing** for high availability
5. **Set up log aggregation** with ELK stack

## 🆘 Support

If you encounter issues:

1. Check the logs: `docker-compose logs`
2. Verify health checks: `curl http://localhost:5173/health`
3. Ensure all required ports are available
4. Check Docker system resources: `docker system df`

---

**Happy containerizing! 🚀**