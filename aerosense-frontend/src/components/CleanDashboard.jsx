import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Search, User, Plane, Activity, Fuel, AlertTriangle } from 'lucide-react';

const CleanDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Simple stats data
  const stats = {
    totalAircraft: 12,
    activeFlights: 8,
    avgFuelConsumption: 2450,
    totalAlerts: 6,
    criticalAlerts: 2,
    warningAlerts: 4
  };

  // Simple flight data
  const flights = [
    { id: "FL001", aircraft: "AIR_100", route: "JFK → LAX", status: "On Time", departure: "14:30", arrival: "18:45" },
    { id: "FL002", aircraft: "AIR_101", route: "LAX → MIA", status: "Delayed", departure: "09:15", arrival: "17:20" },
    { id: "FL003", aircraft: "AIR_102", route: "MIA → ORD", status: "On Time", departure: "11:00", arrival: "14:30" }
  ];

  // Simple alerts data
  const alerts = [
    { id: "ALERT_001", type: "Warning", message: "Engine temperature elevated on AIR_101", aircraft: "AIR_101" },
    { id: "ALERT_002", type: "Info", message: "Maintenance scheduled for AIR_100", aircraft: "AIR_100" },
    { id: "ALERT_003", type: "Critical", message: "Fuel consumption above normal on AIR_102", aircraft: "AIR_102" }
  ];

  const renderStatsCards = () => {
    const cards = [
      {
        title: 'Total Aircraft',
        value: stats.totalAircraft,
        icon: <Plane className="w-8 h-8" />,
        color: 'bg-blue-500'
      },
      {
        title: 'Active Flights',
        value: stats.activeFlights,
        icon: <Activity className="w-8 h-8" />,
        color: 'bg-green-500'
      },
      {
        title: 'Avg Fuel Consumption',
        value: `${stats.avgFuelConsumption}L`,
        icon: <Fuel className="w-8 h-8" />,
        color: 'bg-yellow-500'
      },
      {
        title: 'Flight Alerts',
        value: stats.totalAlerts,
        icon: <AlertTriangle className="w-8 h-8" />,
        color: 'bg-red-500'
      }
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {cards.map((card, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`${card.color} text-white p-3 rounded-lg`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderFlightTable = () => (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Flight Monitoring</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-600">Flight ID</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Aircraft</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Route</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Departure</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">Arrival</th>
            </tr>
          </thead>
          <tbody>
            {flights.map((flight) => (
              <tr key={flight.id} className="border-b border-gray-100">
                <td className="py-3 px-4 font-medium">{flight.id}</td>
                <td className="py-3 px-4">{flight.aircraft}</td>
                <td className="py-3 px-4">{flight.route}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    flight.status === 'On Time' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {flight.status}
                  </span>
                </td>
                <td className="py-3 px-4">{flight.departure}</td>
                <td className="py-3 px-4">{flight.arrival}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAlertsPanel = () => (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Active Alerts</h3>
      <div className="space-y-3">
        {alerts.map((alert) => (
          <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${
            alert.type === 'Critical' ? 'border-red-500 bg-red-50' :
            alert.type === 'Warning' ? 'border-yellow-500 bg-yellow-50' :
            'border-blue-500 bg-blue-50'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{alert.message}</p>
                <p className="text-sm text-gray-600">Aircraft: {alert.aircraft}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                alert.type === 'Critical' ? 'bg-red-100 text-red-800' :
                alert.type === 'Warning' ? 'bg-yellow-100 text-yellow-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {alert.type}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderMaintenanceView = () => (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Aircraft Maintenance</h2>
        <p className="text-gray-600">Manage A Check and D Check maintenance operations</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">A Check Maintenance</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Cost:</span>
              <span className="font-semibold">$50,000</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Duration:</span>
              <span className="font-semibold">4-8 hours</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Frequency:</span>
              <span className="font-semibold">Every 400-600 flight hours</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">D Check Maintenance</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Cost:</span>
              <span className="font-semibold">$200,000</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Duration:</span>
              <span className="font-semibold">2-3 weeks</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Frequency:</span>
              <span className="font-semibold">Every 6-10 years</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderReportsView = () => (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Reports & Analytics</h2>
        <p className="text-gray-600">Comprehensive insights into fleet operations</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Maintenance Reports</h3>
          <p className="text-gray-600 mb-4">Track maintenance schedules and costs</p>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-blue-800 font-semibold">24 Completed this month</p>
            <p className="text-blue-600">Total cost: $575,000</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Performance Analytics</h3>
          <p className="text-gray-600 mb-4">Monitor fleet efficiency metrics</p>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-green-800 font-semibold">98.5% Fleet efficiency</p>
            <p className="text-green-600">94.2% On-time performance</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Fuel Consumption</h3>
          <p className="text-gray-600 mb-4">Analyze fuel usage patterns</p>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <p className="text-yellow-800 font-semibold">2,450L avg per flight</p>
            <p className="text-yellow-600">-8.7% improvement this month</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Safety Reports</h3>
          <p className="text-gray-600 mb-4">Monitor safety compliance</p>
          <div className="bg-red-50 p-4 rounded-lg">
            <p className="text-red-800 font-semibold">Zero incidents</p>
            <p className="text-red-600">100% FAA compliance</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {renderStatsCards()}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                {renderFlightTable()}
              </div>
              <div className="lg:col-span-1">
                {renderAlertsPanel()}
              </div>
            </div>
          </div>
        );
      case 'fleet':
        return (
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Fleet Management</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {['AIR_100', 'AIR_101', 'AIR_102'].map((aircraft) => (
                <div key={aircraft} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-lg mb-2">{aircraft}</h3>
                  <p className="text-gray-600 mb-2">Boeing 737-800</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="text-green-600">Active</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Flight Hours:</span>
                      <span>2,450</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Maintenance:</span>
                      <span>Sep 15, 2024</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'maintenance':
        return renderMaintenanceView();
      case 'reports':
        return renderReportsView();
      default:
        return <div>Select a tab</div>;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <div className="flex items-center space-x-2 mb-8">
            <Plane className="w-8 h-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-800">AeroSense AI</span>
          </div>
          
          <nav className="space-y-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: <Activity className="w-5 h-5" /> },
              { id: 'fleet', label: 'Fleet', icon: <Plane className="w-5 h-5" /> },
              { id: 'maintenance', label: 'Maintenance', icon: <AlertTriangle className="w-5 h-5" /> },
              { id: 'reports', label: 'Reports', icon: <Search className="w-5 h-5" /> }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-blue-100 text-blue-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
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
              <button className="relative p-2 text-gray-600 hover:text-gray-800 transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <button className="flex items-center space-x-2 p-2 text-gray-600 hover:text-gray-800 transition-colors">
                <User className="w-5 h-5" />
                <span className="text-sm font-medium">Admin</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default CleanDashboard;