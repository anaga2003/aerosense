"""
Flight Delay Prediction - Advanced Feature Engineering
Creates sophisticated features for better model performance
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, StandardScaler
import warnings
warnings.filterwarnings('ignore')

class FlightFeatureEngineer:
    def __init__(self):
        self.label_encoders = {}
        self.scaler = StandardScaler()
        
    def create_airport_features(self, df):
        """Create airport-based features"""
        # Airport performance metrics
        airport_delay_stats = df.groupby('origin')['arr_delay'].agg([
            'mean', 'std', 'count'
        ]).reset_index()
        airport_delay_stats.columns = ['origin', 'origin_avg_delay', 'origin_delay_std', 'origin_flight_count']
        
        dest_delay_stats = df.groupby('dest')['arr_delay'].agg([
            'mean', 'std', 'count'
        ]).reset_index()
        dest_delay_stats.columns = ['dest', 'dest_avg_delay', 'dest_delay_std', 'dest_flight_count']
        
        # Merge back to main dataframe
        df = df.merge(airport_delay_stats, on='origin', how='left')
        df = df.merge(dest_delay_stats, on='dest', how='left')
        
        # Fill missing values
        df['origin_avg_delay'] = df['origin_avg_delay'].fillna(df['arr_delay'].mean())
        df['origin_delay_std'] = df['origin_delay_std'].fillna(df['arr_delay'].std())
        df['origin_flight_count'] = df['origin_flight_count'].fillna(1)
        
        df['dest_avg_delay'] = df['dest_avg_delay'].fillna(df['arr_delay'].mean())
        df['dest_delay_std'] = df['dest_delay_std'].fillna(df['arr_delay'].std())
        df['dest_flight_count'] = df['dest_flight_count'].fillna(1)
        
        return df
    
    def create_carrier_features(self, df):
        """Create carrier-based features"""
        # Carrier performance metrics
        carrier_stats = df.groupby('op_unique_carrier').agg({
            'arr_delay': ['mean', 'std'],
            'is_delayed': 'mean',
            'distance': 'mean'
        }).reset_index()
        
        carrier_stats.columns = ['op_unique_carrier', 'carrier_avg_delay', 'carrier_delay_std', 
                                'carrier_delay_rate', 'carrier_avg_distance']
        
        df = df.merge(carrier_stats, on='op_unique_carrier', how='left')
        
        # Fill missing values
        df['carrier_avg_delay'] = df['carrier_avg_delay'].fillna(df['arr_delay'].mean())
        df['carrier_delay_std'] = df['carrier_delay_std'].fillna(df['arr_delay'].std())
        df['carrier_delay_rate'] = df['carrier_delay_rate'].fillna(df['is_delayed'].mean())
        df['carrier_avg_distance'] = df['carrier_avg_distance'].fillna(df['distance'].mean())
        
        return df
    
    def create_route_features(self, df):
        """Create route-specific features"""
        # Route popularity and performance
        df['route'] = df['origin'] + '_' + df['dest']
        
        route_stats = df.groupby('route').agg({
            'arr_delay': ['mean', 'count'],
            'is_delayed': 'mean'
        }).reset_index()
        
        route_stats.columns = ['route', 'route_avg_delay', 'route_frequency', 'route_delay_rate']
        
        df = df.merge(route_stats, on='route', how='left')
        
        # Fill missing values for new routes
        df['route_avg_delay'] = df['route_avg_delay'].fillna(df['arr_delay'].mean())
        df['route_frequency'] = df['route_frequency'].fillna(1)
        df['route_delay_rate'] = df['route_delay_rate'].fillna(df['is_delayed'].mean())
        
        # Route popularity indicators
        df['is_popular_route'] = (df['route_frequency'] > df['route_frequency'].quantile(0.75)).astype(int)
        
        return df
    
    def create_temporal_features(self, df):
        """Create advanced temporal features"""
        # Convert fl_date to datetime if not already
        if not pd.api.types.is_datetime64_any_dtype(df['fl_date']):
            df['fl_date'] = pd.to_datetime(df['fl_date'])
        
        # Day of year for seasonal patterns
        df['day_of_year'] = df['fl_date'].dt.dayofyear
        df['week_of_year'] = df['fl_date'].dt.isocalendar().week
        
        # Cyclical encoding for temporal features
        df['day_of_year_sin'] = np.sin(2 * np.pi * df['day_of_year'] / 365)
        df['day_of_year_cos'] = np.cos(2 * np.pi * df['day_of_year'] / 365)
        df['week_of_year_sin'] = np.sin(2 * np.pi * df['week_of_year'] / 52)
        df['week_of_year_cos'] = np.cos(2 * np.pi * df['week_of_year'] / 52)
        
        # Holiday and special period indicators
        df['is_holiday_period'] = df['fl_date'].apply(self._is_holiday_period).astype(int)
        df['is_spring_break'] = df['fl_date'].apply(self._is_spring_break).astype(int)
        df['is_thanksgiving_week'] = df['fl_date'].apply(self._is_thanksgiving_week).astype(int)
        
        return df
    
    def _is_holiday_period(self, date):
        """Check if date is in holiday period"""
        # Christmas/New Year period
        if (date.month == 12 and date.day >= 20) or (date.month == 1 and date.day <= 5):
            return True
        # Independence Day week
        if date.month == 7 and 1 <= date.day <= 7:
            return True
        return False
    
    def _is_spring_break(self, date):
        """Check if date is in spring break period (March-April)"""
        return date.month in [3, 4]
    
    def _is_thanksgiving_week(self, date):
        """Check if date is in Thanksgiving week"""
        if date.month == 11:
            # Find the fourth Thursday of November
            fourth_thursday = 22  # Approximate
            return fourth_thursday - 3 <= date.day <= fourth_thursday + 3
        return False
    
    def create_interaction_features(self, df):
        """Create interaction features"""
        # Distance-time interactions
        df['distance_per_hour'] = df['distance'] / np.maximum(df['flight_duration_scheduled'] / 60, 1)
        
        # Airport-time interactions
        df['origin_morning_flights'] = (df['is_morning_rush'] * df['origin_flight_count'])
        df['dest_evening_flights'] = (df['is_evening_rush'] * df['dest_flight_count'])
        
        # Carrier-route interactions
        df['carrier_route_experience'] = df['carrier_avg_distance'] * df['route_frequency']
        
        return df
    
    def encode_features(self, df, feature_columns):
        """Encode categorical features"""
        df_encoded = df.copy()
        
        categorical_features = ['origin_grouped', 'dest_grouped', 'carrier_grouped']
        
        for feature in categorical_features:
            if feature in df_encoded.columns:
                if feature not in self.label_encoders:
                    self.label_encoders[feature] = LabelEncoder()
                    df_encoded[feature] = self.label_encoders[feature].fit_transform(df_encoded[feature].astype(str))
                else:
                    # Handle new categories in test data
                    unique_vals = df_encoded[feature].unique()
                    known_vals = self.label_encoders[feature].classes_
                    new_vals = set(unique_vals) - set(known_vals)
                    
                    if new_vals:
                        # Map new values to existing ones or create new encoding
                        df_encoded[feature] = df_encoded[feature].astype(str)
                        for new_val in new_vals:
                            df_encoded[feature] = df_encoded[feature].replace(new_val, 'Other')
                    
                    df_encoded[feature] = self.label_encoders[feature].transform(df_encoded[feature].astype(str))
        
        return df_encoded
    
    def get_advanced_features(self):
        """Get list of all engineered features"""
        features = [
            # Basic features (from preprocessing)
            'hour', 'minute', 'dep_hour_sin', 'dep_hour_cos',
            'day_of_week', 'month', 'is_weekend', 'is_monday', 'is_friday',
            'is_summer', 'is_winter', 'is_holiday_season',
            'distance', 'flight_duration_scheduled', 
            'is_long_haul', 'is_short_haul',
            'is_morning_rush', 'is_evening_rush',
            
            # Airport features
            'origin_avg_delay', 'origin_delay_std', 'origin_flight_count',
            'dest_avg_delay', 'dest_delay_std', 'dest_flight_count',
            
            # Carrier features
            'carrier_avg_delay', 'carrier_delay_std', 'carrier_delay_rate', 'carrier_avg_distance',
            
            # Route features
            'route_avg_delay', 'route_frequency', 'route_delay_rate', 'is_popular_route',
            
            # Temporal features
            'day_of_year_sin', 'day_of_year_cos', 'week_of_year_sin', 'week_of_year_cos',
            'is_holiday_period', 'is_spring_break', 'is_thanksgiving_week',
            
            # Interaction features
            'distance_per_hour', 'origin_morning_flights', 'dest_evening_flights',
            'carrier_route_experience',
            
            # Encoded categorical
            'origin_grouped', 'dest_grouped', 'carrier_grouped'
        ]
        return features
    
    def engineer_features(self, df):
        """Complete feature engineering pipeline"""
        print("Starting advanced feature engineering...")
        
        # Airport features
        df = self.create_airport_features(df)
        print("✓ Airport features created")
        
        # Carrier features
        df = self.create_carrier_features(df)
        print("✓ Carrier features created")
        
        # Route features
        df = self.create_route_features(df)
        print("✓ Route features created")
        
        # Temporal features
        df = self.create_temporal_features(df)
        print("✓ Temporal features created")
        
        # Interaction features
        df = self.create_interaction_features(df)
        print("✓ Interaction features created")
        
        # Get feature columns
        feature_columns = self.get_advanced_features()
        
        # Encode categorical features
        df = self.encode_features(df, feature_columns)
        print("✓ Categorical features encoded")
        
        print(f"Feature engineering complete. Total features: {len(feature_columns)}")
        return df, feature_columns

if __name__ == "__main__":
    from data_preprocessing import FlightDataPreprocessor
    
    # Load and preprocess data
    preprocessor = FlightDataPreprocessor()
    df = preprocessor.preprocess_pipeline()
    
    # Engineer features
    engineer = FlightFeatureEngineer()
    df_engineered, feature_cols = engineer.engineer_features(df)
    
    print(f"\nFinal dataset shape: {df_engineered.shape}")
    print(f"Feature columns ({len(feature_cols)}): {feature_cols[:10]}...")  # Show first 10