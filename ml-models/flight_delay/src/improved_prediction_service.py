"""
Flight Delay Prediction Service - Updated for Sample Models
Handles model loading and real-time predictions using trained models
"""

import pandas as pd
import numpy as np
import joblib
import warnings
from datetime import datetime, timedelta
import os
warnings.filterwarnings('ignore')

class FlightDelayPredictor:
    def __init__(self, model_dir=None):
        if model_dir is None:
            # Default to models directory relative to this file
            current_dir = os.path.dirname(os.path.abspath(__file__))
            self.model_dir = os.path.join(os.path.dirname(current_dir), 'models')
        else:
            self.model_dir = model_dir
            
        self.classifier = None
        self.regressor = None
        self.encoders = {}
        self.feature_names = []
        self.load_models()
    
    def load_models(self):
        """Load trained models from disk"""
        try:
            # Load classification model
            classifier_path = os.path.join(self.model_dir, 'delay_classifier.pkl')
            if os.path.exists(classifier_path):
                self.classifier = joblib.load(classifier_path)
                print(f"✅ Classification model loaded from {classifier_path}")
            
            # Load regression model
            regressor_path = os.path.join(self.model_dir, 'delay_regressor.pkl')
            if os.path.exists(regressor_path):
                self.regressor = joblib.load(regressor_path)
                print(f"✅ Regression model loaded from {regressor_path}")
            
            # Load encoders
            encoders_path = os.path.join(self.model_dir, 'encoders.pkl')
            if os.path.exists(encoders_path):
                self.encoders = joblib.load(encoders_path)
                print(f"✅ Encoders loaded from {encoders_path}")
            
            # Load feature names
            features_path = os.path.join(self.model_dir, 'feature_names.pkl')
            if os.path.exists(features_path):
                self.feature_names = joblib.load(features_path)
                print(f"✅ Feature names loaded from {features_path}")
                
        except Exception as e:
            print(f"⚠️ Error loading models: {e}")
            print("Using fallback prediction methods")
    
    def prepare_flight_features(self, flight_data):
        """Prepare features for a single flight prediction"""
        try:
            # Create DataFrame from flight data
            df = pd.DataFrame([flight_data])
            
            # Map frontend field names to model feature names
            feature_mapping = {
                'crs_dep_time': 'hour',
                'day_of_week': 'day_of_week',
                'month': 'month',
                'distance': 'distance',
                'crs_elapsed_time': 'crs_elapsed_time',
                'op_unique_carrier': 'op_unique_carrier',
                'origin': 'origin',
                'dest': 'dest'
            }
            
            # Extract hour from departure time
            if 'crs_dep_time' in flight_data:
                dep_time = int(flight_data['crs_dep_time'])
                df['hour'] = dep_time // 100
                df['minute'] = dep_time % 100
            else:
                df['hour'] = 8  # Default to 8 AM
                df['minute'] = 0
            
            # Add derived features
            df['is_weekend'] = (df.get('day_of_week', 1) >= 5).astype(int) if 'day_of_week' in df.columns else 0
            df['is_rush_hour'] = df['hour'].isin([7, 8, 17, 18, 19]).astype(int) if 'hour' in df.columns else 0
            
            # Handle categorical encodings
            categorical_features = ['op_unique_carrier', 'origin', 'dest']
            for feature in categorical_features:
                if feature in flight_data and feature in self.encoders:
                    value = str(flight_data[feature])
                    encoder = self.encoders[feature]
                    
                    # Handle unseen categories
                    if value in encoder.classes_:
                        df[feature] = encoder.transform([value])[0]
                    else:
                        # Use most frequent class as fallback
                        df[feature] = encoder.transform([encoder.classes_[0]])[0]
                else:
                    df[feature] = 0  # Default encoding
            
            # Select only features used in training
            if self.feature_names:
                # Ensure all required features are present
                for feature_name in self.feature_names:
                    if feature_name not in df.columns:
                        df[feature_name] = 0  # Default value
                
                features_df = df[self.feature_names]
            else:
                # Fallback feature selection
                default_features = ['month', 'day_of_week', 'hour', 'distance', 'crs_elapsed_time', 
                                  'is_weekend', 'is_rush_hour', 'op_unique_carrier', 'origin', 'dest']
                available_features = [f for f in default_features if f in df.columns]
                features_df = df[available_features]
            
            return features_df
            
        except Exception as e:
            print(f"Error preparing features: {e}")
            # Return basic fallback features
            return pd.DataFrame([[
                flight_data.get('month', 6),
                flight_data.get('day_of_week', 1), 
                8,  # hour
                flight_data.get('distance', 1000),
                flight_data.get('crs_elapsed_time', 120),
                0,  # is_weekend
                0,  # is_rush_hour
                0,  # op_unique_carrier
                0,  # origin
                0   # dest
            ]], columns=['month', 'day_of_week', 'hour', 'distance', 'crs_elapsed_time',
                        'is_weekend', 'is_rush_hour', 'op_unique_carrier', 'origin', 'dest'])
    
    def predict_delay_probability(self, flight_data):
        """Predict probability of delay for a flight"""
        try:
            if self.classifier is None:
                return self._fallback_delay_probability(flight_data)
            
            # Prepare features
            features = self.prepare_flight_features(flight_data)
            
            # Make prediction
            probability = self.classifier.predict_proba(features)[0]
            prediction = self.classifier.predict(features)[0]
            
            return {
                'is_delayed': bool(prediction),
                'delay_probability': float(probability[1]),
                'on_time_probability': float(probability[0]),
                'confidence': float(max(probability)),
                'model_used': 'trained_classifier'
            }
            
        except Exception as e:
            print(f"Error in delay prediction: {e}")
            return self._fallback_delay_probability(flight_data)
    
    def predict_delay_duration(self, flight_data):
        """Predict delay duration in minutes"""
        try:
            if self.regressor is None:
                return self._fallback_delay_duration(flight_data)
            
            # Prepare features
            features = self.prepare_flight_features(flight_data)
            
            # Make prediction
            predicted_delay = self.regressor.predict(features)[0]
            predicted_delay = max(0, predicted_delay)  # Ensure non-negative
            
            return {
                'predicted_delay_minutes': float(predicted_delay),
                'delay_category': self._categorize_delay(predicted_delay),
                'model_used': 'trained_regressor'
            }
            
        except Exception as e:
            print(f"Error in duration prediction: {e}")
            return self._fallback_delay_duration(flight_data)
    
    def predict_flight_comprehensive(self, flight_data):
        """Comprehensive flight delay prediction"""
        try:
            # Get delay probability
            delay_prob = self.predict_delay_probability(flight_data)
            
            # Get delay duration (if delay is likely)
            duration_pred = None
            if delay_prob['delay_probability'] > 0.3:  # If >30% chance of delay
                duration_pred = self.predict_delay_duration(flight_data)
            
            # Analyze risk factors
            risk_factors = self._analyze_risk_factors(flight_data)
            
            # Compile comprehensive prediction
            prediction = {
                'flight_info': {
                    'origin': flight_data.get('origin', 'N/A'),
                    'destination': flight_data.get('dest', 'N/A'),
                    'carrier': flight_data.get('op_unique_carrier', 'N/A'),
                    'departure_time': flight_data.get('crs_dep_time', 'N/A'),
                    'distance': flight_data.get('distance', 'N/A')
                },
                'delay_prediction': delay_prob,
                'duration_prediction': duration_pred,
                'risk_factors': risk_factors,
                'recommendations': self._generate_recommendations(delay_prob, risk_factors),
                'prediction_timestamp': datetime.now().isoformat()
            }
            
            return prediction
            
        except Exception as e:
            print(f"Error in comprehensive prediction: {e}")
            return self._fallback_comprehensive_prediction(flight_data)
    
    def _fallback_delay_probability(self, flight_data):
        """Fallback delay probability calculation using heuristics"""
        base_prob = 0.2  # Base 20% delay probability
        
        # Adjust based on time of day
        hour = int(flight_data.get('crs_dep_time', 800)) // 100
        if hour in [7, 8, 17, 18, 19]:  # Rush hours
            base_prob += 0.1
        
        # Adjust based on distance
        distance = float(flight_data.get('distance', 1000))
        if distance > 2000:  # Long haul flights
            base_prob += 0.05
        
        # Adjust based on day of week
        day_of_week = int(flight_data.get('day_of_week', 1))
        if day_of_week == 4:  # Friday
            base_prob += 0.1
        
        # Adjust based on month (winter months more delays)
        month = int(flight_data.get('month', 6))
        if month in [12, 1, 2]:  # Winter months
            base_prob += 0.15
        
        delay_prob = min(base_prob, 0.8)  # Cap at 80%
        
        return {
            'is_delayed': delay_prob > 0.5,
            'delay_probability': delay_prob,
            'on_time_probability': 1 - delay_prob,
            'confidence': 0.6,  # Lower confidence for fallback
            'model_used': 'heuristic_fallback'
        }
    
    def _fallback_delay_duration(self, flight_data):
        """Fallback delay duration calculation"""
        # Base delay duration
        base_delay = 30  # 30 minutes base
        
        # Adjust based on various factors
        hour = int(flight_data.get('crs_dep_time', 800)) // 100
        if hour in [7, 8, 17, 18, 19]:
            base_delay += 15
        
        distance = float(flight_data.get('distance', 1000))
        if distance > 2000:
            base_delay += 10
        
        return {
            'predicted_delay_minutes': base_delay,
            'delay_category': self._categorize_delay(base_delay),
            'model_used': 'heuristic_fallback'
        }
    
    def _categorize_delay(self, delay_minutes):
        """Categorize delay duration"""
        if delay_minutes <= 15:
            return "On Time"
        elif delay_minutes <= 30:
            return "Short Delay"
        elif delay_minutes <= 60:
            return "Moderate Delay"
        elif delay_minutes <= 120:
            return "Long Delay"
        else:
            return "Extended Delay"
    
    def _analyze_risk_factors(self, flight_data):
        """Analyze risk factors for delay"""
        risk_factors = []
        
        # Time-based risks
        hour = int(flight_data.get('crs_dep_time', 800)) // 100
        if hour in [7, 8, 17, 18, 19]:
            risk_factors.append("Rush hour departure")
        
        # Distance-based risks
        distance = float(flight_data.get('distance', 1000))
        if distance > 2000:
            risk_factors.append("Long-haul flight")
        
        # Day-based risks
        day_of_week = int(flight_data.get('day_of_week', 1))
        if day_of_week in [4, 6]:  # Friday, Sunday
            risk_factors.append("High-traffic day")
        
        # Season-based risks
        month = int(flight_data.get('month', 6))
        if month in [12, 1, 2]:
            risk_factors.append("Winter weather season")
        elif month in [6, 7, 8]:
            risk_factors.append("Summer travel season")
        
        return risk_factors
    
    def _generate_recommendations(self, delay_prediction, risk_factors):
        """Generate recommendations based on prediction"""
        recommendations = []
        
        if delay_prediction['delay_probability'] > 0.6:
            recommendations.append("High delay risk - consider rebooking or arriving early")
        elif delay_prediction['delay_probability'] > 0.3:
            recommendations.append("Moderate delay risk - monitor flight status closely")
        
        if "Rush hour departure" in risk_factors:
            recommendations.append("Allow extra time for airport congestion")
        
        if "Winter weather season" in risk_factors:
            recommendations.append("Check weather conditions at departure and arrival airports")
        
        if not recommendations:
            recommendations.append("Low delay risk - normal arrival time expected")
        
        return recommendations
    
    def _fallback_comprehensive_prediction(self, flight_data):
        """Fallback comprehensive prediction"""
        return {
            'flight_info': {
                'origin': flight_data.get('origin', 'N/A'),
                'destination': flight_data.get('dest', 'N/A'),
                'carrier': flight_data.get('op_unique_carrier', 'N/A'),
                'departure_time': flight_data.get('crs_dep_time', 'N/A'),
                'distance': flight_data.get('distance', 'N/A')
            },
            'delay_prediction': self._fallback_delay_probability(flight_data),
            'duration_prediction': self._fallback_delay_duration(flight_data),
            'risk_factors': ['Unable to load trained models'],
            'recommendations': ['Using fallback prediction - results may be less accurate'],
            'prediction_timestamp': datetime.now().isoformat()
        }

