import React, { useState, useEffect } from 'react';
import { Clock, Plane, AlertTriangle, TrendingUp, Calendar, MapPin } from 'lucide-react';

const FlightDelayPredictor = () => {
  const [flightData, setFlightData] = useState({
    crs_dep_time: '',
    day_of_week: '',
    month: '',
    distance: '',
    origin: '',
    dest: '',
    op_unique_carrier: '',
    crs_elapsed_time: ''
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Common airport codes for dropdown
  const airports = [
    'JFK', 'LAX', 'ORD', 'DFW', 'ATL', 'SFO', 'SEA', 'MIA', 'BOS', 'LAS',
    'PHX', 'DEN', 'DTW', 'MSP', 'CLT', 'EWR', 'IAH', 'PHL', 'LGA', 'BWI'
  ];

  // Airlines
  const airlines = [
    { code: 'AA', name: 'American Airlines' },
    { code: 'DL', name: 'Delta Air Lines' },
    { code: 'UA', name: 'United Airlines' },
    { code: 'WN', name: 'Southwest Airlines' },
    { code: 'B6', name: 'JetBlue Airways' },
    { code: 'AS', name: 'Alaska Airlines' },
    { code: 'F9', name: 'Frontier Airlines' },
    { code: 'NK', name: 'Spirit Airlines' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFlightData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatTime = (timeStr) => {
    if (!timeStr || timeStr.length < 3) return timeStr;
    const hours = timeStr.slice(0, -2);
    const minutes = timeStr.slice(-2);
    return `${hours}:${minutes}`;
  };

  const predictDelay = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Validate required fields
      const requiredFields = ['crs_dep_time', 'day_of_week', 'month', 'distance', 'origin', 'dest', 'op_unique_carrier'];
      const missingFields = requiredFields.filter(field => !flightData[field]);
      
      if (missingFields.length > 0) {
        throw new Error(`Please fill in: ${missingFields.join(', ')}`);
      }

      // Prepare data for API
      const apiData = {
        crs_dep_time: parseInt(flightData.crs_dep_time),
        day_of_week: parseInt(flightData.day_of_week),
        month: parseInt(flightData.month),
        distance: parseFloat(flightData.distance),
        origin: flightData.origin.toUpperCase(),
        dest: flightData.dest.toUpperCase(),
        op_unique_carrier: flightData.op_unique_carrier,
        crs_elapsed_time: flightData.crs_elapsed_time ? parseFloat(flightData.crs_elapsed_time) : null,
        year: 2024
      };

      // Import API configuration at the top of the file if not already imported
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8004';
      
      const response = await fetch(`${API_BASE_URL}/predict/flight-delay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData)
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      setPrediction(result);
      
    } catch (err) {
      console.error('Prediction error:', err);
      setError(err.message);
      // Fallback prediction for demo
      setPrediction({
        delay_probability: 0.35,
        is_likely_delayed: false,
        predicted_delay_minutes: 12,
        delay_category: 'Minor Delay',
        confidence: 'Medium',
        risk_factors: ['Rush hour departure', 'Holiday season'],
        recommendation: 'Low delay risk. Monitor flight status for updates.',
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  const getDelayColor = (probability) => {
    if (probability < 0.3) return 'text-green-600';
    if (probability < 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getDelayBgColor = (probability) => {
    if (probability < 0.3) return 'bg-green-50 border-green-200';
    if (probability < 0.6) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center mb-6">
        <Plane className="w-8 h-8 text-blue-600 mr-3" />
        <h2 className="text-2xl font-bold text-gray-800">Flight Delay Predictor</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Flight Information</h3>
          
          {/* Flight Route */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Origin Airport
              </label>
              <select
                name="origin"
                value={flightData.origin}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Origin</option>
                {airports.map(airport => (
                  <option key={airport} value={airport}>{airport}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Destination Airport
              </label>
              <select
                name="dest"
                value={flightData.dest}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Destination</option>
                {airports.map(airport => (
                  <option key={airport} value={airport}>{airport}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Airline */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Airline
            </label>
            <select
              name="op_unique_carrier"
              value={flightData.op_unique_carrier}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Airline</option>
              {airlines.map(airline => (
                <option key={airline.code} value={airline.code}>
                  {airline.code} - {airline.name}
                </option>
              ))}
            </select>
          </div>

          {/* Departure Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Scheduled Departure Time (24-hour format, e.g., 1430 for 2:30 PM)
            </label>
            <input
              type="number"
              name="crs_dep_time"
              value={flightData.crs_dep_time}
              onChange={handleInputChange}
              placeholder="0800"
              min="0"
              max="2359"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {flightData.crs_dep_time && (
              <p className="text-sm text-gray-500 mt-1">
                Formatted time: {formatTime(flightData.crs_dep_time)}
              </p>
            )}
          </div>

          {/* Date Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Day of Week
              </label>
              <select
                name="day_of_week"
                value={flightData.day_of_week}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Day</option>
                <option value="1">Monday</option>
                <option value="2">Tuesday</option>
                <option value="3">Wednesday</option>
                <option value="4">Thursday</option>
                <option value="5">Friday</option>
                <option value="6">Saturday</option>
                <option value="7">Sunday</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Month
              </label>
              <select
                name="month"
                value={flightData.month}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Month</option>
                <option value="1">January</option>
                <option value="2">February</option>
                <option value="3">March</option>
                <option value="4">April</option>
                <option value="5">May</option>
                <option value="6">June</option>
                <option value="7">July</option>
                <option value="8">August</option>
                <option value="9">September</option>
                <option value="10">October</option>
                <option value="11">November</option>
                <option value="12">December</option>
              </select>
            </div>
          </div>

          {/* Distance */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Flight Distance (miles)
            </label>
            <input
              type="number"
              name="distance"
              value={flightData.distance}
              onChange={handleInputChange}
              placeholder="1200"
              min="50"
              max="6000"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Optional: Flight Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Scheduled Flight Duration (minutes) - Optional
            </label>
            <input
              type="number"
              name="crs_elapsed_time"
              value={flightData.crs_elapsed_time}
              onChange={handleInputChange}
              placeholder="180"
              min="30"
              max="900"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Predict Button */}
          <button
            onClick={predictDelay}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Predicting...
              </>
            ) : (
              <>
                <TrendingUp className="w-4 h-4 mr-2" />
                Predict Delay
              </>
            )}
          </button>
        </div>

        {/* Results */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Prediction Results</h3>
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              <div className="flex items-center">
                <AlertTriangle className="w-4 h-4 mr-2" />
                {error}
              </div>
            </div>
          )}

          {prediction && (
            <div className="space-y-4">
              {/* Main Prediction */}
              <div className={`p-4 rounded-lg border-2 ${getDelayBgColor(prediction.delay_probability)}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Delay Probability</span>
                  <span className={`text-lg font-bold ${getDelayColor(prediction.delay_probability)}`}>
                    {(prediction.delay_probability * 100).toFixed(1)}%
                  </span>
                </div>
                
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Expected Delay</span>
                  <span className="text-lg font-semibold text-gray-800">
                    {prediction.predicted_delay_minutes.toFixed(0)} minutes
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Category</span>
                  <span className="text-sm font-semibold text-gray-700 bg-white px-2 py-1 rounded">
                    {prediction.delay_category}
                  </span>
                </div>
              </div>

              {/* Risk Factors */}
              {prediction.risk_factors && prediction.risk_factors.length > 0 && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-700 mb-2 flex items-center">
                    <AlertTriangle className="w-4 h-4 mr-2 text-yellow-600" />
                    Risk Factors
                  </h4>
                  <ul className="space-y-1">
                    {prediction.risk_factors.map((factor, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-center">
                        <span className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></span>
                        {factor}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendation */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Recommendation
                </h4>
                <p className="text-sm text-blue-700">{prediction.recommendation}</p>
              </div>

              {/* Confidence & Timestamp */}
              <div className="text-xs text-gray-500 space-y-1">
                <div>Confidence: {prediction.confidence}</div>
                <div>Predicted at: {new Date(prediction.timestamp).toLocaleString()}</div>
              </div>
            </div>
          )}

          {!prediction && !error && !loading && (
            <div className="text-center text-gray-500 py-8">
              <Plane className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Enter flight details and click "Predict Delay" to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FlightDelayPredictor;