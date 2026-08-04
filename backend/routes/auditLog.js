const express = require('express');
const AuditLog = require('../models/AuditLog');
const { protect, requireRole } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 50, action, resource } = req.query;
    const filter = {};
    if (action) filter.action = new RegExp(action, 'i');
    if (resource) filter.resource = new RegExp(resource, 'i');
    const logs = await AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));
    const total = await AuditLog.countDocuments(filter);
    res.json({ logs, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/clear', protect, requireRole('admin'), async (req, res) => {
  try {
    await AuditLog.deleteMany({ createdAt: { $lt: new Date(Date.now() - 30 * 86400000) } });
    res.json({ message: 'Logs older than 30 days cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
