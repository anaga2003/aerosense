import React from 'react';

const SimpleFleetStatusChart = ({ data = [] }) => {
  // Fallback data if none provided
  const defaultData = [
    { name: 'Active', value: 7, color: '#10b981' },
    { name: 'In Flight', value: 3, color: '#3b82f6' },
    { name: 'Maintenance', value: 2, color: '#ef4444' }
  ];

  const chartData = data.length > 0 ? data : defaultData;
  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Fleet Status</h3>
      <div className="space-y-4">
        {chartData.map((item, index) => {
          const percentage = (item.value / total) * 100;
          return (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: item.color }}
                ></div>
                <span className="text-sm font-medium text-gray-700">{item.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${percentage}%`, 
                      backgroundColor: item.color 
                    }}
                  ></div>
                </div>
                <span className="text-sm text-gray-600">{item.value}</span>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Total Aircraft:</span>
          <span className="font-semibold text-gray-800">{total}</span>
        </div>
      </div>
    </div>
  );
};

export default SimpleFleetStatusChart;