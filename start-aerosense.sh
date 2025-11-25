#!/bin/bash
# AeroSense Docker Quick Start Script

set -e

echo "🚀 AeroSense Docker Deployment Script"
echo "======================================"

# Function to check if Docker is running
check_docker() {
    if ! docker info >/dev/null 2>&1; then
        echo "❌ Docker is not running. Please start Docker and try again."
        exit 1
    fi
    echo "✅ Docker is running"
}

# Function to build and start services
start_production() {
    echo "🏗️  Building and starting AeroSense in production mode..."
    
    # Stop existing containers
    docker-compose down 2>/dev/null || true
    
    # Build and start services
    docker-compose up --build -d
    
    echo "⏳ Waiting for services to be healthy..."
    
    # Wait for backend
    timeout=60
    while [ $timeout -gt 0 ]; do
        if docker-compose exec -T aerosense-backend curl -f http://localhost:8004/health >/dev/null 2>&1; then
            echo "✅ Backend is healthy!"
            break
        fi
        sleep 2
        timeout=$((timeout-2))
    done
    
    # Wait for frontend
    timeout=60
    while [ $timeout -gt 0 ]; do
        if curl -f http://localhost:5173/frontend-health >/dev/null 2>&1; then
            echo "✅ Frontend is healthy!"
            break
        fi
        sleep 2
        timeout=$((timeout-2))
    done
    
    echo ""
    echo "🎉 AeroSense is now running!"
    echo "📱 Frontend: http://localhost:5173"
    echo "🔧 Backend API: http://localhost:8004"
    echo "❤️  Health Check: http://localhost:5173/frontend-health"
    echo ""
    echo "📋 Available commands:"
    echo "  docker-compose logs -f              # View logs"
    echo "  docker-compose ps                   # Check status"  
    echo "  docker-compose down                 # Stop services"
    echo "  docker-compose restart              # Restart services"
}

# Function to start development mode
start_development() {
    echo "🔧 Starting AeroSense in development mode..."
    
    # Stop existing containers
    docker-compose -f docker-compose.dev.yml down 2>/dev/null || true
    
    # Build and start development services
    docker-compose -f docker-compose.dev.yml up --build -d
    
    echo "⏳ Waiting for development services..."
    sleep 10
    
    echo ""
    echo "🎉 AeroSense Development Environment is running!"
    echo "📱 Frontend (Hot Reload): http://localhost:5173"
    echo "🔧 Backend API: http://localhost:8004"
    echo ""
    echo "📋 Development commands:"
    echo "  docker-compose -f docker-compose.dev.yml logs -f    # View logs"
    echo "  docker-compose -f docker-compose.dev.yml down       # Stop services"
}

# Function to test the deployment
test_deployment() {
    echo "🧪 Testing AeroSense deployment..."
    
    # Test backend health
    if curl -f http://localhost:8004/health >/dev/null 2>&1; then
        echo "✅ Backend health check passed"
    else
        echo "❌ Backend health check failed"
        return 1
    fi
    
    # Test frontend health
    if curl -f http://localhost:5173/frontend-health >/dev/null 2>&1; then
        echo "✅ Frontend health check passed"
    else
        echo "❌ Frontend health check failed"
        return 1
    fi
    
    # Test API prediction
    echo "🤖 Testing ML prediction API..."
    response=$(curl -s -X POST http://localhost:8004/predict/flight-delay \
        -H "Content-Type: application/json" \
        -d '{"crs_dep_time":800,"day_of_week":1,"month":12,"distance":1200,"origin":"JFK","dest":"LAX","op_unique_carrier":"AA"}')
    
    if echo "$response" | grep -q "delay_probability"; then
        echo "✅ ML prediction API working"
        echo "📊 Sample prediction: $(echo "$response" | grep -o '"delay_probability":[0-9.]*' | head -1)"
    else
        echo "❌ ML prediction API failed"
        return 1
    fi
    
    echo ""
    echo "🎉 All tests passed! AeroSense is working correctly."
}

# Function to show logs
show_logs() {
    echo "📋 Showing AeroSense logs..."
    docker-compose logs -f
}

# Function to stop services
stop_services() {
    echo "🛑 Stopping AeroSense services..."
    docker-compose down
    docker-compose -f docker-compose.dev.yml down 2>/dev/null || true
    echo "✅ All services stopped"
}

# Main menu
case "${1:-}" in
    "prod"|"production")
        check_docker
        start_production
        ;;
    "dev"|"development")
        check_docker
        start_development
        ;;
    "test")
        test_deployment
        ;;
    "logs")
        show_logs
        ;;
    "stop")
        stop_services
        ;;
    "restart")
        stop_services
        sleep 2
        start_production
        ;;
    *)
        echo "Usage: $0 [prod|dev|test|logs|stop|restart]"
        echo ""
        echo "Commands:"
        echo "  prod        - Start in production mode (default)"
        echo "  dev         - Start in development mode with hot reload"
        echo "  test        - Test the deployed application"
        echo "  logs        - Show application logs"
        echo "  stop        - Stop all services"
        echo "  restart     - Restart all services"
        echo ""
        echo "Examples:"
        echo "  $0 prod     # Start production deployment"
        echo "  $0 dev      # Start development environment"
        echo "  $0 test     # Test if everything is working"
        echo ""
        
        # Default to production if no argument
        if [ $# -eq 0 ]; then
            check_docker
            start_production
        fi
        ;;
esac