# Example usage and testing
if __name__ == "__main__":
    # Initialize predictor
    predictor = FlightDelayPredictor()
    
    # Test prediction with sample flight data
    sample_flights = [
        {
            'crs_dep_time': 800,  # 8:00 AM
            'day_of_week': 1,     # Monday
            'month': 12,          # December
            'distance': 1200,     # Miles
            'crs_elapsed_time': 180,
            'origin': 'JFK',
            'dest': 'LAX',
            'op_unique_carrier': 'AA'
        },
        {
            'crs_dep_time': 1800, # 6:00 PM (rush hour)
            'day_of_week': 4,     # Friday
            'month': 7,           # July
            'distance': 2500,     # Long haul
            'crs_elapsed_time': 300,
            'origin': 'LAX',
            'dest': 'JFK',
            'op_unique_carrier': 'UA'
        },
        {
            'crs_dep_time': 1100, # 11:00 AM
            'day_of_week': 2,     # Tuesday
            'month': 4,           # April
            'distance': 500,      # Short haul
            'crs_elapsed_time': 90,
            'origin': 'BOS',
            'dest': 'NYC',
            'op_unique_carrier': 'DL'
        }
    ]
    
    print("Testing Flight Delay Predictor...")
    print("="*60)
    
    for i, flight in enumerate(sample_flights, 1):
        print(f"\nSample Flight {i}:")
        print(f"Route: {flight['origin']} → {flight['dest']}")
        print(f"Carrier: {flight['op_unique_carrier']}")
        print(f"Departure: {flight['crs_dep_time']}")
        print(f"Distance: {flight['distance']} miles")
        
        # Get comprehensive prediction
        prediction = predictor.predict_flight_comprehensive(flight)
        
        delay_pred = prediction['delay_prediction']
        print(f"\nPrediction Results:")
        print(f"Delay Probability: {delay_pred['delay_probability']:.1%}")
        print(f"Predicted Status: {'DELAYED' if delay_pred['is_delayed'] else 'ON TIME'}")
        print(f"Confidence: {delay_pred['confidence']:.1%}")
        
        if prediction['duration_prediction']:
            duration = prediction['duration_prediction']
            print(f"Expected Delay: {duration['predicted_delay_minutes']:.0f} minutes")
            print(f"Delay Category: {duration['delay_category']}")
        
        if prediction['risk_factors']:
            print(f"Risk Factors: {', '.join(prediction['risk_factors'])}")
        
        print(f"Model Used: {delay_pred['model_used']}")
        print("-" * 50)