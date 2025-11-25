# AeroSense - AI-Powered Aviation Management Platform

AeroSense is a comprehensive aviation management platform that leverages machine learning to predict flight delays and provide real-time operational insights for airlines and aviation stakeholders.

## 🚀 Features

- **Flight Delay Prediction**: ML-powered predictions with 79.1% accuracy
- **Real-time Dashboard**: Live monitoring of flight operations
- **Risk Assessment**: Comprehensive analysis of delay risk factors
- **Performance Analytics**: Airport, route, and carrier performance metrics
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## 🏗️ Architecture

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Flask API with ML model integration
- **ML Models**: Random Forest Classifier/Regressor
- **Data Processing**: Pandas, NumPy, Scikit-learn

## 🐳 Quick Start with Docker (Recommended)

The easiest way to run AeroSense is using Docker:

```bash
# Clone the repository
git clone https://github.com/anaga2003/aerosense.git
cd aerosense

# Build and run with Docker Compose
docker-compose up --build

# Access the application
# Frontend: http://localhost:5173
# API: http://localhost:5173/api/
```

For detailed Docker instructions, see [DOCKER_README.md](DOCKER_README.md).

## 🛠️ Local Development Setup

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- Git

### Frontend Setup

```bash
# Navigate to frontend directory
cd aerosense-frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Runs on http://localhost:5173
```

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r ../ml-models/flight_delay/requirements.txt

# Start Flask API
python flask_api.py
# Runs on http://localhost:8004
```

### ML Models Setup

```bash
# Navigate to ML models directory
cd ml-models/flight_delay/src

# Train models (optional - pre-trained models included)
python train_sample_models.py

# Test predictions
python improved_prediction_service.py
```

## 📁 Project Structure

```
aerosense/
├── aerosense-frontend/          # React frontend application
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/              # Page components
│   │   ├── hooks/              # Custom React hooks
│   │   └── data/               # Data integration layer
│   ├── public/                 # Static assets
│   └── package.json            # Frontend dependencies
├── backend/                    # Flask API server
│   ├── flask_api.py           # Main API server
│   └── flight_delay_api.py    # Alternative FastAPI server
├── ml-models/                  # Machine learning components
│   └── flight_delay/
│       ├── src/               # ML source code
│       ├── models/            # Trained model files
│       └── data/              # Training data (excluded from Git)
├── Dockerfile                 # Production Docker image
├── docker-compose.yml         # Multi-service Docker setup
└── README.md                  # This file
```

## 🎯 API Endpoints

| Endpoint | Method | Description |
|----------|---------|-------------|
| `/health` | GET | Health check |
| `/predict/flight-delay` | POST | Predict single flight delay |
| `/analytics/airport-performance/{code}` | GET | Airport performance metrics |
| `/analytics/route-performance` | GET | Route performance analysis |
| `/analytics/carrier-performance/{code}` | GET | Carrier performance data |

### Example API Usage

```bash
# Health check
curl http://localhost:8004/health

# Predict flight delay
curl -X POST http://localhost:8004/predict/flight-delay \
  -H "Content-Type: application/json" \
  -d '{
    "crs_dep_time": 800,
    "day_of_week": 1,
    "month": 12,
    "distance": 1200,
    "origin": "JFK",
    "dest": "LAX",
    "op_unique_carrier": "AA"
  }'
```

## 🧠 Machine Learning Models

- **Classification Model**: Predicts delay probability (Binary: On-time vs Delayed)
- **Regression Model**: Predicts delay duration in minutes
- **Feature Engineering**: Temporal patterns, route characteristics, carrier performance
- **Model Performance**: 79.1% accuracy on test dataset

### Key Features Used:
- Departure time patterns
- Day of week and seasonal trends
- Route distance and duration
- Airport and carrier performance
- Weather season indicators

## 🌐 Deployment Options

### Option 1: Docker (Production)
```bash
docker-compose up --build
# Complete application on port 5173
```

### Option 2: Manual Deployment
```bash
# Build frontend
cd aerosense-frontend && npm run build

# Start backend
cd ../backend && python flask_api.py

# Serve frontend (with nginx or similar)
```

### Option 3: Cloud Deployment
- **AWS**: Use ECS/Fargate with the provided Dockerfile
- **Google Cloud**: Deploy to Cloud Run
- **Azure**: Use Container Instances or App Service

## 🔧 Configuration

### Environment Variables

```bash
# Frontend (.env)
VITE_API_URL=http://localhost:8004

# Backend
FLASK_ENV=production
PYTHONPATH=/app:/app/ml-models/flight_delay/src
```

### Customization

- **Styling**: Modify Tailwind CSS configuration in `tailwind.config.js`
- **API Endpoints**: Add new routes in `backend/flask_api.py`
- **ML Models**: Retrain models with your data in `ml-models/flight_delay/src/`

## 🚀 Performance Optimizations

- **Frontend**: Lazy loading, code splitting, optimized builds
- **Backend**: Model caching, efficient data processing
- **Docker**: Multi-stage builds, optimized image layers
- **API**: CORS enabled, error handling, health checks

## 🔒 Security Features

- **CORS Protection**: Configured for specific origins
- **Input Validation**: Pydantic models for API validation
- **Error Handling**: Graceful error responses
- **Docker Security**: Non-root users, minimal attack surface

## 🧪 Testing

```bash
# Frontend tests
cd aerosense-frontend && npm test

# Backend tests
cd backend && python -m pytest

# Integration tests
python backend/frontend_integration_test.py
```

## 📊 Monitoring

- **Health Checks**: Built-in endpoints for monitoring
- **Logging**: Structured logging for debugging
- **Metrics**: Performance tracking capabilities
- **Docker Health**: Container health monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check [DOCKER_README.md](DOCKER_README.md) for deployment help
- **Issues**: Report bugs on GitHub Issues
- **Questions**: Contact the development team

## 🏆 Acknowledgments

- Built for aviation industry stakeholders
- ML models trained on real flight data
- Responsive design for all devices
- Production-ready Docker deployment

---

**Ready for takeoff! ✈️**
