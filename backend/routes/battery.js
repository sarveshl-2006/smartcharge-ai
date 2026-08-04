const express = require('express');
const BatteryData = require('../models/BatteryData');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Seed initial battery data
const seedBattery = async () => {
  const exists = await BatteryData.findOne();
  if (!exists) {
    await BatteryData.create({
      vehicleId: 'BUS-001', voltage: 48.5, current: 15.2, power: 737.6,
      temperature: 32, soc: 65, soh: 94, chargingStatus: 'Charging',
      chargingStartTime: new Date(Date.now() - 3600000), energyDelivered: 12.5,
      remainingChargingTime: 45, batteryHealth: 'Good', relayStatus: 'ON', systemStatus: 'Active'
    });
  }
};
seedBattery();

router.get('/live', protect, async (req, res) => {
  try {
    const data = await BatteryData.findOne().sort({ updatedAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const existing = await BatteryData.findOne({ vehicleId: req.body.vehicleId || 'BUS-001' });
    if (existing) {
      const updated = await BatteryData.findByIdAndUpdate(existing._id, req.body, { new: true });
      return res.json(updated);
    }
    const data = await BatteryData.create(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
