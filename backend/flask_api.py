#!/usr/bin/env python3
"""
Flask API Server for Flight Delay Predictions
Simple and reliable server using Flask
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ml-models', 'flight_delay', 'src'))

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import json

# Import our prediction service
from improved_prediction_service import FlightDelayPredictor

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Global predictor
predictor = None

# Predictor will be initialized in main

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "predictor_ready": predictor is not None
    })

@app.route('/predict/flight-delay', methods=['POST'])
def predict_flight_delay():
    """Predict delay for a flight"""
    try:
        # Get flight data from request
        flight_data = request.json
        
        if not flight_data:
            return jsonify({"error": "No flight data provided"}), 400
        
        # Validate required fields
        required_fields = ['crs_dep_time', 'day_of_week', 'month', 'distance', 'origin', 'dest', 'op_unique_carrier']
        missing_fields = [field for field in required_fields if field not in flight_data]
        
        if missing_fields:
            return jsonify({"error": f"Missing required fields: {missing_fields}"}), 400
        
        # Get prediction
        prediction = predictor.predict_flight_comprehensive(flight_data)
        
        # Format response
        delay_pred = prediction.get('delay_prediction', {})
        duration_pred = prediction.get('duration_prediction') or {}
        
        api_response = {
            'delay_probability': delay_pred.get('delay_probability', 0.0),
            'is_likely_delayed': delay_pred.get('is_delayed', False),
            'predicted_delay_minutes': duration_pred.get('predicted_delay_minutes', 0.0) if duration_pred else 0.0,
            'delay_category': duration_pred.get('delay_category', 'On Time') if duration_pred else 'On Time',
            'confidence': f"{delay_pred.get('confidence', 0.5):.1%}" if 'confidence' in delay_pred else 'Medium',
            'risk_factors': prediction.get('risk_factors', []),
            'recommendation': '; '.join(prediction.get('recommendations', ['Flight appears to be on schedule'])),
            'timestamp': prediction.get('prediction_timestamp', datetime.now().isoformat())
        }
        
        print(f"✅ Prediction completed for {flight_data['origin']} → {flight_data['dest']}")
        return jsonify(api_response)
        
    except Exception as e:
        print(f"❌ Prediction error: {e}")
        return jsonify({"error": f"Prediction error: {str(e)}"}), 500

@app.route('/', methods=['GET'])
def root():
    """Root endpoint"""
    return jsonify({
        "message": "AeroSense Flight Delay Prediction API",
        "version": "1.0.0",
        "status": "active",
        "endpoints": [
            "GET /health - Health check",
            "POST /predict/flight-delay - Flight delay prediction"
        ]
    })

if __name__ == '__main__':
    print("🚀 Starting AeroSense Flight Delay Prediction API...")
    print("📡 Server will be available at: http://localhost:8004")
    
    # Initialize predictor
    print("Loading ML models...")
    predictor = FlightDelayPredictor()
    print("✅ All models loaded successfully!")
    
    # Start server
    app.run(host='0.0.0.0', port=8004, debug=False)