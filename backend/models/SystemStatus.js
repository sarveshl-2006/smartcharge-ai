const mongoose = require('mongoose');

const systemStatusSchema = new mongoose.Schema({
  esp32Connection: { type: String, enum: ['Online', 'Offline', 'Warning'], default: 'Online' },
  stationConnection: { type: String, enum: ['Online', 'Offline', 'Warning'], default: 'Online' },
  busConnection: { type: String, enum: ['Online', 'Offline', 'Warning'], default: 'Online' },
  wirelessCommStatus: { type: String, enum: ['Online', 'Offline', 'Warning'], default: 'Online' },
  relayStatus: { type: String, enum: ['ON', 'OFF'], default: 'OFF' },
  databaseStatus: { type: String, enum: ['Online', 'Offline', 'Warning'], default: 'Online' },
  apiStatus: { type: String, enum: ['Online', 'Offline', 'Warning'], default: 'Online' },
  dashboardStatus: { type: String, enum: ['Online', 'Offline', 'Warning'], default: 'Online' }
}, { timestamps: true });

module.exports = mongoose.model('SystemStatus', systemStatusSchema);
