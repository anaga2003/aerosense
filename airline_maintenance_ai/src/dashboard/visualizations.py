"""
Visualization utilities for aircraft telemetry and anomaly detection
"""

import matplotlib.pyplot as plt
import plotly.express as px
import plotly.graph_objects as go
import pandas as pd
import numpy as np
from typing import Dict, List, Optional
import seaborn as sns

# Set style
plt.style.use('default')
sns.set_palette("husl")

class TelemetryVisualizer:
    """Creates visualizations for telemetry data"""
    
    @staticmethod
    def plot_sensor_timeline_matplotlib(df: pd.DataFrame, aircraft_id: str = None, 
                                      sensor: str = 'engine_temp') -> plt.Figure:
        """Plot sensor timeline using matplotlib"""
        fig, ax = plt.subplots(figsize=(12, 6))
        
        if aircraft_id:
            data = df[df['aircraft_id'] == aircraft_id]
            ax.plot(data['timestamp'], data[sensor], label=f'{aircraft_id} - {sensor}', linewidth=2)
            ax.set_title(f'{sensor.replace("_", " ").title()} Timeline - {aircraft_id}')
        else:
            for aid in df['aircraft_id'].unique():
                data = df[df['aircraft_id'] == aid]
                ax.plot(data['timestamp'], data[sensor], label=aid, linewidth=2, alpha=0.8)
            ax.set_title(f'{sensor.replace("_", " ").title()} Timeline - All Aircraft')
        
        ax.set_xlabel('Time')
        ax.set_ylabel(sensor.replace("_", " ").title())
        ax.legend()
        ax.grid(True, alpha=0.3)
        plt.xticks(rotation=45)
        plt.tight_layout()
        
        return fig
    
    @staticmethod
    def plot_sensor_timeline_plotly(df: pd.DataFrame, aircraft_id: str = None, 
                                  sensor: str = 'engine_temp') -> go.Figure:
        """Plot sensor timeline using plotly"""
        if aircraft_id:
            data = df[df['aircraft_id'] == aircraft_id]
            fig = px.line(data, x='timestamp', y=sensor,
                         title=f'{sensor.replace("_", " ").title()} Timeline - {aircraft_id}',
                         height=500)
        else:
            fig = px.line(df, x='timestamp', y=sensor, color='aircraft_id',
                         title=f'{sensor.replace("_", " ").title()} Timeline - All Aircraft',
                         height=500)
        
        fig.update_layout(
            xaxis_title="Time",
            yaxis_title=sensor.replace("_", " ").title(),
            hovermode='x unified'
        )
        
        return fig
    
    @staticmethod
    def plot_anomalies_scatter(df: pd.DataFrame, anomalies: pd.DataFrame) -> go.Figure:
        """Plot telemetry with anomalies highlighted"""
        fig = go.Figure()
        
        # Plot normal data
        for aircraft_id in df['aircraft_id'].unique():
            aircraft_data = df[df['aircraft_id'] == aircraft_id]
            fig.add_trace(go.Scatter(
                x=aircraft_data['timestamp'],
                y=aircraft_data['engine_temp'],
                mode='lines',
                name=f'{aircraft_id} (Normal)',
                line=dict(width=2),
                opacity=0.7
            ))
        
        # Plot anomalies
        if not anomalies.empty:
            for aircraft_id in anomalies['aircraft_id'].unique():
                aircraft_anomalies = anomalies[anomalies['aircraft_id'] == aircraft_id]
                fig.add_trace(go.Scatter(
                    x=aircraft_anomalies['timestamp'],
                    y=aircraft_anomalies['value'],
                    mode='markers',
                    name=f'{aircraft_id} (Anomaly)',
                    marker=dict(size=10, color='red', symbol='x'),
                    text=[f"Z-score: {z:.2f}" for z in aircraft_anomalies['zscore']],
                    hovertemplate='<b>%{text}</b><br>Time: %{x}<br>Value: %{y}<extra></extra>'
                ))
        
        fig.update_layout(
            title="Engine Temperature with Anomalies",
            xaxis_title="Time",
            yaxis_title="Engine Temperature (°C)",
            height=600,
            hovermode='closest'
        )
        
        return fig
    
    @staticmethod
    def plot_flight_phases(df: pd.DataFrame, aircraft_id: str) -> go.Figure:
        """Plot altitude and flight phases"""
        data = df[df['aircraft_id'] == aircraft_id]
        
        fig = go.Figure()
        
        # Color map for flight phases
        phase_colors = {
            'taxi': 'gray',
            'takeoff': 'orange',
            'climb': 'green',
            'cruise': 'blue',
            'descent': 'purple',
            'landing': 'red'
        }
        
        for phase in data['flight_phase'].unique():
            phase_data = data[data['flight_phase'] == phase]
            fig.add_trace(go.Scatter(
                x=phase_data['timestamp'],
                y=phase_data['altitude'],
                mode='markers+lines',
                name=phase.title(),
                marker=dict(color=phase_colors.get(phase, 'black'), size=6),
                line=dict(color=phase_colors.get(phase, 'black'), width=2)
            ))
        
        fig.update_layout(
            title=f"Flight Profile - {aircraft_id}",
            xaxis_title="Time",
            yaxis_title="Altitude (ft)",
            height=500
        )
        
        return fig

