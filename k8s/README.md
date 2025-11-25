# AeroSense Kubernetes Deployment# AeroSense Kubernetes Deployment Guide



This directory contains Kubernetes manifests for deploying the AeroSense application.## Overview

This directory contains Kubernetes manifests for deploying the AeroSense full-stack application to a Kubernetes cluster.

## Architecture

## Architecture

The AeroSense application consists of:- **Backend**: Flask API with ML models (Port 8004, NodePort 30004)

- **Frontend**: React application served via Nginx (Port 80)- **Frontend**: React + Nginx web application (Port 80, NodePort 30080)

- **Backend**: Flask API for flight delay predictions (Port 8004)- **Namespace**: `aerosense` for resource isolation

- **ConfigMap**: Environment configuration for both services- **Service Type**: NodePort for external access

- **Ingress**: HTTP routing and load balancing

## Files Description

## File Structure

### 1. `namespace-and-config.yaml`

```- Creates the `aerosense` namespace

k8s/- Defines ConfigMap with environment variables for both services

├── namespace.yaml              # Namespace definition- Contains backend configuration (Flask, Python, ML models)

├── configmap.yaml             # Environment configuration- Contains frontend configuration (Vite, React, API URLs)

├── backend-deployment.yaml    # Backend deployment & service

├── frontend-deployment.yaml   # Frontend deployment & service### 2. `backend-deployment.yaml`

├── ingress.yaml              # Ingress rules- Deploys Flask API backend with ML prediction models

├── deploy.yaml               # Combined deployment (all-in-one)- Image: `anaghaa699/aerosense-backend:latest`

└── README.md                 # This file- Resources: 512Mi-1Gi memory, 250m-500m CPU

```- Health checks on `/health` endpoint

- Volume mounts for logging

## Prerequisites

### 3. `backend-service.yaml`

1. **Kubernetes cluster** (v1.29+) with at least 2 worker nodes- NodePort service for backend API

2. **kubectl** installed and configured- Internal port: 8004, NodePort: 30004

3. **Docker images** pushed to registry:- Service name: `aerosense-backend` (for internal DNS)

   - `anaghaa699/aerosense-backend:latest`

   - `anaghaa699/aerosense-frontend:latest`### 4. `frontend-deployment.yaml`

4. **Nginx Ingress Controller** (if using ingress)- Deploys React frontend with Nginx

- Image: `anaghaa699/aerosense-frontend:latest`

## Quick Start- Resources: 256Mi-512Mi memory, 100m-250m CPU

- Health checks on root path `/`

### Option 1: Deploy All Resources at Once- Volume mounts for Nginx cache and logs



```powershell### 5. `frontend-service.yaml`

# Deploy everything- NodePort service for frontend web app

.\kubectl.exe apply -f k8s\deploy.yaml- Internal port: 80, NodePort: 30080

- Service name: `aerosense-frontend`

# Check deployment status

.\kubectl.exe get all -n aerosense## Deployment Instructions



# Watch pods until ready### Prerequisites

.\kubectl.exe get pods -n aerosense -w- Kubernetes cluster (1.20+)

```- kubectl configured to access your cluster

- Docker images pushed to registry

### Option 2: Deploy Step by Step

### Step 1: Apply Namespace and Configuration

```powershell```bash

# 1. Create namespacekubectl apply -f namespace-and-config.yaml

.\kubectl.exe apply -f k8s\namespace.yaml```



# 2. Create ConfigMap### Step 2: Deploy Backend

.\kubectl.exe apply -f k8s\configmap.yaml```bash

kubectl apply -f backend-deployment.yaml

# 3. Deploy backendkubectl apply -f backend-service.yaml

.\kubectl.exe apply -f k8s\backend-deployment.yaml```



# 4. Deploy frontend### Step 3: Deploy Frontend

.\kubectl.exe apply -f k8s\frontend-deployment.yaml```bash

kubectl apply -f frontend-deployment.yaml

# 5. Setup ingress (optional)kubectl apply -f frontend-service.yaml

.\kubectl.exe apply -f k8s\ingress.yaml```

```

### Step 4: Verify Deployment

## Configuration```bash

# Check namespace

### Environment Variables (ConfigMap)kubectl get namespaces



**Backend:**# Check pods

- `FLASK_ENV`: productionkubectl get pods -n aerosense

- `PYTHONPATH`: /app:/app/ml-models/flight_delay/src

- `MODEL_CACHE_SIZE`: 256# Check services

- `PREDICTION_TIMEOUT`: 30kubectl get services -n aerosense



