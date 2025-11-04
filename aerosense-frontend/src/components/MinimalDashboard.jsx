import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const MinimalDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/')}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Landing
            </button>
            <h1 className="text-2xl font-bold text-gray-900">AeroSense AI Dashboard</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Tab Navigation */}
          <div className="flex space-x-6 mb-6">
            {['Dashboard', 'Fleet', 'Maintenance', 'Reports'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`px-4 py-2 font-medium rounded-lg transition-colors ${
                  activeTab === tab.toLowerCase()
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">
              ✅ Dashboard Loading Successfully!
            </h2>
            
            <p className="text-gray-600 mb-4">
              This minimal dashboard is working. The issue might be with one of the complex components.
            </p>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-800 mb-2">Current Tab: {activeTab}</h3>
              <p className="text-green-700">
                If you can see this, React Router and basic component rendering are working properly.
              </p>
            </div>

            {/* Debug Info */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 mb-2">Next Steps:</h3>
              <ul className="text-blue-700 space-y-1">
                <li>• Check browser console for JavaScript errors</li>
                <li>• Try /dashboard-simple for a more complex version</li>
                <li>• Gradually add components back to find the problematic one</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MinimalDashboard;