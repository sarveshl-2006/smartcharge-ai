const express = require('express');
const Settings = require('../models/Settings');
const { protect } = require('../middleware/auth');
const router = express.Router();

const seedSettings = async () => {
  const exists = await Settings.findOne();
  if (!exists) await Settings.create({});
};
seedSettings();

router.get('/', protect, async (req, res) => {
  try {
    const settings = await Settings.findOne();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/', protect, async (req, res) => {
  try {
    const settings = await Settings.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
