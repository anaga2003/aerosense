import React from 'react';

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold">✈️</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">AeroSense</h1>
            <p className="text-sm text-gray-500">AI-Powered Fleet Management System</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white mb-6">
            <h2 className="text-3xl font-bold mb-4">Welcome to AeroSense AI</h2>
            <p className="text-xl text-blue-100 mb-6">
              Advanced fleet management with real-time monitoring and AI-powered predictions
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white bg-opacity-20 rounded-lg p-4 text-center">
                <h3 className="text-2xl font-bold">12</h3>
                <p className="text-blue-100">Total Aircraft</p>
              </div>
              <div className="bg-white bg-opacity-20 rounded-lg p-4 text-center">
                <h3 className="text-2xl font-bold">8</h3>
                <p className="text-blue-100">Active Flights</p>
              </div>
              <div className="bg-white bg-opacity-20 rounded-lg p-4 text-center">
                <h3 className="text-2xl font-bold">99.2%</h3>
                <p className="text-blue-100">AI Accuracy</p>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Real-Time Monitoring</h3>
              <p className="text-gray-600">Monitor your entire fleet in real-time with advanced analytics and insights.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🤖</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">AI Predictions</h3>
              <p className="text-gray-600">Get accurate flight delay predictions powered by machine learning algorithms.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🔧</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Maintenance Management</h3>
              <p className="text-gray-600">Streamline A Check and D Check operations with intelligent scheduling.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">⚠️</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Smart Alerts</h3>
              <p className="text-gray-600">Receive intelligent alerts for critical issues and maintenance requirements.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📈</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Performance Analytics</h3>
              <p className="text-gray-600">Analyze fleet performance with comprehensive reporting and insights.</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">☁️</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Cloud Integration</h3>
              <p className="text-gray-600">Seamlessly integrate with cloud services for scalable operations.</p>
            </div>
          </div>

          {/* AI Status Panel */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">🧠 AI System Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-700">Prediction Engine: Online</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-700">Data Processing: Active</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-700">Flight Monitoring: Connected</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-700">Analytics Engine: Running</span>
              </div>
            </div>
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                <strong>System Performance:</strong> All AI systems are operating at optimal performance. 
                Model accuracy: 99.2% | Processing time: &lt;1ms | Active predictions: 1,247
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 p-6 mt-12">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-500">AeroSense AI v2.1.0 - Powered by Advanced Machine Learning</p>
          <p className="text-gray-400 text-sm mt-2">© 2025 AeroSense Technologies. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;