import React, { useState, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Search, User } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import StatsCards from '../components/StatsCards';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBoundary from '../components/ErrorBoundary';
import RealTimeDashboardHeader from '../components/RealTimeDashboardHeader';
import AIChatbot from '../components/AIChatbot';
import { useRealTimeData } from '../hooks/useRealTimeData';
import { fleetData, maintenanceChecks, maintenanceHistory, reportsData } from '../data/mockData';

// Lazy load heavy components
const FleetStatusChart = React.lazy(() => import('../components/FleetStatusChart'));
const FlightTable = React.lazy(() => import('../components/FlightTable'));
const AlertsPanel = React.lazy(() => import('../components/AlertsPanel'));
const MaintenancePanel = React.lazy(() => import('../components/MaintenancePanel'));

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Real-time data hooks with error handling
  const {
    stats: currentStats,
    flights: currentFlights,
    alerts: currentAlerts,
    connections: {
      stats: statsConnected,
      flights: flightsConnected,
      alerts: alertsConnected
    },
    lastUpdated: {
      stats: statsUpdate,
      flights: flightsUpdate,
      alerts: alertsUpdate
    }
  } = useRealTimeData();

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {/* Stats Cards */}
            <StatsCards stats={currentStats} showMaintenance={activeTab === 'maintenance'} />
            
            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Fleet Status Chart */}
              <div className="lg:col-span-1">
                <ErrorBoundary>
                  <Suspense fallback={<LoadingSpinner message="Loading fleet chart..." />}>
                    <FleetStatusChart data={currentStats.fleetStatus || [
                      { name: 'Active', value: Math.floor(currentStats.totalAircraft * 0.6), color: '#10b981' },
                      { name: 'In Flight', value: currentStats.activeFlights, color: '#3b82f6' },
                      { name: 'Maintenance', value: currentStats.pendingMaintenance, color: '#ef4444' }
                    ]} />
                  </Suspense>
                </ErrorBoundary>
              </div>
              
              {/* Alerts Panel */}
              <div className="lg:col-span-2">
                <ErrorBoundary>
                  <Suspense fallback={<LoadingSpinner message="Loading alerts..." />}>
                    <AlertsPanel alerts={currentAlerts} />
                  </Suspense>
                </ErrorBoundary>
              </div>
            </div>
            
            {/* Flight Monitoring Table */}
            <ErrorBoundary>
              <Suspense fallback={<LoadingSpinner message="Loading flight data..." />}>
                <FlightTable flights={currentFlights} />
              </Suspense>
            </ErrorBoundary>

            {/* Fleet Analytics Placeholder */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Fleet Analytics</h3>
              <p className="text-gray-600">📊 Advanced charts are temporarily disabled to fix loading issues.</p>
              <p className="text-gray-600 mt-2">Current fleet status: {currentStats?.totalAircraft || 12} aircraft, {currentStats?.activeFlights || 8} active flights</p>
            </div>

            {/* Data Sources Information */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">AeroSense AI - Data Integration</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">Aircraft Systems Connected</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">Flight Data Processing</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">Maintenance Systems</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">Analytics Engine</span>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'aircraft':
        return (
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Aircraft Management</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {fleetData.map((aircraft) => (
                <div key={aircraft.id} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-lg mb-2">{aircraft.id}</h3>
                  <p className="text-gray-600 mb-2">{aircraft.model}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className={`font-medium ${
                        aircraft.status === 'Active' ? 'text-green-600' :
                        aircraft.status === 'In Flight' ? 'text-blue-600' : 'text-red-600'
                      }`}>{aircraft.status}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fuel Level:</span>
                      <span>{aircraft.fuelLevel}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Flight Hours:</span>
                      <span>{aircraft.flightHours}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      
      case 'flights':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Flight Operations</h2>
              <ErrorBoundary>
                <Suspense fallback={<LoadingSpinner message="Loading flight operations..." />}>
                  <FlightTable flights={currentFlights} />
                </Suspense>
              </ErrorBoundary>
            </div>
          </div>
        );
      
      case 'maintenance':
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Aircraft Maintenance</h2>
              <p className="text-gray-600">Manage A Check and D Check maintenance operations with comprehensive analytics</p>
            </div>
            
            {/* Maintenance Analytics Placeholder */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">🔧 Maintenance Analytics</h3>
              <p className="text-gray-600">Advanced maintenance charts are temporarily disabled to fix loading issues.</p>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-800">Pending A Checks</h4>
                  <p className="text-2xl font-bold text-blue-600">3</p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-yellow-800">Pending D Checks</h4>
                  <p className="text-2xl font-bold text-yellow-600">1</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-800">Completed This Month</h4>
                  <p className="text-2xl font-bold text-green-600">8</p>
                </div>
              </div>
            </div>

            {/* Maintenance Management Panel */}
            <ErrorBoundary>
              <Suspense fallback={<LoadingSpinner message="Loading maintenance panel..." />}>
                <MaintenancePanel 
                  fleetData={fleetData} 
                  maintenanceChecks={maintenanceChecks} 
                  maintenanceHistory={maintenanceHistory} 
                />
              </Suspense>
            </ErrorBoundary>
          </div>
        );
      
      case 'analytics':
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Advanced Analytics & Data Visualization</h2>
              <p className="text-gray-600">Comprehensive insights into fleet performance, maintenance trends, and operational efficiency</p>
            </div>

            {/* Analytics Coming Soon */}
            <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100 text-center">
              <h3 className="text-2xl font-semibold text-gray-800 mb-4">📊 Advanced Analytics</h3>
              <p className="text-gray-600 mb-6">Charts and visualizations are being optimized for better performance.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-800">Fleet Status</h4>
                  <p className="text-2xl font-bold text-blue-600">{currentStats?.totalAircraft || 12}</p>
                  <p className="text-sm text-blue-600">Aircraft</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-800">Active Flights</h4>
                  <p className="text-2xl font-bold text-green-600">{currentStats?.activeFlights || 8}</p>
                  <p className="text-sm text-green-600">In Progress</p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-yellow-800">Fuel Avg</h4>
                  <p className="text-2xl font-bold text-yellow-600">{currentStats?.avgFuelConsumption || 2450}L</p>
                  <p className="text-sm text-yellow-600">Per Flight</p>
                </div>
                <div className="bg-red-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-red-800">Critical Alerts</h4>
                  <p className="text-2xl font-bold text-red-600">{currentStats?.criticalAlerts || 2}</p>
                  <p className="text-sm text-red-600">Needs Attention</p>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'reports':
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Reports & Analytics</h2>
              <p className="text-gray-600">Comprehensive insights into fleet operations and performance</p>
            </div>

            {/* Reports Navigation */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Maintenance Reports</h3>
                  <p className="text-sm opacity-90">24 Completed this month</p>
                </div>
                <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Performance Analytics</h3>
                  <p className="text-sm opacity-90">98.5% Fleet efficiency</p>
                </div>
                <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Fuel Consumption</h3>
                  <p className="text-sm opacity-90">2,450L average per flight</p>
                </div>
                <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Safety Reports</h3>
                  <p className="text-sm opacity-90">Zero incidents this quarter</p>
                </div>
              </div>

              {/* Detailed Reports Content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Maintenance Reports */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 Recent Maintenance Reports</h3>
                  <div className="space-y-3">
                    <div className="border-l-4 border-blue-500 pl-4 py-2">
                      <h4 className="font-medium">AIR_100 - A Check Complete</h4>
                      <p className="text-sm text-gray-600">All systems operational - Oct 2, 2025</p>
                    </div>
                    <div className="border-l-4 border-green-500 pl-4 py-2">
                      <h4 className="font-medium">AIR_105 - D Check Scheduled</h4>
                      <p className="text-sm text-gray-600">Major overhaul planned - Oct 15, 2025</p>
                    </div>
                    <div className="border-l-4 border-yellow-500 pl-4 py-2">
                      <h4 className="font-medium">Fleet Fuel System Review</h4>
                      <p className="text-sm text-gray-600">Quarterly inspection complete - Sep 30, 2025</p>
                    </div>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Performance Highlights</h3>
                  <div className="space-y-3">
                    <div className="bg-green-50 p-3 rounded-lg">
                      <h4 className="font-medium text-green-800">On-Time Performance</h4>
                      <p className="text-2xl font-bold text-green-600">94.2%</p>
                      <p className="text-sm text-green-600">↗ +2.1% from last month</p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <h4 className="font-medium text-blue-800">Fleet Utilization</h4>
                      <p className="text-2xl font-bold text-blue-600">87.5%</p>
                      <p className="text-sm text-blue-600">↗ +1.3% from last month</p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <h4 className="font-medium text-purple-800">Customer Satisfaction</h4>
                      <p className="text-2xl font-bold text-purple-600">4.6/5.0</p>
                      <p className="text-sm text-purple-600">→ Stable rating</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Landing</span>
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-xl font-semibold text-gray-800 capitalize">
                {activeTab === 'dashboard' ? 'Dashboard Overview' : activeTab}
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search flights, aircraft..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              {/* Notifications */}
              <button className="relative p-2 text-gray-600 hover:text-gray-800 transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              
              {/* User Profile */}
              <button 
                onClick={() => navigate('/account')}
                className="flex items-center space-x-2 p-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <User className="w-5 h-5" />
                <span className="text-sm font-medium">Admin</span>
              </button>
            </div>
          </div>
        </header>

        {/* Real-time Data Status Header */}
        <RealTimeDashboardHeader 
          statsConnected={statsConnected || false}
          flightsConnected={flightsConnected || false}
          alertsConnected={alertsConnected || false}
          statsUpdate={statsUpdate || new Date()}
          flightsUpdate={flightsUpdate || new Date()}
          alertsUpdate={alertsUpdate || new Date()}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>

      {/* AI Chatbot */}
      <AIChatbot 
        fleetData={fleetData}
        currentFlights={currentFlights}
        currentAlerts={currentAlerts}
        currentStats={currentStats}
      />
    </div>
  );
};

export default Dashboard;