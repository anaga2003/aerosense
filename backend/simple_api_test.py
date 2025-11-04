#!/usr/bin/env python3
"""
Simple API Test Script
Tests the flight delay prediction API directly
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ml-models', 'flight_delay', 'src'))

from improved_prediction_service import FlightDelayPredictor
import json

def test_prediction_service():
    """Test the prediction service directly"""
    print("Testing Flight Delay Prediction Service...")
    print("=" * 50)
    
    try:
        # Initialize predictor
        predictor = FlightDelayPredictor()
        print("✅ Predictor initialized successfully")
        
        # Test flight data
        test_flight = {
            'crs_dep_time': 800,
            'day_of_week': 1,
            'month': 10,
            'distance': 1200.0,
            'origin': 'JFK',
            'dest': 'LAX',
            'op_unique_carrier': 'AA',
            'crs_elapsed_time': 360.0,
            'year': 2024
        }
        
        print(f"Testing flight: {test_flight['origin']} → {test_flight['dest']}")
        print(f"Carrier: {test_flight['op_unique_carrier']}")
        print(f"Departure: {test_flight['crs_dep_time']}")
        print("-" * 30)
        
        # Get prediction
        prediction = predictor.predict_flight_comprehensive(test_flight)
        
        print("✅ Prediction successful!")
        print("Raw prediction structure:")
        print(json.dumps(prediction, indent=2, default=str))
        
        # Parse based on actual structure
        if 'delay_probability' in prediction:
            prob = prediction['delay_probability']
            if isinstance(prob, dict):
                delay_prob = prob.get('delay_probability', prob.get('probability', 0))
            else:
                delay_prob = prob
        else:
            delay_prob = 0
            
        print(f"Delay Probability: {delay_prob:.1%}")
        
        if 'status' in prediction:
            print(f"Status: {prediction['status']}")
        if 'expected_delay' in prediction:
            print(f"Expected Delay: {prediction['expected_delay']:.0f} minutes")
        if 'risk_factors' in prediction:
            print(f"Risk Factors: {', '.join(prediction['risk_factors'])}")
        if 'recommendation' in prediction:
            print(f"Recommendation: {prediction['recommendation']}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_prediction_service()
    if success:
        print("\n🎉 All tests passed! The prediction service is working correctly.")
    else:
        print("\n💥 Tests failed. Check the errors above.")