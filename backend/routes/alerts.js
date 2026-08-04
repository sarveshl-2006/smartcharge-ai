const express = require('express');
const Alert = require('../models/Alert');
const { protect, requireRole } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 }).limit(50);
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/unread-count', protect, async (req, res) => {
  try {
    const count = await Alert.countDocuments({ acknowledged: false });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/acknowledge', protect, requireRole('admin', 'operator'), async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, {
      acknowledged: true,
      acknowledgedBy: req.user.name,
      acknowledgedAt: new Date()
    }, { new: true });
    res.json(alert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/acknowledge-all', protect, requireRole('admin', 'operator'), async (req, res) => {
  try {
    await Alert.updateMany({ acknowledged: false }, {
      acknowledged: true,
      acknowledgedBy: req.user.name,
      acknowledgedAt: new Date()
    });
    res.json({ message: 'All alerts acknowledged' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
