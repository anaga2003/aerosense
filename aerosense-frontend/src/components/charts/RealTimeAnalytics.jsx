import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, ComposedChart, Bar } from 'recharts';
import { Calendar, TrendingUp, TrendingDown, Activity } from 'lucide-react';

const RealTimeAnalytics = ({ currentFlights, currentStats, alerts }) => {
  const [timeRange, setTimeRange] = useState('24h');

  // Generate mock historical data for demonstration
  const generateHistoricalData = () => {
    const now = new Date();
    const data = [];
    const intervals = timeRange === '24h' ? 24 : timeRange === '7d' ? 7 : 30;
    const step = timeRange === '24h' ? 1 : timeRange === '7d' ? 1 : 1;

    for (let i = intervals; i >= 0; i--) {
      const time = new Date(now);
      if (timeRange === '24h') {
        time.setHours(time.getHours() - i);
      } else if (timeRange === '7d') {
        time.setDate(time.getDate() - i);
      } else {
        time.setDate(time.getDate() - i);
      }

      data.push({
        time: timeRange === '24h' ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : time.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        activeFlights: Math.floor(Math.random() * 4) + 6,
        fuelConsumption: Math.floor(Math.random() * 300) + 2200,
        alerts: Math.floor(Math.random() * 8) + 2,
        efficiency: Math.floor(Math.random() * 10) + 90,
        timestamp: time.toISOString()
      });
    }
    return data;
  };

  const historicalData = generateHistoricalData();

  // Real-time flight altitude data
  const altitudeData = currentFlights?.map((flight, index) => ({
    aircraft: flight.aircraft,
    altitude: flight.altitude,
    targetAltitude: 35000,
    efficiency: Math.floor((flight.altitude / 35000) * 100)
  })) || [];

  // Performance metrics
  const performanceMetrics = [
    {
      title: 'Fleet Efficiency',
      value: '98.2%',
      change: '+2.1%',
      trend: 'up',
      icon: TrendingUp,
      color: 'text-green-600'
    },
    {
      title: 'Avg Response Time',
      value: '0.8s',
      change: '-0.2s',
      trend: 'down',
      icon: TrendingDown,
      color: 'text-green-600'
    },
    {
      title: 'System Uptime',
      value: '99.9%',
      change: '+0.1%',
      trend: 'up',
      icon: Activity,
      color: 'text-blue-600'
    },
    {
      title: 'Active Alerts',
      value: alerts?.length || 0,
      change: alerts?.filter(a => a.type === 'Critical').length ? `${alerts.filter(a => a.type === 'Critical').length} Critical` : 'All Normal',
      trend: alerts?.filter(a => a.type === 'Critical').length ? 'up' : 'down',
      icon: Activity,
      color: alerts?.filter(a => a.type === 'Critical').length ? 'text-red-600' : 'text-green-600'
    }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold mb-2">{`Time: ${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.name}: ${entry.value}${entry.name.includes('Consumption') ? 'L' : entry.name.includes('Efficiency') ? '%' : ''}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Performance Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {performanceMetrics.map((metric, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <metric.icon className={`w-5 h-5 ${metric.color}`} />
                <h3 className="text-sm font-medium text-gray-600">{metric.title}</h3>
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                <p className={`text-sm ${metric.color}`}>
                  {metric.trend === 'up' ? '↗' : '↘'} {metric.change}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Time Range Selector */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Real-Time Analytics</h3>
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>

        {/* Multi-metric Line Chart */}
        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={historicalData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip content={<CustomTooltip />} />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="fuelConsumption"
              fill="#3b82f6"
              fillOpacity={0.3}
              stroke="#3b82f6"
              name="Fuel Consumption"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="activeFlights"
              stroke="#10b981"
              strokeWidth={3}
              name="Active Flights"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="efficiency"
              stroke="#f59e0b"
              strokeWidth={2}
              name="Fleet Efficiency"
            />
            <Bar yAxisId="right" dataKey="alerts" fill="#ef4444" name="Alerts" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Current Flight Altitudes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Live Flight Altitudes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={altitudeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="aircraft" />
              <YAxis domain={[25000, 40000]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="altitude" fill="#3b82f6" name="Current Altitude" radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="targetAltitude" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" name="Target Altitude" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Fuel Efficiency Trend */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Fuel Efficiency Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={historicalData.slice(-12)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis domain={[85, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="efficiency"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.6}
                name="Efficiency"
              />
            </AreaChart>
          </ResponsiveContainer>
          
          {/* Efficiency Summary */}
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Average Efficiency:</span>
              <span className="font-semibold text-green-600">94.8%</span>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-sm text-gray-600">Best Performance:</span>
              <span className="font-semibold text-blue-600">98.2%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealTimeAnalytics;