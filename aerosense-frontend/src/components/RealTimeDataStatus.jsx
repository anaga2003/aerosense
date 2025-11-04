import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, Clock, Database, Satellite, Activity } from 'lucide-react';
import useRealTimeData from '../hooks/useRealTimeData';

const RealTimeDataStatus = () => {
  // Get real connection status from our real-time hooks
  const { isConnected: statsConnected, lastUpdate: statsUpdate } = useRealTimeData('statsData', 15000);
  const { isConnected: flightConnected, lastUpdate: flightUpdate } = useRealTimeData('flightData', 30000);
  const { isConnected: alertsConnected, lastUpdate: alertsUpdate } = useRealTimeData('alertsData', 20000);
  const { isConnected: maintenanceConnected, lastUpdate: maintenanceUpdate } = useRealTimeData('maintenanceData', 300000);

  const [connectionStatus, setConnectionStatus] = useState({
    acars: true,
    sensors: true,
    maintenance: true,
    weather: true,
    tracking: true
  });

  // Update connection status based on real data
  useEffect(() => {
    setConnectionStatus({
      acars: flightConnected,
      sensors: statsConnected,
      maintenance: maintenanceConnected,
      weather: alertsConnected,
      tracking: flightConnected
    });
  }, [flightConnected, statsConnected, maintenanceConnected, alertsConnected]);

  const [lastUpdated, setLastUpdated] = useState({
    flightData: new Date(),
    sensorData: new Date(),
    maintenanceData: new Date(),
    weatherData: new Date(),
  });

  // Update last updated times from real data
  useEffect(() => {
    setLastUpdated({
      flightData: flightUpdate || new Date(),
      sensorData: statsUpdate || new Date(),
      maintenanceData: maintenanceUpdate || new Date(),
      weatherData: alertsUpdate || new Date(),
    });
  }, [flightUpdate, statsUpdate, maintenanceUpdate, alertsUpdate]);

  const dataSourcesInfo = [
    {
      name: 'ACARS Flight Data',
      icon: <Satellite className="w-5 h-5" />,
      status: connectionStatus.acars,
      frequency: '30 seconds',
      lastUpdate: lastUpdated.flightData,
      description: 'Real-time aircraft position, altitude, speed, fuel'
    },
    {
      name: 'Sensor Telemetry',
      icon: <Activity className="w-5 h-5" />,
      status: connectionStatus.sensors,
      frequency: '5 seconds',
      lastUpdate: lastUpdated.sensorData,
      description: 'Engine vibration, temperature, pressure sensors'
    },
    {
      name: 'Maintenance Systems',
      icon: <Database className="w-5 h-5" />,
      status: connectionStatus.maintenance,
      frequency: '5 minutes',
      lastUpdate: lastUpdated.maintenanceData,
      description: 'Work orders, schedules, compliance records'
    },
    {
      name: 'Weather & Traffic',
      icon: <Wifi className="w-5 h-5" />,
      status: connectionStatus.weather,
      frequency: '10 minutes',
      lastUpdate: lastUpdated.weatherData,
      description: 'Weather conditions, air traffic, NOTAMs'
    }
  ];

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    return `${Math.floor(diffInSeconds / 3600)}h ago`;
  };

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated(prev => ({
        ...prev,
        flightData: new Date(),
        sensorData: new Date()
      }));
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Real-Time Data Sources</h3>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-green-600 font-medium">Live</span>
        </div>
      </div>

      <div className="space-y-4">
        {dataSourcesInfo.map((source, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${source.status ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {source.status ? source.icon : <WifiOff className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">{source.name}</h4>
                  <p className="text-sm text-gray-500">{source.description}</p>
                </div>
              </div>
              <div className="text-right">
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  source.status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {source.status ? 'Connected' : 'Offline'}
                </div>
                <p className="text-xs text-gray-500 mt-1">Updates: {source.frequency}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>Last updated: {formatTimeAgo(source.lastUpdate)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-semibold text-blue-800 mb-2">Data Integration Architecture</h4>
        <div className="text-sm text-blue-700 space-y-1">
          <p>• <strong>Aircraft Systems:</strong> ACARS, ADS-B, Flight Management Computers</p>
          <p>• <strong>Ground Systems:</strong> Maintenance Management, Flight Operations</p>
          <p>• <strong>External APIs:</strong> Weather Services, Air Traffic Control, Regulatory</p>
          <p>• <strong>IoT Sensors:</strong> Engine Health, Structural Monitoring, Environmental</p>
        </div>
      </div>

      <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
        <h4 className="font-semibold text-yellow-800 mb-2">Current Implementation</h4>
        <p className="text-sm text-yellow-700">
          This demo uses static mock data for demonstration. In production, all data would be sourced 
          from real aircraft systems, maintenance databases, and external aviation APIs with the 
          update frequencies shown above.
        </p>
      </div>
    </div>
  );
};

export default RealTimeDataStatus;