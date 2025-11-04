# Setup Guide - Airline Maintenance AI

## Quick Start

1. **Navigate to the project directory:**
   ```powershell
   cd "c:\Users\AnaghaK\Desktop\aerosense\airline_maintenance_ai"
   ```

2. **Install dependencies:**
   ```powershell
   pip install -r requirements.txt
   ```

3. **Run the dashboard:**
   ```powershell
   python main.py dashboard
   ```
   OR use the quick start script:
   ```powershell
   .\start_dashboard.bat
   ```

## Alternative Usage Options

### Command Line Interface
```powershell
# Generate sample data
python main.py simulate --fleet-size 5 --duration 20 --output "data/sample.csv"

# Run anomaly detection on existing data
python main.py detect --input "data/sample.csv" --output "outputs/alerts.csv"

# Setup project directories
python main.py setup
```

### Jupyter Notebook
Open and run `exploration_notebook.ipynb` for interactive data exploration.

### Python Module Usage
```python
from src.dashboard.gradio_app import AirlineMaintenanceDashboard

dashboard = AirlineMaintenanceDashboard()
dashboard.launch()
```

## Configuration

Edit `config/settings.yaml` to customize:
- Number of aircraft in fleet
- Simulation parameters
- Detection thresholds
- Dashboard settings

## Troubleshooting

**Import Errors:**
- Ensure you're in the project root directory
- Check that all dependencies are installed: `pip install -r requirements.txt`

**Port Already in Use:**
- Use a different port: `python main.py dashboard --port 8080`

**No Anomalies Detected:**
- Lower the detection threshold in settings or command line
- Increase anomaly probability in simulation settings

## Project Structure
```
airline_maintenance_ai/
├── src/                    # Source code
│   ├── data/              # Data generation
│   ├── anomaly_detection/ # ML algorithms
│   ├── dashboard/         # Web interface
│   └── utils/             # Utilities
├── config/                # Configuration files
├── data/                  # Generated data
├── outputs/               # Results and reports
├── tests/                 # Unit tests
├── main.py               # Main application
├── requirements.txt      # Dependencies
└── README.md            # Documentation
```

## Features Available

✅ **Real-time Dashboard** - Live telemetry monitoring
✅ **Anomaly Detection** - Z-score and ML-based detection  
✅ **Data Simulation** - Realistic aircraft telemetry
✅ **Interactive Visualizations** - Plotly charts and graphs
✅ **Alert System** - Multi-level warnings and notifications
✅ **Command Line Interface** - Batch processing capabilities
✅ **Jupyter Integration** - Interactive notebook exploration
✅ **Configuration Management** - Flexible parameter tuning