/**
 * API Configuration for AeroSense Frontend
 * Handles different environments (development, production, Docker)
 */

// Get API base URL from environment or default to localhost
export const API_BASE_URL = import.meta.env.VITE_API_URL || 
                           import.meta.env.VITE_API_BASE_URL || 
                           'http://localhost:8004';

// API endpoints
export const API_ENDPOINTS = {
  HEALTH: `${API_BASE_URL}/health`,
  PREDICT_FLIGHT_DELAY: `${API_BASE_URL}/predict/flight-delay`,
  AIRPORT_PERFORMANCE: (code) => `${API_BASE_URL}/analytics/airport-performance/${code}`,
  ROUTE_PERFORMANCE: `${API_BASE_URL}/analytics/route-performance`,
  CARRIER_PERFORMANCE: (code) => `${API_BASE_URL}/analytics/carrier-performance/${code}`,
  RISK_FACTORS: `${API_BASE_URL}/predict/risk-factors`,
  MODEL_INFO: `${API_BASE_URL}/models/info`
};

// HTTP client configuration
export const API_CONFIG = {
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 10000 // 10 seconds timeout
};

// Utility function to make API calls with error handling
export const apiClient = {
  async get(url, options = {}) {
    try {
      const response = await fetch(url, {
        method: 'GET',
        ...API_CONFIG,
        ...options
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API GET Error:', error);
      throw error;
    }
  },

  async post(url, data, options = {}) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        ...API_CONFIG,
        ...options,
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API POST Error:', error);
      throw error;
    }
  }
};

// Health check utility
export const checkBackendHealth = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.HEALTH);
    console.log('Backend health check:', response);
    return response.status === 'healthy';
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
};

console.log('API Configuration loaded:', {
  API_BASE_URL,
  environment: import.meta.env.MODE,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD
});