const mongoose = require('mongoose');

const batteryDataSchema = new mongoose.Schema({
  vehicleId: { type: String, default: 'BUS-001' },
  macAddress: { type: String, default: '' },
  voltage: { type: Number, default: 0 },
  current: { type: Number, default: 0 },
  power: { type: Number, default: 0 },
  temperature: { type: Number, default: 0 },
  soc: { type: Number, default: 0 },
  soh: { type: Number, default: 100 },
  chargingStatus: { type: String, enum: ['Charging', 'Idle', 'Fault', 'Complete'], default: 'Idle' },
  chargingStartTime: { type: Date },
  chargingEndTime: { type: Date },
  chargingDuration: { type: Number, default: 0 },
  energyDelivered: { type: Number, default: 0 },
  remainingChargingTime: { type: Number, default: 0 },
  batteryHealth: { type: String, enum: ['Good', 'Fair', 'Poor'], default: 'Good' },
  relayStatus: { type: String, enum: ['ON', 'OFF'], default: 'OFF' },
  systemStatus: { type: String, enum: ['Active', 'Waiting', 'Fault'], default: 'Waiting' }
}, { timestamps: true });

module.exports = mongoose.model('BatteryData', batteryDataSchema);