**Frontend:**# Check deployment status

- `NODE_ENV`: productionkubectl get deployments -n aerosense

- `VITE_API_URL`: http://aerosense-backend:8004```

- `REACT_APP_VERSION`: 1.0.0

## Access Your Application

### Resource Allocation

### Local/Development Cluster

**Backend:**- **Frontend**: `http://<node-ip>:30080`

- Requests: 250m CPU, 512Mi memory- **Backend API**: `http://<node-ip>:30004`

- Limits: 500m CPU, 1Gi memory

- Replicas: 2### Cloud Cluster

- **Frontend**: `http://<external-node-ip>:30080`

**Frontend:**- **Backend API**: `http://<external-node-ip>:30004`

- Requests: 100m CPU, 256Mi memory

- Limits: 250m CPU, 512Mi memory## Configuration Details

- Replicas: 2

### Environment Variables

## Accessing the Application- `FLASK_ENV`: Production mode for Flask backend

- `PYTHONPATH`: Python module path including ML models

### 1. Via LoadBalancer (if supported)- `VITE_API_URL`: Frontend API endpoint (internal service name)

- `NODE_ENV`: Production mode for React frontend

```powershell- `MODEL_CACHE_SIZE`: ML model cache size (256MB)

# Get external IP- `PREDICTION_TIMEOUT`: API request timeout (30s)

.\kubectl.exe get service aerosense-frontend -n aerosense

### Resource Limits

# Access at: http://<EXTERNAL-IP>- **Backend**: Up to 1Gi memory, 500m CPU

```- **Frontend**: Up to 512Mi memory, 250m CPU



### 2. Via NodePort### Health Checks

- **Backend**: HTTP GET `/health` with startup/liveness/readiness probes

```powershell- **Frontend**: HTTP GET `/` with startup/liveness/readiness probes

# Get NodePort

.\kubectl.exe get service aerosense-frontend -n aerosense## Scaling and Updates



# Access at: http://<NODE-IP>:<NODE-PORT>### Scale Deployments

``````bash

# Scale backend

### 3. Via Port Forwarding (Development)kubectl scale deployment aerosense-backend --replicas=3 -n aerosense



```powershell# Scale frontend

# Forward frontendkubectl scale deployment aerosense-frontend --replicas=2 -n aerosense

.\kubectl.exe port-forward -n aerosense svc/aerosense-frontend 8080:80```



# Forward backend### Update Images

.\kubectl.exe port-forward -n aerosense svc/aerosense-backend 8004:8004```bash

# Update backend image

# Access frontend at: http://localhost:8080kubectl set image deployment/aerosense-backend backend=anaghaa699/aerosense-backend:v2.0 -n aerosense

# Access backend at: http://localhost:8004

```# Update frontend image

kubectl set image deployment/aerosense-frontend frontend=anaghaa699/aerosense-frontend:v2.0 -n aerosense

### 4. Via Ingress```



Add to your hosts file (`C:\Windows\System32\drivers\etc\hosts`):## Troubleshooting

```

<INGRESS-IP> aerosense.local### Check Pod Logs

``````bash

# Backend logs

Access at: http://aerosense.localkubectl logs -f deployment/aerosense-backend -n aerosense



## Monitoring# Frontend logs

kubectl logs -f deployment/aerosense-frontend -n aerosense

### Check Pod Status```



```powershell### Check Pod Status

# All pods```bash

.\kubectl.exe get pods -n aerosense# Describe pods

kubectl describe pods -n aerosense

# Specific pod details

.\kubectl.exe describe pod <POD-NAME> -n aerosense# Check events

kubectl get events -n aerosense --sort-by='.lastTimestamp'

# Pod logs```

.\kubectl.exe logs <POD-NAME> -n aerosense

### Port Forwarding (Alternative Access)

# Follow logs```bash

.\kubectl.exe logs -f <POD-NAME> -n aerosense# Forward backend port

```kubectl port-forward service/aerosense-backend 8004:8004 -n aerosense



### Check Services# Forward frontend port

kubectl port-forward service/aerosense-frontend 3000:80 -n aerosense

```powershell```

# List services

.\kubectl.exe get svc -n aerosense## Security Considerations

- Uses dedicated namespace for isolation

# Service details- Resource limits prevent resource exhaustion

.\kubectl.exe describe svc aerosense-backend -n aerosense- Health checks ensure service reliability

```- Session affinity for consistent user experience



### Health Checks## Next Steps

- Set up Ingress for production domains

