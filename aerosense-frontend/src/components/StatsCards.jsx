import React from 'react';
import { Plane, Fuel, AlertTriangle, Activity, Wrench } from 'lucide-react';

const StatsCards = ({ stats, showMaintenance = false }) => {
  const defaultCards = [
    {
      title: 'Total Aircraft',
      value: stats.totalAircraft,
      icon: <Plane className="w-8 h-8" />,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      title: 'Active Flights',
      value: stats.activeFlights,
      icon: <Activity className="w-8 h-8" />,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    {
      title: 'Avg Fuel Consumption',
      value: `${stats.avgFuelConsumption}L`,
      icon: <Fuel className="w-8 h-8" />,
      color: 'from-yellow-500 to-yellow-600',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700'
    },
    {
      title: 'Flight Alerts',
      value: stats.totalAlerts,
      icon: <AlertTriangle className="w-8 h-8" />,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      subtitle: `${stats.criticalAlerts} Critical, ${stats.warningAlerts} Warning`
    }
  ];

  const maintenanceCards = [
    {
      title: 'Total Aircraft',
      value: stats.totalAircraft,
      icon: <Plane className="w-8 h-8" />,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      title: 'Pending Maintenance',
      value: stats.pendingMaintenance || 0,
      icon: <Wrench className="w-8 h-8" />,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
      subtitle: 'A Check & D Check required'
    },
    {
      title: 'Average Wear Rate',
      value: `${stats.avgWearRate || 0}%`,
      icon: <Activity className="w-8 h-8" />,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700'
    },
    {
      title: 'Maintenance Alerts',
      value: stats.totalAlerts,
      icon: <AlertTriangle className="w-8 h-8" />,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      subtitle: `${stats.criticalAlerts} Critical, ${stats.warningAlerts} Warning`
    }
  ];

  const cards = showMaintenance ? maintenanceCards : defaultCards;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      {cards.map((card, index) => (
        <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-200">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900 mb-1">{card.value}</p>
              {card.subtitle && (
                <p className="text-xs text-gray-500">{card.subtitle}</p>
              )}
            </div>
            <div className={`p-3 rounded-lg ${card.bgColor}`}>
              <div className={`${card.textColor}`}>
                {card.icon}
              </div>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center">
              <div className={`h-2 bg-gradient-to-r ${card.color} rounded-full`} style={{ width: '60%' }}></div>
              <div className="h-2 bg-gray-200 rounded-full flex-1 ml-1"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;