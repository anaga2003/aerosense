import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os
import time

class FastFlightPredictor:
    def __init__(self):
        self.model = None
        self.features = [
            "dep_delay", "distance", "air_time", 
            "weather_delay", "carrier_delay"
        ]
    
    def create_sample_data(self, n_samples=5000):
        """Create sample data for faster training"""
        print(f"🔄 Creating {n_samples} sample flight records...")
        
        np.random.seed(42)
        data = {
            'dep_delay': np.random.normal(10, 20, n_samples),
            'distance': np.random.normal(800, 400, n_samples),
            'air_time': np.random.normal(120, 60, n_samples),
            'weather_delay': np.random.exponential(5, n_samples),
            'carrier_delay': np.random.exponential(8, n_samples),
        }
        
        df = pd.DataFrame(data)
        
        # Create realistic delay logic
        delay_probability = (
            (df['dep_delay'] > 15) * 0.4 +
            (df['weather_delay'] > 10) * 0.3 +
            (df['carrier_delay'] > 10) * 0.2 +
            (df['distance'] > 1200) * 0.1
        )
        
        df['is_delayed'] = (np.random.random(n_samples) < delay_probability).astype(int)
        
        return df
    
    def train_fast_model(self, df=None):
        """Train optimized model for speed"""
        start_time = time.time()
        
        if df is None:
            df = self.create_sample_data()
        
        X = df[self.features].fillna(0)
        y = df['is_delayed']
        
        # Use smaller, faster model
        self.model = LogisticRegression(
            max_iter=100,
            random_state=42,
            n_jobs=-1
        )
        
        print("🧠 Training fast model...")
        self.model.fit(X, y)
        
        # Quick evaluation
        y_pred = self.model.predict(X)
        accuracy = accuracy_score(y, y_pred)
        
        training_time = time.time() - start_time
        
        print(f"✅ Model trained in {training_time:.2f} seconds")
        print(f"📊 Training Accuracy: {accuracy:.3f}")
        
        return self.model
    
    def save_model(self, path="models/fast_delay_model.pkl"):
        """Save the trained model"""
        os.makedirs("models", exist_ok=True)
        joblib.dump(self.model, path)
        print(f"💾 Model saved to {path}")
    
    def load_model(self, path="models/fast_delay_model.pkl"):
        """Load existing model"""
        if os.path.exists(path):
            self.model = joblib.load(path)
            print(f"📁 Model loaded from {path}")
            return True
        return False
    
    def predict_delay(self, flight_data):
        """Predict if flight will be delayed"""
        if self.model is None:
            raise ValueError("Model not trained or loaded!")
        
        df = pd.DataFrame([flight_data])
        prediction = self.model.predict(df[self.features])[0]
        probability = self.model.predict_proba(df[self.features])[0]
        
        return {
            'is_delayed': bool(prediction),
            'delay_probability': float(probability[1]),
            'on_time_probability': float(probability[0])
        }

# -----------------------------
# 🚀 MAIN EXECUTION
# -----------------------------
if __name__ == "__main__":
    predictor = FastFlightPredictor()
    
    # Try to load existing model, otherwise train new one
    if not predictor.load_model():
        predictor.train_fast_model()
        predictor.save_model()
    
    # Test predictions
    test_flights = [
        {
            "dep_delay": 5,
            "distance": 800,
            "air_time": 120,
            "weather_delay": 0,
            "carrier_delay": 2
        },
        {
            "dep_delay": 45,
            "distance": 1500,
            "air_time": 180,
            "weather_delay": 20,
            "carrier_delay": 15
        }
    ]
    
    print("\n✈️ Flight Delay Predictions:")
    print("-" * 50)
    
    for i, flight in enumerate(test_flights, 1):
        result = predictor.predict_delay(flight)
        status = "🚨 DELAYED" if result['is_delayed'] else "✅ ON TIME"
        confidence = result['delay_probability'] * 100
        
        print(f"Flight {i}: {status}")
        print(f"  Delay Probability: {confidence:.1f}%")
        print(f"  Departure Delay: {flight['dep_delay']} min")
        print(f"  Distance: {flight['distance']} miles")
        print()
