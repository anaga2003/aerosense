"""
Configuration management utilities
"""

import yaml
import os
from typing import Dict, Any, Optional
from pathlib import Path

class ConfigManager:
    """Manages application configuration"""
    
    def __init__(self, config_path: Optional[str] = None):
        """Initialize config manager"""
        if config_path is None:
            # Look for config in standard locations
            possible_paths = [
                os.path.join(os.path.dirname(__file__), '..', '..', 'config', 'settings.yaml'),
                os.path.join(os.getcwd(), 'config', 'settings.yaml'),
                os.path.join(os.getcwd(), 'settings.yaml')
            ]
            
            config_path = None
            for path in possible_paths:
                if os.path.exists(path):
                    config_path = path
                    break
            
            if config_path is None:
                raise FileNotFoundError("Could not find configuration file")
        
        self.config_path = config_path
        self.config = self.load_config()
    
    def load_config(self) -> Dict[str, Any]:
        """Load configuration from YAML file"""
        try:
            with open(self.config_path, 'r') as f:
                return yaml.safe_load(f)
        except Exception as e:
            raise Exception(f"Error loading config from {self.config_path}: {e}")
    
    def get(self, key: str, default: Any = None) -> Any:
        """Get configuration value using dot notation"""
        keys = key.split('.')
        value = self.config
        
        try:
            for k in keys:
                value = value[k]
            return value
        except (KeyError, TypeError):
            return default
    
    def set(self, key: str, value: Any) -> None:
        """Set configuration value using dot notation"""
        keys = key.split('.')
        config = self.config
        
        # Navigate to parent dict
        for k in keys[:-1]:
            if k not in config:
                config[k] = {}
            config = config[k]
        
        # Set final value
        config[keys[-1]] = value
    
    def save_config(self, path: Optional[str] = None) -> None:
        """Save configuration to file"""
        save_path = path or self.config_path
        
        try:
            with open(save_path, 'w') as f:
                yaml.dump(self.config, f, default_flow_style=False, indent=2)
        except Exception as e:
            raise Exception(f"Error saving config to {save_path}: {e}")
    
    def create_default_config(self, path: str) -> None:
        """Create default configuration file"""
        default_config = {
            'simulation': {
                'fleet_size': 3,
                'duration_minutes': 30,
                'sample_hz': 0.2,
                'anomaly_prob': 0.004,
                'seed': 42
            },
            'detection': {
                'z_threshold': 2.5,
                'window_size': 24,
                'ml_contamination': 0.1
            },
            'dashboard': {
                'host': '127.0.0.1',
                'port': 7860,
                'share': True,
                'debug': True,
                'batch_size': 50,
                'refresh_time': 1.0
            },
            'aircraft': {
                'types': ['A320', 'B737', 'B787'],
                'sensors': [
                    'engine_temp', 'vibration', 'oil_pressure',
                    'altitude', 'airspeed', 'cabin_pressure', 'hydraulics'
                ]
            },
            'output': {
                'data_dir': './data',
                'output_dir': './outputs',
                'save_csv': True,
                'save_plots': True
            }
        }
        
        # Ensure directory exists
        os.makedirs(os.path.dirname(path), exist_ok=True)
        
        with open(path, 'w') as f:
            yaml.dump(default_config, f, default_flow_style=False, indent=2)
        
        print(f"Created default configuration at: {path}")

class PathManager:
    """Manages application file paths"""
    
    def __init__(self, base_path: Optional[str] = None):
        """Initialize path manager"""
        if base_path is None:
            base_path = os.getcwd()
        
        self.base_path = Path(base_path)
        self.data_dir = self.base_path / 'data'
        self.output_dir = self.base_path / 'outputs'
        self.config_dir = self.base_path / 'config'
        self.src_dir = self.base_path / 'src'
    
    def ensure_directories(self) -> None:
        """Create necessary directories"""
        directories = [
            self.data_dir,
            self.output_dir,
            self.config_dir,
            self.src_dir
        ]
        
        for directory in directories:
            directory.mkdir(exist_ok=True)
    
    def get_data_path(self, filename: str) -> Path:
        """Get path for data file"""
        return self.data_dir / filename
    
    def get_output_path(self, filename: str) -> Path:
        """Get path for output file"""
        return self.output_dir / filename
    
    def get_config_path(self, filename: str = 'settings.yaml') -> Path:
        """Get path for config file"""
        return self.config_dir / filename

class LoggingConfig:
    """Configures application logging"""
    
    @staticmethod
    def setup_logging(level: str = 'INFO', log_file: Optional[str] = None) -> None:
        """Setup logging configuration"""
        import logging
        from datetime import datetime
        
        # Create formatter
        formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        
        # Setup root logger
        logger = logging.getLogger()
        logger.setLevel(getattr(logging, level.upper()))
        
        # Console handler
        console_handler = logging.StreamHandler()
        console_handler.setFormatter(formatter)
        logger.addHandler(console_handler)
        
        # File handler if specified
        if log_file:
            file_handler = logging.FileHandler(log_file)
            file_handler.setFormatter(formatter)
            logger.addHandler(file_handler)
        
        logger.info("Logging configured successfully")

def validate_config(config: Dict[str, Any]) -> bool:
    """Validate configuration structure"""
    required_sections = ['simulation', 'detection', 'dashboard', 'aircraft', 'output']
    
    for section in required_sections:
        if section not in config:
            print(f"Missing required config section: {section}")
            return False
    
    # Validate specific required fields
    required_fields = {
        'simulation': ['fleet_size', 'duration_minutes', 'sample_hz'],
        'detection': ['z_threshold', 'window_size'],
        'aircraft': ['types', 'sensors'],
        'dashboard': ['host', 'port']
    }
    
    for section, fields in required_fields.items():
        for field in fields:
            if field not in config[section]:
                print(f"Missing required field '{field}' in section '{section}'")
                return False
    
    return True


if __name__ == "__main__":
    # Demo usage
    try:
        # Try to load existing config
        config_manager = ConfigManager()
        print("Loaded existing configuration")
        print(f"Fleet size: {config_manager.get('simulation.fleet_size')}")
        print(f"Aircraft types: {config_manager.get('aircraft.types')}")
        
    except FileNotFoundError:
        # Create default config
        print("Creating default configuration...")
        config_manager = ConfigManager.__new__(ConfigManager)
        config_path = os.path.join(os.getcwd(), 'settings.yaml')
        config_manager.create_default_config(config_path)
        
        # Load the newly created config
        config_manager.__init__(config_path)
        print("Created and loaded default configuration")
    
    # Test path manager
    path_manager = PathManager()
    path_manager.ensure_directories()
    print(f"Data directory: {path_manager.data_dir}")
    print(f"Output directory: {path_manager.output_dir}")
    
    # Setup logging
    LoggingConfig.setup_logging('INFO')
    
    import logging
    logger = logging.getLogger(__name__)
    logger.info("Configuration utilities demo completed successfully")