export const fleetData = [
  {
    id: "AIR_100",
    model: "Boeing 737-800",
    status: "Active",
    location: "JFK Airport",
    fuelLevel: 85,
    maintenanceStatus: "Good",
    lastMaintenance: "2024-09-15",
    flightHours: 2450,
    wearRate: 15,
    aircraftAge: 24,
    lastACheck: "2024-09-15",
    lastDCheck: "2024-07-01",
    nextACheck: "2024-10-15",
    nextDCheck: "2025-01-01"
  },
  {
    id: "AIR_101", 
    model: "Airbus A320",
    status: "In Flight",
    location: "En Route LAX-NYC",
    fuelLevel: 62,
    maintenanceStatus: "Warning",
    lastMaintenance: "2024-08-20",
    flightHours: 3100,
    wearRate: 45,
    aircraftAge: 36,
    lastACheck: "2024-08-20",
    lastDCheck: "2024-05-15",
    nextACheck: "2024-10-20",
    nextDCheck: "2024-11-15"
  },
  {
    id: "AIR_102",
    model: "Boeing 787-9",
    status: "Maintenance",
    location: "Hangar 3",
    fuelLevel: 15,
    maintenanceStatus: "Critical",
    lastMaintenance: "2024-10-01",
    flightHours: 1850,
    wearRate: 75,
    aircraftAge: 48,
    lastACheck: "2024-07-15",
    lastDCheck: "2024-03-01",
    nextACheck: "Overdue",
    nextDCheck: "2024-12-01"
  }
];

export const flightData = [
  {
    id: "AA1234",
    aircraft: "AIR_100",
    departure: "JFK",
    destination: "LAX",
    departureTime: "08:30",
    arrivalTime: "11:45",
    status: "On Time",
    delay: 0,
    passengers: 165
  },
  {
    id: "UA5678",
    aircraft: "AIR_101", 
    departure: "LAX",
    destination: "JFK",
    departureTime: "14:15",
    arrivalTime: "22:30",
    status: "Delayed",
    delay: 25,
    passengers: 142
  },
  {
    id: "DL9012",
    aircraft: "AIR_102",
    departure: "MIA",
    destination: "ORD",
    departureTime: "16:45",
    arrivalTime: "19:20",
    status: "Critical",
    delay: 120,
    passengers: 0
  }
];

export const alertsData = [
  {
    id: 1,
    type: "Maintenance",
    aircraft: "AIR_102",
    severity: "Critical",
    message: "Engine temperature anomaly detected",
    timestamp: "2024-10-03 09:15:00",
    status: "Active"
  },
  {
    id: 2,
    type: "Fuel",
    aircraft: "AIR_101",
    severity: "Warning", 
    message: "Fuel consumption above average",
    timestamp: "2024-10-03 08:45:00",
    status: "Active"
  },
  {
    id: 3,
    type: "Weather",
    aircraft: "AIR_100",
    severity: "Info",
    message: "Turbulence expected on route",
    timestamp: "2024-10-03 07:30:00",
    status: "Resolved"
  }
];

export const reportsData = {
  maintenanceReports: {
    recentActivities: [
      { aircraft: 'AIR_100', type: 'A Check', date: '2025-10-01', status: 'Completed', cost: 50000 },
      { aircraft: 'AIR_101', type: 'D Check', date: '2025-09-28', status: 'In Progress', cost: 200000 },
      { aircraft: 'AIR_102', type: 'Engine Overhaul', date: '2025-10-05', status: 'Scheduled', cost: 75000 }
    ],
    monthlyCosts: {
      aChecks: 150000,
      dChecks: 400000,
      emergencyRepairs: 25000
    }
  },
  performanceAnalytics: {
    fleetUtilization: [
      { aircraft: 'AIR_100', utilization: 85 },
      { aircraft: 'AIR_101', utilization: 62 },
      { aircraft: 'AIR_102', utilization: 20 }
    ],
    onTimePerformance: {
      average: 94.2,
      delayedFlights: 12,
      onTimeFlights: 195
    },
    availability: {
      available: 10,
      inMaintenance: 2,
      outOfService: 0,
      rate: 83.3
    }
  },
  fuelConsumption: {
    monthlyUsage: [
      { month: 'September 2025', usage: 245000, efficiency: -8.7 },
      { month: 'August 2025', usage: 268500, efficiency: 2.1 },
      { month: 'July 2025', usage: 252100, efficiency: -1.5 }
    ],
    aircraftEfficiency: [
      { aircraft: 'AIR_100', model: 'Boeing 737-800', consumption: 2450, rating: 'Excellent' },
      { aircraft: 'AIR_101', model: 'Airbus A320', consumption: 2680, rating: 'Average' },
      { aircraft: 'AIR_102', model: 'Boeing 787-9', consumption: 3200, rating: 'Needs Attention' }
    ]
  },
  safetyReports: {
    metrics: {
      incidents: 0,
      nearMisses: 2,
      audits: { passed: 4, total: 4 }
    },
    compliance: {
      faa: 100,
      icao: 'Compliant',
      maintenance: 'Up to Date',
      certifications: '3 Expiring'
    },
    recentActions: [
      { action: 'Safety Training Update', date: 'Sep 28', status: 'Completed for all crew' },
      { action: 'Emergency Drill', date: 'Sep 25', status: 'Conducted successfully' },
      { action: 'Weather Radar Calibration', date: 'Sep 20', status: 'All aircraft updated' }
    ]
  }
};

export const statsData = {
  totalAircraft: 3,
  activeFlights: 2,
  avgFuelConsumption: 2450,
  totalAlerts: 3,
  criticalAlerts: 1,
  warningAlerts: 1,
  pendingMaintenance: 2,
  avgWearRate: 45,
  fleetStatus: [
    { name: 'Active', value: 1, color: '#10b981' },
    { name: 'In Flight', value: 1, color: '#3b82f6' },
    { name: 'Maintenance', value: 1, color: '#ef4444' }
  ]
};

export const maintenanceChecks = {
  aCheck: {
    name: "A Check",
    description: "Light maintenance visit to detect or replace worn elements",
    cost: 50000,
    duration: "4-8 hours",
    benefits: [
      "Resets wear rate to 0%",
      "Prevents breakdowns for certain time",
      "Aircraft continues flying during check"
    ],
    frequency: "Every 400-600 flight hours",
    downPayment: 0.3,
    remainderPayment: 0.7
  },
  dCheck: {
    name: "D Check",
    description: "Heavy maintenance visit with complete aircraft disassembly",
    cost: 200000,
    duration: "2-3 weeks",
    benefits: [
      "Resets aircraft age to 1/5 of current age",
      "Resets wear rate to 0%",
      "Complete examination and repair of all parts",
      "Aircraft continues flying during check"
    ],
    frequency: "Every 2-3 months (optional but recommended)",
    downPayment: 0.4,
    remainderPayment: 0.6
  }
};

export const maintenanceHistory = [
  {
    id: 1,
    aircraftId: "AIR_100",
    checkType: "A Check",
    date: "2024-09-15",
    cost: 48000,
    status: "Completed",
    duration: "6 hours",
    technician: "Team Alpha"
  },
  {
    id: 2,
    aircraftId: "AIR_101",
    checkType: "D Check",
    date: "2024-05-15",
    cost: 195000,
    status: "Completed",
    duration: "18 days",
    technician: "Team Delta"
  },
  {
    id: 3,
    aircraftId: "AIR_102",
    checkType: "A Check",
    date: "2024-10-01",
    cost: 52000,
    status: "In Progress",
    duration: "8 hours",
    technician: "Team Beta"
  }
];