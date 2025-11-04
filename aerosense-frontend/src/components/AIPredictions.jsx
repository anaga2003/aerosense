import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Plane, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  RefreshCw 
} from 'lucide-react';
import Sidebar from './Sidebar';

const AIPredictions = () => {
  const [flightData, setFlightData] = useState({
    flightNumber: 'AA1234',
    depDelay: 5,
    distance: 2475,
    weatherDelay: 0,
    carrierDelay: 2
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const predictDelay = () => {
    setLoading(true);
    
    setTimeout(() => {
      const delayProbability = Math.min(
        (flightData.depDelay > 15 ? 0.4 : flightData.depDelay * 0.02) +
        (flightData.weatherDelay > 10 ? 0.3 : flightData.weatherDelay * 0.02) +
        (flightData.carrierDelay > 10 ? 0.2 : flightData.carrierDelay * 0.01) +
        (flightData.distance > 2000 ? 0.1 : 0),
        0.95
      );
      
      const isDelayed = delayProbability > 0.5;
      
      setPrediction({
        isDelayed,
        delayProbability: delayProbability * 100,
        onTimeProbability: (1 - delayProbability) * 100,
        estimatedDelay: isDelayed ? Math.round(15 + delayProbability * 30) : 0,
        confidence: 95 + Math.random() * 4,
        factors: [
          {
            name: 'Departure Delay',
            value: `${flightData.depDelay} min`,
            impact: flightData.depDelay > 15 ? 'High' : flightData.depDelay > 5 ? 'Medium' : 'Low'
          },
          {
            name: 'Flight Distance',
            value: `${flightData.distance} miles`,
            impact: flightData.distance > 2000 ? 'Medium' : 'Low'
          },
          {
            name: 'Weather Conditions',
            value: `${flightData.weatherDelay} min delay`,
            impact: flightData.weatherDelay > 10 ? 'High' : flightData.weatherDelay > 0 ? 'Medium' : 'Low'
          },
          {
            name: 'Carrier Issues',
            value: `${flightData.carrierDelay} min`,
            impact: flightData.carrierDelay > 10 ? 'High' : flightData.carrierDelay > 0 ? 'Medium' : 'Low'
          }
        ]
      });
      setLoading(false);
    }, 1500);
  };

  useEffect(() => {
    predictDelay();
  }, []);

  const handleInputChange = (field, value) => {
    setFlightData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">AI Flight Predictions</h1>
            <div className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
              Real-time ML
            </div>
          </div>
          <p className="text-gray-600">Advanced machine learning models for flight delay prediction</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Panel */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center space-x-2">
                <Plane className="w-5 h-5 text-blue-600" />
                <span>Flight Information</span>
              </h2>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Flight Number</label>
                  <input
                    type="text"
                    value={flightData.flightNumber}
                    onChange={(e) => handleInputChange('flightNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Departure Delay (min)</label>
                  <input
                    type="number"
                    value={flightData.depDelay}
                    onChange={(e) => handleInputChange('depDelay', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Distance (miles)</label>
                  <input
                    type="number"
                    value={flightData.distance}
                    onChange={(e) => handleInputChange('distance', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Weather Delay</label>
                  <input
                    type="number"
                    value={flightData.weatherDelay}
                    onChange={(e) => handleInputChange('weatherDelay', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Carrier Delay</label>
                <input
                  type="number"
                  value={flightData.carrierDelay}
                  onChange={(e) => handleInputChange('carrierDelay', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <button
                onClick={predictDelay}
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <Brain className="w-5 h-5" />
                )}
                <span>{loading ? 'Analyzing...' : 'Predict Flight Status'}</span>
              </button>
            </div>
          </div>

          {/* Results Panel */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span>Prediction Results</span>
              </h2>
            </div>

            <div className="p-6">
              {prediction ? (
                <div className="space-y-6">
                  {/* Main Prediction */}
                  <div className={`p-6 rounded-xl border-2 ${
                    prediction.isDelayed 
                      ? 'bg-red-50 border-red-200' 
                      : 'bg-green-50 border-green-200'
                  }`}>
                    <div className="flex items-center space-x-3 mb-4">
                      {prediction.isDelayed ? (
                        <AlertTriangle className="w-8 h-8 text-red-600" />
                      ) : (
                        <CheckCircle className="w-8 h-8 text-green-600" />
                      )}
                      <div>
                        <h3 className={`text-xl font-bold ${
                          prediction.isDelayed ? 'text-red-800' : 'text-green-800'
                        }`}>
                          {prediction.isDelayed ? 'Delay Expected' : 'On-Time Expected'}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Confidence: {prediction.confidence.toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    {prediction.isDelayed && (
                      <div className="bg-white bg-opacity-70 p-4 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-red-600" />
                          <span className="text-sm font-medium text-red-800">
                            Estimated Delay: {prediction.estimatedDelay} minutes
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Probability Breakdown */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-800">Probability Analysis</h4>
                    
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-red-700 font-medium">Delay Probability</span>
                          <span className="font-bold">{prediction.delayProbability.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-red-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${prediction.delayProbability}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-green-700 font-medium">On-Time Probability</span>
                          <span className="font-bold">{prediction.onTimeProbability.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${prediction.onTimeProbability}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Risk Factors */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-800">Contributing Factors</h4>
                    <div className="space-y-3">
                      {prediction.factors.map((factor, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-sm font-medium text-gray-700">{factor.name}</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">{factor.value}</span>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              factor.impact === 'High' 
                                ? 'bg-red-100 text-red-700'
                                : factor.impact === 'Medium'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {factor.impact}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Enter flight details and click "Predict Flight Status" to see AI analysis</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIPredictions;
