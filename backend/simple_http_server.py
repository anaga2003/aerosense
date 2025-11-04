#!/usr/bin/env python3
"""
Simple HTTP Server for Flight Delay Predictions
Uses Python's built-in HTTP server with our prediction service
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ml-models', 'flight_delay', 'src'))

import json
import http.server
import socketserver
from urllib.parse import urlparse, parse_qs
import threading
from datetime import datetime

# Import our prediction service
from improved_prediction_service import FlightDelayPredictor

# Global predictor instance
predictor = None

class CORSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            response = {
                "status": "healthy",
                "timestamp": datetime.now().isoformat(),
                "predictor_ready": predictor is not None
            }
            self.wfile.write(json.dumps(response).encode())
        else:
            self.send_response(404)
            self.end_headers()

    def do_POST(self):
        if self.path == '/predict/flight-delay':
            try:
                # Get request data
                content_length = int(self.headers['Content-Length'])
                post_data = self.rfile.read(content_length)
                flight_data = json.loads(post_data.decode('utf-8'))
                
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
                
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(api_response).encode())
                
            except Exception as e:
                print(f"Prediction error: {e}")
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                error_response = {"error": f"Prediction error: {str(e)}"}
                self.wfile.write(json.dumps(error_response).encode())
        else:
            self.send_response(404)
            self.end_headers()

def start_server():
    global predictor
    
    print("Initializing Flight Delay Predictor...")
    predictor = FlightDelayPredictor()
    print("✅ Predictor ready!")
    
    PORT = 8003
    
    with socketserver.TCPServer(("", PORT), CORSHTTPRequestHandler) as httpd:
        print(f"🚀 Flight Delay API Server running on http://localhost:{PORT}")
        print("📡 Endpoints:")
        print(f"  - GET  http://localhost:{PORT}/health")
        print(f"  - POST http://localhost:{PORT}/predict/flight-delay")
        print("\n🔄 Server ready for requests...")
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n🛑 Server stopped")

if __name__ == "__main__":
    start_server()