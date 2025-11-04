# AeroSense AI Frontend

A modern React frontend for the AeroSense AI aviation management system, featuring real-time flight monitoring, predictive maintenance, and comprehensive dashboard analytics.

## 🚀 Features

- **Landing Page**: Modern hero section with feature highlights
- **Dashboard**: Comprehensive aviation management interface
- **Real-time Monitoring**: Flight status and aircraft tracking
- **Alerts System**: Color-coded notifications for critical events
- **Fleet Management**: Aircraft status and maintenance tracking
- **Responsive Design**: Works on desktop, tablet, and mobile

## 🛠️ Tech Stack

- **React 18** with Hooks
- **Vite** for fast development and building
- **Tailwind CSS** for modern styling
- **React Router** for navigation
- **Lucide React** for icons
- **Recharts** for data visualization

## 📁 Project Structure

```
aerosense-frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Sidebar.jsx
│   │   ├── StatsCards.jsx
│   │   ├── FleetStatusChart.jsx
│   │   ├── FlightTable.jsx
│   │   └── AlertsPanel.jsx
│   ├── pages/              # Main page components
│   │   ├── LandingPage.jsx
│   │   └── Dashboard.jsx
│   ├── data/               # Mock data
│   │   └── mockData.js
│   ├── App.jsx            # Main app component
│   ├── main.jsx           # Entry point
│   └── index.css          # Global styles
├── public/                # Static assets
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Navigate to the frontend directory:**
   ```bash
   cd aerosense-frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:5173`

### Alternative Commands

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 🎨 Features Overview

### Landing Page
- **Hero Section**: Welcome message with gradient background
- **Feature Cards**: Predictive Maintenance, Flight Safety, Fuel Optimization
- **Statistics**: Key metrics display
- **Call-to-Action**: "Get Started" button leading to dashboard

### Dashboard
- **Sidebar Navigation**: Dashboard, Aircraft, Flights, Reports
- **Stats Cards**: Fleet overview, active flights, fuel consumption, alerts
- **Fleet Status Chart**: Pie chart showing aircraft distribution
- **Flight Monitoring Table**: Real-time flight status with color coding
- **Alerts Panel**: System notifications with severity levels

### Color Coding System
- 🟢 **Green**: On Time / Normal / Active
- 🟡 **Yellow**: Delayed / Warning
- 🔴 **Red**: Critical / Maintenance Required

## 📊 Mock Data

The application uses mock data located in `src/data/mockData.js`:

- **Fleet Data**: 3 sample aircraft with status, fuel, maintenance info
- **Flight Data**: Sample flights with routes, schedules, and status
- **Alerts Data**: System notifications with different severity levels
- **Stats Data**: Overview metrics and fleet status distribution

## 🔧 Customization

### Adding New Components

1. Create component in `src/components/`
2. Import and use in pages
3. Add styling with Tailwind classes

### Modifying Mock Data

Edit `src/data/mockData.js` to change:
- Aircraft information
- Flight schedules
- Alert messages
- Statistics

### Styling

The project uses Tailwind CSS with custom configuration:
- Primary colors: Blue gradient
- Secondary colors: Green accents
- Custom components in `src/index.css`

## 🌐 API Integration (Future)

To integrate with the Python backend:

1. Replace mock data imports with API calls
2. Add API service layer in `src/services/`
3. Implement loading states and error handling
4. Add real-time updates with WebSocket/SSE

Example API structure:
```javascript
// src/services/api.js
const API_BASE = 'http://localhost:8000/api';

export const fetchFleetData = async () => {
  const response = await fetch(`${API_BASE}/fleet`);
  return response.json();
};
```

## 📱 Responsive Design

The interface is fully responsive:
- **Desktop**: Full sidebar and multi-column layouts
- **Tablet**: Collapsible sidebar, adapted grid layouts
- **Mobile**: Stack layout, touch-friendly controls

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The `dist` folder will contain the production build.

### Deploy Options

- **Vercel**: Connect GitHub repo for automatic deployments
- **Netlify**: Drag and drop the `dist` folder
- **GitHub Pages**: Use GitHub Actions for deployment
- **Docker**: Create Docker image for containerized deployment

## 🤝 Integration with Backend

This frontend is designed to work with the Python backend from your Kaggle notebook:

1. **API Endpoints**: The frontend expects REST APIs for fleet, flights, and alerts data
2. **Real-time Updates**: WebSocket connection for live flight tracking
3. **Authentication**: Add JWT token handling for secure access
4. **Data Format**: Matches the structure in `mockData.js`

## 📝 Development Notes

- **Hot Reload**: Vite provides instant updates during development
- **Code Splitting**: Automatic optimization for production builds
- **Modern JS**: Uses ES6+ features and React Hooks
- **Type Safety**: Consider adding TypeScript for larger projects

## 🎯 Next Steps

1. **Backend Integration**: Connect to Python APIs
2. **Authentication**: Add user login/logout
3. **Real-time Data**: Implement WebSocket connections
4. **Advanced Charts**: Add more visualization options
5. **Mobile App**: Consider React Native version
6. **Testing**: Add unit and integration tests

## 📞 Support

For questions or issues:
1. Check the console for error messages
2. Verify all dependencies are installed
3. Ensure Node.js version compatibility
4. Review the mock data structure

---

**Built with ❤️ for AeroSense AI - Revolutionizing Aviation Management**