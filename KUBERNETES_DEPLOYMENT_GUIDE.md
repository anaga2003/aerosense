# 🚀 AeroSense Kubernetes Deployment Guide

## 📋 **Overview**
Your AeroSense application will be deployed with:
- **Backend**: `anaghaa699/aerosense-backend:latest`
- **Frontend**: `anaghaa699/aerosense-frontend:latest`
- **Namespace**: `aerosense`
- **High Availability**: 2+ replicas per service

## 🎯 **Access Options Explained**

### **Option 1: LoadBalancer** ⭐ **EASIEST**
```bash
# Best for: Cloud providers (AWS, GCP, Azure)
# Access: External IP assigned automatically
# Cost: Higher (cloud load balancer costs)
```

### **Option 2: NodePort** ⭐ **UNIVERSAL**
```bash
# Best for: Any Kubernetes cluster, on-premise
# Access: http://NODE_IP:30080
# Cost: Free
```

### **Option 3: Ingress** ⭐ **PRODUCTION**
```bash
# Best for: Production with custom domains
# Access: http://your-domain.com
# Features: SSL, path routing, advanced features
```

## 🚀 **Quick Deployment Commands**

### **Step 1: Deploy the Application**
```bash
# Deploy everything
kubectl apply -f k8s-deployment.yaml

# Optional: Deploy ingress (for Option 3)
kubectl apply -f k8s-ingress.yaml
```

### **Step 2: Check Deployment Status**
```bash
# Check pods
kubectl get pods -n aerosense

# Check services
kubectl get services -n aerosense

# Check deployments
kubectl get deployments -n aerosense
```

### **Step 3: Access Your Application**

#### **Option 1: LoadBalancer Access**
```bash
# Get external IP
kubectl get service aerosense-frontend-loadbalancer -n aerosense

# Access application
# http://EXTERNAL_IP
```

#### **Option 2: NodePort Access**
```bash
# Get node IP
kubectl get nodes -o wide

# Access application
# http://NODE_IP:30080
```

#### **Option 3: Ingress Access**
```bash
# Get ingress info
kubectl get ingress -n aerosense

# Access application
# http://aerosense.yourdomain.com
```

## 🔧 **Configuration Details**

### **Resources Allocated:**
- **Backend Pods**: 256Mi-512Mi RAM, 200m-500m CPU
- **Frontend Pods**: 128Mi-256Mi RAM, 100m-300m CPU
- **Auto-scaling**: 2-10 backend pods, 2-8 frontend pods

### **Health Checks:**
- **Backend**: `/health` endpoint monitoring
- **Frontend**: Root path `/` monitoring
- **Probes**: Liveness and readiness checks configured

### **Networking:**
- **Backend Service**: `aerosense-backend-service:8004` (ClusterIP)
- **Frontend Service**: Multiple options available
- **Internal Communication**: Backend accessible from frontend

## 🌐 **Service Access Comparison**

| Service Type | External Access | Setup Complexity | Cost | Best For |
|--------------|----------------|------------------|------|----------|
| **LoadBalancer** | ✅ Automatic | 🟢 Easy | 💰 Higher | Cloud deployments |
| **NodePort** | ✅ Manual | 🟡 Medium | 🟢 Free | Any cluster |
| **Ingress** | ✅ Domain-based | 🔴 Advanced | 🟡 Medium | Production apps |

## 📝 **Step-by-Step Deployment**

### **1. Prepare Your Cluster**
```bash
# Ensure kubectl is configured
kubectl cluster-info

# Create namespace (already in manifest)
kubectl create namespace aerosense
```

### **2. Deploy Backend First**
```bash
# Deploy backend deployment and service
kubectl apply -f k8s-deployment.yaml

# Wait for backend to be ready
kubectl wait --for=condition=available --timeout=300s deployment/aerosense-backend -n aerosense
```

### **3. Deploy Frontend**
```bash
# Frontend deployment is in the same file
# Check if both are running
kubectl get pods -n aerosense
```

### **4. Choose Your Access Method**

