"""
Flight Delay Prediction - Data Preprocessing Module
Handles data loading, cleaning, and basic preprocessing
"""

import pandas as pd
import numpy as np
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

class FlightDataPreprocessor:
    def __init__(self):
        self.data_path = "data/"
        self.processed_data = None
        
    def load_data(self, file_name="flight_data_2024.csv"):
        """Load flight data from CSV file"""
        try:
            df = pd.read_csv(f"{self.data_path}{file_name}")
            print(f"Data loaded successfully: {df.shape[0]} rows, {df.shape[1]} columns")
            return df
        except Exception as e:
            print(f"Error loading data: {e}")
            # Fallback to sample data
            df = pd.read_csv(f"{self.data_path}flight_data_2024_sample.csv")
            print(f"Fallback to sample data: {df.shape[0]} rows, {df.shape[1]} columns")
            return df
    
    def clean_data(self, df):
        """Clean and prepare the data"""
        # Convert date column
        df['fl_date'] = pd.to_datetime(df['fl_date'])
        
        # Handle missing values
        # For critical time fields, forward fill or drop
        critical_cols = ['dep_time', 'arr_time', 'dep_delay', 'arr_delay']
        
        # Fill missing delays with 0 (assuming on-time if not specified)
        df['dep_delay'] = df['dep_delay'].fillna(0)
        df['arr_delay'] = df['arr_delay'].fillna(0)
        
        # Drop cancelled flights for training (we'll predict cancellation separately)
        df_active = df[df['cancelled'] == 0].copy()
        
        # Remove extreme outliers (delays > 300 minutes are rare operational errors)
        df_active = df_active[
            (df_active['arr_delay'] >= -60) & 
            (df_active['arr_delay'] <= 300)
        ].copy()
        
        print(f"Data after cleaning: {df_active.shape[0]} rows")
        return df_active
    
    def create_target_variables(self, df):
        """Create target variables for different prediction tasks"""
        # Binary classification: On-time vs Delayed (>15 minutes)
        df['is_delayed'] = (df['arr_delay'] > 15).astype(int)
        
        # Multi-class classification
        df['delay_category'] = pd.cut(
            df['arr_delay'], 
            bins=[-float('inf'), -5, 15, 60, float('inf')],
            labels=['Early', 'OnTime', 'ShortDelay', 'LongDelay']
        )
        
        # Regression target (already have arr_delay)
        df['delay_minutes'] = df['arr_delay']
        
        return df
    
    def basic_feature_engineering(self, df):
        """Create basic features from existing data"""
        # Time-based features
        df['hour'] = df['crs_dep_time'] // 100
        df['minute'] = df['crs_dep_time'] % 100
        df['dep_hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
        df['dep_hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
        
        # Day features
        df['is_weekend'] = df['day_of_week'].isin([6, 7]).astype(int)
        df['is_monday'] = (df['day_of_week'] == 1).astype(int)
        df['is_friday'] = (df['day_of_week'] == 5).astype(int)
        
        # Month features (seasonal patterns)
        df['is_summer'] = df['month'].isin([6, 7, 8]).astype(int)
        df['is_winter'] = df['month'].isin([12, 1, 2]).astype(int)
        df['is_holiday_season'] = df['month'].isin([11, 12]).astype(int)
        
        # Flight characteristics
        df['flight_duration_scheduled'] = df['crs_elapsed_time']
        df['is_long_haul'] = (df['distance'] > 1500).astype(int)
        df['is_short_haul'] = (df['distance'] < 500).astype(int)
        
        # Rush hour indicators
        df['is_morning_rush'] = df['hour'].isin([6, 7, 8, 9]).astype(int)
        df['is_evening_rush'] = df['hour'].isin([17, 18, 19, 20]).astype(int)
        
        return df
    
    def encode_categorical_features(self, df):
        """Encode categorical features"""
        # Get top airports and carriers to avoid too many categories
        top_airports_origin = df['origin'].value_counts().head(50).index
        top_airports_dest = df['dest'].value_counts().head(50).index
        top_carriers = df['op_unique_carrier'].value_counts().head(20).index
        
        # Replace less frequent values with 'Other'
        df['origin_grouped'] = df['origin'].where(df['origin'].isin(top_airports_origin), 'Other')
        df['dest_grouped'] = df['dest'].where(df['dest'].isin(top_airports_dest), 'Other')
        df['carrier_grouped'] = df['op_unique_carrier'].where(df['op_unique_carrier'].isin(top_carriers), 'Other')
        
        return df
    
    def preprocess_pipeline(self, file_name="flight_data_2024.csv"):
        """Complete preprocessing pipeline"""
        print("Starting flight delay data preprocessing...")
        
        # Load data
        df = self.load_data(file_name)
        
        # Clean data
        df = self.clean_data(df)
        
        # Create targets
        df = self.create_target_variables(df)
        
        # Feature engineering
        df = self.basic_feature_engineering(df)
        
        # Encode categoricals
        df = self.encode_categorical_features(df)
        
        self.processed_data = df
        print(f"Preprocessing complete. Final dataset: {df.shape[0]} rows, {df.shape[1]} columns")
        
        return df
    
    def get_feature_columns(self):
        """Get list of feature columns for model training"""
        feature_cols = [
            # Time features
            'hour', 'minute', 'dep_hour_sin', 'dep_hour_cos',
            'day_of_week', 'month', 'is_weekend', 'is_monday', 'is_friday',
            'is_summer', 'is_winter', 'is_holiday_season',
            
            # Flight features
            'distance', 'flight_duration_scheduled', 
            'is_long_haul', 'is_short_haul',
            'is_morning_rush', 'is_evening_rush',
            
            # Categorical (will be encoded)
            'origin_grouped', 'dest_grouped', 'carrier_grouped'
        ]
        return feature_cols

if __name__ == "__main__":
    preprocessor = FlightDataPreprocessor()
    df = preprocessor.preprocess_pipeline()
    print(f"\nFeature columns: {preprocessor.get_feature_columns()}")
    print(f"\nTarget variables created:")
    print(f"- is_delayed: {df['is_delayed'].value_counts()}")
    print(f"- delay_category: {df['delay_category'].value_counts()}")