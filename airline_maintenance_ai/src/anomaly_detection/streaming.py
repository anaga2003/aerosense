"""
Real-time streaming anomaly detection
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Optional
from collections import deque, defaultdict
import time
from .detectors import ZScoreDetector, AnomalyClassifier

class StreamingAnomalyDetector:
    """Real-time anomaly detection for streaming data"""
    
    def __init__(self, window_size: int = 30, z_threshold: float = 2.5):
        self.window_size = window_size
        self.z_threshold = z_threshold
        self.buffers = defaultdict(lambda: defaultdict(lambda: deque(maxlen=window_size)))
        self.alert_history = []
        self.status_map = {}
    
    def process_batch(self, df: pd.DataFrame) -> tuple:
        """Process a batch of streaming data"""
        alerts = []
        
        for _, row in df.iterrows():
            aircraft_id = row["aircraft_id"]
            
            # Update status to normal initially
            if aircraft_id not in self.status_map:
                self.status_map[aircraft_id] = "Normal"
            
            # Process each sensor
            sensors = [col for col in df.columns if col not in ['aircraft_id', 'timestamp']]
            
            for sensor in sensors:
                if sensor in row:
                    # Update buffer
                    self.buffers[aircraft_id][sensor].append(row[sensor])
                    vals = list(self.buffers[aircraft_id][sensor])
                    
                    # Check for anomaly
                    if len(vals) >= 5:
                        mean = np.mean(vals)
                        std = np.std(vals) if np.std(vals) > 0 else 1e-6
                        z_score = (row[sensor] - mean) / std
                        
                        if abs(z_score) > self.z_threshold:
                            severity = AnomalyClassifier.classify_severity(z_score, self.z_threshold)
                            
                            alert = {
                                "aircraft_id": aircraft_id,
                                "timestamp": row["timestamp"],
                                "sensor": sensor,
                                "value": row[sensor],
                                "zscore": round(z_score, 2),
                                "severity": severity
                            }
                            
                            alerts.append(alert)
                            self.alert_history.append(alert)
                            
                            # Update status
                            if severity == "Critical":
                                self.status_map[aircraft_id] = "Critical"
                            elif severity == "Warning" and self.status_map[aircraft_id] != "Critical":
                                self.status_map[aircraft_id] = "Warning"
        
        # Reset status for aircraft without recent alerts
        current_time = pd.Timestamp.now()
        for aircraft_id in self.status_map:
            recent_alerts = [a for a in self.alert_history 
                           if a['aircraft_id'] == aircraft_id and 
                           (current_time - a['timestamp']).total_seconds() < 30]
            
            if not recent_alerts:
                self.status_map[aircraft_id] = "Normal"
        
        return pd.DataFrame(alerts), dict(self.status_map)
    
    def get_alert_messages(self, alerts: pd.DataFrame) -> List[str]:
        """Generate alert messages from alerts DataFrame"""
        messages = []
        for _, alert in alerts.iterrows():
            message = AnomalyClassifier.generate_alert_message(alert.to_dict())
            messages.append(message)
        return messages
    
    def get_status_summary(self) -> pd.DataFrame:
        """Get current status summary for all aircraft"""
        return pd.DataFrame([
            {"Aircraft": aircraft_id, "Status": status}
            for aircraft_id, status in self.status_map.items()
        ])
    
    def clear_history(self):
        """Clear alert history"""
        self.alert_history = []
    
    def get_recent_alerts(self, limit: int = 10) -> pd.DataFrame:
        """Get most recent alerts"""
        if not self.alert_history:
            return pd.DataFrame()
        
        recent = self.alert_history[-limit:]
        return pd.DataFrame(recent)


class StreamingEmulator:
    """Emulates streaming data processing"""
    
    def __init__(self, data: pd.DataFrame, batch_size: int = 50, delay: float = 1.0):
        self.data = data
        self.batch_size = batch_size
        self.delay = delay
        self.current_index = 0
        self.detector = StreamingAnomalyDetector()
    
    def get_next_batch(self) -> Optional[pd.DataFrame]:
        """Get next batch of data"""
        if self.current_index >= len(self.data):
            return None
        
        end_index = min(self.current_index + self.batch_size, len(self.data))
        batch = self.data.iloc[self.current_index:end_index].copy()
        self.current_index = end_index
        
        return batch
    
    def stream(self) -> tuple:
        """Generator that yields streaming results"""
        while True:
            batch = self.get_next_batch()
            if batch is None:
                break
            
            alerts, status_map = self.detector.process_batch(batch)
            messages = self.detector.get_alert_messages(alerts)
            status_df = self.detector.get_status_summary()
            recent_alerts = self.detector.get_recent_alerts()
            
            yield {
                'batch': batch,
                'alerts': alerts,
                'status_map': status_map,
                'status_df': status_df,
                'messages': messages,
                'recent_alerts': recent_alerts,
                'batch_timestamp': batch['timestamp'].iloc[-1] if not batch.empty else None
            }
            
            time.sleep(self.delay)


if __name__ == "__main__":
    # Demo streaming detection
    from ..data.simulator import AircraftSimulator
    
    # Generate sample data
    simulator = AircraftSimulator()
    data = simulator.simulate_fleet(fleet_size=3, duration_minutes=5)
    
    print(f"Starting streaming detection with {len(data)} records")
    
    # Create streaming emulator
    emulator = StreamingEmulator(data, batch_size=20, delay=0.5)
    
    # Process streaming data
    batch_count = 0
    total_alerts = 0
    
    for result in emulator.stream():
        batch_count += 1
        batch_alerts = len(result['alerts'])
        total_alerts += batch_alerts
        
        print(f"Batch {batch_count}: {len(result['batch'])} records, {batch_alerts} alerts")
        
        if batch_alerts > 0:
            print(f"  Status: {result['status_map']}")
            for msg in result['messages'][-3:]:  # Show last 3 messages
                print(f"  {msg}")
        
        if batch_count >= 10:  # Limit demo
            break
    
    print(f"Demo completed: {batch_count} batches processed, {total_alerts} total alerts")