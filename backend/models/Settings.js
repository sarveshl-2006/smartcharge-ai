const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  vehicleName: { type: String, default: 'Electric Bus 001' },
  chargingThreshold: { type: Number, default: 95 },
  temperatureThreshold: { type: Number, default: 45 },
  socThreshold: { type: Number, default: 20 },
  relayAutoControl: { type: Boolean, default: true },
  theme: { type: String, default: 'dark' }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
