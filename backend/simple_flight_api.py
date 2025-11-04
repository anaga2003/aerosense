#!/usr/bin/env python3
"""
Simple Flight Delay API Server
No-reload version to avoid multiprocessing issues
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ml-models', 'flight_delay', 'src'))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import uvicorn

# Import prediction service
from improved_prediction_service import FlightDelayPredictor

app = FastAPI(
    title="AeroSense Flight Delay Prediction API",
    description="ML-powered flight delay prediction service",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize predictor
print("Initializing Flight Delay Predictor...")
predictor = FlightDelayPredictor()
print("✅ Predictor ready!")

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

@app.get("/")
async def root():
    """API health check"""
    return {
        "message": "AeroSense Flight Delay Prediction API",
        "version": "1.0.0",
        "status": "active",
        "models_loaded": "classifier and regressor ready"
    }

@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "api_version": "1.0.0",
        "predictor_ready": True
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
            recommendation='; '.join(prediction.get('recommendations', ['Flight appears to be on schedule'])),
            timestamp=prediction.get('prediction_timestamp', datetime.now().isoformat())
        )
        
        return response
        
    except Exception as e:
        print(f"Prediction error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

if __name__ == "__main__":
    print("Starting AeroSense Flight Delay Prediction API on port 8001...")
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8002,
        reload=False,  # Disable reload to avoid multiprocessing issues
        log_level="info"
    )