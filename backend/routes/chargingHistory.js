const express = require('express');
const ChargingHistory = require('../models/ChargingHistory');
const { protect } = require('../middleware/auth');
const router = express.Router();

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
