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

// Import components directly to avoid lazy loading issues
import SimpleFleetStatusChart from '../components/SimpleFleetStatusChart';
import AlertsPanel from '../components/AlertsPanel';

// Lazy load heavy components
const FlightTable = React.lazy(() => import('../components/FlightTable'));
const MaintenancePanel = React.lazy(() => import('../components/MaintenancePanel'));
const FlightDelayPredictor = React.lazy(() => import('../components/FlightDelayPredictor'));

// Lazy load chart components for data visualization
const FleetOverviewChart = React.lazy(() => import('../components/charts/FleetOverviewChart'));
const RealTimeAnalytics = React.lazy(() => import('../components/charts/RealTimeAnalytics'));
const MaintenanceAnalytics = React.lazy(() => import('../components/charts/MaintenanceAnalytics'));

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
                  <SimpleFleetStatusChart data={currentStats.fleetStatus || [
                    { name: 'Active', value: Math.floor(currentStats.totalAircraft * 0.6), color: '#10b981' },
                    { name: 'In Flight', value: currentStats.activeFlights, color: '#3b82f6' },
                    { name: 'Maintenance', value: currentStats.pendingMaintenance, color: '#ef4444' }
                  ]} />
                </ErrorBoundary>
              </div>
              
              {/* Alerts Panel */}
              <div className="lg:col-span-2">
                <ErrorBoundary>
                  <AlertsPanel alerts={currentAlerts} />
                </ErrorBoundary>
              </div>
            </div>
            
            {/* Flight Monitoring Table */}
            <ErrorBoundary>
              <Suspense fallback={<LoadingSpinner message="Loading flight data..." />}>
                <FlightTable flights={currentFlights} />
              </Suspense>
            </ErrorBoundary>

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

            {/* Quick Data Visualization Preview */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Quick Analytics Preview</h3>
              <p className="text-gray-600 mb-4">Get a snapshot of your fleet performance with interactive charts</p>
              <ErrorBoundary>
                <Suspense fallback={<LoadingSpinner message="Loading analytics preview..." />}>
                  <FleetOverviewChart 
                    fleetData={fleetData}
                    currentStats={currentStats}
                    compact={true}
                  />
                </Suspense>
              </ErrorBoundary>
              <div className="mt-4 text-center">
                <button 
                  onClick={() => setActiveTab('analytics')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  View Full Analytics Dashboard →
                </button>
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
              <p className="text-gray-600">Manage A Check and D Check maintenance operations</p>
            </div>
            
            {/* Maintenance Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-blue-50 p-6 rounded-xl">
                <h4 className="font-semibold text-blue-800 mb-2">Pending A Checks</h4>
                <p className="text-3xl font-bold text-blue-600">3</p>
                <p className="text-sm text-blue-600">Next due in 5 days</p>
              </div>
              <div className="bg-yellow-50 p-6 rounded-xl">
                <h4 className="font-semibold text-yellow-800 mb-2">Pending D Checks</h4>
                <p className="text-3xl font-bold text-yellow-600">1</p>
                <p className="text-sm text-yellow-600">Next due in 2 months</p>
              </div>
              <div className="bg-green-50 p-6 rounded-xl">
                <h4 className="font-semibold text-green-800 mb-2">Completed This Month</h4>
                <p className="text-3xl font-bold text-green-600">8</p>
                <p className="text-sm text-green-600">On schedule</p>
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
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Advanced Analytics</h2>
              <p className="text-gray-600">Comprehensive insights into fleet performance and operations</p>
            </div>

            {/* Analytics Summary */}
            <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">📊 Fleet Performance Metrics</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-blue-50 p-6 rounded-lg text-center">
                  <h4 className="font-semibold text-blue-800">Fleet Status</h4>
                  <p className="text-3xl font-bold text-blue-600 my-2">{currentStats?.totalAircraft || 12}</p>
                  <p className="text-sm text-blue-600">Total Aircraft</p>
                </div>
                <div className="bg-green-50 p-6 rounded-lg text-center">
                  <h4 className="font-semibold text-green-800">Active Flights</h4>
                  <p className="text-3xl font-bold text-green-600 my-2">{currentStats?.activeFlights || 8}</p>
                  <p className="text-sm text-green-600">In Progress</p>
                </div>
                <div className="bg-yellow-50 p-6 rounded-lg text-center">
                  <h4 className="font-semibold text-yellow-800">Fuel Efficiency</h4>
                  <p className="text-3xl font-bold text-yellow-600 my-2">{currentStats?.avgFuelConsumption || 2450}L</p>
                  <p className="text-sm text-yellow-600">Average per Flight</p>
                </div>
                <div className="bg-red-50 p-6 rounded-lg text-center">
                  <h4 className="font-semibold text-red-800">Critical Alerts</h4>
                  <p className="text-3xl font-bold text-red-600 my-2">{currentStats?.criticalAlerts || 2}</p>
                  <p className="text-sm text-red-600">Needs Attention</p>
                </div>
              </div>
              
            </div>

            {/* Fleet Overview Chart */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">🚁 Fleet Overview Analytics</h3>
              <ErrorBoundary>
                <Suspense fallback={<LoadingSpinner message="Loading fleet overview chart..." />}>
                  <FleetOverviewChart 
                    fleetData={fleetData}
                    currentStats={currentStats}
                  />
                </Suspense>
              </ErrorBoundary>
            </div>

            {/* Real-Time Analytics */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">📈 Real-Time Flight Analytics</h3>
              <ErrorBoundary>
                <Suspense fallback={<LoadingSpinner message="Loading real-time analytics..." />}>
                  <RealTimeAnalytics 
                    currentFlights={currentFlights}
                    currentStats={currentStats}
                    currentAlerts={currentAlerts}
                  />
                </Suspense>
              </ErrorBoundary>
            </div>

            {/* Maintenance Analytics */}
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">🔧 Maintenance Analytics</h3>
              <ErrorBoundary>
                <Suspense fallback={<LoadingSpinner message="Loading maintenance analytics..." />}>
                  <MaintenanceAnalytics 
                    fleetData={fleetData}
                    maintenanceChecks={maintenanceChecks}
                    maintenanceHistory={maintenanceHistory}
                  />
                </Suspense>
              </ErrorBoundary>
            </div>
          </div>
        );

      case 'delay-predictor':
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Flight Delay Predictor</h2>
              <p className="text-gray-600">AI-powered flight delay prediction using machine learning models</p>
            </div>
            
            <ErrorBoundary>
              <Suspense fallback={<LoadingSpinner message="Loading Flight Delay Predictor..." />}>
                <FlightDelayPredictor />
              </Suspense>
            </ErrorBoundary>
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
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg text-center">
                  <h3 className="font-semibold mb-2">Maintenance Reports</h3>
                  <p className="text-2xl font-bold">24</p>
                  <p className="text-sm opacity-90">Completed this month</p>
                </div>
                <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-lg text-center">
                  <h3 className="font-semibold mb-2">Performance Analytics</h3>
                  <p className="text-2xl font-bold">98.5%</p>
                  <p className="text-sm opacity-90">Fleet efficiency</p>
                </div>
                <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-6 rounded-lg text-center">
                  <h3 className="font-semibold mb-2">Fuel Consumption</h3>
                  <p className="text-2xl font-bold">2,450L</p>
                  <p className="text-sm opacity-90">Average per flight</p>
                </div>
                <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-lg text-center">
                  <h3 className="font-semibold mb-2">Safety Reports</h3>
                  <p className="text-2xl font-bold">Zero</p>
                  <p className="text-sm opacity-90">Incidents this month</p>
                </div>
              </div>

              {/* Report Categories */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-800 mb-3">📋 Maintenance Reports</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li>• A Check completion summaries</li>
                    <li>• D Check detailed reports</li>
                    <li>• Component replacement logs</li>
                    <li>• Compliance documentation</li>
                  </ul>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-800 mb-3">📊 Performance Analytics</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li>• Flight efficiency metrics</li>
                    <li>• Fuel consumption trends</li>
                    <li>• On-time performance data</li>
                    <li>• Route optimization analysis</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Page Not Found</h3>
              <p className="text-gray-600">The requested page is not available.</p>
            </div>
          </div>
        );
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