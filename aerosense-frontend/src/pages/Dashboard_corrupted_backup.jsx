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

// Temporarily disable new chart components to fix blank page
// const FleetOverviewChart = React.lazy(() => import('../components/charts/FleetOverviewChart'));
// const RealTimeAnalytics = React.lazy(() => import('../components/charts/RealTimeAnalytics'));
// const MaintenanceAnalytics = React.lazy(() => import('../components/charts/MaintenanceAnalytics'));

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

            {/* Fleet Overview Charts - Temporarily disabled */}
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
            
            {/* Maintenance Analytics - Temporarily disabled */}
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
                  <p className="text-sm opacity-90">2,450L avg per flight</p>
                </div>
                <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Safety Reports</h3>
                  <p className="text-sm opacity-90">Zero incidents this month</p>
                </div>
              </div>

              {/* All the comprehensive reports content from original dashboard */}
              {reportsData && (
                <div className="space-y-8">
                  {/* Maintenance Reports Section */}
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <span className="w-4 h-4 bg-blue-500 rounded mr-3"></span>
                      Maintenance Reports
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold mb-3">Recent Maintenance Activities</h4>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <p className="font-medium">AIR_100 - A Check</p>
                              <p className="text-sm text-gray-500">Completed Oct 1, 2025</p>
                            </div>
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Completed</span>
                          </div>
                          <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <div>
                              <p className="font-medium">AIR_101 - D Check</p>
                              <p className="text-sm text-gray-500">In Progress</p>
                            </div>
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">In Progress</span>
                          </div>
                        </div>
                      </div>
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold mb-3">Maintenance Costs (This Month)</h4>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-gray-600">A Checks:</span>
                            <span className="font-semibold">$150,000</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">D Checks:</span>
                            <span className="font-semibold">$400,000</span>
                          </div>
                          <div className="flex justify-between border-t pt-2">
                            <span className="text-gray-800 font-semibold">Total:</span>
                            <span className="font-bold text-lg">$575,000</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Performance Analytics Section */}
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <span className="w-4 h-4 bg-green-500 rounded mr-3"></span>
                      Performance Analytics
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold mb-3">On-Time Performance</h4>
                        <div className="text-center">
                          <div className="text-3xl font-bold text-green-600 mb-2">94.2%</div>
                          <p className="text-sm text-gray-600">Average OTP this month</p>
                        </div>
                      </div>
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold mb-3">Fleet Utilization</h4>
                        <div className="text-center">
                          <div className="text-3xl font-bold text-blue-600 mb-2">87.5%</div>
                          <p className="text-sm text-gray-600">Average utilization</p>
                        </div>
                      </div>
                      <div className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold mb-3">Aircraft Availability</h4>
                        <div className="text-center">
                          <div className="text-3xl font-bold text-purple-600 mb-2">83.3%</div>
                          <p className="text-sm text-gray-600">Availability Rate</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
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
                  <p className="text-sm opacity-90">2,450L avg per flight</p>
                </div>
                <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Safety Reports</h3>
                  <p className="text-sm opacity-90">Zero incidents this month</p>
                </div>
              </div>

              {/* Maintenance Reports Section */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <span className="w-4 h-4 bg-blue-500 rounded mr-3"></span>
                  Maintenance Reports
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Recent Maintenance Activities</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <div>
                          <p className="font-medium">AIR_100 - A Check</p>
                          <p className="text-sm text-gray-500">Completed Oct 1, 2025</p>
                        </div>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Completed</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <div>
                          <p className="font-medium">AIR_101 - D Check</p>
                          <p className="text-sm text-gray-500">In Progress</p>
                        </div>
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">In Progress</span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <div>
                          <p className="font-medium">AIR_102 - Engine Overhaul</p>
                          <p className="text-sm text-gray-500">Scheduled Oct 5, 2025</p>
                        </div>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">Scheduled</span>
                      </div>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Maintenance Costs (This Month)</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">A Checks:</span>
                        <span className="font-semibold">$150,000</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">D Checks:</span>
                        <span className="font-semibold">$400,000</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Emergency Repairs:</span>
                        <span className="font-semibold">$25,000</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="text-gray-800 font-semibold">Total:</span>
                        <span className="font-bold text-lg">$575,000</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Analytics Section */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <span className="w-4 h-4 bg-green-500 rounded mr-3"></span>
                  Performance Analytics
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Fleet Utilization</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">AIR_100</span>
                        <div className="flex items-center">
                          <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                            <div className="bg-green-500 h-2 rounded-full" style={{width: '85%'}}></div>
                          </div>
                          <span className="text-sm font-medium">85%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">AIR_101</span>
                        <div className="flex items-center">
                          <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                            <div className="bg-yellow-500 h-2 rounded-full" style={{width: '62%'}}></div>
                          </div>
                          <span className="text-sm font-medium">62%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">AIR_102</span>
                        <div className="flex items-center">
                          <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                            <div className="bg-red-500 h-2 rounded-full" style={{width: '20%'}}></div>
                          </div>
                          <span className="text-sm font-medium">20%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">On-Time Performance</h4>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600 mb-2">94.2%</div>
                      <p className="text-sm text-gray-600 mb-4">Average OTP this month</p>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Delayed flights:</span>
                          <span className="text-red-600">12</span>
                        </div>
                        <div className="flex justify-between">
                          <span>On-time flights:</span>
                          <span className="text-green-600">195</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Aircraft Availability</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Available:</span>
                        <span className="font-semibold text-green-600">10 aircraft</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">In Maintenance:</span>
                        <span className="font-semibold text-yellow-600">2 aircraft</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Out of Service:</span>
                        <span className="font-semibold text-red-600">0 aircraft</span>
                      </div>
                      <div className="pt-2 border-t">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">83.3%</div>
                          <p className="text-sm text-gray-600">Availability Rate</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fuel Consumption Section */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <span className="w-4 h-4 bg-yellow-500 rounded mr-3"></span>
                  Fuel Consumption Analysis
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Monthly Fuel Usage</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">September 2025:</span>
                        <span className="font-semibold">245,000L</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">August 2025:</span>
                        <span className="font-semibold">268,500L</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">July 2025:</span>
                        <span className="font-semibold">252,100L</span>
                      </div>
                      <div className="pt-2 border-t">
                        <div className="flex justify-between items-center">
                          <span className="text-green-600 font-medium">Efficiency Improvement:</span>
                          <span className="text-green-600 font-bold">-8.7%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Fuel Efficiency by Aircraft</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">AIR_100 (Boeing 737-800)</p>
                          <p className="text-sm text-gray-500">2,450L per flight</p>
                        </div>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Excellent</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">AIR_101 (Airbus A320)</p>
                          <p className="text-sm text-gray-500">2,680L per flight</p>
                        </div>
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">Average</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">AIR_102 (Boeing 787-9)</p>
                          <p className="text-sm text-gray-500">3,200L per flight</p>
                        </div>
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">Needs Attention</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Safety Reports Section */}
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <span className="w-4 h-4 bg-red-500 rounded mr-3"></span>
                  Safety Reports & Compliance
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Safety Metrics</h4>
                    <div className="space-y-3">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-600 mb-1">0</div>
                        <p className="text-sm text-gray-600">Safety Incidents</p>
                        <p className="text-xs text-gray-500">Last 12 months</p>
                      </div>
                      <div className="pt-3 border-t space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Near Misses:</span>
                          <span className="text-sm font-medium">2</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Safety Audits:</span>
                          <span className="text-sm font-medium text-green-600">Passed (4/4)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Compliance Status</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">FAA Compliance:</span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">100%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">ICAO Standards:</span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Compliant</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Maintenance Records:</span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Up to Date</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Crew Certifications:</span>
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">3 Expiring</span>
                      </div>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Recent Safety Actions</h4>
                    <div className="space-y-3">
                      <div className="text-sm">
                        <p className="font-medium">Safety Training Update</p>
                        <p className="text-gray-500">Completed for all crew - Sep 28</p>
                      </div>
                      <div className="text-sm">
                        <p className="font-medium">Emergency Drill</p>
                        <p className="text-gray-500">Conducted successfully - Sep 25</p>
                      </div>
                      <div className="text-sm">
                        <p className="font-medium">Weather Radar Calibration</p>
                        <p className="text-gray-500">All aircraft updated - Sep 20</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'analytics':
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Advanced Analytics & Data Visualization</h2>
              <p className="text-gray-600">Comprehensive insights into fleet performance, maintenance trends, and operational efficiency</p>
            </div>

            {/* Fleet Overview Charts */}
            <ErrorBoundary>
              <Suspense fallback={<LoadingSpinner message="Loading fleet visualization..." />}>
                <FleetOverviewChart 
                  fleetData={fleetData} 
                  currentStats={currentStats} 
                />
              </Suspense>
            </ErrorBoundary>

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