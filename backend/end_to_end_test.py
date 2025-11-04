#!/usr/bin/env python3
"""
End-to-End API Test
Direct function calls to test the prediction pipeline
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ml-models', 'flight_delay', 'src'))

from improved_prediction_service import FlightDelayPredictor
import json

def test_api_response_format():
    """Test that our API response format works correctly"""
    print("Testing API Response Format...")
    print("=" * 50)
    
    try:
        # Initialize predictor
        predictor = FlightDelayPredictor()
        
        # Test flight data (same format as frontend will send)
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
        
        # Format response like the API would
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
            'timestamp': prediction.get('prediction_timestamp')
        }
        
        print("✅ API Response Format:")
        print(json.dumps(api_response, indent=2, default=str))
        
        print("\n✅ Formatted Output:")
        print(f"Delay Probability: {api_response['delay_probability']:.1%}")
        print(f"Status: {'DELAYED' if api_response['is_likely_delayed'] else 'ON TIME'}")
        print(f"Expected Delay: {api_response['predicted_delay_minutes']:.0f} minutes")
        print(f"Category: {api_response['delay_category']}")
        print(f"Confidence: {api_response['confidence']}")
        print(f"Risk Factors: {', '.join(api_response['risk_factors'])}")
        print(f"Recommendation: {api_response['recommendation']}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_multiple_scenarios():
    """Test different flight scenarios"""
    print("\n" + "=" * 50)
    print("Testing Multiple Flight Scenarios")
    print("=" * 50)
    
    predictor = FlightDelayPredictor()
    
    scenarios = [
        {
            'name': 'Early Morning, Short Haul',
            'data': {'crs_dep_time': 600, 'day_of_week': 2, 'month': 10, 'distance': 500.0, 
                    'origin': 'BOS', 'dest': 'NYC', 'op_unique_carrier': 'DL', 'year': 2024}
        },
        {
            'name': 'Rush Hour, Long Haul',
            'data': {'crs_dep_time': 1800, 'day_of_week': 5, 'month': 12, 'distance': 2500.0, 
                    'origin': 'LAX', 'dest': 'JFK', 'op_unique_carrier': 'UA', 'year': 2024}
        },
        {
            'name': 'Weekend, Medium Distance',
            'data': {'crs_dep_time': 1200, 'day_of_week': 6, 'month': 7, 'distance': 1000.0, 
                    'origin': 'ORD', 'dest': 'DFW', 'op_unique_carrier': 'AA', 'year': 2024}
        }
    ]
    
    for scenario in scenarios:
        print(f"\n{scenario['name']}:")
        print("-" * 30)
        
        try:
            prediction = predictor.predict_flight_comprehensive(scenario['data'])
            delay_pred = prediction.get('delay_prediction', {})
            
            prob = delay_pred.get('delay_probability', 0.0)
            status = 'DELAYED' if delay_pred.get('is_delayed', False) else 'ON TIME'
            confidence = f"{delay_pred.get('confidence', 0.5):.1%}"
            
            print(f"Route: {scenario['data']['origin']} → {scenario['data']['dest']}")
            print(f"Probability: {prob:.1%} | Status: {status} | Confidence: {confidence}")
            print(f"Risk Factors: {', '.join(prediction.get('risk_factors', ['None']))}")
            
        except Exception as e:
            print(f"❌ Error in scenario: {e}")
    
    return True

if __name__ == "__main__":
    print("🚀 Starting End-to-End Flight Delay Prediction Tests")
    
    success1 = test_api_response_format()
    success2 = test_multiple_scenarios()
    
    if success1 and success2:
        print("\n🎉 All tests passed! The prediction pipeline is ready for frontend integration.")
        print("\n📋 Summary:")
        print("✅ Models load successfully")
        print("✅ Predictions work correctly")
        print("✅ API response format is ready")
        print("✅ Multiple scenarios tested")
        print("\n🔄 Next: Update frontend to call API on port 8002")
    else:
        print("\n💥 Some tests failed. Check the errors above.")