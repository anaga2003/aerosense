import { useState, useEffect, useCallback } from 'react';

// Real-time data simulation service
class RealTimeDataService {
  constructor() {
    this.subscribers = new Map();
    this.intervals = new Map();
    this.isRunning = false;
  }

  // Subscribe to real-time updates
  subscribe(dataType, callback, updateInterval = 30000) {
    const id = Math.random().toString(36).substr(2, 9);
    
    if (!this.subscribers.has(dataType)) {
      this.subscribers.set(dataType, new Map());
    }
    
    this.subscribers.get(dataType).set(id, callback);
    
    // Start the update interval for this data type if not already running
    if (!this.intervals.has(dataType)) {
      const interval = setInterval(() => {
        this.generateAndBroadcast(dataType);
      }, updateInterval);
      
      this.intervals.set(dataType, interval);
    }
    
    return id; // Return subscription ID for unsubscribing
  }

  // Unsubscribe from updates
  unsubscribe(dataType, subscriptionId) {
    if (this.subscribers.has(dataType)) {
      this.subscribers.get(dataType).delete(subscriptionId);
      
      // If no more subscribers, clear the interval
      if (this.subscribers.get(dataType).size === 0) {
        const interval = this.intervals.get(dataType);
        if (interval) {
          clearInterval(interval);
          this.intervals.delete(dataType);
        }
      }
    }
  }

  // Generate and broadcast new data
  generateAndBroadcast(dataType) {
    const newData = this.generateData(dataType);
    
    if (this.subscribers.has(dataType)) {
      this.subscribers.get(dataType).forEach(callback => {
        callback(newData);
      });
    }
  }

  // Generate realistic simulated data
  generateData(dataType) {
    const timestamp = new Date().toISOString();
    
    switch (dataType) {
      case 'flightData':
        return this.generateFlightData(timestamp);
      case 'statsData':
        return this.generateStatsData(timestamp);
      case 'alertsData':
        return this.generateAlertsData(timestamp);
      case 'maintenanceData':
        return this.generateMaintenanceData(timestamp);
      case 'fuelData':
        return this.generateFuelData(timestamp);
      default:
        return { timestamp, type: dataType };
    }
  }

  generateFlightData(timestamp) {
    const flights = [
      {
        id: "FL001",
        aircraft: "AIR_100",
        route: "JFK → LAX",
        status: Math.random() > 0.1 ? "On Time" : "Delayed",
        departure: "14:30",
        arrival: "18:45",
        altitude: Math.floor(Math.random() * 5000) + 30000,
        speed: Math.floor(Math.random() * 100) + 400,
        fuel: Math.floor(Math.random() * 30) + 60,
        passengers: Math.floor(Math.random() * 50) + 120
      },
      {
        id: "FL002", 
        aircraft: "AIR_101",
        route: "LAX → MIA",
        status: Math.random() > 0.15 ? "On Time" : "Delayed",
        departure: "09:15",
        arrival: "17:20",
        altitude: Math.floor(Math.random() * 5000) + 32000,
        speed: Math.floor(Math.random() * 80) + 420,
        fuel: Math.floor(Math.random() * 40) + 50,
        passengers: Math.floor(Math.random() * 60) + 100
      },
      {
        id: "FL003",
        aircraft: "AIR_102", 
        route: "MIA → ORD",
        status: Math.random() > 0.2 ? "On Time" : "Delayed",
        departure: "11:00",
        arrival: "14:30",
        altitude: Math.floor(Math.random() * 4000) + 28000,
        speed: Math.floor(Math.random() * 70) + 380,
        fuel: Math.floor(Math.random() * 35) + 70,
        passengers: Math.floor(Math.random() * 40) + 90
      }
    ];

    return { flights, timestamp, lastUpdate: new Date() };
  }

  generateStatsData(timestamp) {
    const baseStats = {
      totalAircraft: 12,
      activeFlights: Math.floor(Math.random() * 4) + 6,
      avgFuelConsumption: Math.floor(Math.random() * 200) + 2350,
      totalAlerts: Math.floor(Math.random() * 5) + 2,
      criticalAlerts: Math.floor(Math.random() * 3) + 1,
      warningAlerts: Math.floor(Math.random() * 4) + 2,
      pendingMaintenance: Math.floor(Math.random() * 3) + 3,
      avgWearRate: Math.floor(Math.random() * 20) + 55
    };

    return { ...baseStats, timestamp, lastUpdate: new Date() };
  }

