#!/bin/bash
# AeroSense Kubernetes Quick Deploy Script

echo "🚀 Deploying AeroSense to Kubernetes..."

# Check if kubectl is available
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl is not installed or not in PATH"
    exit 1
fi

# Check cluster connection
if ! kubectl cluster-info &> /dev/null; then
    echo "❌ Cannot connect to Kubernetes cluster"
    echo "Please configure kubectl to connect to your cluster"
    exit 1
fi

echo "✅ Connected to Kubernetes cluster"

# Deploy the application
echo "📦 Deploying AeroSense application..."
kubectl apply -f k8s-deployment.yaml

# Wait for deployments to be ready
echo "⏳ Waiting for deployments to be ready..."
kubectl wait --for=condition=available --timeout=300s deployment/aerosense-backend -n aerosense
kubectl wait --for=condition=available --timeout=300s deployment/aerosense-frontend -n aerosense

echo "✅ Deployments are ready!"

# Show status
echo "📊 Current status:"
kubectl get pods -n aerosense
echo ""
kubectl get services -n aerosense

echo ""
echo "🌐 Access your application:"

# Check for LoadBalancer
LB_IP=$(kubectl get service aerosense-frontend-loadbalancer -n aerosense -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>/dev/null)
if [ ! -z "$LB_IP" ]; then
    echo "🔗 LoadBalancer: http://$LB_IP"
fi

# Show NodePort info
NODE_IP=$(kubectl get nodes -o jsonpath='{.items[0].status.addresses[?(@.type=="ExternalIP")].address}' 2>/dev/null)
if [ -z "$NODE_IP" ]; then
    NODE_IP=$(kubectl get nodes -o jsonpath='{.items[0].status.addresses[?(@.type=="InternalIP")].address}' 2>/dev/null)
fi

if [ ! -z "$NODE_IP" ]; then
    echo "🔗 NodePort: http://$NODE_IP:30080"
fi

echo ""
echo "🎉 AeroSense is now running in Kubernetes!"
echo "📝 Use 'kubectl get all -n aerosense' to check all resources"