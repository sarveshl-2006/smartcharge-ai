const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*', methods: ['GET', 'POST'] } });

app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true
}));
app.use(express.json());
app.use((req, res, next) => { req.io = io; next(); });

// Health endpoint for deployment checks
app.get('/api/health', (req, res) => {
  const state = mongoose.connection.readyState; // 0 disconnected, 1 connected
  res.json({ ok: state === 1, mongooseState: state });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/battery', require('./routes/battery'));
app.use('/api/charging-history', require('./routes/chargingHistory'));
app.use('/api/energy', require('./routes/energy'));
app.use('/api/system-status', require('./routes/systemStatus'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/users', require('./routes/users'));
app.use('/api/audit', require('./routes/auditLog'));
app.use('/api/kpi', require('./routes/kpi'));

// Socket.io
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

// Live broadcast every 3s
const BatteryData = require('./models/BatteryData');
const EnergyManagement = require('./models/EnergyManagement');
const SystemStatus = require('./models/SystemStatus');
const { checkAndSendAlerts } = require('./utils/alertService');
const { checkAndSendSMS } = require('./utils/smsService');

setInterval(async () => {
  try {
    const [battery, energy, status] = await Promise.all([
      BatteryData.findOne().sort({ updatedAt: -1 }),
      EnergyManagement.findOne().sort({ updatedAt: -1 }),
      SystemStatus.findOne().sort({ updatedAt: -1 })
    ]);
    io.emit('live-data', { battery, energy, status });
    if (battery) {
      checkAndSendAlerts(battery);
      checkAndSendSMS(battery);
    }
  } catch (err) {
    console.error('Broadcast error:', err.message);
  }
}, 3000);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;

if (!MONGO_URI) {
  console.error('Missing required environment variable: MONGO_URI');
  process.exit(1);
}

if (!JWT_SECRET) {
  console.error('Missing required environment variable: JWT_SECRET');
  process.exit(1);
}

const startApp = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected');

    // Start weekly report scheduler
    const { startScheduler } = require('./utils/reportScheduler');
    startScheduler();

    // Start ESP32 data poller
    const { startESP32Poller } = require('./utils/esp32Poller');
    startESP32Poller();

    if (require.main === module) {
      server.listen(PORT, () =>
        console.log(`Server running on http://localhost:${PORT}`)
      );
      server.on('error', err => {
        if (err.code === 'EADDRINUSE') {
          console.error(`Port ${PORT} is in use. Change PORT in .env`);
          process.exit(1);
        }
      });
    }
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

startApp();

module.exports = app;
