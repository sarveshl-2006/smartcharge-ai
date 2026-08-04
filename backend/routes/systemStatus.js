const express = require('express');
const SystemStatus = require('../models/SystemStatus');
const { protect } = require('../middleware/auth');
const router = express.Router();

const seedStatus = async () => {
  const exists = await SystemStatus.findOne();
  if (!exists) {
    await SystemStatus.create({
      esp32Connection: 'Online', stationConnection: 'Online', busConnection: 'Online',
      wirelessCommStatus: 'Online', relayStatus: 'ON', databaseStatus: 'Online',
      apiStatus: 'Online', dashboardStatus: 'Online'
    });
  }
};
seedStatus();

router.get('/', protect, async (req, res) => {
  try {
    const data = await SystemStatus.findOne().sort({ updatedAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
