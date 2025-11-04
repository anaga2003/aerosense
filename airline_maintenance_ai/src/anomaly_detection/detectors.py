"""
Anomaly Detection Algorithms
Implements various anomaly detection methods for aircraft telemetry
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Optional, Tuple
from collections import deque
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import yaml
import os

class ZScoreDetector:
    """Z-score based anomaly detection with rolling windows"""
    
    def __init__(self, window_size: int = 24, threshold: float = 2.5):
        self.window_size = window_size
        self.threshold = threshold
        self.buffers = {}
    
    def detect_anomalies(self, df: pd.DataFrame) -> pd.DataFrame:
        """Detect anomalies using z-score method"""
        alerts = []
        
        for _, row in df.iterrows():
            aircraft_id = row['aircraft_id']
            
            # Initialize buffers for new aircraft
            if aircraft_id not in self.buffers:
                sensors = [col for col in df.columns if col not in ['aircraft_id', 'timestamp', 'flight_phase', 'sim_anomaly']]
                self.buffers[aircraft_id] = {
                    sensor: deque(maxlen=self.window_size) for sensor in sensors
                }
            
            # Update buffers and check for anomalies
            for sensor in self.buffers[aircraft_id]:
                if sensor in row:
                    self.buffers[aircraft_id][sensor].append(row[sensor])
                    
                    # Check for anomaly if we have enough data
                    values = list(self.buffers[aircraft_id][sensor])
                    if len(values) >= max(4, self.window_size // 2):
                        mean = np.mean(values)
                        std = np.std(values, ddof=0)
                        if std == 0:
                            std = 1e-6
                        
                        z_score = (row[sensor] - mean) / std
                        
                        if abs(z_score) > self.threshold:
                            alerts.append({
                                'aircraft_id': aircraft_id,
                                'timestamp': row['timestamp'],
                                'sensor': sensor,
                                'value': row[sensor],
                                'zscore': float(z_score),
                                'reason': f'zscore>{self.threshold}'
                            })
        
        return pd.DataFrame(alerts)

class IsolationForestDetector:
    """Isolation Forest based anomaly detection"""
    
    def __init__(self, contamination: float = 0.1, random_state: int = 42):
        self.contamination = contamination
        self.random_state = random_state
        self.models = {}
        self.scalers = {}
    
    def fit_and_detect(self, df: pd.DataFrame) -> pd.DataFrame:
        """Fit Isolation Forest and detect anomalies"""
        alerts = []
        
        # Group by aircraft for individual models
        for aircraft_id in df['aircraft_id'].unique():
            aircraft_data = df[df['aircraft_id'] == aircraft_id].copy()
            
            # Select numeric columns for anomaly detection
            numeric_cols = aircraft_data.select_dtypes(include=[np.number]).columns
            feature_cols = [col for col in numeric_cols if col not in ['sim_anomaly']]
            
            if len(feature_cols) == 0:
                continue
            
            # Prepare features
            X = aircraft_data[feature_cols].fillna(0)
            
            if len(X) < 10:  # Need minimum samples
                continue
            
            # Scale features
            scaler = StandardScaler()
            X_scaled = scaler.fit_transform(X)
            
            # Fit Isolation Forest
            iso_forest = IsolationForest(
                contamination=self.contamination,
                random_state=self.random_state,
                n_estimators=100
            )
            
            # Detect anomalies
            anomaly_labels = iso_forest.fit_predict(X_scaled)
            anomaly_scores = iso_forest.decision_function(X_scaled)
            
            # Store models for future use
            self.models[aircraft_id] = iso_forest
            self.scalers[aircraft_id] = scaler
            
            # Create alerts for anomalies
            anomaly_indices = np.where(anomaly_labels == -1)[0]
            
            for idx in anomaly_indices:
                alerts.append({
                    'aircraft_id': aircraft_id,
                    'timestamp': aircraft_data.iloc[idx]['timestamp'],
                    'sensor': 'multivariate',
                    'value': float(anomaly_scores[idx]),
                    'zscore': float(anomaly_scores[idx]),
                    'reason': f'isolation_forest<{self.contamination}'
                })
        
        return pd.DataFrame(alerts)

class HybridDetector:
    """Combines multiple detection methods"""
    
    def __init__(self, config_path: Optional[str] = None):
        if config_path is None:
            config_path = os.path.join(os.path.dirname(__file__), '..', '..', 'config', 'settings.yaml')
        
        with open(config_path, 'r') as f:
            config = yaml.safe_load(f)
        
        detection_config = config['detection']
        
        self.z_detector = ZScoreDetector(
            window_size=detection_config['window_size'],
            threshold=detection_config['z_threshold']
        )
        
        self.iso_detector = IsolationForestDetector(
            contamination=detection_config['ml_contamination']
        )
    
    def detect_all(self, df: pd.DataFrame) -> Dict[str, pd.DataFrame]:
        """Run all detection methods"""
        results = {}
        
        # Z-score detection
        results['zscore'] = self.z_detector.detect_anomalies(df)
        
        # Isolation Forest detection
        results['isolation_forest'] = self.iso_detector.fit_and_detect(df)
        
        # Combined results
        all_alerts = []
        for method, alerts in results.items():
            if not alerts.empty:
                alerts_copy = alerts.copy()
                alerts_copy['detection_method'] = method
                all_alerts.append(alerts_copy)
        
        if all_alerts:
            results['combined'] = pd.concat(all_alerts, ignore_index=True)
        else:
            results['combined'] = pd.DataFrame()
        
        return results

class AnomalyClassifier:
    """Classifies anomaly severity levels"""
    
    @staticmethod
    def classify_severity(zscore: float, threshold: float = 2.5) -> str:
        """Classify anomaly severity based on z-score"""
        abs_zscore = abs(zscore)
        
        if abs_zscore >= threshold * 2:
            return "Critical"
        elif abs_zscore >= threshold * 1.5:
            return "Warning"
        elif abs_zscore >= threshold:
            return "Minor"
        else:
            return "Normal"
    
    @staticmethod
    def generate_alert_message(alert: Dict) -> str:
        """Generate human-readable alert message"""
        aircraft_id = alert['aircraft_id']
        sensor = alert['sensor']
        severity = AnomalyClassifier.classify_severity(alert['zscore'])
        
        if severity == "Critical":
            return f"🔥 {aircraft_id}: {sensor} CRITICAL condition – check immediately!"
        elif severity == "Warning":
            return f"⚠️ {aircraft_id}: {sensor} showing unusual values."
        elif severity == "Minor":
            return f"ℹ️ {aircraft_id}: {sensor} minor deviation detected."
        else:
            return f"✅ {aircraft_id}: {sensor} within normal range."


if __name__ == "__main__":
    # Demo usage
    from ..data.simulator import AircraftSimulator
    
    # Generate sample data
    simulator = AircraftSimulator()
    data = simulator.simulate_fleet(fleet_size=2, duration_minutes=10)
    
    print(f"Generated {len(data)} records")
    
    # Test Z-score detector
    z_detector = ZScoreDetector()
    z_alerts = z_detector.detect_anomalies(data)
    print(f"Z-score alerts: {len(z_alerts)}")
    
    # Test Isolation Forest detector
    iso_detector = IsolationForestDetector()
    iso_alerts = iso_detector.fit_and_detect(data)
    print(f"Isolation Forest alerts: {len(iso_alerts)}")
    
    # Test Hybrid detector
    hybrid_detector = HybridDetector()
    all_results = hybrid_detector.detect_all(data)
    print(f"Total combined alerts: {len(all_results['combined'])}")
    
    # Test severity classification
    if not z_alerts.empty:
        sample_alert = z_alerts.iloc[0].to_dict()
        severity = AnomalyClassifier.classify_severity(sample_alert['zscore'])
        message = AnomalyClassifier.generate_alert_message(sample_alert)
        print(f"Sample alert: {severity} - {message}")