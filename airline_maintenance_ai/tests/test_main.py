"""
Unit tests for the Airline Maintenance AI system
"""

import unittest
import pandas as pd
import numpy as np
import sys
import os

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

from src.data.simulator import AircraftSimulator
from src.anomaly_detection.detectors import ZScoreDetector, HybridDetector
from src.data.data_generator import RealTimeDataGenerator

class TestAircraftSimulator(unittest.TestCase):
    """Test the aircraft simulator"""
    
    def setUp(self):
        """Set up test fixtures"""
        self.simulator = AircraftSimulator()
    
    def test_fleet_simulation(self):
        """Test fleet simulation generates correct structure"""
        data = self.simulator.simulate_fleet(fleet_size=2, duration_minutes=5)
        
        # Check basic structure
        self.assertIsInstance(data, pd.DataFrame)
        self.assertGreater(len(data), 0)
        
        # Check required columns
        required_cols = ['aircraft_id', 'timestamp', 'engine_temp', 'altitude']
        for col in required_cols:
            self.assertIn(col, data.columns)
        
        # Check aircraft count
        self.assertEqual(data['aircraft_id'].nunique(), 2)
    
    def test_flight_phases(self):
        """Test flight phase calculation"""
        phases = [
            self.simulator.get_flight_phase(0.02),  # taxi
            self.simulator.get_flight_phase(0.06),  # takeoff
            self.simulator.get_flight_phase(0.15),  # climb
            self.simulator.get_flight_phase(0.5),   # cruise
            self.simulator.get_flight_phase(0.9),   # descent
            self.simulator.get_flight_phase(0.98)   # landing
        ]
        
        expected = ['taxi', 'takeoff', 'climb', 'cruise', 'descent', 'landing']
        self.assertEqual(phases, expected)

class TestAnomalyDetectors(unittest.TestCase):
    """Test anomaly detection algorithms"""
    
    def setUp(self):
        """Set up test fixtures"""
        self.simulator = AircraftSimulator()
        self.data = self.simulator.simulate_fleet(fleet_size=1, duration_minutes=10)
        self.detector = ZScoreDetector()
    
    def test_zscore_detector(self):
        """Test Z-score anomaly detection"""
        alerts = self.detector.detect_anomalies(self.data)
        
        # Check structure
        self.assertIsInstance(alerts, pd.DataFrame)
        
        if len(alerts) > 0:
            required_cols = ['aircraft_id', 'timestamp', 'sensor', 'value', 'zscore']
            for col in required_cols:
                self.assertIn(col, alerts.columns)
    
    def test_hybrid_detector(self):
        """Test hybrid detector"""
        detector = HybridDetector()
        results = detector.detect_all(self.data)
        
        # Check results structure
        self.assertIsInstance(results, dict)
        self.assertIn('zscore', results)
        self.assertIn('isolation_forest', results)
        self.assertIn('combined', results)

class TestDataGenerator(unittest.TestCase):
    """Test real-time data generator"""
    
    def setUp(self):
        """Set up test fixtures"""
        self.generator = RealTimeDataGenerator()
    
    def test_batch_generation(self):
        """Test batch data generation"""
        batch = self.generator.generate_batch(50)
        
        # Check structure
        self.assertIsInstance(batch, pd.DataFrame)
        self.assertEqual(len(batch), 50)
        
        required_cols = ['aircraft_id', 'sensor', 'value', 'timestamp']
        for col in required_cols:
            self.assertIn(col, batch.columns)
    
    def test_multi_aircraft_batch(self):
        """Test multi-aircraft batch generation"""
        batch = self.generator.generate_multi_aircraft_batch(20)
        
        # Check structure
        self.assertIsInstance(batch, pd.DataFrame)
        self.assertGreater(len(batch), 0)
        
        required_cols = ['aircraft_id', 'timestamp', 'engine_temp']
        for col in required_cols:
            self.assertIn(col, batch.columns)

def run_tests():
    """Run all tests"""
    unittest.main(verbosity=2)

if __name__ == '__main__':
    run_tests()