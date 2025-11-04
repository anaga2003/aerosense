import React from 'react';

function App() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f3f4f6', 
      fontFamily: 'system-ui, -apple-system, sans-serif' 
    }}>
      {/* Header */}
      <header style={{ 
        backgroundColor: 'white', 
        borderBottom: '1px solid #e5e7eb', 
        padding: '1.5rem' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #2563eb 0%, #9333ea 100%)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px'
          }}>
            ✈️
          </div>
          <div>
            <h1 style={{ 
              margin: 0, 
              fontSize: '24px', 
              fontWeight: 'bold', 
              color: '#1f2937' 
            }}>
              AeroSense AI
            </h1>
            <p style={{ 
              margin: 0, 
              fontSize: '14px', 
              color: '#6b7280' 
            }}>
              AI-Powered Fleet Management System
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ padding: '1.5rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Welcome Section */}
          <div style={{
            background: 'linear-gradient(90deg, #2563eb 0%, #9333ea 100%)',
            borderRadius: '12px',
            padding: '2rem',
            color: 'white',
            marginBottom: '1.5rem'
          }}>
            <h2 style={{ 
              margin: '0 0 1rem 0', 
              fontSize: '32px', 
              fontWeight: 'bold' 
            }}>
              Welcome to AeroSense AI
            </h2>
            <p style={{ 
              margin: '0 0 1.5rem 0', 
              fontSize: '20px', 
              opacity: 0.9 
            }}>
              Advanced fleet management with real-time monitoring and AI-powered predictions
            </p>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: '1rem' 
            }}>
              <div style={{ 
                backgroundColor: 'rgba(255,255,255,0.2)', 
                borderRadius: '8px', 
                padding: '1rem', 
                textAlign: 'center' 
              }}>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '24px', fontWeight: 'bold' }}>12</h3>
                <p style={{ margin: 0, opacity: 0.9 }}>Total Aircraft</p>
              </div>
              <div style={{ 
                backgroundColor: 'rgba(255,255,255,0.2)', 
                borderRadius: '8px', 
                padding: '1rem', 
                textAlign: 'center' 
              }}>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '24px', fontWeight: 'bold' }}>8</h3>
                <p style={{ margin: 0, opacity: 0.9 }}>Active Flights</p>
              </div>
              <div style={{ 
                backgroundColor: 'rgba(255,255,255,0.2)', 
                borderRadius: '8px', 
                padding: '1rem', 
                textAlign: 'center' 
              }}>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '24px', fontWeight: 'bold' }}>99.2%</h3>
                <p style={{ margin: 0, opacity: 0.9 }}>AI Accuracy</p>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{ 
              backgroundColor: 'white', 
              borderRadius: '12px', 
              padding: '1.5rem', 
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)' 
            }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#dbeafe', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '24px',
                marginBottom: '1rem'
              }}>
                📊
              </div>
              <h3 style={{ 
                margin: '0 0 0.5rem 0', 
                fontSize: '20px', 
                fontWeight: '600', 
                color: '#1f2937' 
              }}>
                Real-Time Monitoring
              </h3>
              <p style={{ margin: 0, color: '#4b5563' }}>
                Monitor your entire fleet in real-time with advanced analytics and insights.
              </p>
            </div>

            <div style={{ 
              backgroundColor: 'white', 
              borderRadius: '12px', 
              padding: '1.5rem', 
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)' 
            }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#f3e8ff', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '24px',
                marginBottom: '1rem'
              }}>
                🤖
              </div>
              <h3 style={{ 
                margin: '0 0 0.5rem 0', 
                fontSize: '20px', 
                fontWeight: '600', 
                color: '#1f2937' 
              }}>
                AI Predictions
              </h3>
              <p style={{ margin: 0, color: '#4b5563' }}>
                Get accurate flight delay predictions powered by machine learning algorithms.
              </p>
            </div>

            <div style={{ 
              backgroundColor: 'white', 
              borderRadius: '12px', 
              padding: '1.5rem', 
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)' 
            }}>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                backgroundColor: '#dcfce7', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '24px',
                marginBottom: '1rem'
              }}>
                🔧
              </div>
              <h3 style={{ 
                margin: '0 0 0.5rem 0', 
                fontSize: '20px', 
                fontWeight: '600', 
                color: '#1f2937' 
              }}>
                Maintenance Management
              </h3>
              <p style={{ margin: 0, color: '#4b5563' }}>
                Streamline A Check and D Check operations with intelligent scheduling.
              </p>
            </div>
          </div>

          {/* AI Status Panel */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            padding: '1.5rem', 
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)' 
          }}>
            <h3 style={{ 
              margin: '0 0 1rem 0', 
              fontSize: '20px', 
              fontWeight: '600', 
              color: '#1f2937' 
            }}>
              🧠 AI System Status
            </h3>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '1rem' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '12px', 
                  height: '12px', 
                  backgroundColor: '#10b981', 
                  borderRadius: '50%',
                  animation: 'pulse 2s infinite'
                }}></div>
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  Prediction Engine: Online
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '12px', 
                  height: '12px', 
                  backgroundColor: '#10b981', 
                  borderRadius: '50%',
                  animation: 'pulse 2s infinite'
                }}></div>
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  Data Processing: Active
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '12px', 
                  height: '12px', 
                  backgroundColor: '#10b981', 
                  borderRadius: '50%',
                  animation: 'pulse 2s infinite'
                }}></div>
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  Flight Monitoring: Connected
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '12px', 
                  height: '12px', 
                  backgroundColor: '#10b981', 
                  borderRadius: '50%',
                  animation: 'pulse 2s infinite'
                }}></div>
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  Analytics Engine: Running
                </span>
              </div>
            </div>
            <div style={{ 
              marginTop: '1rem', 
              padding: '1rem', 
              backgroundColor: '#f9fafb', 
              borderRadius: '8px' 
            }}>
              <p style={{ margin: 0, fontSize: '14px', color: '#4b5563' }}>
                <strong>System Performance:</strong> All AI systems are operating at optimal performance. 
                Model accuracy: 99.2% | Processing time: &lt;1ms | Active predictions: 1,247
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{ 
        backgroundColor: 'white', 
        borderTop: '1px solid #e5e7eb', 
        padding: '1.5rem', 
        marginTop: '3rem',
        textAlign: 'center'
      }}>
        <p style={{ margin: '0 0 0.5rem 0', color: '#6b7280' }}>
          AeroSense AI v2.1.0 - Powered by Advanced Machine Learning
        </p>
        <p style={{ margin: 0, fontSize: '14px', color: '#9ca3af' }}>
          © 2025 AeroSense Technologies. All rights reserved.
        </p>
      </footer>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

export default App;
