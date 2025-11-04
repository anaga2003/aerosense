import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Search, User } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import StatsCards from '../components/StatsCards';
import SimpleFleetStatusChart from '../components/SimpleFleetStatusChart';
import FlightTable from '../components/FlightTable';
import AlertsPanel from '../components/AlertsPanel';
import { fleetData, flightData, alertsData, statsData } from '../data/mockData';

const SimpleDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {/* Stats Cards */}
            <StatsCards stats={statsData} />
            
            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Simple Fleet Status Chart */}
              <div className="lg:col-span-1">
                <SimpleFleetStatusChart data={statsData.fleetStatus} />
              </div>
              
              {/* Alerts Panel */}
              <div className="lg:col-span-2">
                <AlertsPanel alerts={alertsData} />
              </div>
            </div>
            
            {/* Flight Monitoring Table */}
            <FlightTable flights={flightData} />
          </div>
        );
      
      case 'aircraft':
        return (
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Aircraft Management</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {fleetData.map((aircraft) => (
                <div key={aircraft.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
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
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div 
                        className={`h-2 rounded-full ${
                          aircraft.fuelLevel > 70 ? 'bg-green-500' :
                          aircraft.fuelLevel > 30 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${aircraft.fuelLevel}%` }}
                      ></div>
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
              <FlightTable flights={flightData} />
            </div>
          </div>
        );
      
      case 'reports':
        return (
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Reports & Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <h3 className="font-semibold mb-2">Maintenance Reports</h3>
                <p className="text-gray-600 text-sm">View detailed maintenance schedules and history</p>
                <div className="mt-3 text-2xl font-bold text-blue-600">12</div>
                <div className="text-xs text-gray-500">Pending Maintenance</div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <h3 className="font-semibold mb-2">Performance Analytics</h3>
                <p className="text-gray-600 text-sm">Analyze fleet performance and efficiency metrics</p>
                <div className="mt-3 text-2xl font-bold text-green-600">97.8%</div>
                <div className="text-xs text-gray-500">Fleet Efficiency</div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <h3 className="font-semibold mb-2">Fuel Consumption</h3>
                <p className="text-gray-600 text-sm">Track fuel usage patterns and optimization</p>
                <div className="mt-3 text-2xl font-bold text-yellow-600">2,450L</div>
                <div className="text-xs text-gray-500">Avg Daily Consumption</div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <h3 className="font-semibold mb-2">Safety Reports</h3>
                <p className="text-gray-600 text-sm">Monitor safety incidents and compliance</p>
                <div className="mt-3 text-2xl font-bold text-green-600">0</div>
                <div className="text-xs text-gray-500">Safety Incidents (30 days)</div>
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
              <button className="flex items-center space-x-2 p-2 text-gray-600 hover:text-gray-800 transition-colors">
                <User className="w-5 h-5" />
                <span className="text-sm font-medium">Admin</span>
              </button>
            </div>
          </div>
        </header>
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default SimpleDashboard;