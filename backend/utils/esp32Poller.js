const axios = require('axios');
const BatteryData = require('../models/BatteryData');
const EnergyManagement = require('../models/EnergyManagement');
const SystemStatus = require('../models/SystemStatus');
const { checkAndSendAlerts } = require('./alertService');
const { checkAndSendSMS } = require('./smsService');

const ESP32_URL = 'http://10.65.95.178';
const POLL_INTERVAL = 5000;

// Parse value from HTML like "Voltage : 4.12 V"
const parse = (html, key) => {
  const regex = new RegExp(`${key}\\s*:\\s*([\\d.\\-]+)`);
  const match = html.match(regex);
  return match ? parseFloat(match[1]) : null;
};

const parseStr = (html, key) => {
  const regex = new RegExp(`${key}\\s*:\\s*([\\w]+)`);
  const match = html.match(regex);
  return match ? match[1].trim() : null;
};

const pollESP32 = async () => {
  try {
    const res = await axios.get(ESP32_URL, { timeout: 4000 });
    const html = res.data;

    const voltage     = parse(html, 'Voltage');
    const current     = parse(html, 'Current');
    const power       = parse(html, 'Power');
    const temperature = parse(html, 'Temperature');
    const soc         = parse(html, 'SOC');
    const soh         = parse(html, 'SOH');
    const statusMatch = html.match(/Charging Status\s*:\s*(\w+)/);
    const chargingStatus = statusMatch ? statusMatch[1] : 'Idle';

    if (voltage === null) return; // bad parse, skip

    const payload = {
      vehicleId: 'BUS-001',
      macAddress: '00:70:07:25:52:C4',
      voltage,
      current,
      power,
      temperature,
      soc,
      soh,
      chargingStatus,
      relayStatus: chargingStatus === 'Charging' ? 'ON' : 'OFF',
      systemStatus: 'Active',
      batteryHealth: soh >= 90 ? 'Good' : soh >= 80 ? 'Fair' : 'Poor',
    };

    // Upsert battery data
    const existing = await BatteryData.findOne({ vehicleId: 'BUS-001' });
    let updated;
    if (existing) {
      updated = await BatteryData.findByIdAndUpdate(existing._id, payload, { new: true });
    } else {
      updated = await BatteryData.create(payload);
    }

    // Upsert energy data
    const energyPayload = {
      chargingSource: 'Grid',
      relayStatus: payload.relayStatus,
      gridStatus: 'ON',
      solarBatteryPercentage: soc,
      solarVoltage: 0,
      solarCurrent: 0,
      solarBatteryVoltage: 0,
    };
    const existingEnergy = await EnergyManagement.findOne();
    if (existingEnergy) {
      await EnergyManagement.findByIdAndUpdate(existingEnergy._id, energyPayload);
    } else {
      await EnergyManagement.create(energyPayload);
    }

    // Update system status — ESP32 is online
    await SystemStatus.findOneAndUpdate(
      {},
      {
        esp32Connection: 'Online',
        stationConnection: 'Online',
        busConnection: 'Online',
        wirelessCommStatus: 'Online',
        relayStatus: payload.relayStatus,
        databaseStatus: 'Online',
        apiStatus: 'Online',
        dashboardStatus: 'Online',
      },
      { upsert: true }
    );

    // Trigger alerts
    checkAndSendAlerts(updated);
    checkAndSendSMS(updated);

    console.log(`[ESP32] Voltage:${voltage}V SOC:${soc}% Temp:${temperature}°C Status:${chargingStatus}`);
  } catch (err) {
    // ESP32 offline — mark system status
    await SystemStatus.findOneAndUpdate(
      {},
      { esp32Connection: 'Offline', wirelessCommStatus: 'Offline' },
      { upsert: true }
    ).catch(() => {});
    console.warn('[ESP32] Poll failed:', err.message);
  }
};

const startESP32Poller = () => {
  console.log(`ESP32 poller started — polling http://10.65.95.178 every ${POLL_INTERVAL / 1000}s`);
  pollESP32(); // immediate first poll
  setInterval(pollESP32, POLL_INTERVAL);
};

module.exports = { startESP32Poller };
