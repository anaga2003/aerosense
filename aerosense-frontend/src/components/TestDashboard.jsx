import React from 'react';
import { useNavigate } from 'react-router-dom';

const TestDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => navigate('/')}
          className="mb-6 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          ← Back to Landing
        </button>
        
        <h1 className="text-3xl font-bold mb-6">Dashboard Test Page</h1>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">This is a test dashboard</h2>
          <p>If you can see this, the routing is working correctly.</p>
          
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="bg-blue-100 p-4 rounded">
              <h3 className="font-semibold">Test Card 1</h3>
              <p>Sample content</p>
            </div>
            <div className="bg-green-100 p-4 rounded">
              <h3 className="font-semibold">Test Card 2</h3>
              <p>Sample content</p>
            </div>
            <div className="bg-yellow-100 p-4 rounded">
              <h3 className="font-semibold">Test Card 3</h3>
              <p>Sample content</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestDashboard;