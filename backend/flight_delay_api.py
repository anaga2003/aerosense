"""
Flight Delay Prediction API
FastAPI service for flight delay predictions
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import sys
import os
from datetime import datetime
import uvicorn

# Import prediction service - Add the ML models path to Python path
ml_models_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'ml-models', 'flight_delay', 'src')
sys.path.insert(0, ml_models_path)

try:
    from improved_prediction_service import FlightDelayPredictor
    print(f"✅ Successfully imported FlightDelayPredictor from: {ml_models_path}")
except ImportError as e:
    print(f"❌ Import error: {e}")
    print(f"Tried to import from: {ml_models_path}")
    raise ImportError(f"Could not import FlightDelayPredictor: {e}")

app = FastAPI(
    title="AeroSense Flight Delay Prediction API",
    description="ML-powered flight delay prediction service",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize predictor
predictor = FlightDelayPredictor()

# Pydantic models for API
class FlightInfo(BaseModel):
    """Flight information for prediction"""
    crs_dep_time: int  # Scheduled departure time (e.g., 800 for 8:00 AM)
    day_of_week: int   # 1=Monday, 7=Sunday
    month: int         # 1-12
    distance: float    # Distance in miles
    origin: str        # Origin airport code
    dest: str          # Destination airport code
    op_unique_carrier: str  # Carrier code
    crs_elapsed_time: Optional[float] = None  # Scheduled flight duration
    day_of_month: Optional[int] = None
    year: Optional[int] = 2024

class DelayPredictionResponse(BaseModel):
    """Response model for delay predictions"""
    delay_probability: float
    is_likely_delayed: bool
    predicted_delay_minutes: float
    delay_category: str
    confidence: str
    risk_factors: List[str]
    recommendation: str
    timestamp: str

class BatchFlightRequest(BaseModel):
    """Request model for batch predictions"""
    flights: List[FlightInfo]

@app.get("/")
async def root():
    """API health check"""
    return {
        "message": "AeroSense Flight Delay Prediction API",
        "version": "1.0.0",
        "status": "active",
        "models_loaded": len(predictor.models)
    }

@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "models_available": len(predictor.models),
        "api_version": "1.0.0"
    }

@app.post("/predict/flight-delay", response_model=DelayPredictionResponse)
async def predict_flight_delay(flight: FlightInfo):
    """Predict delay for a single flight"""
    try:
        # Convert to dictionary
        flight_data = flight.dict()
        
        # Get comprehensive prediction
        prediction = predictor.predict_flight_comprehensive(flight_data)
        
        # Format response based on actual structure
        delay_pred = prediction.get('delay_prediction', {})
        duration_pred = prediction.get('duration_prediction') or {}
        
        response = DelayPredictionResponse(
            delay_probability=delay_pred.get('delay_probability', 0.0),
            is_likely_delayed=delay_pred.get('is_delayed', False),
            predicted_delay_minutes=duration_pred.get('predicted_delay_minutes', 0.0) if duration_pred else 0.0,
            delay_category=duration_pred.get('delay_category', 'On Time') if duration_pred else 'On Time',
            confidence=f"{delay_pred.get('confidence', 0.5):.1%}" if 'confidence' in delay_pred else 'Medium',
            risk_factors=prediction.get('risk_factors', []),
            recommendation='; '.join(prediction.get('recommendations', ['No specific recommendations'])),
            timestamp=prediction.get('prediction_timestamp', datetime.now().isoformat())
        )
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/predict/batch")
async def predict_batch_flights(request: BatchFlightRequest):
    """Predict delays for multiple flights"""
    try:
        results = []
        
        for flight in request.flights:
            flight_data = flight.dict()
            prediction = predictor.predict_flight_comprehensive(flight_data)
            
            delay_pred = prediction.get('delay_prediction', {})
            duration_pred = prediction.get('duration_prediction') or {}
            
            result = {
                "flight_info": flight_data,
                "delay_probability": delay_pred.get('delay_probability', 0.0),
                "predicted_delay_minutes": duration_pred.get('predicted_delay_minutes', 0.0) if duration_pred else 0.0,
                "delay_category": duration_pred.get('delay_category', 'On Time') if duration_pred else 'On Time',
                "risk_factors": prediction.get('risk_factors', [])
            }
            results.append(result)
        
        return {
            "predictions": results,
            "total_flights": len(results),
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch prediction error: {str(e)}")

@app.get("/analytics/airport-performance/{airport_code}")
async def get_airport_performance(airport_code: str):
    """Get historical performance analytics for an airport"""
    try:
        # This would typically query a database
        # For now, return simulated data
        return {
            "airport_code": airport_code,
            "average_delay": 12.5,
            "on_time_performance": 0.78,
            "total_flights": 15420,
            "delay_trends": {
                "morning": 0.15,
                "afternoon": 0.25,
                "evening": 0.35
            },
            "common_delay_reasons": [
                "Weather",
                "Air Traffic Control",
                "Maintenance"
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analytics error: {str(e)}")

@app.get("/analytics/route-performance")
async def get_route_performance(origin: str, dest: str):
    """Get performance analytics for a specific route"""
    try:
        return {
            "route": f"{origin}-{dest}",
            "average_delay": 8.3,
            "on_time_performance": 0.82,
            "frequency": "High",
            "seasonal_patterns": {
                "summer": {"delay_rate": 0.25, "avg_delay": 15.2},
                "winter": {"delay_rate": 0.18, "avg_delay": 6.8},
                "spring": {"delay_rate": 0.15, "avg_delay": 5.1},
                "fall": {"delay_rate": 0.20, "avg_delay": 8.9}
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Route analytics error: {str(e)}")

@app.get("/analytics/carrier-performance/{carrier_code}")
async def get_carrier_performance(carrier_code: str):
    """Get performance analytics for an airline carrier"""
    try:
        return {
            "carrier_code": carrier_code,
            "on_time_performance": 0.81,
            "average_delay": 9.7,
            "cancellation_rate": 0.02,
            "fleet_size": 280,
            "performance_rating": "B+",
            "strengths": ["Punctuality", "Route Coverage"],
            "areas_for_improvement": ["Weather Delays", "Maintenance Scheduling"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Carrier analytics error: {str(e)}")

@app.get("/predict/risk-factors")
async def get_delay_risk_factors():
    """Get common delay risk factors and their impact"""
    return {
        "risk_factors": {
            "time_based": {
                "rush_hours": {"impact": "High", "description": "7-9 AM, 5-8 PM"},
                "monday_departure": {"impact": "Medium", "description": "Higher traffic volume"},
                "friday_departure": {"impact": "Medium", "description": "Weekend travel surge"}
            },
            "seasonal": {
                "holiday_season": {"impact": "High", "description": "November-December"},
                "summer_travel": {"impact": "Medium", "description": "June-August"},
                "weather_season": {"impact": "Variable", "description": "Winter storms, summer thunderstorms"}
            },
            "operational": {
                "long_haul_flights": {"impact": "Medium", "description": ">2000 miles"},
                "hub_congestion": {"impact": "High", "description": "Major airport delays"},
                "maintenance_delays": {"impact": "Low", "description": "Scheduled maintenance"}
            }
        },
        "mitigation_strategies": [
            "Book early morning flights (6 AM - 8 AM)",
            "Avoid Friday evenings and Monday mornings",
            "Choose direct flights when possible",
            "Allow extra time during holiday seasons",
            "Monitor weather forecasts for destination"
        ]
    }

@app.get("/models/info")
async def get_model_info():
    """Get information about loaded ML models"""
    return {
        "models_loaded": len(predictor.models),
        "model_types": list(predictor.models.keys()),
        "prediction_capabilities": [
            "Delay probability (classification)",
            "Delay duration (regression)",
            "Risk factor analysis",
            "Comprehensive recommendations"
        ],
        "features_used": [
            "Temporal features (hour, day, month)",
            "Airport performance metrics",
            "Carrier performance data",
            "Route characteristics",
            "Seasonal patterns"
        ]
    }

if __name__ == "__main__":
    print("Starting AeroSense Flight Delay Prediction API...")
    uvicorn.run(
        "flight_delay_api:app",
        host="0.0.0.0",
        port=8001,
        reload=True,
        log_level="info"
    )