```powershell- Configure SSL/TLS certificates

# Backend health- Implement monitoring and logging

.\kubectl.exe exec -n aerosense deployment/aerosense-backend -- curl -f http://localhost:8004/health- Set up CI/CD pipeline for automated deployments

# Frontend health (inside cluster)
.\kubectl.exe exec -n aerosense deployment/aerosense-frontend -- curl -f http://localhost:80/
```

## Troubleshooting

### Pods Not Starting

```powershell
# Check pod events
.\kubectl.exe describe pod <POD-NAME> -n aerosense

# Check logs
.\kubectl.exe logs <POD-NAME> -n aerosense --previous

# Check image pull issues
.\kubectl.exe get events -n aerosense --sort-by='.lastTimestamp'
```

### Backend Issues

```powershell
# Check backend logs
.\kubectl.exe logs -n aerosense -l component=backend

# Test backend health
.\kubectl.exe port-forward -n aerosense svc/aerosense-backend 8004:8004
# Then open: http://localhost:8004/health
```

### Frontend Issues

```powershell
# Check frontend logs
.\kubectl.exe logs -n aerosense -l component=frontend

# Check nginx config
.\kubectl.exe exec -n aerosense deployment/aerosense-frontend -- cat /etc/nginx/conf.d/default.conf
```

### Configuration Issues

```powershell
# View ConfigMap
.\kubectl.exe get configmap aerosense-config -n aerosense -o yaml

# Update ConfigMap
.\kubectl.exe edit configmap aerosense-config -n aerosense

# Restart pods to pick up changes
.\kubectl.exe rollout restart deployment/aerosense-backend -n aerosense
.\kubectl.exe rollout restart deployment/aerosense-frontend -n aerosense
```

## Scaling

### Manual Scaling

```powershell
# Scale backend
.\kubectl.exe scale deployment aerosense-backend -n aerosense --replicas=3

# Scale frontend
.\kubectl.exe scale deployment aerosense-frontend -n aerosense --replicas=3
```

### Horizontal Pod Autoscaling (HPA)

```powershell
# Create HPA for backend
.\kubectl.exe autoscale deployment aerosense-backend -n aerosense --cpu-percent=70 --min=2 --max=5

# Create HPA for frontend
.\kubectl.exe autoscale deployment aerosense-frontend -n aerosense --cpu-percent=70 --min=2 --max=5

# Check HPA status
.\kubectl.exe get hpa -n aerosense
```

## Updates & Rollbacks

### Rolling Update

```powershell
# Update image
.\kubectl.exe set image deployment/aerosense-backend -n aerosense backend=anaghaa699/aerosense-backend:v2.0

# Check rollout status
.\kubectl.exe rollout status deployment/aerosense-backend -n aerosense
```

### Rollback

```powershell
# View rollout history
.\kubectl.exe rollout history deployment/aerosense-backend -n aerosense

# Rollback to previous version
.\kubectl.exe rollout undo deployment/aerosense-backend -n aerosense

# Rollback to specific revision
.\kubectl.exe rollout undo deployment/aerosense-backend -n aerosense --to-revision=2
```

## Cleanup

### Remove All Resources

```powershell
# Delete all aerosense resources
.\kubectl.exe delete namespace aerosense

# Or delete using manifest
.\kubectl.exe delete -f k8s\deploy.yaml
```

### Remove Specific Components

```powershell
# Delete frontend only
.\kubectl.exe delete -f k8s\frontend-deployment.yaml

# Delete backend only
.\kubectl.exe delete -f k8s\backend-deployment.yaml
```

## Production Considerations

1. **Secrets Management**: Use Kubernetes Secrets for sensitive data
2. **Persistent Storage**: Add PersistentVolumes if needed
3. **Network Policies**: Implement network policies for security
4. **Resource Quotas**: Set namespace resource quotas
5. **Monitoring**: Integrate with Prometheus/Grafana
6. **Logging**: Setup centralized logging (ELK/Loki)
7. **Backup**: Regular backup of deployments and data
8. **SSL/TLS**: Configure TLS certificates for ingress
9. **Image Tags**: Use specific version tags instead of `latest`
10. **Resource Limits**: Fine-tune based on actual usage

## Support

For issues or questions:
- Check pod logs: `.\kubectl.exe logs -n aerosense <POD-NAME>`
- Check events: `.\kubectl.exe get events -n aerosense`
- Describe resources: `.\kubectl.exe describe <RESOURCE-TYPE> <NAME> -n aerosense`