#### **For Cloud Clusters (Recommended):**
```bash
# Use LoadBalancer - automatic external IP
kubectl get service aerosense-frontend-loadbalancer -n aerosense

# Wait for EXTERNAL-IP to appear
kubectl get service aerosense-frontend-loadbalancer -n aerosense -w
```

#### **For Any Cluster:**
```bash
# Use NodePort - access via any node IP
kubectl get nodes -o wide
# Access: http://NODE_IP:30080
```

#### **For Production (Advanced):**
```bash
# Setup Ingress Controller first (if not already installed)
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.1/deploy/static/provider/cloud/deploy.yaml

# Deploy ingress
kubectl apply -f k8s-ingress.yaml

# Get ingress IP
kubectl get ingress -n aerosense
```

## 🧪 **Testing Your Deployment**

### **Test Backend Health:**
```bash
# Port forward to test backend
kubectl port-forward -n aerosense svc/aerosense-backend-service 8004:8004

# Test in another terminal
curl http://localhost:8004/health
```

### **Test Frontend:**
```bash
# Port forward to test frontend  
kubectl port-forward -n aerosense svc/aerosense-frontend-service 8080:80

# Open browser: http://localhost:8080
```

### **Test ML Prediction:**
```bash
# Test prediction API
curl -X POST http://localhost:8004/predict/flight-delay \
  -H "Content-Type: application/json" \
  -d '{"crs_dep_time":800,"day_of_week":1,"month":12,"distance":1200,"origin":"JFK","dest":"LAX","op_unique_carrier":"AA"}'
```

## 🔍 **Monitoring Commands**

```bash
# View all resources
kubectl get all -n aerosense

# View pod logs
kubectl logs -f deployment/aerosense-backend -n aerosense
kubectl logs -f deployment/aerosense-frontend -n aerosense

# Describe pods for troubleshooting
kubectl describe pods -n aerosense

# Check events
kubectl get events -n aerosense --sort-by='.lastTimestamp'
```

## 🛠️ **Troubleshooting**

### **Common Issues:**

1. **Pods not starting:**
   ```bash
   kubectl describe pod <pod-name> -n aerosense
   ```

2. **Can't access externally:**
   ```bash
   # Check service type and external IP
   kubectl get services -n aerosense
   ```

3. **Backend not reachable from frontend:**
   ```bash
   # Check if backend service is running
   kubectl get endpoints -n aerosense
   ```

4. **Images not pulling:**
   ```bash
   # Check if images exist on Docker Hub
   docker pull anaghaa699/aerosense-backend:latest
   docker pull anaghaa699/aerosense-frontend:latest
   ```

## 🎉 **Expected Results**

After successful deployment, you should see:

```bash
$ kubectl get pods -n aerosense
NAME                                 READY   STATUS    RESTARTS   AGE
aerosense-backend-xxx-xxx           1/1     Running   0          2m
aerosense-backend-xxx-yyy           1/1     Running   0          2m
aerosense-frontend-xxx-xxx          1/1     Running   0          2m
aerosense-frontend-xxx-yyy          1/1     Running   0          2m

$ kubectl get services -n aerosense
NAME                                TYPE           EXTERNAL-IP      PORT(S)
aerosense-backend-service          ClusterIP      10.96.xxx.xxx    8004/TCP
aerosense-frontend-loadbalancer    LoadBalancer   34.xxx.xxx.xxx   80:32000/TCP
aerosense-frontend-nodeport        NodePort       10.96.xxx.xxx    80:30080/TCP
```

## 🚀 **Quick Start Command Summary**

```bash
# 1. Deploy everything
kubectl apply -f k8s-deployment.yaml

# 2. Check status
kubectl get pods -n aerosense

# 3. Get access URL
kubectl get services -n aerosense

# 4. Access your app!
# LoadBalancer: http://EXTERNAL_IP
# NodePort: http://NODE_IP:30080
```

Your AeroSense application is now running in Kubernetes with high availability and auto-scaling! 🎉