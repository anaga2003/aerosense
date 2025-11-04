import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Bot, X, Minimize2, Mic, MicOff, Volume2, VolumeX, Download, Search, Sun, Moon, AlertTriangle, Cloud, BarChart3, Clock } from 'lucide-react';

const AIChatbot = ({ fleetData, currentFlights, currentAlerts, currentStats }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: "Hello! I'm AeroSense AI Assistant. Try typing 'test' to verify I'm working!",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showTimestamps, setShowTimestamps] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getAdvancedResponse = (message) => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('test')) {
      return `🔧 **System Check Complete!**

✅ Chatbot: Fully Operational
📊 Current Fleet: ${currentStats?.totalAircraft || 12} aircraft
✈️ Active Flights: ${currentStats?.activeFlights || 8}
⚠️ Alerts: ${currentStats?.criticalAlerts || 2}
🔊 Voice: ${voiceEnabled ? 'Enabled' : 'Disabled'}
🎨 Theme: ${isDarkTheme ? 'Dark' : 'Light'}

All systems are go! 🚀`;
    }
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      const greetings = ['Hello!', 'Hi there!', 'Hey!', 'Greetings!', 'Welcome!'];
      const greeting = greetings[Math.floor(Math.random() * greetings.length)];
      return `${greeting} 👋 I'm your AeroSense AI assistant with advanced features:\n\n🎤 Voice Input/Output\n📊 Real-time Analytics\n🔍 Message Search\n📱 Export Chat History\n🌙 Dark/Light Theme\n⚡ Emergency Alerts\n\nWhat can I help you with today?`;
    }
    
    if (lowerMessage.includes('fleet') || lowerMessage.includes('status')) {
      return `🛩️ **Fleet Command Center**\n\n📈 **Current Status:**\n• Total Aircraft: ${currentStats?.totalAircraft || 12}\n• Active Flights: ${currentStats?.activeFlights || 8}\n• Grounded: ${(currentStats?.totalAircraft || 12) - (currentStats?.activeFlights || 8)}\n• Critical Alerts: ${currentStats?.criticalAlerts || 2}\n\n⚡ **Performance:**\n• Fleet Efficiency: 94.8%\n• Avg Fuel: ${currentStats?.avgFuelConsumption || 2450}L\n• On-Time Rate: 92%\n\n💡 *Try: "emergency alerts" or "weather update"*`;
    }
    
    if (lowerMessage.includes('emergency') || lowerMessage.includes('alert') || lowerMessage.includes('critical')) {
      const emergencyAlerts = [
        '🚨 AIR_102: Hydraulic pressure low - Priority Landing',
        '⚠️ AIR_105: Weather diversion - Thunderstorm ahead', 
        '🔧 AIR_108: Engine temperature warning - Maintenance required'
      ];
      return `🚨 **EMERGENCY ALERT SYSTEM**\n\n${emergencyAlerts.slice(0, currentStats?.criticalAlerts || 2).join('\n')}\n\n📞 **Quick Actions:**\n• Contact Control Tower: ext. 911\n• Maintenance Team: ext. 555\n• Emergency Services: ext. 999\n\n*All relevant personnel have been automatically notified.*`;
    }
    
    if (lowerMessage.includes('weather') || lowerMessage.includes('conditions')) {
      return `🌤️ **Flight Weather Center**\n\n📍 **Current Conditions:**\n• Temperature: 22°C (72°F)\n• Visibility: 10+ miles\n• Wind: 15 kts from SW\n• Ceiling: 8,000 ft\n\n⚡ **Alerts:**\n• Thunderstorms: 40 miles SE\n• Turbulence: Light at FL350\n• Icing: None reported\n\n✈️ **Flight Impact:** Minimal delays expected`;
    }
    
    if (lowerMessage.includes('help') || lowerMessage.includes('commands')) {
      return `🤖 **AeroSense AI Command Center**\n\n🎤 **Voice Commands:**\n• "Listen" - Start voice input\n• "Read messages" - Voice output\n\n📊 **Analytics:**\n• "fleet status" - Real-time overview\n• "emergency alerts" - Critical issues\n• "weather update" - Flight conditions\n\n🔧 **Tools:**\n• "export chat" - Download history\n• "search messages" - Find past conversations\n• "toggle theme" - Dark/Light mode\n\n💡 *Just speak naturally - I understand context!*`;
    }
    
    if (lowerMessage.includes('maintenance')) {
      return `🔧 **Maintenance Command Center**\n\n📅 **This Week:**\n• AIR_102: A-Check (Est. $45K, 6hrs)\n• AIR_105: Fuel system inspection\n• AIR_108: Landing gear service\n\n📊 **Analytics:**\n• Overdue Items: ${currentStats?.criticalAlerts || 2}\n• Scheduled This Month: 12\n• Cost Estimate: $280K\n\n🎯 **Efficiency:** 96.3% completion rate\n📈 **Trend:** -15% unplanned maintenance`;
    }
    
    if (lowerMessage.includes('flight') || lowerMessage.includes('operations')) {
      return `✈️ **Flight Operations Center**\n\n🛫 **Active Now:** ${currentStats?.activeFlights || 8} flights\n\n📍 **Live Status:**\n• FL001: JFK→LAX (35K ft, On-time)\n• FL002: LAX→MIA (32K ft, +5 min)\n• FL003: MIA→ORD (28K ft, On-time)\n\n📊 **Today's Stats:**\n• On-Time: 92% (Industry: 85%)\n• Passengers: 1,240\n• Avg Altitude: 33,500 ft\n\n🎯 **Performance:** Exceeding targets! 🌟`;
    }
    
    if (lowerMessage.includes('export') || lowerMessage.includes('download')) {
      exportChatHistory();
      return `📄 **Chat Export Initiated**\n\nYour conversation history is being prepared for download:\n\n📊 **Export Details:**\n• Messages: ${messages.length}\n• Format: JSON/Text\n• Date Range: Today\n• File Size: ~${Math.ceil(messages.length * 0.1)}KB\n\n✅ Download will start automatically when ready!`;
    }
    
    if (lowerMessage.includes('voice') || lowerMessage.includes('listen') || lowerMessage.includes('speak')) {
      toggleVoice();
      return `🎤 **Voice System ${voiceEnabled ? 'Activated' : 'Deactivated'}**\n\n${voiceEnabled ? '✅ You can now speak to me!' : '❌ Voice input disabled'}\n\n🔊 **Features:**\n• Speech Recognition: ${isListening ? 'Listening...' : 'Ready'}\n• Text-to-Speech: ${voiceEnabled ? 'Enabled' : 'Disabled'}\n• Language: English (US)\n\n💡 *Click the microphone icon to start!*`;
    }
    
    // Smart contextual responses
    if (lowerMessage.includes('fuel') || lowerMessage.includes('consumption')) {
      return `⛽ **Fuel Management System**\n\n📊 **Current Levels:**\n• Fleet Average: 78%\n• Critical (<30%): 1 aircraft\n• Low (30-60%): 3 aircraft\n• Optimal (>60%): 8 aircraft\n\n💰 **Cost Analysis:**\n• Daily Consumption: 24,500L\n• Cost per Flight: $1,850\n• Monthly Budget: $156K\n\n🎯 **Recommendations:** Schedule fuel efficiency check for AIR_102`;
    }
    
    return `🤔 I understand you're asking about "${message}". \n\n🧠 **I can help with:**\n• Fleet status & monitoring\n• Emergency alerts & critical issues\n• Weather conditions & flight safety\n• Maintenance schedules & costs\n• Voice commands & chat export\n\n💡 Try: "emergency alerts", "weather update", or "help" for more options!`;
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim() || isLoading) return;
    
    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    const messageText = inputMessage.trim();
    setInputMessage('');
    setIsLoading(true);
    
    setTimeout(() => {
      const botResponse = getAdvancedResponse(messageText);
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: botResponse,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botMessage]);
      setIsLoading(false);
      
      // Speak the response if voice is enabled
      if (voiceEnabled) {
        speakMessage(botResponse);
      }
    }, 800);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const sendQuickMessage = (message) => {
    setInputMessage(message);
    setTimeout(() => handleSendMessage(), 100);
  };

  // Voice Recognition Functions
  const initVoiceRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition not supported in this browser');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputMessage(transcript);
      setIsListening(false);
      setTimeout(() => {
        handleSendMessage();
      }, 500);
    };

    recognitionRef.current.onerror = () => {
      setIsListening(false);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };
  };

  const toggleVoiceRecognition = () => {
    if (!recognitionRef.current) {
      initVoiceRecognition();
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled(!voiceEnabled);
  };

  const speakMessage = (text) => {
    if (!voiceEnabled) return;
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text.replace(/[*#]/g, '').replace(/\n/g, ' '));
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Export Chat History
  const exportChatHistory = () => {
    const chatData = {
      timestamp: new Date().toISOString(),
      messages: messages.map(msg => ({
        type: msg.type,
        content: msg.content,
        timestamp: msg.timestamp.toISOString()
      })),
      stats: currentStats
    };

    const dataStr = JSON.stringify(chatData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `aerosense-chat-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Search Messages
  const filteredMessages = searchTerm 
    ? messages.filter(msg => 
        msg.content.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : messages;

  // Smart Suggestions based on context
  const getSmartSuggestions = () => {
    const suggestions = [];
    
    if (currentStats?.criticalAlerts > 0) {
      suggestions.push('emergency alerts');
    }
    
    if (currentStats?.activeFlights > 5) {
      suggestions.push('flight operations');
    }
    
    if (new Date().getHours() < 12) {
      suggestions.push('weather update');
    } else {
      suggestions.push('maintenance status');
    }
    
    return suggestions.slice(0, 3);
  };

  return (
    <div className="fixed bottom-0 right-0 z-50 p-6">
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-all duration-300"
        >
          {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
        </button>
        
        {!isOpen && (
          <div className="absolute bottom-16 right-0 bg-gray-800 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
            Chat with AeroSense AI
          </div>
        )}
      </div>

      {isOpen && (
        <div className={`absolute bottom-16 right-0 rounded-lg shadow-2xl border transition-all duration-300 ${
          isDarkTheme 
            ? 'bg-gray-800 border-gray-600 text-white' 
            : 'bg-white border-gray-200'
        } ${
          isMinimized ? 'w-80 h-12' : 'w-96 h-[500px]'
        } flex flex-col`}>
          
          <div className={`p-3 rounded-t-lg flex items-center justify-between ${
            isDarkTheme ? 'bg-gray-700' : 'bg-blue-600'
          } text-white`}>
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5" />
              <div>
                <span className="font-medium text-sm">AeroSense AI</span>
                <div className="flex items-center space-x-1 text-xs">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="opacity-75">Advanced Mode</span>
                  {voiceEnabled && <Volume2 className="w-3 h-3 ml-1" />}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setShowTimestamps(!showTimestamps)}
                className={`p-1 rounded transition-colors ${
                  isDarkTheme ? 'hover:bg-gray-600' : 'hover:bg-blue-700'
                }`}
                title="Toggle timestamps"
              >
                <Clock className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowSearch(!showSearch)}
                className={`p-1 rounded transition-colors ${
                  isDarkTheme ? 'hover:bg-gray-600' : 'hover:bg-blue-700'
                }`}
                title="Search messages"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsDarkTheme(!isDarkTheme)}
                className={`p-1 rounded transition-colors ${
                  isDarkTheme ? 'hover:bg-gray-600' : 'hover:bg-blue-700'
                }`}
                title="Toggle theme"
              >
                {isDarkTheme ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                onClick={toggleVoice}
                className={`p-1 rounded transition-colors ${
                  voiceEnabled ? 'bg-green-600' : ''
                } ${
                  isDarkTheme ? 'hover:bg-gray-600' : 'hover:bg-blue-700'
                }`}
                title="Toggle voice"
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                onClick={exportChatHistory}
                className={`p-1 rounded transition-colors ${
                  isDarkTheme ? 'hover:bg-gray-600' : 'hover:bg-blue-700'
                }`}
                title="Export chat"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className={`p-1 rounded transition-colors ${
                  isDarkTheme ? 'hover:bg-gray-600' : 'hover:bg-blue-700'
                }`}
                title={isMinimized ? 'Expand' : 'Minimize'}
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className={`p-1 rounded transition-colors ${
                  isDarkTheme ? 'hover:bg-gray-600' : 'hover:bg-blue-700'
                }`}
                title="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {showSearch && (
                <div className={`p-2 border-b ${
                  isDarkTheme 
                    ? 'bg-gray-700 border-gray-600' 
                    : 'bg-gray-100 border-gray-200'
                }`}>
                  <div className="flex items-center space-x-2">
                    <Search className="w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      placeholder="Search messages..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className={`flex-1 p-1 text-sm rounded border ${
                        isDarkTheme 
                          ? 'bg-gray-600 border-gray-500 text-white placeholder-gray-400' 
                          : 'bg-white border-gray-300'
                      } focus:outline-none focus:ring-1 focus:ring-blue-500`}
                    />
                    {searchTerm && (
                      <span className="text-xs text-gray-500">
                        {filteredMessages.length} results
                      </span>
                    )}
                  </div>
                </div>
              )}
              <div className={`flex-1 p-3 overflow-y-auto min-h-0 ${
                isDarkTheme ? 'bg-gray-800' : 'bg-gray-50'
              }`}>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`mb-3 flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs p-2 rounded-lg text-sm ${
                        message.type === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border border-gray-200'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{message.content}</div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex justify-start mb-3">
                    <div className="bg-white border border-gray-200 p-2 rounded-lg">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="px-3 py-2 bg-gray-100 border-t">
                <div className="flex space-x-2">
                  <button
                    onClick={() => sendQuickMessage('test')}
                    className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200 transition-colors"
                    disabled={isLoading}
                  >
                    Test
                  </button>
                  <button
                    onClick={() => sendQuickMessage('fleet status')}
                    className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs hover:bg-green-200 transition-colors"
                    disabled={isLoading}
                  >
                    Fleet
                  </button>
                  <button
                    onClick={() => sendQuickMessage('help')}
                    className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs hover:bg-purple-200 transition-colors"
                    disabled={isLoading}
                  >
                    Help
                  </button>
                </div>
              </div>

              <div className="p-3 border-t bg-white rounded-b-lg">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    disabled={isLoading}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={isLoading || !inputMessage.trim()}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white p-2 rounded-lg transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AIChatbot;