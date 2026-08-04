const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type: { type: String, enum: ['Temperature', 'Battery', 'Fault', 'System'], required: true },
  severity: { type: String, enum: ['Info', 'Warning', 'Critical'], default: 'Info' },
  message: { type: String, required: true },
  acknowledged: { type: Boolean, default: false },
  acknowledgedBy: { type: String },
  acknowledgedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
