"""
Main Gradio Dashboard Application
Interactive web interface for airline maintenance anomaly detection
"""

import gradio as gr
import pandas as pd
import numpy as np
import time
import matplotlib.pyplot as plt
from typing import Dict, List, Tuple, Optional
import yaml
import os

# Import our modules
from ..data.data_generator import RealTimeDataGenerator
from ..anomaly_detection.streaming import StreamingAnomalyDetector
from ..anomaly_detection.detectors import AnomalyClassifier
from ..dashboard.visualizations import DashboardVisualizer

class AirlineMaintenanceDashboard:
    """Main dashboard application class"""
    
    def __init__(self, config_path: Optional[str] = None):
        """Initialize dashboard with configuration"""
        if config_path is None:
            config_path = os.path.join(os.path.dirname(__file__), '..', '..', 'config', 'settings.yaml')
        
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.dashboard_config = self.config['dashboard']
        self.aircraft_types = self.config['aircraft']['types']
        
        # Initialize components
        self.data_generator = RealTimeDataGenerator()
        self.detector = StreamingAnomalyDetector()
        self.visualizer = DashboardVisualizer()
        
        # State tracking
        self.all_alerts = pd.DataFrame()
        self.streaming_active = False
    
    def generate_telemetry_batch(self, batch_size: int = 50) -> pd.DataFrame:
        """Generate a batch of telemetry data"""
        return self.data_generator.generate_multi_aircraft_batch(batch_size)
    
    def process_streaming_data(self, batch_size: int, refresh_time: float, 
                             z_thresh: float) -> Tuple[pd.DataFrame, pd.DataFrame, str]:
        """Process streaming data and return results"""
        # Generate new data
        df = self.generate_telemetry_batch(batch_size)
        
        # Detect anomalies
        new_alerts, status_map = self.detector.process_batch(df)
        
        # Update global alerts
        if not new_alerts.empty:
            if self.all_alerts.empty:
                self.all_alerts = new_alerts.copy()
            else:
                self.all_alerts = pd.concat([self.all_alerts, new_alerts], ignore_index=True)
        
        # Create status summary
        status_df = pd.DataFrame([
            {"Aircraft": aircraft_id, "Status": status}
            for aircraft_id in self.aircraft_types
            for aircraft_id, status in status_map.items()
        ])
        
        # Generate alert messages
        messages = []
        if not new_alerts.empty:
            for _, alert in new_alerts.iterrows():
                message = AnomalyClassifier.generate_alert_message(alert.to_dict())
                messages.append(message)
        
        # Limit recent alerts display
        recent_alerts = self.all_alerts.tail(10) if not self.all_alerts.empty else pd.DataFrame()
        
        # Create message panel
        if messages:
            msg_panel = "\n".join(messages[-5:])  # Show last 5 messages
        else:
            msg_panel = "✅ All systems operating normally."
        
        return status_df, recent_alerts, msg_panel
    
    def stream_dashboard_generator(self, batch_size: int, refresh_time: float, z_thresh: float):
        """Generator for streaming dashboard updates"""
        # Reset detector for new stream
        self.detector = StreamingAnomalyDetector(z_threshold=z_thresh)
        self.all_alerts = pd.DataFrame()
        
        for cycle in range(20):  # Run for 20 cycles
            try:
                status_df, recent_alerts, msg_panel = self.process_streaming_data(
                    batch_size, refresh_time, z_thresh
                )
                
                yield status_df, recent_alerts, msg_panel
                time.sleep(refresh_time)
                
            except Exception as e:
                error_msg = f"Error in streaming cycle {cycle}: {str(e)}"
                yield pd.DataFrame(), pd.DataFrame(), error_msg
    
    def create_static_analysis(self, num_records: int, z_threshold: float) -> Tuple[plt.Figure, pd.DataFrame, str]:
        """Create static analysis of generated data"""
        try:
            # Generate larger dataset for analysis
            all_data = []
            for _ in range(num_records // 50):
                batch = self.generate_telemetry_batch(50)
                all_data.append(batch)
            
            if all_data:
                full_data = pd.concat(all_data, ignore_index=True)
            else:
                full_data = self.generate_telemetry_batch(num_records)
            
            # Detect anomalies
            detector = StreamingAnomalyDetector(z_threshold=z_threshold)
            alerts, status_map = detector.process_batch(full_data)
            
            # Create visualization
            fig = self.visualizer.create_live_telemetry_plot(full_data.tail(100))  # Last 100 records
            
            # Summary statistics
            summary = f"""
📊 **Analysis Summary**
- Total Records: {len(full_data)}
- Aircraft: {', '.join(full_data['aircraft_id'].unique())}
- Anomalies Detected: {len(alerts)}
- Time Range: {full_data['timestamp'].min()} to {full_data['timestamp'].max()}
            """.strip()
            
            return fig, alerts, summary
            
        except Exception as e:
            # Return error visualization
            fig, ax = plt.subplots(figsize=(8, 4))
            ax.text(0.5, 0.5, f"Error generating analysis: {str(e)}", 
                   ha='center', va='center', transform=ax.transAxes)
            ax.set_title("Analysis Error")
            
            return fig, pd.DataFrame(), f"Error: {str(e)}"
    
    def create_interface(self) -> gr.Blocks:
        """Create the Gradio interface"""
        
        with gr.Blocks(title="✈️ Airline Maintenance AI Dashboard", theme=gr.themes.Soft()) as demo:
            
            gr.Markdown("# ✈️ Airline Maintenance AI - Anomaly Detection Dashboard")
            gr.Markdown("Real-time monitoring and anomaly detection for aircraft telemetry data")
            
            with gr.Tabs():
                
                # Real-time Streaming Tab
                with gr.TabItem("🔴 Live Streaming"):
                    gr.Markdown("## Real-time Telemetry Monitoring")
                    
                    with gr.Row():
                        with gr.Column(scale=1):
                            batch_slider = gr.Slider(
                                minimum=10, maximum=100, value=30, step=10,
                                label="Batch Size", info="Records per update"
                            )
                            thresh_slider = gr.Slider(
                                minimum=1.5, maximum=4.0, value=2.5, step=0.1,
                                label="Anomaly Threshold", info="Z-score threshold"
                            )
                            refresh_slider = gr.Slider(
                                minimum=0.5, maximum=3.0, value=1.0, step=0.5,
                                label="Refresh Rate (seconds)", info="Update frequency"
                            )
                            
                            start_btn = gr.Button("▶️ Start Live Monitoring", variant="primary")
                        
                        with gr.Column(scale=2):
                            status_table = gr.Dataframe(
                                label="🚦 Aircraft Status",
                                interactive=False,
                                height=200
                            )
                    
                    with gr.Row():
                        with gr.Column():
                            alert_table = gr.Dataframe(
                                label="⚠️ Recent Anomaly Alerts",
                                interactive=False,
                                height=300
                            )
                        
                        with gr.Column():
                            msg_box = gr.Textbox(
                                label="🔔 Live Alert Messages",
                                lines=10,
                                interactive=False
                            )
                    
                    # Connect streaming function
                    start_btn.click(
                        fn=self.stream_dashboard_generator,
                        inputs=[batch_slider, refresh_slider, thresh_slider],
                        outputs=[status_table, alert_table, msg_box]
                    )
                
                # Static Analysis Tab
                with gr.TabItem("📊 Static Analysis"):
                    gr.Markdown("## Data Analysis and Visualization")
                    
                    with gr.Row():
                        with gr.Column(scale=1):
                            records_slider = gr.Slider(
                                minimum=100, maximum=2000, value=500, step=100,
                                label="Number of Records", info="Dataset size for analysis"
                            )
                            analysis_thresh_slider = gr.Slider(
                                minimum=1.5, maximum=4.0, value=2.5, step=0.1,
                                label="Analysis Threshold", info="Z-score threshold"
                            )
                            
                            analyze_btn = gr.Button("🔍 Run Analysis", variant="primary")
                        
                        with gr.Column(scale=2):
                            analysis_summary = gr.Textbox(
                                label="📈 Analysis Summary",
                                lines=6,
                                interactive=False
                            )
                    
                    with gr.Row():
                        telemetry_plot = gr.Plot(label="📈 Telemetry Overview")
                    
                    with gr.Row():
                        analysis_alerts = gr.Dataframe(
                            label="🔍 Detected Anomalies",
                            interactive=False,
                            height=300
                        )
                    
                    # Connect analysis function
                    analyze_btn.click(
                        fn=self.create_static_analysis,
                        inputs=[records_slider, analysis_thresh_slider],
                        outputs=[telemetry_plot, analysis_alerts, analysis_summary]
                    )
                
                # Configuration Tab
                with gr.TabItem("⚙️ Configuration"):
                    gr.Markdown("## System Configuration")
                    
                    with gr.Row():
                        with gr.Column():
                            gr.Markdown("### Aircraft Fleet")
                            aircraft_list = gr.Textbox(
                                value=", ".join(self.aircraft_types),
                                label="Aircraft Types",
                                interactive=False
                            )
                            
                            gr.Markdown("### Detection Parameters")
                            gr.Markdown(f"- **Window Size**: {self.config['detection']['window_size']}")
                            gr.Markdown(f"- **ML Contamination**: {self.config['detection']['ml_contamination']}")
                        
                        with gr.Column():
                            gr.Markdown("### Simulation Settings")
                            gr.Markdown(f"- **Fleet Size**: {self.config['simulation']['fleet_size']}")
                            gr.Markdown(f"- **Sample Rate**: {self.config['simulation']['sample_hz']} Hz")
                            gr.Markdown(f"- **Anomaly Probability**: {self.config['simulation']['anomaly_prob']}")
                            
                            gr.Markdown("### Available Sensors")
                            sensors_list = gr.Textbox(
                                value=", ".join(self.config['aircraft']['sensors']),
                                label="Monitored Sensors",
                                interactive=False
                            )
            
            gr.Markdown("""
            ---
            **About**: This dashboard provides real-time monitoring and anomaly detection for aircraft maintenance.
            Built with Python, Gradio, and machine learning algorithms.
            """)
        
        return demo
    
    def launch(self, **kwargs):
        """Launch the dashboard"""
        demo = self.create_interface()
        
        # Use config defaults, allow override
        launch_params = {
            'server_name': self.dashboard_config.get('host', '127.0.0.1'),
            'server_port': self.dashboard_config.get('port', 7860),
            'share': self.dashboard_config.get('share', True),
            'debug': self.dashboard_config.get('debug', True)
        }
        
        # Override with any provided kwargs
        launch_params.update(kwargs)
        
        demo.launch(**launch_params)


def main():
    """Main function to run the dashboard"""
    dashboard = AirlineMaintenanceDashboard()
    dashboard.launch()


if __name__ == "__main__":
    main()