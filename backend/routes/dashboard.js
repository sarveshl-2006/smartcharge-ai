const express = require('express');
const BatteryData = require('../models/BatteryData');
const EnergyManagement = require('../models/EnergyManagement');
const SystemStatus = require('../models/SystemStatus');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/summary', protect, async (req, res) => {
  try {
    const [battery, energy, status] = await Promise.all([
      BatteryData.findOne().sort({ updatedAt: -1 }),
      EnergyManagement.findOne().sort({ updatedAt: -1 }),
      SystemStatus.findOne().sort({ updatedAt: -1 })
    ]);
    res.json({ battery, energy, status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