class AnomalyVisualizer:
    """Creates visualizations for anomaly detection results"""
    
    @staticmethod
    def plot_anomaly_distribution(anomalies: pd.DataFrame) -> go.Figure:
        """Plot distribution of anomalies by sensor and aircraft"""
        if anomalies.empty:
            fig = go.Figure()
            fig.add_annotation(
                text="No anomalies detected",
                xref="paper", yref="paper",
                x=0.5, y=0.5,
                showarrow=False,
                font=dict(size=16)
            )
            fig.update_layout(title="Anomaly Distribution", height=400)
            return fig
        
        fig = px.histogram(anomalies, x='sensor', color='aircraft_id',
                          title="Anomalies by Sensor and Aircraft",
                          barmode='group', height=500)
        
        fig.update_layout(
            xaxis_title="Sensor",
            yaxis_title="Number of Anomalies"
        )
        
        return fig
    
    @staticmethod
    def plot_zscore_distribution(anomalies: pd.DataFrame) -> go.Figure:
        """Plot Z-score distribution"""
        if anomalies.empty:
            return go.Figure().add_annotation(text="No anomalies to display")
        
        fig = px.histogram(anomalies, x='zscore', color='aircraft_id',
                          title="Z-Score Distribution of Anomalies",
                          nbins=20, height=400)
        
        fig.update_layout(
            xaxis_title="Z-Score",
            yaxis_title="Frequency"
        )
        
        return fig
    
    @staticmethod
    def plot_anomaly_timeline(anomalies: pd.DataFrame) -> go.Figure:
        """Plot anomalies over time"""
        if anomalies.empty:
            return go.Figure().add_annotation(text="No anomalies to display")
        
        fig = px.scatter(anomalies, x='timestamp', y='sensor', 
                        color='aircraft_id', size='zscore',
                        title="Anomaly Timeline",
                        hover_data=['value', 'zscore'],
                        height=500)
        
        fig.update_layout(
            xaxis_title="Time",
            yaxis_title="Sensor"
        )
        
        return fig

class DashboardVisualizer:
    """Creates dashboard-specific visualizations"""
    
    @staticmethod
    def create_status_summary_matplotlib(status_map: Dict[str, str]) -> plt.Figure:
        """Create status summary chart using matplotlib"""
        fig, ax = plt.subplots(figsize=(8, 4))
        
        aircraft = list(status_map.keys())
        statuses = list(status_map.values())
        
        # Color map for statuses
        color_map = {'Normal': 'green', 'Warning': 'orange', 'Critical': 'red'}
        colors = [color_map.get(status, 'gray') for status in statuses]
        
        bars = ax.bar(aircraft, [1] * len(aircraft), color=colors, alpha=0.7)
        
        # Add status text on bars
        for bar, status in zip(bars, statuses):
            height = bar.get_height()
            ax.text(bar.get_x() + bar.get_width()/2., height/2,
                   status, ha='center', va='center', fontweight='bold')
        
        ax.set_title('Aircraft Status Summary')
        ax.set_ylabel('Status')
        ax.set_ylim(0, 1.2)
        ax.set_yticks([])
        
        plt.xticks(rotation=45)
        plt.tight_layout()
        
        return fig
    
    @staticmethod
    def create_live_telemetry_plot(df: pd.DataFrame) -> plt.Figure:
        """Create live telemetry visualization"""
        fig, axes = plt.subplots(2, 2, figsize=(12, 8))
        axes = axes.flatten()
        
        sensors = ['engine_temp', 'vibration', 'oil_pressure', 'altitude']
        
        for i, sensor in enumerate(sensors):
            if sensor in df.columns:
                for aircraft_id in df['aircraft_id'].unique():
                    data = df[df['aircraft_id'] == aircraft_id]
                    axes[i].plot(data['timestamp'], data[sensor], 
                               label=aircraft_id, marker='o', markersize=3)
                
                axes[i].set_title(f'{sensor.replace("_", " ").title()}')
                axes[i].set_xlabel('Time')
                axes[i].legend()
                axes[i].grid(True, alpha=0.3)
                axes[i].tick_params(axis='x', rotation=45)
        
        plt.tight_layout()
        return fig


if __name__ == "__main__":
    # Demo usage
    from ..data.simulator import AircraftSimulator
    from ..anomaly_detection.detectors import ZScoreDetector
    
    # Generate sample data
    simulator = AircraftSimulator()
    data = simulator.simulate_fleet(fleet_size=2, duration_minutes=10)
    
    # Detect anomalies
    detector = ZScoreDetector()
    anomalies = detector.detect_anomalies(data)
    
    print(f"Generated {len(data)} records with {len(anomalies)} anomalies")
    
    # Create visualizations
    viz = TelemetryVisualizer()
    
    # Timeline plot
    fig1 = viz.plot_sensor_timeline_plotly(data, sensor='engine_temp')
    print("Created timeline plot")
    
    # Anomaly scatter plot
    fig2 = viz.plot_anomalies_scatter(data, anomalies)
    print("Created anomaly scatter plot")
    
    # Flight phases
    aircraft_id = data['aircraft_id'].iloc[0]
    fig3 = viz.plot_flight_phases(data, aircraft_id)
    print(f"Created flight phases plot for {aircraft_id}")
    
    # Anomaly distribution
    anomaly_viz = AnomalyVisualizer()
    fig4 = anomaly_viz.plot_anomaly_distribution(anomalies)
    print("Created anomaly distribution plot")
    
    print("All visualizations created successfully!")