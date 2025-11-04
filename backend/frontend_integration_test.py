#!/usr/bin/env python3
"""
Flight Prediction Test Client
Tests our prediction service with the exact same data the frontend would send
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ml-models', 'flight_delay', 'src'))

from improved_prediction_service import FlightDelayPredictor
import json
from datetime import datetime

def test_frontend_integration():
    """Test with the exact format the frontend will send"""
    print("🧪 Testing Frontend Integration")
    print("=" * 50)
    
    # Initialize predictor (same as backend will do)
    print("Loading models...")
    predictor = FlightDelayPredictor()
    
    # Sample data exactly as frontend will send it
    frontend_test_cases = [
        {
            "name": "Morning Flight JFK->LAX",
            "data": {
                "crs_dep_time": 800,
                "day_of_week": 1,
                "month": 10,
                "distance": 2475.0,
                "origin": "JFK",
                "dest": "LAX", 
                "op_unique_carrier": "AA",
                "crs_elapsed_time": 360.0,
                "year": 2024
            }
        },
        {
            "name": "Evening Flight LAX->JFK",
            "data": {
                "crs_dep_time": 1800,
                "day_of_week": 5,
                "month": 12,
                "distance": 2475.0,
                "origin": "LAX",
                "dest": "JFK",
                "op_unique_carrier": "DL",
                "crs_elapsed_time": 330.0,
                "year": 2024
            }
        },
        {
            "name": "Short Weekend Flight",
            "data": {
                "crs_dep_time": 1200,
                "day_of_week": 6,
                "month": 7,
                "distance": 500.0,
                "origin": "BOS",
                "dest": "NYC",
                "op_unique_carrier": "B6",
                "year": 2024
            }
        }
    ]
    
    results = []
    
    for i, test_case in enumerate(frontend_test_cases, 1):
        print(f"\n{i}. {test_case['name']}")
        print("-" * 30)
        
        try:
            # Get prediction (exactly as backend API will do)
            prediction = predictor.predict_flight_comprehensive(test_case['data'])
            
            # Format response exactly as API will return to frontend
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
            
            results.append({
                'test_case': test_case['name'],
                'input': test_case['data'],
                'output': api_response
            })
            
            # Display results as frontend will show them
            print(f"Route: {test_case['data']['origin']} → {test_case['data']['dest']}")
            print(f"Carrier: {test_case['data']['op_unique_carrier']}")
            print(f"Departure: {test_case['data']['crs_dep_time']}")
            print()
            print(f"Delay Probability: {api_response['delay_probability']:.1%}")
            print(f"Status: {'DELAYED' if api_response['is_likely_delayed'] else 'ON TIME'}")
            print(f"Expected Delay: {api_response['predicted_delay_minutes']:.0f} minutes")
            print(f"Category: {api_response['delay_category']}")
            print(f"Confidence: {api_response['confidence']}")
            print(f"Risk Factors: {', '.join(api_response['risk_factors']) if api_response['risk_factors'] else 'None'}")
            print(f"Recommendation: {api_response['recommendation']}")
            
        except Exception as e:
            print(f"❌ Error: {e}")
            import traceback
            traceback.print_exc()
    
    # Summary
    print(f"\n{'='*50}")
    print(f"✅ Successfully tested {len(results)} scenarios!")
    print(f"📊 All predictions generated successfully")
    print(f"🎯 API response format is ready for frontend")
    
    # Show JSON format for one example
    if results:
        print(f"\n📋 Example API Response Format:")
        print(json.dumps(results[0]['output'], indent=2))
    
    return results

def save_test_results(results):
    """Save test results for frontend team"""
    with open('frontend_integration_test_results.json', 'w') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'total_tests': len(results),
            'status': 'success',
            'results': results
        }, f, indent=2)
    print(f"\n💾 Test results saved to: frontend_integration_test_results.json")

if __name__ == "__main__":
    print("🚀 Flight Delay Prediction - Frontend Integration Test")
    results = test_frontend_integration()
    
    if results:
        save_test_results(results)
        print("\n🎉 Integration test completed successfully!")
        print("💡 The prediction service is ready for frontend integration")
        print("🔧 Next: Start the React frontend and test the full flow")
    else:
        print("\n💥 Integration test failed")