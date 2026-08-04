const mongoose = require('mongoose');

const chargingHistorySchema = new mongoose.Schema({
  vehicleId: { type: String, default: 'BUS-001' },
  chargingStartTime: { type: Date, required: true },
  chargingEndTime: { type: Date },
  chargingDuration: { type: Number, default: 0 },
  energyDelivered: { type: Number, default: 0 },
  socBefore: { type: Number, default: 0 },
  socAfter: { type: Number, default: 0 },
  energySource: { type: String, enum: ['Solar', 'Grid'], default: 'Solar' },
  chargingStatus: { type: String, enum: ['Complete', 'Interrupted', 'Fault'], default: 'Complete' }
}, { timestamps: true });

module.exports = mongoose.model('ChargingHistory', chargingHistorySchema);
