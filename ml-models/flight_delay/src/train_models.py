#!/usr/bin/env python3
"""
Flight Delay Prediction Model Training
Uses scikit-learn models for delay prediction
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report, mean_absolute_error, mean_squared_error, r2_score
import joblib
import os
from datetime import datetime

class FlightDelayPredictor:
    def __init__(self, data_path):
        self.data_path = data_path
        self.models = {}
        self.encoders = {}
        self.scaler = StandardScaler()
        
    def load_and_preprocess_data(self):
        """Load and preprocess flight data"""
        print("Loading flight data...")
        
        # Try to load the main dataset, fallback to sample if needed
        try:
            df = pd.read_csv(os.path.join(self.data_path, 'flight_data_2024.csv'))
            print(f"Loaded full dataset: {len(df)} rows")
        except:
            df = pd.read_csv(os.path.join(self.data_path, 'flight_data_2024_sample.csv'))
            print(f"Loaded sample dataset: {len(df)} rows")
        
        # Convert date column
        df['fl_date'] = pd.to_datetime(df['fl_date'])
        
        # Create target variables
        df['is_delayed'] = (df['arr_delay'] > 15).astype(int)  # Binary: >15 min = delayed
        df['delay_minutes'] = df['arr_delay'].fillna(0)  # Regression target
        
        # Create time-based features
        df['hour'] = df['crs_dep_time'] // 100
        df['minute'] = df['crs_dep_time'] % 100
        df['day_of_week'] = df['day_of_week']
        df['month'] = df['month']
        df['is_weekend'] = df['day_of_week'].isin([6, 7]).astype(int)
        
        # Create rush hour indicator
        df['is_rush_hour'] = ((df['hour'].between(7, 9)) | (df['hour'].between(17, 19))).astype(int)
        
        # Distance categories
        df['distance_category'] = pd.cut(df['distance'], 
                                       bins=[0, 500, 1000, 2000, 5000], 
                                       labels=['short', 'medium', 'long', 'very_long'])
        
        # Remove cancelled and diverted flights for training
        df_clean = df[(df['cancelled'] == 0) & (df['diverted'] == 0)].copy()
        
        # Remove rows with missing arrival delay (our target)
        df_clean = df_clean.dropna(subset=['arr_delay'])
        
        print(f"Clean dataset: {len(df_clean)} rows")
        return df_clean
    
    def prepare_features(self, df):
        """Prepare features for modeling"""
        print("Preparing features...")
        
        # Categorical features to encode
        categorical_features = ['op_unique_carrier', 'origin', 'dest', 'distance_category']
        
        # Numerical features
        numerical_features = [
            'month', 'day_of_month', 'day_of_week', 'hour', 'minute',
            'distance', 'crs_elapsed_time', 'is_weekend', 'is_rush_hour'
        ]
        
        # Initialize feature dataframe
        X = pd.DataFrame()
        
        # Add numerical features
        for feature in numerical_features:
            if feature in df.columns:
                X[feature] = df[feature].fillna(0)
        
        # Encode categorical features
        for feature in categorical_features:
            if feature in df.columns:
                if feature not in self.encoders:
                    self.encoders[feature] = LabelEncoder()
                    X[feature] = self.encoders[feature].fit_transform(df[feature].astype(str))
                else:
                    # Handle unseen categories during prediction
                    labels = df[feature].astype(str)
                    # Replace unseen labels with most frequent class
                    most_frequent = self.encoders[feature].classes_[0]
                    labels = labels.apply(lambda x: x if x in self.encoders[feature].classes_ else most_frequent)
                    X[feature] = self.encoders[feature].transform(labels)
        
        print(f"Feature matrix shape: {X.shape}")
        return X
    
    def train_classification_models(self, X, y):
        """Train classification models for delay prediction"""
        print("Training classification models...")
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        models = {
            'random_forest_clf': RandomForestClassifier(n_estimators=100, random_state=42),
            'gradient_boosting_clf': GradientBoostingClassifier(random_state=42),
            'logistic_regression': LogisticRegression(random_state=42, max_iter=1000)
        }
        
        results = {}
        
        for name, model in models.items():
            print(f"Training {name}...")
            
            # Train model
            if name == 'logistic_regression':
                model.fit(X_train_scaled, y_train)
                y_pred = model.predict(X_test_scaled)
                y_proba = model.predict_proba(X_test_scaled)[:, 1]
            else:
                model.fit(X_train, y_train)
                y_pred = model.predict(X_test)
                y_proba = model.predict_proba(X_test)[:, 1]
            
            # Calculate metrics
            from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
            
            accuracy = accuracy_score(y_test, y_pred)
            precision = precision_score(y_test, y_pred)
            recall = recall_score(y_test, y_pred)
            f1 = f1_score(y_test, y_pred)
            
            results[name] = {
                'model': model,
                'accuracy': accuracy,
                'precision': precision,
                'recall': recall,
                'f1_score': f1,
                'predictions': y_pred,
                'probabilities': y_proba
            }
            
            print(f"{name} - Accuracy: {accuracy:.3f}, F1: {f1:.3f}")
        
        return results
    
    def train_regression_models(self, X, y):
        """Train regression models for delay duration prediction"""
        print("Training regression models...")
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        models = {
            'random_forest_reg': RandomForestRegressor(n_estimators=100, random_state=42),
            'linear_regression': LinearRegression()
        }
        
        results = {}
        
        for name, model in models.items():
            print(f"Training {name}...")
            
            # Train model
            if name == 'linear_regression':
                model.fit(X_train_scaled, y_train)
                y_pred = model.predict(X_test_scaled)
            else:
                model.fit(X_train, y_train)
                y_pred = model.predict(X_test)
            
            # Calculate metrics
            mae = mean_absolute_error(y_test, y_pred)
            rmse = np.sqrt(mean_squared_error(y_test, y_pred))
            r2 = r2_score(y_test, y_pred)
            
            results[name] = {
                'model': model,
                'mae': mae,
                'rmse': rmse,
                'r2_score': r2,
                'predictions': y_pred
            }
            
            print(f"{name} - MAE: {mae:.2f} min, RMSE: {rmse:.2f} min, R²: {r2:.3f}")
        
        return results
    
    def save_models(self, classification_results, regression_results):
        """Save trained models"""
        print("Saving models...")
        
        model_dir = os.path.join(os.path.dirname(self.data_path), 'models')
        os.makedirs(model_dir, exist_ok=True)
        
        # Save classification models
        for name, result in classification_results.items():
            model_path = os.path.join(model_dir, f'{name}.pkl')
            joblib.dump(result['model'], model_path)
            print(f"Saved {name} to {model_path}")
        
        # Save regression models
        for name, result in regression_results.items():
            model_path = os.path.join(model_dir, f'{name}.pkl')
            joblib.dump(result['model'], model_path)
            print(f"Saved {name} to {model_path}")
        
        # Save preprocessing objects
        joblib.dump(self.scaler, os.path.join(model_dir, 'scaler.pkl'))
        joblib.dump(self.encoders, os.path.join(model_dir, 'encoders.pkl'))
        
        # Save feature names
        feature_info = {
            'timestamp': datetime.now().isoformat(),
            'model_performance': {
                'classification': {name: {
                    'accuracy': result['accuracy'],
                    'f1_score': result['f1_score']
                } for name, result in classification_results.items()},
                'regression': {name: {
                    'mae': result['mae'],
                    'rmse': result['rmse'],
                    'r2_score': result['r2_score']
                } for name, result in regression_results.items()}
            }
        }
        
        import json
        with open(os.path.join(model_dir, 'model_info.json'), 'w') as f:
            json.dump(feature_info, f, indent=2)
        
        print("All models and preprocessing objects saved!")

def main():
    # Initialize predictor
    data_path = r'c:\Users\AnaghaK\Desktop\aerosense\ml-models\flight_delay\data'
    predictor = FlightDelayPredictor(data_path)
    
    try:
        # Load and preprocess data
        df = predictor.load_and_preprocess_data()
        
        # Prepare features
        X = predictor.prepare_features(df)
        
        # Prepare targets
        y_classification = df['is_delayed']
        y_regression = df['delay_minutes']
        
        # Train models
        classification_results = predictor.train_classification_models(X, y_classification)
        regression_results = predictor.train_regression_models(X, y_regression)
        
        # Save models
        predictor.save_models(classification_results, regression_results)
        
        print("\n" + "="*50)
        print("MODEL TRAINING COMPLETED!")
        print("="*50)
        
        print("\nCLASSIFICATION RESULTS:")
        for name, result in classification_results.items():
            print(f"{name:20} - Accuracy: {result['accuracy']:.3f}, F1: {result['f1_score']:.3f}")
        
        print("\nREGRESSION RESULTS:")
        for name, result in regression_results.items():
            print(f"{name:20} - MAE: {result['mae']:.2f} min, R²: {result['r2_score']:.3f}")
        
    except Exception as e:
        print(f"Error during training: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()