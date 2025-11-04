"""
Real-time data generation utilities for streaming applications
"""

import pandas as pd
import numpy as np
from datetime import datetime
from typing import List, Dict, Optional
import yaml
import os

class RealTimeDataGenerator:
    """Generates real-time telemetry data for streaming applications"""
    
    def __init__(self, config_path: Optional[str] = None):
        """Initialize with configuration"""
        if config_path is None:
            config_path = os.path.join(os.path.dirname(__file__), '..', '..', 'config', 'settings.yaml')
        
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.aircraft_types = self.config['aircraft']['types']
        self.sensors = self.config['aircraft']['sensors']
    
    def generate_batch(self, batch_size: int = 50) -> pd.DataFrame:
        """Generate a batch of telemetry data"""
        rows = []
        now = datetime.now()
        
        for _ in range(batch_size):
            aircraft_id = np.random.choice(self.aircraft_types)
            sensor = np.random.choice(self.sensors)
            
            # Generate realistic values based on sensor type
            if sensor == "engine_temp":
                value = np.random.normal(200, 15)  # 200°C baseline
            elif sensor == "vibration":
                value = np.random.normal(5, 1)     # 5 mm/s baseline
            elif sensor == "oil_pressure":
                value = np.random.normal(50, 5)    # 50 psi baseline
            elif sensor == "altitude":
                value = np.random.normal(35000, 5000)  # Flight altitude
            elif sensor == "airspeed":
                value = np.random.normal(450, 50)  # Knots
            elif sensor == "cabin_pressure":
                value = np.random.normal(14.7, 1)  # psi
            elif sensor == "hydraulics":
                value = np.random.normal(3000, 200)  # psi
            else:
                value = np.random.normal(100, 20)  # Default
            
            rows.append({
                "aircraft_id": aircraft_id,
                "sensor": sensor,
                "value": float(value),
                "timestamp": now
            })
        
        return pd.DataFrame(rows)
    
    def generate_multi_aircraft_batch(self, batch_size: int = 30) -> pd.DataFrame:
        """Generate batch with multiple sensors per aircraft"""
        rows = []
        
        for _ in range(batch_size):
            for aircraft_id in self.aircraft_types:
                rows.append({
                    "aircraft_id": aircraft_id,
                    "timestamp": pd.Timestamp.now(),
                    "engine_temp": np.random.normal(200, 15),
                    "vibration": np.random.normal(5, 1),
                    "oil_pressure": np.random.normal(50, 5)
                })
        
        return pd.DataFrame(rows)


if __name__ == "__main__":
    generator = RealTimeDataGenerator()
    
    # Generate sample batch
    batch = generator.generate_batch(100)
    print(f"Generated batch with {len(batch)} records")
    print(batch.head())
    
    # Generate multi-aircraft batch
    multi_batch = generator.generate_multi_aircraft_batch(20)
    print(f"\nGenerated multi-aircraft batch with {len(multi_batch)} records")
    print(multi_batch.head())