  generateAlertsData(timestamp) {
    const alertTypes = ['Critical', 'Warning', 'Info'];
    const alertMessages = [
      'Engine temperature elevated on AIR_101',
      'Fuel consumption above normal on AIR_100', 
      'Maintenance due for AIR_102',
      'Weather advisory for route LAX-MIA',
      'Hydraulic pressure fluctuation detected',
      'Communication system check required'
    ];

    const numAlerts = Math.floor(Math.random() * 4) + 2;
    const alerts = [];

    for (let i = 0; i < numAlerts; i++) {
      alerts.push({
        id: `ALERT_${Date.now()}_${i}`,
        type: alertTypes[Math.floor(Math.random() * alertTypes.length)],
        message: alertMessages[Math.floor(Math.random() * alertMessages.length)],
        aircraft: `AIR_${Math.floor(Math.random() * 3) + 100}`,
        timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
        resolved: Math.random() > 0.7
      });
    }

    return { alerts, timestamp, lastUpdate: new Date() };
  }

  generateMaintenanceData(timestamp) {
    const maintenanceTypes = ['A Check', 'B Check', 'C Check', 'D Check', 'Line Maintenance'];
    const statuses = ['Scheduled', 'In Progress', 'Completed', 'Overdue'];
    
    const maintenance = [];
    const numItems = Math.floor(Math.random() * 3) + 2;

    for (let i = 0; i < numItems; i++) {
      maintenance.push({
        id: `MAINT_${Date.now()}_${i}`,
        aircraft: `AIR_${Math.floor(Math.random() * 3) + 100}`,
        type: maintenanceTypes[Math.floor(Math.random() * maintenanceTypes.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        scheduledDate: new Date(Date.now() + Math.random() * 2592000000).toISOString().split('T')[0], // Next 30 days
        estimatedHours: Math.floor(Math.random() * 20) + 4,
        cost: (Math.floor(Math.random() * 50) + 25) * 1000
      });
    }

    return { maintenance, timestamp, lastUpdate: new Date() };
  }

  generateFuelData(timestamp) {
    const aircraft = ['AIR_100', 'AIR_101', 'AIR_102'];
    const fuelData = aircraft.map(id => ({
      aircraft: id,
      currentLevel: Math.floor(Math.random() * 40) + 60, // 60-100%
      consumptionRate: Math.floor(Math.random() * 400) + 2200, // 2200-2600 L/hr
      efficiency: Math.random() * 10 + 90, // 90-100%
      lastRefuel: new Date(Date.now() - Math.random() * 86400000).toISOString(), // Last 24 hours
      estimatedRange: Math.floor(Math.random() * 500) + 2000 // 2000-2500 km
    }));

    return { fuelData, timestamp, lastUpdate: new Date() };
  }

  // Start all data streams
  start() {
    this.isRunning = true;
    console.log('🚀 Real-time data service started');
  }

  // Stop all data streams
  stop() {
    this.isRunning = false;
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals.clear();
    console.log('⏹️ Real-time data service stopped');
  }
}

// Create singleton instance
const realTimeService = new RealTimeDataService();

// Custom hook for real-time data that aggregates all data types
export const useRealTimeData = () => {
  const [stats, setStats] = useState(null);
  const [flights, setFlights] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  
  const [connections, setConnections] = useState({
    stats: true,
    flights: true,
    alerts: true,
    maintenance: true
  });
  
  const [lastUpdated, setLastUpdated] = useState({
    stats: new Date(),
    flights: new Date(),
    alerts: new Date(),
    maintenance: new Date()
  });

  const updateStats = useCallback((newData) => {
    setStats({
      totalAircraft: newData.totalAircraft || 12,
      activeFlights: newData.activeFlights || 8,
      avgFuelConsumption: newData.avgFuelConsumption || 2450,
      totalAlerts: newData.totalAlerts || 6,
      criticalAlerts: newData.criticalAlerts || 2,
      warningAlerts: newData.warningAlerts || 4,
      pendingMaintenance: newData.pendingMaintenance || 5,
      avgWearRate: newData.avgWearRate || 67,
      fleetStatus: [
        { name: 'Active', value: Math.floor((newData.totalAircraft || 12) * 0.6), color: '#10b981' },
        { name: 'In Flight', value: newData.activeFlights || 8, color: '#3b82f6' },
        { name: 'Maintenance', value: newData.pendingMaintenance || 5, color: '#ef4444' }
      ]
    });
    setLastUpdated(prev => ({ ...prev, stats: new Date() }));
  }, []);

  const updateFlights = useCallback((newData) => {
    setFlights(newData.flights || []);
    setLastUpdated(prev => ({ ...prev, flights: new Date() }));
  }, []);

  const updateAlerts = useCallback((newData) => {
    setAlerts(newData.alerts || []);
    setLastUpdated(prev => ({ ...prev, alerts: new Date() }));
  }, []);

  const updateMaintenance = useCallback((newData) => {
    setMaintenance(newData.maintenance || []);
    setLastUpdated(prev => ({ ...prev, maintenance: new Date() }));
  }, []);

  useEffect(() => {
    try {
      // Start the service if not running
      if (!realTimeService.isRunning) {
        realTimeService.start();
      }

      // Subscribe to all data types
      const statsSubscription = realTimeService.subscribe('statsData', updateStats, 15000);
      const flightsSubscription = realTimeService.subscribe('flightData', updateFlights, 30000);
      const alertsSubscription = realTimeService.subscribe('alertsData', updateAlerts, 20000);
      const maintenanceSubscription = realTimeService.subscribe('maintenanceData', updateMaintenance, 300000);
      
      // Generate initial data
      updateStats(realTimeService.generateData('statsData'));
      updateFlights(realTimeService.generateData('flightData'));
      updateAlerts(realTimeService.generateData('alertsData'));
      updateMaintenance(realTimeService.generateData('maintenanceData'));

      // Simulate connection status changes
      const connectionCheck = setInterval(() => {
        setConnections({
          stats: Math.random() > 0.05,
          flights: Math.random() > 0.03,
          alerts: Math.random() > 0.02,
          maintenance: Math.random() > 0.01
        });
      }, 10000);

      return () => {
        try {
          realTimeService.unsubscribe('statsData', statsSubscription);
          realTimeService.unsubscribe('flightData', flightsSubscription);
          realTimeService.unsubscribe('alertsData', alertsSubscription);
          realTimeService.unsubscribe('maintenanceData', maintenanceSubscription);
          clearInterval(connectionCheck);
        } catch (err) {
          console.error('Error during cleanup:', err);
        }
      };
    } catch (err) {
      console.error('Error setting up real-time data:', err);
    }
  }, [updateStats, updateFlights, updateAlerts, updateMaintenance]);

  return {
    stats: stats || {
      totalAircraft: 12,
      activeFlights: 8,
      avgFuelConsumption: 2450,
      totalAlerts: 6,
      criticalAlerts: 2,
      warningAlerts: 4,
      pendingMaintenance: 5,
      avgWearRate: 67,
      fleetStatus: [
        { name: 'Active', value: 7, color: '#10b981' },
        { name: 'In Flight', value: 3, color: '#3b82f6' },
        { name: 'Maintenance', value: 2, color: '#ef4444' }
      ]
    },
    flights: flights.length > 0 ? flights : [
      { id: "FL001", aircraft: "AIR_100", route: "JFK → LAX", status: "On Time", departure: "14:30", arrival: "18:45", altitude: 35000, speed: 450, fuel: 75, passengers: 150 },
      { id: "FL002", aircraft: "AIR_101", route: "LAX → MIA", status: "Delayed", departure: "09:15", arrival: "17:20", altitude: 32000, speed: 420, fuel: 60, passengers: 120 },
      { id: "FL003", aircraft: "AIR_102", route: "MIA → ORD", status: "On Time", departure: "11:00", arrival: "14:30", altitude: 28000, speed: 380, fuel: 85, passengers: 95 }
    ],
    alerts: alerts.length > 0 ? alerts : [
      { id: "ALERT_001", type: "Warning", message: "Engine temperature elevated on AIR_101", aircraft: "AIR_101", timestamp: new Date().toISOString(), resolved: false },
      { id: "ALERT_002", type: "Info", message: "Maintenance scheduled for AIR_100", aircraft: "AIR_100", timestamp: new Date().toISOString(), resolved: false },
      { id: "ALERT_003", type: "Critical", message: "Fuel consumption above normal on AIR_102", aircraft: "AIR_102", timestamp: new Date().toISOString(), resolved: false }
    ],
    maintenance,
    connections,
    lastUpdated
  };
};

// Single data type hook for specific use cases
export const useRealTimeDataSingle = (dataType, updateInterval = 30000) => {
  const [data, setData] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isConnected, setIsConnected] = useState(true);
  const [error, setError] = useState(null);

  const handleDataUpdate = useCallback((newData) => {
    try {
      setData(newData);
      setLastUpdate(new Date());
      setIsConnected(true);       
      setError(null);
    } catch (err) {
      console.error('Error updating real-time data:', err);
      setError(err);
      setIsConnected(false);
    }
  }, []);

  useEffect(() => {
    try {
      // Start the service if not running
      if (!realTimeService.isRunning) {
        realTimeService.start();
      }

      // Subscribe to updates
      const subscriptionId = realTimeService.subscribe(dataType, handleDataUpdate, updateInterval);
      
      // Generate initial data
      const initialData = realTimeService.generateData(dataType);
      setData(initialData);

      // Simulate occasional connection issues
      const connectionCheck = setInterval(() => {
        setIsConnected(Math.random() > 0.05); // 95% uptime
      }, 10000);

      return () => {
        try {
          realTimeService.unsubscribe(dataType, subscriptionId);
          clearInterval(connectionCheck);
        } catch (err) {
          console.error('Error during cleanup:', err);
        }
      };
    } catch (err) {
      console.error('Error setting up real-time data:', err);
      setError(err);
      setIsConnected(false);
    }
  }, [dataType, updateInterval, handleDataUpdate]);

  return { data, lastUpdate, isConnected, error };
};

// Export the service for direct use
export { RealTimeDataService, realTimeService };

export default useRealTimeData;