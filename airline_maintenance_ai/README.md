# Airline Maintenance AI - Anomaly Detection System

A comprehensive system for real-time aircraft telemetry monitoring and anomaly detection using machine learning and interactive dashboards.

## Features

- 🛩️ **Aircraft Telemetry Simulation**: Realistic flight data generation with multiple phases
- 🔍 **Real-time Anomaly Detection**: Z-score based and ML-powered anomaly detection
- 📊 **Interactive Dashboards**: Live streaming dashboards with Gradio
- ⚠️ **Alert System**: Multi-level alert system with warning and critical notifications
- 📈 **Visualization**: Comprehensive plots and charts for data analysis
- 🔄 **Streaming Analytics**: Real-time data processing and monitoring

## Project Structure

```
airline_maintenance_ai/
├── src/
│   ├── data/
│   │   ├── __init__.py
│   │   ├── simulator.py          # Aircraft telemetry simulation
│   │   └── data_generator.py     # Data generation utilities
│   ├── anomaly_detection/
│   │   ├── __init__.py
│   │   ├── detectors.py          # Anomaly detection algorithms
│   │   └── streaming.py          # Real-time detection
│   ├── dashboard/
│   │   ├── __init__.py
│   │   ├── gradio_app.py         # Main dashboard application
│   │   └── visualizations.py    # Plotting utilities
│   └── utils/
│       ├── __init__.py
│       └── config.py             # Configuration management
├── config/
│   └── settings.yaml             # Application settings
├── data/                         # Generated data storage
├── outputs/                      # Results and reports
├── tests/                        # Unit tests
├── requirements.txt              # Python dependencies
├── main.py                       # Main application entry point
└── README.md                     # This file
```

## Installation

1. Clone or download this project
2. Navigate to the project directory:
   ```bash
   cd airline_maintenance_ai
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

### Run the Complete Dashboard
```bash
python main.py
```

### Run Individual Components
```bash
# Generate sample data
python -m src.data.simulator

# Run anomaly detection
python -m src.anomaly_detection.detectors

# Launch dashboard only
python -m src.dashboard.gradio_app
```

## Configuration

Edit `config/settings.yaml` to customize:
- Fleet size and aircraft types
- Simulation parameters
- Anomaly detection thresholds
- Dashboard settings

## Development

- Add new detection algorithms in `src/anomaly_detection/`
- Extend visualizations in `src/dashboard/visualizations.py`
- Modify simulation parameters in `config/settings.yaml`

## License

MIT License - see LICENSE file for details.