# Multi-stage Dockerfile for AeroSense Application
# This Dockerfile builds both frontend and backend in a single container

# Stage 1: Build Frontend
FROM node:18-alpine AS frontend-builder

WORKDIR /app/frontend

# Copy frontend package files
COPY aerosense-frontend/package*.json ./
RUN npm ci

# Copy frontend source code
COPY aerosense-frontend/ ./

# Build frontend for production
RUN npm run build

# Stage 2: Build Backend Dependencies
FROM python:3.11-slim AS backend-builder

WORKDIR /app

# Install system dependencies and certificates
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    ca-certificates \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Update certificates and configure pip for SSL issues
RUN update-ca-certificates
RUN pip install --upgrade pip setuptools wheel

# Copy backend requirements
COPY ml-models/flight_delay/requirements.txt ./requirements.txt

# Install Python dependencies with SSL workaround and optimizations
RUN pip install --no-cache-dir \
    --trusted-host pypi.org \
    --trusted-host pypi.python.org \
    --trusted-host files.pythonhosted.org \
    --timeout 120 \
    --retries 3 \
    -r requirements.txt

# Stage 3: Production Image
FROM python:3.11-slim AS production

WORKDIR /app

# Install system dependencies for production
RUN apt-get update && apt-get install -y \
    nginx \
    supervisor \
    && rm -rf /var/lib/apt/lists/*

# Copy Python dependencies from builder stage
COPY --from=backend-builder /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY --from=backend-builder /usr/local/bin /usr/local/bin

# Copy built frontend from frontend-builder stage
COPY --from=frontend-builder /app/frontend/dist /var/www/html

# Copy backend application
COPY backend/ ./backend/
COPY ml-models/ ./ml-models/

# Copy additional files
COPY package.json ./
COPY README.md ./

# Create nginx configuration
RUN cat > /etc/nginx/sites-available/default <<EOF
server {
    listen 5173;
    server_name localhost;
    root /var/www/html;
    index index.html;

    # Frontend static files
    location / {
        try_files \$uri \$uri/ /index.html;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires "0";
    }

    # API proxy to backend
    location /api/ {
        proxy_pass http://localhost:8004/;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://localhost:8004/health;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}
EOF

# Create supervisor configuration
RUN cat > /etc/supervisor/conf.d/supervisord.conf <<EOF
[supervisord]
nodaemon=true
user=root

[program:nginx]
command=nginx -g "daemon off;"
autostart=true
autorestart=true
stdout_logfile=/var/log/nginx/access.log
stderr_logfile=/var/log/nginx/error.log

[program:flask-api]
command=python /app/backend/flask_api.py
directory=/app
autostart=true
autorestart=true
stdout_logfile=/var/log/flask.log
stderr_logfile=/var/log/flask.log
environment=PYTHONPATH="/app:/app/ml-models/flight_delay/src"
EOF

# Create startup script
RUN cat > /app/start.sh <<EOF
#!/bin/bash
set -e

echo "Starting AeroSense Application..."

# Create log directories
mkdir -p /var/log/nginx

# Start supervisor (which manages nginx and flask)
exec supervisord -c /etc/supervisor/conf.d/supervisord.conf
EOF

RUN chmod +x /app/start.sh

# Expose port 5173 (matching your requirement)
EXPOSE 5173

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:5173/health || exit 1

# Start the application
CMD ["/app/start.sh"]