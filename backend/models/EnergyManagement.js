const mongoose = require('mongoose');

const energyManagementSchema = new mongoose.Schema({
  macAddress: { type: String, default: '' },
  solarVoltage: { type: Number, default: 0 },
  solarCurrent: { type: Number, default: 0 },
  solarBatteryVoltage: { type: Number, default: 0 },
  solarBatteryPercentage: { type: Number, default: 0 },
  gridStatus: { type: String, enum: ['ON', 'OFF'], default: 'OFF' },
  relayStatus: { type: String, enum: ['ON', 'OFF'], default: 'OFF' },
  chargingSource: { type: String, enum: ['Solar', 'Grid'], default: 'Solar' },
  todaySolarEnergyUsed: { type: Number, default: 0 },
  todayGridEnergyUsed: { type: Number, default: 0 },
  totalEnergyDelivered: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('EnergyManagement', energyManagementSchema);
