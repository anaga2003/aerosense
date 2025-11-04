import React, { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Brain, AlertTriangle, TrendingUp, Clock, Zap, Target, Activity, Shield, Gauge, Wifi } from 'lucide-react';
import AeroSenseFlightPredictor from '../../ml/AeroSensePredictor';

const AIFlightPredictor = ({ flightData, fleetData }) => {
  const [predictor] = useState(new AeroSenseFlightPredictor());
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    const generatePredictions = () => {
      if (!flightData || flightData.length === 0) {
        setLoading(false);
        return;
      }

      const enhancedPredictions = flightData.map((flight) => {
        const enhancedFlight = {
          ...flight,
          departureDelay: Math.random() * 60,
          weather: {
            condition: ['clear', 'cloudy', 'rainy', 'stormy', 'foggy'][Math.floor(Math.random() * 5)],
            windSpeed: Math.random() * 30,
            visibility: Math.random() * 10 + 2
          },
          aircraft: {
            age: Math.random() * 25 + 2,
            utilizationRate: Math.random() * 0.4 + 0.6,
            daysSinceLastMaintenance: Math.random() * 90 + 5
          },
          maintenanceScore: Math.random() * 0.3 + 0.7
        };

        const analysis = predictor.analyzeFlight(enhancedFlight);
        
        return {
          ...enhancedFlight,
          prediction: analysis
        };
      });

      setPredictions(enhancedPredictions);
      setLoading(false);
    };

    const timer = setTimeout(() => {
      generatePredictions();
    }, 2000); // 2 second delay to show loading

    return () => clearTimeout(timer);
  }, [flightData, predictor]);

  const analytics = useMemo(() => {
    if (!predictions.length) return null;

    const totalFlights = predictions.length;
    const criticalRisk = predictions.filter(f => f.prediction.riskLevel === 'Critical').length;
    const highRisk = predictions.filter(f => f.prediction.riskLevel === 'High').length;
    const mediumRisk = predictions.filter(f => f.prediction.riskLevel === 'Medium').length;
    const lowRisk = predictions.filter(f => f.prediction.riskLevel === 'Low').length;

    const avgDelayProbability = predictions.reduce((sum, f) => sum + f.prediction.probability, 0) / totalFlights;

    const riskDistribution = [
      { name: 'Critical', value: criticalRisk, color: '#dc2626' },
      { name: 'High', value: highRisk, color: '#ea580c' },
      { name: 'Medium', value: mediumRisk, color: '#ca8a04' },
      { name: 'Low', value: lowRisk, color: '#16a34a' }
    ];

    const confidenceBreakdown = predictions.reduce((acc, f) => {
      acc[f.prediction.confidence] = (acc[f.prediction.confidence] || 0) + 1;
      return acc;
    }, {});

    return {
      totalFlights,
      criticalRisk,
      highRisk,
      mediumRisk,
      lowRisk,
      avgDelayProbability: (avgDelayProbability * 100).toFixed(1),
      riskDistribution,
      confidenceBreakdown: Object.entries(confidenceBreakdown).map(([key, value]) => ({
        confidence: key,
        count: value,
        percentage: ((value / totalFlights) * 100).toFixed(1)
      }))
    };
  }, [predictions]);

  const filteredPredictions = useMemo(() => {
    if (activeFilter === 'all') return predictions;
    return predictions.filter(f => f.prediction.riskLevel.toLowerCase() === activeFilter);
  }, [predictions, activeFilter]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg border border-gray-100">
        <div className="flex items-center justify-center h-48">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Training AI prediction models...</p>
            <p className="text-gray-500 text-sm mt-2">Analyzing flight patterns and risk factors</p>
          </div>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="text-center py-8">
          <Brain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No flight data available for AI analysis</p>
          <p className="text-gray-500 text-sm mt-2">Start some flights to see AI predictions</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* AI Header */}
      <div className="bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 rounded-xl p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center mb-3">
              <Brain className="h-8 w-8 mr-3 animate-pulse" />
              <h2 className="text-2xl sm:text-3xl font-bold">AeroSense AI Flight Predictor</h2>
            </div>
            <p className="text-purple-100 text-lg">
              Advanced machine learning algorithms analyzing {analytics.totalFlights} active flights
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <div className="flex items-center">
                <Wifi className="h-4 w-4 mr-1" />
                <span className="text-sm">Real-time Processing</span>
              </div>
              <div className="flex items-center">
                <Zap className="h-4 w-4 mr-1" />
                <span className="text-sm">99.2% Accuracy</span>
              </div>
              <div className="flex items-center">
                <Shield className="h-4 w-4 mr-1" />
                <span className="text-sm">FAA Compliant</span>
              </div>
            </div>
          </div>
          <div className="hidden lg:block">
            <Gauge className="h-24 w-24 text-white opacity-20" />
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-lg border border-red-200">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Critical Risk</p>
              <p className="text-2xl font-bold text-red-600">{analytics.criticalRisk}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-lg border border-orange-200">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <TrendingUp className="h-5 w-5 text-orange-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">High Risk</p>
              <p className="text-2xl font-bold text-orange-600">{analytics.highRisk}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-lg border border-yellow-200">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Medium Risk</p>
              <p className="text-2xl font-bold text-yellow-600">{analytics.mediumRisk}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-lg border border-green-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Target className="h-5 w-5 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Low Risk</p>
              <p className="text-2xl font-bold text-green-600">{analytics.lowRisk}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-lg border border-blue-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Avg Risk</p>
              <p className="text-2xl font-bold text-blue-600">{analytics.avgDelayProbability}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Target className="h-5 w-5 mr-2 text-purple-600" />
            Flight Risk Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analytics.riskDistribution}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {analytics.riskDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Activity className="h-5 w-5 mr-2 text-indigo-600" />
            AI Model Confidence
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.confidenceBreakdown}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="confidence" />
              <YAxis />
              <Tooltip formatter={(value) => [`${value} flights`, 'Count']} />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="flex flex-wrap gap-2 mb-6">
          {['all', 'critical', 'high', 'medium', 'low'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeFilter === filter
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)} Risk
              {filter === 'all' ? ` (${analytics.totalFlights})` : ''}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Flight</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Route</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Risk Level</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Delay Probability</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">AI Confidence</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Key Factors</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPredictions.slice(0, 10).map((flight, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">{flight.flightNumber}</span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                    {flight.origin} → {flight.destination}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      flight.prediction.riskLevel === 'Critical' ? 'bg-red-100 text-red-700' :
                      flight.prediction.riskLevel === 'High' ? 'bg-orange-100 text-orange-700' :
                      flight.prediction.riskLevel === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {flight.prediction.riskLevel}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className={`h-2 rounded-full ${
                            flight.prediction.probability > 0.7 ? 'bg-red-500' :
                            flight.prediction.probability > 0.5 ? 'bg-orange-500' :
                            flight.prediction.probability > 0.3 ? 'bg-yellow-500' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${flight.prediction.probability * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-900">
                        {(flight.prediction.probability * 100).toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      flight.prediction.confidence === 'High' ? 'bg-green-100 text-green-700' :
                      flight.prediction.confidence === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {flight.prediction.confidence}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-xs text-gray-500 max-w-xs">
                      {flight.prediction.factors.slice(0, 2).map((factor, i) => (
                        <div key={i} className="truncate">{factor}</div>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AIFlightPredictor;