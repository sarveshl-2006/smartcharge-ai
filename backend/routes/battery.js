const express = require('express');
const BatteryData = require('../models/BatteryData');
const ChargingHistory = require('../models/ChargingHistory');
const EnergyManagement = require('../models/EnergyManagement');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Track previous charging status to detect session start/end
let prevStatus = null;
let sessionStart = null;
let sessionSOCBefore = null;

router.get('/live', protect, async (req, res) => {
  try {
    const data = await BatteryData.findOne().sort({ updatedAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Called by ESP32 every 5 seconds with real sensor data
router.post('/', async (req, res) => {
  try {
    const payload = req.body;
    const vehicleId = payload.vehicleId || 'BUS-001';

    // Upsert battery record
    const existing = await BatteryData.findOne({ vehicleId });
    let updated;
    if (existing) {
      updated = await BatteryData.findByIdAndUpdate(existing._id, payload, { new: true });
    } else {
      updated = await BatteryData.create(payload);
    }

    // Auto-log charging history from real ESP32 transitions
    const currentStatus = payload.chargingStatus;

    // Session started
    if (prevStatus !== 'Charging' && currentStatus === 'Charging') {
      sessionStart = new Date();
      sessionSOCBefore = payload.soc;
    }

    // Session ended (Complete or Fault or Idle after Charging)
    if (prevStatus === 'Charging' && currentStatus !== 'Charging' && sessionStart) {
      const now = new Date();
      const duration = Math.round((now - sessionStart) / 60000);
      const energy = await EnergyManagement.findOne().sort({ updatedAt: -1 });

      await ChargingHistory.create({
        vehicleId,
        chargingStartTime: sessionStart,
        chargingEndTime: now,
        chargingDuration: duration,
        energyDelivered: payload.energyDelivered || 0,
        socBefore: sessionSOCBefore || 0,
        socAfter: payload.soc || 0,
        energySource: energy?.chargingSource || 'Solar',
        chargingStatus: currentStatus === 'Complete' ? 'Complete' :
                        currentStatus === 'Fault' ? 'Fault' : 'Interrupted'
      });

      sessionStart = null;
      sessionSOCBefore = null;
    }

    prevStatus = currentStatus;

    // Update system status: ESP32 is online since it just posted
    const SystemStatus = require('../models/SystemStatus');
    await SystemStatus.findOneAndUpdate(
      {},
      {
        esp32Connection: 'Online',
        stationConnection: 'Online',
        busConnection: payload.systemStatus === 'Active' ? 'Online' : 'Warning',
        wirelessCommStatus: 'Online',
        relayStatus: payload.relayStatus || 'OFF',
        databaseStatus: 'Online',
        apiStatus: 'Online',
        dashboardStatus: 'Online'
      },
      { upsert: true, new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
