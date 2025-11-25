# Multi-stage Dockerfile for AeroSense Frontend
# Stage 1: Build the React application
FROM node:18-alpine AS build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with retry logic for SSL issues
RUN npm config set registry https://registry.npmjs.org/ && \
    npm config set strict-ssl false && \
    npm ci

# Copy source code (excluding node_modules to avoid platform conflicts)
COPY src/ ./src/
COPY public/ ./public/
COPY index.html ./
COPY vite.config.js ./
COPY tailwind.config.js ./
COPY postcss.config.js ./
COPY .env.docker ./.env

# Build the application for production
RUN npm run build

# Stage 2: Production image with Nginx
FROM nginx:alpine AS production

# Install curl for health checks
RUN apk add --no-cache curl

# Copy built application from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Create Nginx configuration for SPA and API proxy
RUN cat > /etc/nginx/conf.d/default.conf <<'EOF'
upstream backend {
    server aerosense-backend:8004;
}

server {
    listen 5173;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Enable compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Handle React Router (SPA routing)
    location / {
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Proxy API requests to backend
    location /api/ {
        proxy_pass http://backend/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Handle CORS
        proxy_set_header Access-Control-Allow-Origin *;
        proxy_set_header Access-Control-Allow-Methods "GET, POST, OPTIONS";
        proxy_set_header Access-Control-Allow-Headers "DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range";
        
        # Timeout settings
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://backend/health;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Frontend health check
    location /frontend-health {
        access_log off;
        return 200 "Frontend is healthy\n";
        add_header Content-Type text/plain;
    }
}
EOF

# Create custom entrypoint script
RUN cat > /docker-entrypoint.sh <<'EOF'
#!/bin/sh
set -e

echo "Starting AeroSense Frontend..."
echo "API Backend URL: ${VITE_API_URL:-aerosense-backend:8004}"

# Wait for backend to be ready (optional)
if [ "${WAIT_FOR_BACKEND}" = "true" ]; then
    echo "Waiting for backend to be ready..."
    timeout=60
    while [ $timeout -gt 0 ]; do
        if curl -f http://aerosense-backend:8004/health >/dev/null 2>&1; then
            echo "Backend is ready!"
            break
        fi
        echo "Backend not ready, waiting... ($timeout seconds left)"
        sleep 2
        timeout=$((timeout-2))
    done
    
    if [ $timeout -le 0 ]; then
        echo "Warning: Backend not ready after 60 seconds, starting anyway..."
    fi
fi

# Start Nginx
echo "Starting Nginx on port 5173..."
exec nginx -g "daemon off;"
EOF

RUN chmod +x /docker-entrypoint.sh

# Expose port 5173 (matching your requirement)
EXPOSE 5173

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:5173/frontend-health || exit 1

# Set environment variables for runtime
ENV VITE_API_URL=http://aerosense-backend:8004
ENV WAIT_FOR_BACKEND=false

# Start the application
CMD ["nginx", "-g", "daemon off;"]