# AI-Based Smart Wireless Charging System for Electric Buses

A professional industrial monitoring dashboard built with the MERN stack.

## Tech Stack
- **Frontend**: React, React Router, Recharts, React Circular Progressbar, React Hot Toast, React Icons
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT
- **Design**: Dark theme, Glassmorphism, Responsive

## Pages
1. **Login** — Secure authentication
2. **Dashboard** — Live battery monitoring, gauges, charts
3. **Energy Management** — Solar/Grid flow diagram
4. **Charging History** — Searchable table with CSV export
5. **AI Analytics** — Predictions and trend charts
6. **System Status** — Hardware & software health
7. **Settings** — Configurable thresholds

## Quick Start

### Prerequisites
- Node.js >= 16
- MongoDB running locally on port 27017

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 3. Start Backend
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

### 4. Start Frontend
```bash
cd frontend
npm start
# Runs on http://localhost:3000
```

## Default Login
- **Email**: admin@smartcharge.io
- **Password**: admin123

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login |
| GET | /api/battery/live | Live battery data |
| POST | /api/battery | Update battery data (from ESP32) |
| GET | /api/charging-history | Charging history |
| GET | /api/energy | Energy management data |
| POST | /api/energy | Update energy data (from ESP32) |
| GET | /api/system-status | System status |
| GET | /api/dashboard/summary | Dashboard summary |
| GET | /api/settings | Get settings |
| PUT | /api/settings | Update settings |

## ESP32 Integration
Send POST requests to `/api/battery` and `/api/energy` with your sensor data:

```json
POST /api/battery
{
  "vehicleId": "BUS-001",
  "voltage": 48.5,
  "current": 15.2,
  "power": 737.6,
  "temperature": 32,
  "soc": 65,
  "soh": 94,
  "chargingStatus": "Charging",
  "relayStatus": "ON",
  "systemStatus": "Active"
}
```

```json
POST /api/energy
{
  "solarVoltage": 24.6,
  "solarCurrent": 8.3,
  "solarBatteryVoltage": 25.2,
  "solarBatteryPercentage": 78,
  "gridStatus": "OFF",
  "relayStatus": "ON",
  "chargingSource": "Solar"
}
```
