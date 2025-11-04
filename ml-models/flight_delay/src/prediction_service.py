"""
Flight Delay Prediction - Prediction Service
Handles model loading and real-time predictions
"""

import pandas as pd
import numpy as np
import joblib
import warnings
from datetime import datetime, timedelta
import os
warnings.filterwarnings('ignore')

class FlightDelayPredictor:
    def __init__(self, model_dir="models/"):
        self.model_dir = model_dir
        self.models = {}
        self.feature_columns = []
        self.load_models()
        
    def load_models(self):
        """Load trained models from disk"""
        try:
            # Load classification models
            clf_dir = os.path.join(self.model_dir, "classification/")
            if os.path.exists(clf_dir):
                for file in os.listdir(clf_dir):
                    if file.endswith('.pkl'):
                        model_name = file.replace('.pkl', '')
                        model_path = os.path.join(clf_dir, file)
                        self.models[f"clf_{model_name}"] = joblib.load(model_path)
                        print(f"Loaded classification model: {model_name}")
            
            # Load regression models
            reg_dir = os.path.join(self.model_dir, "regression/")
            if os.path.exists(reg_dir):
                for file in os.listdir(reg_dir):
                    if file.endswith('.pkl'):
                        model_name = file.replace('.pkl', '')
                        model_path = os.path.join(reg_dir, file)
                        self.models[f"reg_{model_name}"] = joblib.load(model_path)
                        print(f"Loaded regression model: {model_name}")
                        
            print(f"Total models loaded: {len(self.models)}")
            
        except Exception as e:
            print(f"Error loading models: {e}")
            print("Using fallback prediction logic")
    
    def prepare_single_flight_features(self, flight_data):
        """Prepare features for a single flight prediction"""
        # Convert to DataFrame if it's a dictionary
        if isinstance(flight_data, dict):
            df = pd.DataFrame([flight_data])
        else:
            df = flight_data.copy()
        
        # Basic time features
        if 'crs_dep_time' in df.columns:
            df['hour'] = df['crs_dep_time'] // 100
            df['minute'] = df['crs_dep_time'] % 100
            df['dep_hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
            df['dep_hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
        
        # Day features
        if 'day_of_week' in df.columns:
            df['is_weekend'] = df['day_of_week'].isin([6, 7]).astype(int)
            df['is_monday'] = (df['day_of_week'] == 1).astype(int)
            df['is_friday'] = (df['day_of_week'] == 5).astype(int)
        
        # Month features
        if 'month' in df.columns:
            df['is_summer'] = df['month'].isin([6, 7, 8]).astype(int)
            df['is_winter'] = df['month'].isin([12, 1, 2]).astype(int)
            df['is_holiday_season'] = df['month'].isin([11, 12]).astype(int)
        
        # Flight characteristics
        if 'distance' in df.columns:
            df['is_long_haul'] = (df['distance'] > 1500).astype(int)
            df['is_short_haul'] = (df['distance'] < 500).astype(int)
        
        # Rush hour indicators
        if 'hour' in df.columns:
            df['is_morning_rush'] = df['hour'].isin([6, 7, 8, 9]).astype(int)
            df['is_evening_rush'] = df['hour'].isin([17, 18, 19, 20]).astype(int)
        
        # Default values for missing advanced features
        advanced_features = {
            'origin_avg_delay': 0,
            'origin_delay_std': 20,
            'origin_flight_count': 100,
            'dest_avg_delay': 0,
            'dest_delay_std': 20,
            'dest_flight_count': 100,
            'carrier_avg_delay': 0,
            'carrier_delay_std': 20,
            'carrier_delay_rate': 0.3,
            'carrier_avg_distance': 800,
            'route_avg_delay': 0,
            'route_frequency': 50,
            'route_delay_rate': 0.3,
            'is_popular_route': 0,
            'day_of_year_sin': 0,
            'day_of_year_cos': 1,
            'week_of_year_sin': 0,
            'week_of_year_cos': 1,
            'is_holiday_period': 0,
            'is_spring_break': 0,
            'is_thanksgiving_week': 0,
            'distance_per_hour': 400,
            'origin_morning_flights': 0,
            'dest_evening_flights': 0,
            'carrier_route_experience': 1000,
            'origin_grouped': 0,
            'dest_grouped': 0,
            'carrier_grouped': 0
        }
        
        # Add missing features with default values
        for feature, default_value in advanced_features.items():
            if feature not in df.columns:
                df[feature] = default_value
        
        return df
    
    def predict_delay_probability(self, flight_data):
        """Predict probability of delay for a flight"""
        try:
            # Prepare features
            df = self.prepare_single_flight_features(flight_data)
            
            # Get predictions from classification models
            predictions = {}
            
            for model_name, model in self.models.items():
                if model_name.startswith('clf_'):
                    try:
                        if hasattr(model, 'predict_proba'):
                            prob = model.predict_proba(df)[0][1]  # Probability of delay
                        else:
                            prob = model.predict(df)[0]
                        predictions[model_name] = prob
                    except:
                        # Fallback prediction
                        predictions[model_name] = self._fallback_delay_probability(flight_data)
            
            # Ensemble prediction (average)
            if predictions:
                avg_probability = np.mean(list(predictions.values()))
            else:
                avg_probability = self._fallback_delay_probability(flight_data)
            
            return {
                'delay_probability': float(avg_probability),
                'is_likely_delayed': bool(avg_probability > 0.5),
                'confidence': 'High' if max(predictions.values()) - min(predictions.values()) < 0.2 else 'Medium',
                'individual_predictions': predictions
            }
            
        except Exception as e:
            print(f"Error in delay prediction: {e}")
            return {
                'delay_probability': self._fallback_delay_probability(flight_data),
                'is_likely_delayed': False,
                'confidence': 'Low',
                'error': str(e)
            }
    
    def predict_delay_duration(self, flight_data):
        """Predict delay duration in minutes"""
        try:
            # Prepare features
            df = self.prepare_single_flight_features(flight_data)
            
            # Get predictions from regression models
            predictions = {}
            
            for model_name, model in self.models.items():
                if model_name.startswith('reg_'):
                    try:
                        duration = model.predict(df)[0]
                        predictions[model_name] = duration
                    except:
                        # Fallback prediction
                        predictions[model_name] = self._fallback_delay_duration(flight_data)
            
            # Ensemble prediction (average)
            if predictions:
                avg_duration = np.mean(list(predictions.values()))
            else:
                avg_duration = self._fallback_delay_duration(flight_data)
            
            return {
                'predicted_delay_minutes': float(avg_duration),
                'delay_category': self._categorize_delay(avg_duration),
                'individual_predictions': predictions
            }
            
        except Exception as e:
            print(f"Error in duration prediction: {e}")
            return {
                'predicted_delay_minutes': self._fallback_delay_duration(flight_data),
                'delay_category': 'Unknown',
                'error': str(e)
            }
    
    def _fallback_delay_probability(self, flight_data):
        """Fallback delay probability calculation"""
        base_prob = 0.3  # Base 30% chance of delay
        
        # Adjust based on simple rules
        if isinstance(flight_data, dict):
            # Rush hour adjustment
            hour = flight_data.get('crs_dep_time', 1200) // 100
            if hour in [7, 8, 17, 18, 19]:
                base_prob += 0.1
            
            # Weekend adjustment
            day_of_week = flight_data.get('day_of_week', 3)
            if day_of_week in [5, 6, 7]:  # Friday, Saturday, Sunday
                base_prob += 0.05
            
            # Distance adjustment
            distance = flight_data.get('distance', 800)
            if distance > 2000:  # Long haul
                base_prob += 0.05
        
        return min(base_prob, 0.8)  # Cap at 80%
    
    def _fallback_delay_duration(self, flight_data):
        """Fallback delay duration calculation"""
        base_delay = 15  # Base 15 minutes
        
        if isinstance(flight_data, dict):
            # Adjust based on simple rules
            hour = flight_data.get('crs_dep_time', 1200) // 100
            if hour in [7, 8, 17, 18, 19]:
                base_delay += 10
            
            distance = flight_data.get('distance', 800)
            if distance > 2000:
                base_delay += 5
        
        return base_delay
    
    def _categorize_delay(self, delay_minutes):
        """Categorize delay duration"""
        if delay_minutes <= 0:
            return "On Time"
        elif delay_minutes <= 15:
            return "Minor Delay"
        elif delay_minutes <= 60:
            return "Moderate Delay"
        else:
            return "Major Delay"
    
    def predict_flight_comprehensive(self, flight_data):
        """Comprehensive flight delay prediction"""
        delay_prob = self.predict_delay_probability(flight_data)
        delay_duration = self.predict_delay_duration(flight_data)
        
        # Calculate risk factors
        risk_factors = self._analyze_risk_factors(flight_data)
        
        return {
            'flight_info': flight_data,
            'delay_probability': delay_prob,
            'delay_duration': delay_duration,
            'risk_factors': risk_factors,
            'recommendation': self._generate_recommendation(delay_prob, delay_duration, risk_factors),
            'timestamp': datetime.now().isoformat()
        }
    
    def _analyze_risk_factors(self, flight_data):
        """Analyze risk factors for delay"""
        risk_factors = []
        
        if isinstance(flight_data, dict):
            # Time-based risks
            hour = flight_data.get('crs_dep_time', 1200) // 100
            if hour in [7, 8, 17, 18, 19]:
                risk_factors.append("Rush hour departure")
            
            # Day-based risks
            day_of_week = flight_data.get('day_of_week', 3)
            if day_of_week == 1:
                risk_factors.append("Monday departure (high traffic)")
            elif day_of_week == 5:
                risk_factors.append("Friday departure (weekend travel)")
            
            # Seasonal risks
            month = flight_data.get('month', 6)
            if month in [11, 12]:
                risk_factors.append("Holiday season")
            elif month in [6, 7, 8]:
                risk_factors.append("Summer travel season")
            
            # Distance-based risks
            distance = flight_data.get('distance', 800)
            if distance > 2000:
                risk_factors.append("Long-haul flight")
            elif distance < 300:
                risk_factors.append("Short regional flight")
        
        return risk_factors
    
    def _generate_recommendation(self, delay_prob, delay_duration, risk_factors):
        """Generate recommendation based on predictions"""
        prob = delay_prob.get('delay_probability', 0)
        duration = delay_duration.get('predicted_delay_minutes', 0)
        
        if prob < 0.3:
            return "Low delay risk. Flight likely to depart on time."
        elif prob < 0.6:
            recommendation = f"Moderate delay risk ({prob:.1%}). "
            if duration > 30:
                recommendation += f"Potential delay of {duration:.0f} minutes. "
            recommendation += "Monitor flight status closely."
            return recommendation
        else:
            recommendation = f"High delay risk ({prob:.1%}). "
            recommendation += f"Expected delay of {duration:.0f} minutes. "
            recommendation += "Consider alternative flights or adjust travel plans."
            return recommendation

# Example usage and testing
if __name__ == "__main__":
    # Initialize predictor
    predictor = FlightDelayPredictor()
    
    # Test prediction with sample flight data
    sample_flight = {
        'crs_dep_time': 800,  # 8:00 AM
        'day_of_week': 1,     # Monday
        'month': 12,          # December
        'distance': 1200,     # Miles
        'origin': 'JFK',
        'dest': 'LAX',
        'op_unique_carrier': 'AA'
    }
    
    print("Testing Flight Delay Predictor...")
    prediction = predictor.predict_flight_comprehensive(sample_flight)
    
    print("\nSample Prediction Results:")
    print(f"Delay Probability: {prediction['delay_probability']['delay_probability']:.2%}")
    print(f"Expected Delay: {prediction['delay_duration']['predicted_delay_minutes']:.0f} minutes")
    print(f"Risk Factors: {', '.join(prediction['risk_factors'])}")
    print(f"Recommendation: {prediction['recommendation']}")