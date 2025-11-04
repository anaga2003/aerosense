import React from 'react';
import { Wifi, WifiOff, Activity, Clock } from 'lucide-react';

const LiveDataIndicator = ({ 
  isConnected, 
  lastUpdate, 
  dataType, 
  updateFrequency 
}) => {
  const formatTimeAgo = (date) => {
    if (!date) return 'Never';
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    return `${Math.floor(diffInSeconds / 3600)}h ago`;
  };

  return (
    <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
      isConnected 
        ? 'bg-green-100 text-green-700 border border-green-200' 
        : 'bg-red-100 text-red-700 border border-red-200'
    }`}>
      {isConnected ? (
        <>
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <Activity className="w-3 h-3" />
          <span>{dataType}</span>
          <span className="text-green-600">•</span>
          <span>{formatTimeAgo(lastUpdate)}</span>
        </>
      ) : (
        <>
          <WifiOff className="w-3 h-3" />
          <span>{dataType} Offline</span>
        </>
      )}
    </div>
  );
};

const RealTimeDashboardHeader = ({ 
  statsConnected = false, 
  flightsConnected = false, 
  alertsConnected = false,
  statsUpdate = new Date(),
  flightsUpdate = new Date(), 
  alertsUpdate = new Date()
}) => {
  const overallStatus = statsConnected && flightsConnected && alertsConnected;
  const connectedSystems = [statsConnected, flightsConnected, alertsConnected].filter(Boolean).length;

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${overallStatus ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="font-medium text-gray-800">
              Real-Time Data Status
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              overallStatus ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
            }`}>
              {connectedSystems}/3 Systems Online
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <LiveDataIndicator 
            isConnected={statsConnected}
            lastUpdate={statsUpdate}
            dataType="Stats"
            updateFrequency="15s"
          />
          <LiveDataIndicator 
            isConnected={flightsConnected}
            lastUpdate={flightsUpdate}
            dataType="Flights"
            updateFrequency="30s"
          />
          <LiveDataIndicator 
            isConnected={alertsConnected}
            lastUpdate={alertsUpdate}
            dataType="Alerts"
            updateFrequency="20s"
          />
        </div>
      </div>
    </div>
  );
};

export default RealTimeDashboardHeader;