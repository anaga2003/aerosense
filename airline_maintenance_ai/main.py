"""
Main application entry point
Airline Maintenance AI - Anomaly Detection System
"""

import os
import sys
import argparse
import logging
from pathlib import Path

# Add src to path for imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from src.dashboard.gradio_app import AirlineMaintenanceDashboard
from src.data.simulator import AircraftSimulator
from src.anomaly_detection.detectors import HybridDetector
from src.utils.config import ConfigManager, PathManager, LoggingConfig

def setup_project():
    """Initialize project directories and configuration"""
    print("🚀 Setting up Airline Maintenance AI...")
    
    # Setup paths
    path_manager = PathManager()
    path_manager.ensure_directories()
    print(f"✅ Created project directories")
    
    # Create default config if it doesn't exist
    config_path = path_manager.get_config_path()
    if not config_path.exists():
        config_manager = ConfigManager.__new__(ConfigManager)
        config_manager.create_default_config(str(config_path))
        print(f"✅ Created configuration file: {config_path}")
    else:
        print(f"✅ Configuration file exists: {config_path}")
    
    # Setup logging
    log_file = path_manager.get_output_path('app.log')
    LoggingConfig.setup_logging('INFO', str(log_file))
    print(f"✅ Logging configured: {log_file}")
    
    return path_manager

def run_dashboard(args):
    """Run the interactive dashboard"""
    print("🚀 Starting Airline Maintenance Dashboard...")
    
    dashboard = AirlineMaintenanceDashboard()
    
    launch_params = {
        'share': args.share,
        'debug': args.debug
    }
    
    if args.port:
        launch_params['server_port'] = args.port
    
    if args.host:
        launch_params['server_name'] = args.host
    
    dashboard.launch(**launch_params)

def run_simulation(args):
    """Run data simulation only"""
    print("🛩️ Running aircraft telemetry simulation...")
    
    simulator = AircraftSimulator()
    
    # Generate data
    data = simulator.simulate_fleet(
        fleet_size=args.fleet_size,
        duration_minutes=args.duration,
        seed=args.seed
    )
    
    print(f"✅ Generated {len(data)} telemetry records")
    print(f"   Aircraft: {data['aircraft_id'].nunique()}")
    print(f"   Time range: {data['timestamp'].min()} to {data['timestamp'].max()}")
    print(f"   Anomalies: {data['sim_anomaly'].sum()}")
    
    # Save data
    if args.output:
        output_path = simulator.save_data(data, args.output)
        print(f"✅ Data saved to: {output_path}")

def run_detection(args):
    """Run anomaly detection on data"""
    print("🔍 Running anomaly detection...")
    
    # Load data
    if not os.path.exists(args.input):
        print(f"❌ Input file not found: {args.input}")
        return
    
    import pandas as pd
    data = pd.read_csv(args.input)
    data['timestamp'] = pd.to_datetime(data['timestamp'])
    
    print(f"📊 Loaded {len(data)} records from {args.input}")
    
    # Run detection
    detector = HybridDetector()
    results = detector.detect_all(data)
    
    # Print results
    for method, alerts in results.items():
        if method != 'combined':
            print(f"   {method.title()}: {len(alerts)} anomalies")
    
    print(f"✅ Total unique anomalies: {len(results['combined'])}")
    
    # Save results
    if args.output and not results['combined'].empty:
        output_path = args.output
        results['combined'].to_csv(output_path, index=False)
        print(f"✅ Results saved to: {output_path}")

def main():
    """Main application function"""
    parser = argparse.ArgumentParser(
        description="Airline Maintenance AI - Anomaly Detection System",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python main.py dashboard                    # Run interactive dashboard
  python main.py simulate --fleet-size 5     # Generate telemetry data
  python main.py detect --input data.csv     # Run anomaly detection
  python main.py setup                       # Initialize project
        """
    )
    
    subparsers = parser.add_subparsers(dest='command', help='Available commands')
    
    # Setup command
    setup_parser = subparsers.add_parser('setup', help='Initialize project structure')
    
    # Dashboard command
    dashboard_parser = subparsers.add_parser('dashboard', help='Run interactive dashboard')
    dashboard_parser.add_argument('--host', default=None, help='Dashboard host')
    dashboard_parser.add_argument('--port', type=int, default=None, help='Dashboard port')
    dashboard_parser.add_argument('--share', action='store_true', help='Enable public sharing')
    dashboard_parser.add_argument('--debug', action='store_true', help='Enable debug mode')
    
    # Simulation command
    sim_parser = subparsers.add_parser('simulate', help='Generate telemetry data')
    sim_parser.add_argument('--fleet-size', type=int, default=3, help='Number of aircraft')
    sim_parser.add_argument('--duration', type=int, default=30, help='Simulation duration (minutes)')
    sim_parser.add_argument('--seed', type=int, default=42, help='Random seed')
    sim_parser.add_argument('--output', help='Output CSV file path')
    
    # Detection command
    detect_parser = subparsers.add_parser('detect', help='Run anomaly detection')
    detect_parser.add_argument('--input', required=True, help='Input CSV file path')
    detect_parser.add_argument('--output', help='Output CSV file path')
    
    args = parser.parse_args()
    
    # Handle commands
    if args.command == 'setup':
        setup_project()
    
    elif args.command == 'dashboard':
        setup_project()
        run_dashboard(args)
    
    elif args.command == 'simulate':
        setup_project()
        run_simulation(args)
    
    elif args.command == 'detect':
        setup_project()
        run_detection(args)
    
    else:
        # Default: run dashboard
        print("No command specified, running dashboard...")
        setup_project()
        
        # Create dummy args for dashboard
        class DashboardArgs:
            share = True
            debug = True
            port = None
            host = None
        
        run_dashboard(DashboardArgs())

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n👋 Application stopped by user")
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()