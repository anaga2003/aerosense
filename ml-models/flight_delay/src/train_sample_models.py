#!/usr/bin/env python3
"""
Flight Delay Prediction - Sample Model Training
Memory-efficient training using sample dataset
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report, accuracy_score, f1_score
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
import os
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

class SampleFlightDelayPredictor:
    def __init__(self, data_path):
        self.data_path = data_path
        self.models = {}
        self.encoders = {}
        self.scaler = StandardScaler()
        
    def load_sample_data(self):
        """Load and preprocess sample flight data"""
        print("Loading sample flight data...")
        
        # Load sample dataset (much smaller)
        df = pd.read_csv(os.path.join(self.data_path, 'flight_data_2024_sample.csv'))
        print(f"Loaded sample dataset: {len(df)} rows")
        
        # Convert date column
        df['fl_date'] = pd.to_datetime(df['fl_date'])
        
        # Clean data - remove cancelled and diverted flights
        df = df[(df['cancelled'] == 0) & (df['diverted'] == 0)].copy()
        print(f"After cleaning: {len(df)} rows")
        
        # Create target variables
        df['is_delayed'] = (df['arr_delay'] > 15).astype(int)  # Binary: >15 min = delayed
        df['delay_minutes'] = df['arr_delay'].fillna(0)  # Regression target
        
        # Create time-based features
        df['month'] = df['fl_date'].dt.month
        df['day_of_week'] = df['fl_date'].dt.dayofweek
        df['hour'] = (df['crs_dep_time'] // 100).astype(int)
        df['minute'] = (df['crs_dep_time'] % 100).astype(int)
        
        # Create categorical features
        df['is_weekend'] = df['day_of_week'].isin([5, 6]).astype(int)
        df['is_rush_hour'] = df['hour'].isin([7, 8, 17, 18, 19]).astype(int)
        
        # Distance categories
        df['distance_category'] = pd.cut(df['distance'], 
                                       bins=[0, 500, 1500, 3000, float('inf')],
                                       labels=['Short', 'Medium', 'Long', 'Ultra'])
        
        return df
    
    def prepare_features(self, df):
        """Prepare features for modeling"""
        print("Preparing features...")
        
        # Select important features only
        feature_columns = [
            'month', 'day_of_week', 'hour', 'distance', 
            'crs_elapsed_time', 'is_weekend', 'is_rush_hour'
        ]
        
        # Categorical features to encode (limited set)
        categorical_features = ['op_unique_carrier', 'origin', 'dest']
        
        # Initialize feature dataframe
        X = pd.DataFrame()
        
        # Add numerical features
        for feature in feature_columns:
            if feature in df.columns:
                X[feature] = df[feature].fillna(0)
        
        # Encode categorical features (limit to top categories)
        for feature in categorical_features:
            if feature in df.columns:
                # Limit to top 20 categories to reduce memory usage
                top_categories = df[feature].value_counts().head(20).index
                df[f'{feature}_limited'] = df[feature].apply(
                    lambda x: x if x in top_categories else 'Other'
                )
                
                if feature not in self.encoders:
                    self.encoders[feature] = LabelEncoder()
                    X[feature] = self.encoders[feature].fit_transform(df[f'{feature}_limited'].astype(str))
                else:
                    # Handle unseen categories during prediction
                    labels = df[f'{feature}_limited'].astype(str)
                    most_frequent = self.encoders[feature].classes_[0] if len(self.encoders[feature].classes_) > 0 else 'Other'
                    labels = labels.apply(lambda x: x if x in self.encoders[feature].classes_ else most_frequent)
                    X[feature] = self.encoders[feature].transform(labels)
        
        print(f"Feature matrix shape: {X.shape}")
        return X
    
    def train_classification_model(self, X, y):
        """Train a single optimized classification model"""
        print("Training classification model...")
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Use Random Forest (good balance of performance and speed)
        model = RandomForestClassifier(
            n_estimators=50,  # Reduced for speed
            max_depth=10,     # Reduced for speed
            min_samples_split=20,
            min_samples_leaf=10,
            random_state=42,
            n_jobs=-1
        )
        
        print("Fitting model...")
        model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        
        print(f"Classification Results:")
        print(f"Accuracy: {accuracy:.3f}")
        print(f"F1-Score: {f1:.3f}")
        
        return {
            'model': model,
            'accuracy': accuracy,
            'f1_score': f1,
            'feature_names': X.columns.tolist()
        }
    
    def train_regression_model(self, X, y):
        """Train a single regression model for delay duration"""
        print("Training regression model...")
        
        # Only use delayed flights for regression
        delayed_mask = y > 0
        X_delayed = X[delayed_mask]
        y_delayed = y[delayed_mask]
        
        if len(X_delayed) < 100:
            print("Not enough delayed flights for regression training")
            return None
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X_delayed, y_delayed, test_size=0.2, random_state=42
        )
        
        # Use Random Forest Regressor
        model = RandomForestRegressor(
            n_estimators=50,  # Reduced for speed
            max_depth=10,     # Reduced for speed
            min_samples_split=10,
            min_samples_leaf=5,
            random_state=42,
            n_jobs=-1
        )
        
        print("Fitting regression model...")
        model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = model.predict(X_test)
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        r2 = r2_score(y_test, y_pred)
        
        print(f"Regression Results:")
        print(f"MAE: {mae:.2f} minutes")
        print(f"RMSE: {rmse:.2f} minutes")
        print(f"R²: {r2:.3f}")
        
        return {
            'model': model,
            'mae': mae,
            'rmse': rmse,
            'r2_score': r2,
            'feature_names': X.columns.tolist()
        }
    
    def save_models(self, classification_result, regression_result=None):
        """Save trained models"""
        print("Saving models...")
        
        # Create models directory
        models_dir = os.path.join(os.path.dirname(self.data_path), 'models')
        os.makedirs(models_dir, exist_ok=True)
        
        # Save classification model
        if classification_result:
            clf_path = os.path.join(models_dir, 'delay_classifier.pkl')
            joblib.dump(classification_result['model'], clf_path)
            print(f"Classification model saved to: {clf_path}")
            
            # Save encoders
            encoders_path = os.path.join(models_dir, 'encoders.pkl')
            joblib.dump(self.encoders, encoders_path)
            print(f"Encoders saved to: {encoders_path}")
            
            # Save feature names
            features_path = os.path.join(models_dir, 'feature_names.pkl')
            joblib.dump(classification_result['feature_names'], features_path)
            print(f"Feature names saved to: {features_path}")
        
        # Save regression model
        if regression_result:
            reg_path = os.path.join(models_dir, 'delay_regressor.pkl')
            joblib.dump(regression_result['model'], reg_path)
            print(f"Regression model saved to: {reg_path}")
    
    def test_prediction(self, classification_result):
        """Test prediction with sample data"""
        print("\nTesting prediction...")
        
        # Sample flight data
        sample_flight = {
            'month': 12,
            'day_of_week': 1,  # Monday
            'hour': 8,         # 8 AM
            'distance': 1200,
            'crs_elapsed_time': 180,
            'is_weekend': 0,
            'is_rush_hour': 1,
            'op_unique_carrier': 'AA',
            'origin': 'JFK',
            'dest': 'LAX'
        }
        
        # Prepare features for prediction
        test_df = pd.DataFrame([sample_flight])
        
        # Handle categorical encoding
        for feature in ['op_unique_carrier', 'origin', 'dest']:
            if feature in self.encoders:
                value = sample_flight[feature]
                if value in self.encoders[feature].classes_:
                    test_df[feature] = self.encoders[feature].transform([value])[0]
                else:
                    test_df[feature] = self.encoders[feature].transform([self.encoders[feature].classes_[0]])[0]
        
        # Select features used in training
        test_features = test_df[classification_result['feature_names']]
        
        # Make prediction
        prediction = classification_result['model'].predict(test_features)[0]
        probability = classification_result['model'].predict_proba(test_features)[0]
        
        print(f"Sample prediction:")
        print(f"Flight: {sample_flight['origin']} → {sample_flight['dest']}")
        print(f"Predicted delay: {'Yes' if prediction == 1 else 'No'}")
        print(f"Delay probability: {probability[1]:.3f}")
        
        return prediction, probability

def main():
    print("=" * 60)
    print("FLIGHT DELAY PREDICTION - SAMPLE MODEL TRAINING")
    print("=" * 60)
    
    # Initialize predictor
    data_path = r'c:\Users\AnaghaK\Desktop\aerosense\ml-models\flight_delay\data'
    predictor = SampleFlightDelayPredictor(data_path)
    
    try:
        # Load and preprocess data
        df = predictor.load_sample_data()
        
        # Prepare features
        X = predictor.prepare_features(df)
        
        # Prepare targets
        y_classification = df['is_delayed']
        y_regression = df['delay_minutes']
        
        print(f"\nDataset info:")
        print(f"Total flights: {len(df)}")
        print(f"Delayed flights: {y_classification.sum()} ({y_classification.mean()*100:.1f}%)")
        print(f"On-time flights: {len(df) - y_classification.sum()}")
        
        # Train classification model
        print(f"\n{'-'*50}")
        print("CLASSIFICATION TRAINING")
        print(f"{'-'*50}")
        classification_result = predictor.train_classification_model(X, y_classification)
        
        # Train regression model (if enough delayed flights)
        regression_result = None
        delayed_flights = (y_regression > 0).sum()
        if delayed_flights > 100:
            print(f"\n{'-'*50}")
            print("REGRESSION TRAINING")
            print(f"{'-'*50}")
            regression_result = predictor.train_regression_model(X, y_regression)
        else:
            print(f"\nSkipping regression training: only {delayed_flights} delayed flights")
        
        # Save models
        predictor.save_models(classification_result, regression_result)
        
        # Test prediction
        predictor.test_prediction(classification_result)
        
        print(f"\n{'='*60}")
        print("TRAINING COMPLETED SUCCESSFULLY!")
        print(f"{'='*60}")
        print(f"Classification Accuracy: {classification_result['accuracy']:.3f}")
        print(f"Classification F1-Score: {classification_result['f1_score']:.3f}")
        if regression_result:
            print(f"Regression MAE: {regression_result['mae']:.2f} minutes")
            print(f"Regression R²: {regression_result['r2_score']:.3f}")
        
    except Exception as e:
        print(f"Error during training: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()