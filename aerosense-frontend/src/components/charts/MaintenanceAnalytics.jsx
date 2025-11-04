import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Area, AreaChart } from 'recharts';
import { Calendar, DollarSign, Wrench, Clock, AlertTriangle } from 'lucide-react';

const MaintenanceAnalytics = ({ fleetData, maintenanceHistory, currentStats }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  // Calculate maintenance costs by type (converted to rupees)
  const maintenanceCosts = [
    { type: 'A Check', cost: 50000 * 83, count: 8, totalCost: 400000 * 83, color: '#3b82f6' },
    { type: 'D Check', cost: 200000 * 83, count: 2, totalCost: 400000 * 83, color: '#ef4444' },
    { type: 'Unscheduled', cost: 15000 * 83, count: 12, totalCost: 180000 * 83, color: '#f59e0b' },
    { type: 'Preventive', cost: 8000 * 83, count: 24, totalCost: 192000 * 83, color: '#10b981' }
  ];

  // Calculate upcoming maintenance
  const upcomingMaintenance = fleetData?.map(aircraft => {
    const nextACheck = new Date(aircraft.nextACheck);
    const nextDCheck = new Date(aircraft.nextDCheck);
    const now = new Date();
    
    const aCheckDays = Math.ceil((nextACheck - now) / (1000 * 60 * 60 * 24));
    const dCheckDays = Math.ceil((nextDCheck - now) / (1000 * 60 * 60 * 24));
    
    return {
      aircraft: aircraft.id,
      model: aircraft.model,
      nextACheck: aCheckDays,
      nextDCheck: dCheckDays,
      wearRate: aircraft.wearRate,
      urgency: aCheckDays < 30 ? 'Critical' : aCheckDays < 60 ? 'Warning' : 'Normal'
    };
  }) || [];

  // Generate monthly maintenance trend (converted to rupees)
  const monthlyTrend = [
    { month: 'Jan', aChecks: 4, dChecks: 1, unscheduled: 2, cost: 280000 * 83 },
    { month: 'Feb', aChecks: 6, dChecks: 0, unscheduled: 3, cost: 345000 * 83 },
    { month: 'Mar', aChecks: 5, dChecks: 1, unscheduled: 1, cost: 465000 * 83 },
    { month: 'Apr', aChecks: 7, dChecks: 0, unscheduled: 4, cost: 410000 * 83 },
    { month: 'May', aChecks: 4, dChecks: 2, unscheduled: 2, cost: 630000 * 83 },
    { month: 'Jun', aChecks: 8, dChecks: 0, unscheduled: 3, cost: 445000 * 83 }
  ];

  // Aircraft downtime analysis
  const downtimeData = fleetData?.map(aircraft => ({
    aircraft: aircraft.id,
    scheduledDowntime: Math.floor(Math.random() * 48) + 12, // Hours
    unscheduledDowntime: Math.floor(Math.random() * 24) + 4,
    efficiency: 100 - ((Math.floor(Math.random() * 48) + 12 + Math.floor(Math.random() * 24) + 4) / 168) * 100
  })) || [];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.name}: ${entry.value}${entry.name.includes('Cost') ? ' INR' : entry.name.includes('Days') ? ' days' : entry.name.includes('Hours') ? 'h' : entry.name.includes('Rate') || entry.name.includes('efficiency') ? '%' : ''}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Maintenance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <Wrench className="w-8 h-8 text-blue-600" />
            <span className="text-sm text-green-600 font-medium">↗ +12%</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">24</h3>
          <p className="text-sm text-gray-600">Completed This Month</p>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-8 h-8 text-yellow-600" />
            <span className="text-sm text-blue-600 font-medium">3 Due</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">7</h3>
          <p className="text-sm text-gray-600">Scheduled This Week</p>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="w-8 h-8 text-green-600" />
            <span className="text-sm text-red-600 font-medium">↗ +8%</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">₹99.6M</h3>
          <p className="text-sm text-gray-600">Monthly Cost</p>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle className="w-8 h-8 text-red-600" />
            <span className="text-sm text-yellow-600 font-medium">2 Critical</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{upcomingMaintenance.filter(m => m.urgency === 'Critical').length}</h3>
          <p className="text-sm text-gray-600">Urgent Items</p>
        </div>
      </div>

      {/* Maintenance Cost Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Maintenance Cost Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={maintenanceCosts}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ type, totalCost }) => `${type}: ₹${(totalCost/1000)}K`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="totalCost"
              >
                {maintenanceCosts.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `₹${(value/1000).toLocaleString()}K`} />
            </PieChart>
          </ResponsiveContainer>
          
          {/* Cost Summary */}
          <div className="mt-4 space-y-2">
            {maintenanceCosts.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span>{item.type}</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold">₹{(item.totalCost/1000)}K</span>
                  <span className="text-gray-500 ml-2">({item.count} items)</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Maintenance Schedule */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Maintenance Schedule</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={upcomingMaintenance} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="aircraft" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="nextACheck" fill="#3b82f6" name="A Check (Days)" radius={[2, 2, 0, 0]}>
                {upcomingMaintenance.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={
                      entry.nextACheck < 30 ? '#ef4444' : 
                      entry.nextACheck < 60 ? '#f59e0b' : '#3b82f6'
                    } 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          
          {/* Urgency Legend */}
          <div className="mt-4 flex justify-center space-x-6">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span className="text-sm text-gray-600">Critical (&lt;30 days)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded"></div>
              <span className="text-sm text-gray-600">Warning (&lt;60 days)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-600">Normal (&gt;60 days)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Maintenance Trend */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Monthly Maintenance Trend</h3>
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="month">Last 6 Months</option>
              <option value="quarter">Last 4 Quarters</option>
              <option value="year">Last 3 Years</option>
            </select>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={monthlyTrend} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip content={<CustomTooltip />} />
            
            <Area
              yAxisId="right"
              type="monotone"
              dataKey="cost"
              stackId="1"
              stroke="#8b5cf6"
              fill="#8b5cf6"
              fillOpacity={0.3}
              name="Total Cost"
            />
            
            <Bar yAxisId="left" dataKey="aChecks" stackId="2" fill="#3b82f6" name="A Checks" />
            <Bar yAxisId="left" dataKey="dChecks" stackId="2" fill="#ef4444" name="D Checks" />
            <Bar yAxisId="left" dataKey="unscheduled" stackId="2" fill="#f59e0b" name="Unscheduled" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Aircraft Downtime Analysis */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Aircraft Downtime Analysis</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={downtimeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="aircraft" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" domain={[80, 100]} />
            <Tooltip content={<CustomTooltip />} />
            
            <Bar yAxisId="left" dataKey="scheduledDowntime" stackId="1" fill="#3b82f6" name="Scheduled Downtime (Hours)" />
            <Bar yAxisId="left" dataKey="unscheduledDowntime" stackId="1" fill="#ef4444" name="Unscheduled Downtime (Hours)" />
            <Line yAxisId="right" type="monotone" dataKey="efficiency" stroke="#10b981" strokeWidth={3} name="Operational Efficiency %" />
          </BarChart>
        </ResponsiveContainer>
        
        {/* Downtime Summary */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <h4 className="text-lg font-semibold text-blue-800">Avg Scheduled</h4>
            <p className="text-2xl font-bold text-blue-600">32h</p>
            <p className="text-sm text-blue-600">per aircraft/month</p>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <h4 className="text-lg font-semibold text-red-800">Avg Unscheduled</h4>
            <p className="text-2xl font-bold text-red-600">12h</p>
            <p className="text-sm text-red-600">per aircraft/month</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <h4 className="text-lg font-semibold text-green-800">Fleet Efficiency</h4>
            <p className="text-2xl font-bold text-green-600">92.8%</p>
            <p className="text-sm text-green-600">operational time</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceAnalytics;