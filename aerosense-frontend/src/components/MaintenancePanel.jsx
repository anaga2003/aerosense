import React, { useState, useMemo, useCallback } from 'react';
import { Wrench, Clock, DollarSign, AlertTriangle, CheckCircle, Calendar, Settings } from 'lucide-react';

const MaintenancePanel = ({ fleetData = [], maintenanceChecks = {}, maintenanceHistory = [] }) => {
  const [selectedAircraft, setSelectedAircraft] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedCheckType, setSelectedCheckType] = useState(null);

  const getWearRateColor = useCallback((wearRate) => {
    if (wearRate <= 25) return 'text-green-600 bg-green-100';
    if (wearRate <= 50) return 'text-yellow-600 bg-yellow-100';
    if (wearRate <= 75) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  }, []);

  const getMaintenanceUrgency = useCallback((aircraft) => {
    if (!aircraft) return { level: 'Good', color: 'text-green-600', icon: CheckCircle };
    if (aircraft.wearRate > 70) return { level: 'Critical', color: 'text-red-600', icon: AlertTriangle };
    if (aircraft.wearRate > 50) return { level: 'Warning', color: 'text-yellow-600', icon: AlertTriangle };
    if (aircraft.nextACheck === 'Overdue') return { level: 'Overdue', color: 'text-red-600', icon: AlertTriangle };
    return { level: 'Good', color: 'text-green-600', icon: CheckCircle };
  }, []);

  const scheduleMaintenanceCheck = useCallback((aircraftId, checkType) => {
    if (!maintenanceChecks || !checkType) return;
    const checkKey = checkType.toLowerCase().replace(' ', '');
    const check = maintenanceChecks[checkKey];
    if (check) {
      const downPayment = (check.cost * 83 * check.downPayment).toLocaleString();
      alert(`${checkType} scheduled for ${aircraftId}. Down payment: ₹${downPayment}`);
    }
    setShowScheduleModal(false);
  }, [maintenanceChecks]);

  // Memoize expensive calculations
  const fleetStats = useMemo(() => {
    if (!fleetData || !Array.isArray(fleetData)) return { total: 0, maintenance: 0, critical: 0 };
    
    return {
      total: fleetData.length,
      maintenance: fleetData.filter(aircraft => aircraft.wearRate > 50).length,
      critical: fleetData.filter(aircraft => aircraft.wearRate > 70).length
    };
  }, [fleetData]);

  return (
    <div className="space-y-6">
      {/* Maintenance Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* A Check Card */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Wrench className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">A Check</h3>
                <p className="text-sm text-gray-600">Light Maintenance Visit</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">₹{(maintenanceChecks.aCheck.cost * 83).toLocaleString()}</div>
              <div className="text-xs text-gray-500">{maintenanceChecks.aCheck.duration}</div>
            </div>
          </div>
          
          <div className="space-y-2 text-sm text-gray-600 mb-4">
            <p className="font-medium text-gray-800">{maintenanceChecks.aCheck.description}</p>
            <ul className="list-disc list-inside space-y-1">
              {maintenanceChecks.aCheck.benefits.map((benefit, index) => (
                <li key={index}>{benefit}</li>
              ))}
            </ul>
          </div>
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Frequency: {maintenanceChecks.aCheck.frequency}</span>
            <span>Down Payment: {(maintenanceChecks.aCheck.downPayment * 100)}%</span>
          </div>
        </div>

        {/* D Check Card */}
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <Settings className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">D Check</h3>
                <p className="text-sm text-gray-600">Heavy Maintenance Visit</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-red-600">₹{(maintenanceChecks.dCheck.cost * 83).toLocaleString()}</div>
              <div className="text-xs text-gray-500">{maintenanceChecks.dCheck.duration}</div>
            </div>
          </div>
          
          <div className="space-y-2 text-sm text-gray-600 mb-4">
            <p className="font-medium text-gray-800">{maintenanceChecks.dCheck.description}</p>
            <ul className="list-disc list-inside space-y-1">
              {maintenanceChecks.dCheck.benefits.map((benefit, index) => (
                <li key={index}>{benefit}</li>
              ))}
            </ul>
          </div>
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Frequency: {maintenanceChecks.dCheck.frequency}</span>
            <span>Down Payment: {(maintenanceChecks.dCheck.downPayment * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Aircraft Maintenance Status */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Aircraft Maintenance Status</h3>
          <p className="text-sm text-gray-600 mt-1">Monitor wear rates and schedule maintenance checks</p>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {fleetData.map((aircraft) => {
              const urgency = getMaintenanceUrgency(aircraft);
              const UrgencyIcon = urgency.icon;
              
              return (
                <div key={aircraft.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-800">{aircraft.id}</h4>
                      <p className="text-sm text-gray-600">{aircraft.model}</p>
                    </div>
                    <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${urgency.color}`}>
                      <UrgencyIcon className="w-3 h-3" />
                      <span>{urgency.level}</span>
                    </div>
                  </div>
                  
                  {/* Wear Rate */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">Wear Rate</span>
                      <span className={`text-sm font-medium px-2 py-1 rounded ${getWearRateColor(aircraft.wearRate)}`}>
                        {aircraft.wearRate}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          aircraft.wearRate <= 25 ? 'bg-green-500' :
                          aircraft.wearRate <= 50 ? 'bg-yellow-500' :
                          aircraft.wearRate <= 75 ? 'bg-orange-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${aircraft.wearRate}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Aircraft Age */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Aircraft Age</span>
                      <span className="text-sm font-medium">{aircraft.aircraftAge} months</span>
                    </div>
                  </div>
                  
                  {/* Next Maintenance */}
                  <div className="mb-4 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Next A Check:</span>
                      <span className={aircraft.nextACheck === 'Overdue' ? 'text-red-600 font-medium' : 'text-gray-800'}>
                        {aircraft.nextACheck}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Next D Check:</span>
                      <span className="text-gray-800">{aircraft.nextDCheck}</span>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setSelectedAircraft(aircraft.id);
                        setSelectedCheckType('A Check');
                        setShowScheduleModal(true);
                      }}
                      className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium py-2 px-3 rounded-lg transition-colors text-sm"
                    >
                      Schedule A Check
                    </button>
                    <button
                      onClick={() => {
                        setSelectedAircraft(aircraft.id);
                        setSelectedCheckType('D Check');
                        setShowScheduleModal(true);
                      }}
                      className="w-full bg-red-50 hover:bg-red-100 text-red-700 font-medium py-2 px-3 rounded-lg transition-colors text-sm"
                    >
                      Schedule D Check
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Maintenance History */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Recent Maintenance History</h3>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            {maintenanceHistory.map((record) => (
              <div key={record.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${
                    record.checkType === 'A Check' ? 'bg-blue-100' : 'bg-red-100'
                  }`}>
                    {record.checkType === 'A Check' ? 
                      <Wrench className={`w-5 h-5 ${record.checkType === 'A Check' ? 'text-blue-600' : 'text-red-600'}`} /> :
                      <Settings className={`w-5 h-5 text-red-600`} />
                    }
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">{record.aircraftId} - {record.checkType}</div>
                    <div className="text-sm text-gray-600">{record.date} • {record.duration} • {record.technician}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-800">₹{(record.cost * 83).toLocaleString()}</div>
                  <div className={`text-sm ${
                    record.status === 'Completed' ? 'text-green-600' : 
                    record.status === 'In Progress' ? 'text-blue-600' : 'text-yellow-600'
                  }`}>
                    {record.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Schedule Maintenance Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Schedule {selectedCheckType} for {selectedAircraft}
            </h3>
            
            <div className="space-y-4 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Total Cost:</span>
                  <span className="font-semibold">₹{(maintenanceChecks[selectedCheckType?.toLowerCase().replace(' ', '')].cost * 83).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Down Payment:</span>
                  <span className="font-semibold text-orange-600">
                    ₹{(maintenanceChecks[selectedCheckType?.toLowerCase().replace(' ', '')].cost * 83 * 
                      maintenanceChecks[selectedCheckType?.toLowerCase().replace(' ', '')].downPayment).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Remainder:</span>
                  <span className="font-semibold text-blue-600">
                    ₹{(maintenanceChecks[selectedCheckType?.toLowerCase().replace(' ', '')].cost * 83 * 
                      maintenanceChecks[selectedCheckType?.toLowerCase().replace(' ', '')].remainderPayment).toLocaleString()}
                  </span>
                </div>
              </div>
              
              <div className="text-sm text-gray-600">
                <p className="font-medium text-gray-800 mb-2">Important Notes:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Aircraft continues flying during maintenance</li>
                  <li>Down payment charged immediately</li>
                  <li>Remainder charged upon completion</li>
                  <li>{selectedCheckType === 'A Check' ? 'Resets wear rate to 0%' : 'Resets age to 1/5 and wear rate to 0%'}</li>
                </ul>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => scheduleMaintenanceCheck(selectedAircraft, selectedCheckType)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Schedule Check
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaintenancePanel;