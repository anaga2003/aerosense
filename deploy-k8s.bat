@echo off
REM AeroSense Kubernetes Quick Deploy Script for Windows

echo 🚀 Deploying AeroSense to Kubernetes...

REM Check if kubectl is available
kubectl version --client >nul 2>&1
if errorlevel 1 (
    echo ❌ kubectl is not installed or not in PATH
    exit /b 1
)

REM Check cluster connection
kubectl cluster-info >nul 2>&1
if errorlevel 1 (
    echo ❌ Cannot connect to Kubernetes cluster
    echo Please configure kubectl to connect to your cluster
    exit /b 1
)

echo ✅ Connected to Kubernetes cluster

REM Deploy the application
echo 📦 Deploying AeroSense application...
kubectl apply -f k8s-deployment.yaml

REM Wait for deployments to be ready
echo ⏳ Waiting for deployments to be ready...
kubectl wait --for=condition=available --timeout=300s deployment/aerosense-backend -n aerosense
kubectl wait --for=condition=available --timeout=300s deployment/aerosense-frontend -n aerosense

echo ✅ Deployments are ready!

REM Show status
echo 📊 Current status:
kubectl get pods -n aerosense
echo.
kubectl get services -n aerosense

echo.
echo 🌐 Access your application:
echo 🔗 LoadBalancer: Check 'kubectl get services -n aerosense' for EXTERNAL-IP
echo 🔗 NodePort: http://NODE_IP:30080 (get NODE_IP from 'kubectl get nodes -o wide')

echo.
echo 🎉 AeroSense is now running in Kubernetes!
echo 📝 Use 'kubectl get all -n aerosense' to check all resources

pause