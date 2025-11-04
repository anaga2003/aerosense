"""
Aircraft Telemetry Simulator
Generates realistic aircraft sensor data with flight phases and anomalies
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import yaml
import os

class AircraftSimulator:
    """Simulates aircraft telemetry data with realistic flight patterns"""
    
    def __init__(self, config_path: Optional[str] = None):
        """Initialize simulator with configuration"""
        if config_path is None:
            config_path = os.path.join(os.path.dirname(__file__), '..', '..', 'config', 'settings.yaml')
        
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.simulation_config = self.config['simulation']
        self.aircraft_config = self.config['aircraft']
    
    def get_flight_phase(self, time_fraction: float) -> str:
        """Determine flight phase based on time fraction"""
        if time_fraction < 0.05:
            return 'taxi'
        elif time_fraction < 0.08:
            return 'takeoff'
        elif time_fraction < 0.18:
            return 'climb'
        elif time_fraction < 0.78:
            return 'cruise'
        elif time_fraction < 0.95:
            return 'descent'
        else:
            return 'landing'
    
    def calculate_altitude(self, time_fraction: float, phase: str) -> float:
        """Calculate altitude based on flight phase"""
        if phase in ['climb', 'cruise']:
            return time_fraction * 38000
        else:
            return max(0, time_fraction * 10000)
    
    def calculate_airspeed(self, time_fraction: float, phase: str) -> float:
        """Calculate airspeed based on flight phase"""
        if phase in ['climb', 'cruise']:
            return 200 + 100 * np.sin(time_fraction * 10)
        else:
            return 50 + 150 * time_fraction
    
    def inject_anomaly(self, sensor: str, base_value: float) -> float:
        """Inject anomalies into sensor readings"""
        if sensor == 'engine_temp':
            return base_value + 60 + np.random.rand() * 80
        elif sensor == 'vibration':
            return base_value + 0.01 + np.random.rand() * 0.02
        elif sensor == 'oil_pressure':
            return base_value + (20 + np.random.randn() * 10)
        elif sensor == 'altitude':
            return base_value * (1 + np.random.uniform(-0.1, 0.1))
        elif sensor == 'airspeed':
            return base_value * (1 + np.random.uniform(-0.15, 0.15))
        else:
            return base_value * (1 + np.random.uniform(-0.2, 0.2))
    
    def simulate_fleet(self, fleet_size: Optional[int] = None, 
                      duration_minutes: Optional[int] = None,
                      sample_hz: Optional[float] = None,
                      anomaly_prob: Optional[float] = None,
                      seed: Optional[int] = None) -> pd.DataFrame:
        """Generate telemetry data for entire fleet"""
        
        # Use config defaults if not provided
        fleet_size = fleet_size or self.simulation_config['fleet_size']
        duration_minutes = duration_minutes or self.simulation_config['duration_minutes']
        sample_hz = sample_hz or self.simulation_config['sample_hz']
        anomaly_prob = anomaly_prob or self.simulation_config['anomaly_prob']
        seed = seed or self.simulation_config['seed']
        
        if seed:
            np.random.seed(seed)
        
        rows = []
        total_samples = int(duration_minutes * 60 * sample_hz)
        base_time = datetime.utcnow().replace(microsecond=0)
        
        for i in range(fleet_size):
            aircraft_id = f"AIR_{100+i}"
            
            # Base sensor values for this aircraft
            base_values = {
                'engine_temp': 680 + np.random.randn() * 5,
                'vibration': 0.002 + abs(np.random.randn()) * 0.001,
                'oil_pressure': 60 + np.random.randn() * 2,
                'cabin_pressure': 14.7 + np.random.randn() * 0.5,
                'hydraulics': 3000 + np.random.randn() * 100
            }
            
            for t in range(total_samples):
                timestamp = base_time + timedelta(seconds=int(t / sample_hz))
                time_fraction = t / max(1, total_samples)
                
                # Determine flight phase
                phase = self.get_flight_phase(time_fraction)
                altitude = self.calculate_altitude(time_fraction, phase)
                airspeed = self.calculate_airspeed(time_fraction, phase)
                
                # Generate sensor readings with some noise
                engine_temp = base_values['engine_temp'] + np.random.randn() * 2 + (0.0005 * altitude)
                vibration = base_values['vibration'] + abs(np.random.randn()) * 0.0008
                oil_pressure = base_values['oil_pressure'] + np.random.randn() * 1.2
                cabin_pressure = base_values['cabin_pressure'] + np.random.randn() * 0.2
                hydraulics = base_values['hydraulics'] + np.random.randn() * 50
                
                # Check for anomalies
                anomaly = False
                if np.random.rand() < anomaly_prob:
                    sensor_choice = np.random.choice(['engine_temp', 'vibration', 'oil_pressure', 'cabin_pressure', 'hydraulics'])
                    
                    if sensor_choice == 'engine_temp':
                        engine_temp = self.inject_anomaly('engine_temp', engine_temp)
                    elif sensor_choice == 'vibration':
                        vibration = self.inject_anomaly('vibration', vibration)
                    elif sensor_choice == 'oil_pressure':
                        oil_pressure = self.inject_anomaly('oil_pressure', oil_pressure)
                    elif sensor_choice == 'cabin_pressure':
                        cabin_pressure = self.inject_anomaly('cabin_pressure', cabin_pressure)
                    elif sensor_choice == 'hydraulics':
                        hydraulics = self.inject_anomaly('hydraulics', hydraulics)
                    
                    anomaly = True
                
                # Create record
                rows.append({
                    'aircraft_id': aircraft_id,
                    'timestamp': timestamp,
                    'flight_phase': phase,
                    'altitude': round(float(altitude), 1),
                    'airspeed': round(float(airspeed), 1),
                    'engine_temp': round(float(engine_temp), 3),
                    'vibration': round(float(vibration), 6),
                    'oil_pressure': round(float(oil_pressure), 3),
                    'cabin_pressure': round(float(cabin_pressure), 3),
                    'hydraulics': round(float(hydraulics), 1),
                    'sim_anomaly': anomaly
                })
        
        df = pd.DataFrame(rows)
        df = df.sort_values(['aircraft_id', 'timestamp']).reset_index(drop=True)
        return df

    def save_data(self, df: pd.DataFrame, filename: str = None) -> str:
        """Save generated data to CSV"""
        if filename is None:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"telemetry_data_{timestamp}.csv"
        
        output_path = os.path.join(self.config['output']['data_dir'], filename)
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        df.to_csv(output_path, index=False)
        
        return output_path


if __name__ == "__main__":
    # Demo usage
    simulator = AircraftSimulator()
    data = simulator.simulate_fleet()
    
    print(f"Generated {len(data)} telemetry records")
    print(f"Aircraft IDs: {data['aircraft_id'].unique()}")
    print(f"Time range: {data['timestamp'].min()} to {data['timestamp'].max()}")
    print(f"Anomalies: {data['sim_anomaly'].sum()}")
    
    # Save data
    output_file = simulator.save_data(data)
    print(f"Data saved to: {output_file}")