const express = require('express');
const ChargingHistory = require('../models/ChargingHistory');
const BatteryData = require('../models/BatteryData');
const EnergyManagement = require('../models/EnergyManagement');
const Alert = require('../models/Alert');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
    const todayStart = new Date(now.setHours(0, 0, 0, 0));

    const [allSessions, weekSessions, todaySessions, battery, energy, alerts] = await Promise.all([
      ChargingHistory.find({ chargingStartTime: { $gte: thirtyDaysAgo } }),
      ChargingHistory.find({ chargingStartTime: { $gte: sevenDaysAgo } }),
      ChargingHistory.find({ chargingStartTime: { $gte: todayStart } }),
      BatteryData.findOne().sort({ updatedAt: -1 }),
      EnergyManagement.findOne().sort({ updatedAt: -1 }),
      Alert.countDocuments({ acknowledged: false })
    ]);

    const totalEnergy30 = allSessions.reduce((s, r) => s + (r.energyDelivered || 0), 0);
    const totalEnergy7 = weekSessions.reduce((s, r) => s + (r.energyDelivered || 0), 0);
    const solarSessions = allSessions.filter(r => r.energySource === 'Solar').length;
    const completedSessions = allSessions.filter(r => r.chargingStatus === 'Complete').length;
    const avgDuration = allSessions.length
      ? Math.round(allSessions.reduce((s, r) => s + (r.chargingDuration || 0), 0) / allSessions.length)
      : 0;
    const avgSOCGain = allSessions.length
      ? Math.round(allSessions.reduce((s, r) => s + ((r.socAfter || 0) - (r.socBefore || 0)), 0) / allSessions.length)
      : 0;
    const co2Saved = ((totalEnergy30 / 1000) * 0.233).toFixed(2);
    const solarPct = allSessions.length ? Math.round((solarSessions / allSessions.length) * 100) : 0;
    const successRate = allSessions.length ? Math.round((completedSessions / allSessions.length) * 100) : 0;
    const uptime = 98.5; // Simulated uptime

    res.json({
      totalSessions30: allSessions.length,
      totalSessions7: weekSessions.length,
      todaySessions: todaySessions.length,
      totalEnergy30: totalEnergy30.toFixed(1),
      totalEnergy7: totalEnergy7.toFixed(1),
      avgDuration,
      avgSOCGain,
      co2Saved,
      solarPct,
      successRate,
      uptime,
      unreadAlerts: alerts,
      currentSOC: battery?.soc || 0,
      currentSOH: battery?.soh || 0,
      batteryHealth: battery?.batteryHealth || 'Good',
      chargingSource: energy?.chargingSource || 'Solar',
      totalEnergyDelivered: energy?.totalEnergyDelivered || 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
