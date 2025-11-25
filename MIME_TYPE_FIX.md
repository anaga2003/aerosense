# Fix for MIME Type Issues - AeroSense Frontend

## Problem
The application shows a white screen with console errors:
- "Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of text/html"
- Static assets (JS/CSS) are being served as HTML instead of their proper MIME types

## Root Cause
The Nginx configuration has nested location blocks which causes static assets to be caught by the SPA routing rule and served as `index.html`.

## Solution

### Option 1: Rebuild with Fixed Dockerfile (Recommended)

1. Use the new `Dockerfile.fixed` which has the correct Nginx configuration
2. Build and push the new image:

```powershell
cd aerosense-frontend
podman build -f Dockerfile.fixed -t anaghaa699/aerosense-frontend:v3 .
podman push anaghaa699/aerosense-frontend:v3
```

3. Update the deployment:

```powershell
.\kubectl.exe set image deployment/aerosense-frontend -n nikita-aimlapp frontend=anaghaa699/aerosense-frontend:v3
```

### Option 2: Quick Fix - Update Nginx Config in Running Pod

Create this nginx configuration file locally as `nginx-spa-fixed.conf`:

```nginx
upstream backend {
    server aerosense-backend:8004;
}

server {
    listen 5173;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    gzip on;
    gzip_vary on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript;

    # IMPORTANT: Static assets MUST be handled BEFORE the catch-all location
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot|json)$ {
        try_files $uri =404;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /assets/ {
        try_files $uri =404;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /api/ {
        proxy_pass http://backend/;
        proxy_set_header Host $host;
    }

    location /frontend-health {
        return 200 "OK";
        add_header Content-Type text/plain;
    }

    # SPA routing - MUST be last
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Then apply it:

```powershell
# Get pod name
$POD = $(.\kubectl.exe get pods -n nikita-aimlapp -l component=frontend -o jsonpath='{.items[0].metadata.name}')

# Copy the fixed config (remove BOM)
Get-Content nginx-spa-fixed.conf | Out-File -Encoding ASCII -NoNewline nginx-temp.conf
.\kubectl.exe cp nginx-temp.conf nikita-aimlapp/$POD:/etc/nginx/conf.d/default.conf

# Test the config
.\kubectl.exe exec -n nikita-aimlapp $POD -- nginx -t

# Restart nginx
.\kubectl.exe exec -n nikita-aimlapp $POD -- nginx -s reload
```

### Option 3: Use Existing aerosense Namespace

The `aerosense` namespace already has a working deployment. You can use that instead:

```powershell
# Access via
http://aerosense.local
# Or check the ingress
.\kubectl.exe get ingress -n aerosense
```

## Key Configuration Changes

The fixed Nginx config moves static asset handling OUTSIDE the SPA catch-all location:

**BEFORE (Broken):**
```nginx
location / {
    try_files $uri $uri/ /index.html;
    
    location ~* \.(js|css)$ {  # <-- WRONG: Nested location
        ...
    }
}
```

**AFTER (Fixed):**
```nginx
location ~* \.(js|css)$ {  # <-- CORRECT: Separate location at server level
    try_files $uri =404;
    ...
}

location / {  # <-- SPA routing comes LAST
    try_files $uri $uri/ /index.html;
}
```

## Verification

After applying the fix, check:

1. Clear browser cache (Ctrl+Shift+R)
2. Open browser console - should see no MIME type errors
3. Check Network tab - JS/CSS files should have correct MIME types:
   - `.js` files → `application/javascript`
   - `.css` files → `text/css`

## Additional Notes

- The `try_files $uri =404` ensures files are served directly or return 404 (not index.html)
- Location block order matters in Nginx - most specific first, catch-all last
- The `/assets/` location ensures the assets folder is never caught by SPA routing
