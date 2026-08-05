const express = require('express');
const EnergyManagement = require('../models/EnergyManagement');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const data = await EnergyManagement.findOne().sort({ updatedAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const existing = await EnergyManagement.findOne();
    if (existing) {
      const updated = await EnergyManagement.findByIdAndUpdate(existing._id, req.body, { new: true });
      return res.json(updated);
    }
    const data = await EnergyManagement.create(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
