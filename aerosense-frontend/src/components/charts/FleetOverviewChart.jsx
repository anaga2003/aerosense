import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const FleetOverviewChart = ({ fleetData, currentStats }) => {
  // Prepare data for fleet status pie chart
  const fleetStatusData = [
    { name: 'Active', value: fleetData?.filter(a => a.status === 'Active').length || 0, color: '#10b981' },
    { name: 'In Flight', value: fleetData?.filter(a => a.status === 'In Flight').length || 0, color: '#3b82f6' },
    { name: 'Maintenance', value: fleetData?.filter(a => a.status === 'Maintenance').length || 0, color: '#ef4444' },
    { name: 'Grounded', value: fleetData?.filter(a => a.status === 'Grounded').length || 0, color: '#6b7280' }
  ];

  // Prepare data for fuel levels bar chart
  const fuelData = fleetData?.map(aircraft => ({
    aircraft: aircraft.id,
    fuel: aircraft.fuelLevel,
    model: aircraft.model
  })) || [];

  // Prepare data for wear rate analysis
  const wearData = fleetData?.map(aircraft => ({
    aircraft: aircraft.id,
    wearRate: aircraft.wearRate,
    flightHours: aircraft.flightHours
  })) || [];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold">{`${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.dataKey}: ${entry.value}${entry.dataKey === 'fuel' ? '%' : entry.dataKey === 'wearRate' ? '%' : ''}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Fleet Status Distribution */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Fleet Status Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={fleetStatusData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {fleetStatusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Status Summary */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          {fleetStatusData.map((status, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: status.color }}
              ></div>
              <span className="text-sm text-gray-600">
                {status.name}: <span className="font-semibold">{status.value}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Fuel Levels Chart */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Fleet Fuel Levels</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={fuelData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="aircraft" />
            <YAxis domain={[0, 100]} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="fuel" fill="#3b82f6" radius={[4, 4, 0, 0]}>
              {fuelData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.fuel < 30 ? '#ef4444' : entry.fuel < 60 ? '#f59e0b' : '#10b981'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        
        {/* Fuel Level Legend */}
        <div className="mt-4 flex justify-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-600">Critical (&lt;30%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded"></div>
            <span className="text-sm text-gray-600">Low (30-60%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-600">Good (&gt;60%)</span>
          </div>
        </div>
      </div>

      {/* Wear Rate vs Flight Hours */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 lg:col-span-2">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Aircraft Wear Rate Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Wear Rate Bar Chart */}
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={wearData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="aircraft" />
              <YAxis domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="wearRate" fill="#f59e0b" radius={[4, 4, 0, 0]}>
                {wearData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.wearRate > 70 ? '#ef4444' : entry.wearRate > 50 ? '#f59e0b' : '#10b981'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Flight Hours Bar Chart */}
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={wearData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="aircraft" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="flightHours" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Wear Rate Legend */}
        <div className="mt-4 flex justify-center space-x-8">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-600">Good (&lt;50%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded"></div>
            <span className="text-sm text-gray-600">Moderate (50-70%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-600">High (&gt;70%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-purple-500 rounded"></div>
            <span className="text-sm text-gray-600">Flight Hours</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FleetOverviewChart;