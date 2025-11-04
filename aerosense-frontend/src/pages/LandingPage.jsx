import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Shield, Fuel, Activity, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Activity className="w-8 h-8" />,
      title: "Predictive Maintenance",
      description: "AI-powered analytics to predict maintenance needs before failures occur"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Flight Safety Monitoring", 
      description: "Real-time monitoring of flight conditions and safety parameters"
    },
    {
      icon: <Fuel className="w-8 h-8" />,
      title: "Fuel Optimization",
      description: "Optimize fuel consumption and reduce operational costs"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 relative overflow-hidden">
      {/* Background airplane pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 transform rotate-45">
          <Plane className="w-32 h-32 text-white" />
        </div>
        <div className="absolute top-1/3 right-20 transform -rotate-12">
          <Plane className="w-24 h-24 text-white" />
        </div>
        <div className="absolute bottom-20 left-1/4 transform rotate-12">
          <Plane className="w-40 h-40 text-white" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex justify-between items-center p-6">
        <div className="flex items-center space-x-2">
          <Plane className="w-8 h-8 text-white" />
          <span className="text-white text-xl font-bold">AeroSense AI</span>
        </div>
        <button 
          onClick={() => navigate('/dashboard')}
          className="text-white hover:text-blue-200 transition-colors"
        >
          Dashboard
        </button>
      </nav>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 -mt-20">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Welcome to
            <span className="block bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              AeroSense AI
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-12 max-w-3xl">
            Smart Predictive Maintenance & Real-time Flight Monitoring
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate('/login')}
              className="group bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold py-4 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl"
            >
              Get Started
              <ArrowRight className="inline-block ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="group bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold py-4 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 hover:bg-white/20"
            >
              Demo Dashboard
            </button>
          </div>
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl w-full">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center hover:bg-white/20 transition-all duration-300 border border-white/20"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full mb-6">
                {React.cloneElement(feature.icon, { className: "w-8 h-8 text-white" })}
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">
                {feature.title}
              </h3>
              <p className="text-blue-100 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl w-full">
          <div className="text-center">
            <div className="text-3xl font-bold text-white mb-2">99.9%</div>
            <div className="text-blue-200">Uptime</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white mb-2">500+</div>
            <div className="text-blue-200">Aircraft Monitored</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white mb-2">24/7</div>
            <div className="text-blue-200">Real-time Monitoring</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white mb-2">AI</div>
            <div className="text-blue-200">Powered Analytics</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 text-center py-8 text-blue-200">
        <p>&copy; 2024 AeroSense AI. Revolutionizing Aviation Management.</p>
      </footer>
    </div>
  );
};

export default LandingPage;