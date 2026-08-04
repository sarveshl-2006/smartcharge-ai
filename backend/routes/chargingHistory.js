const express = require('express');
const ChargingHistory = require('../models/ChargingHistory');
const { protect } = require('../middleware/auth');
const router = express.Router();

const seedHistory = async () => {
  const count = await ChargingHistory.countDocuments();
  if (count === 0) {
    const records = [];
    for (let i = 29; i >= 0; i--) {
      const start = new Date(Date.now() - i * 86400000 - 7200000);
      const end = new Date(start.getTime() + (60 + Math.random() * 60) * 60000);
      const socBefore = Math.floor(20 + Math.random() * 30);
      records.push({
        vehicleId: 'BUS-001',
        chargingStartTime: start,
        chargingEndTime: end,
        chargingDuration: Math.round((end - start) / 60000),
        energyDelivered: parseFloat((10 + Math.random() * 20).toFixed(2)),
        socBefore,
        socAfter: Math.min(100, socBefore + Math.floor(30 + Math.random() * 40)),
        energySource: Math.random() > 0.3 ? 'Solar' : 'Grid',
        chargingStatus: Math.random() > 0.1 ? 'Complete' : 'Interrupted'
      });
    }
    await ChargingHistory.insertMany(records);
  }
};
seedHistory();

router.get('/', protect, async (req, res) => {
  try {
    const { filter } = req.query;
    let dateFilter = {};
    const now = new Date();
    if (filter === 'today') dateFilter = { chargingStartTime: { $gte: new Date(now.setHours(0,0,0,0)) } };
    else if (filter === '7days') dateFilter = { chargingStartTime: { $gte: new Date(Date.now() - 7 * 86400000) } };
    else if (filter === '30days') dateFilter = { chargingStartTime: { $gte: new Date(Date.now() - 30 * 86400000) } };
    const history = await ChargingHistory.find(dateFilter).sort({ chargingStartTime: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
