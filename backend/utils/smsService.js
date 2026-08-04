const smsAlertCooldowns = {};
const COOLDOWN_MS = 15 * 60 * 1000;

const canSendSMS = (type) => {
  const last = smsAlertCooldowns[type] || 0;
  if (Date.now() - last > COOLDOWN_MS) {
    smsAlertCooldowns[type] = Date.now();
    return true;
  }
  return false;
};

const sendSMS = async (message) => {
  if (!process.env.TWILIO_SID || !process.env.TWILIO_TOKEN || !process.env.TWILIO_FROM || !process.env.ALERT_PHONE) {
    return; // SMS not configured
  }
  try {
    const twilio = require('twilio')(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
    await twilio.messages.create({
      body: `SmartCharge AI Alert:\n${message}`,
      from: process.env.TWILIO_FROM,
      to: process.env.ALERT_PHONE
    });
    console.log('SMS alert sent');
  } catch (err) {
    console.error('SMS error:', err.message);
  }
};

const checkAndSendSMS = async (battery) => {
  const Settings = require('../models/Settings');
  try {
    const settings = await Settings.findOne();
    const tempThreshold = settings?.temperatureThreshold || 45;
    const socThreshold = settings?.socThreshold || 20;

    if (battery.temperature > tempThreshold && canSendSMS('temp')) {
      await sendSMS(`🌡️ HIGH TEMP: ${battery.temperature}°C on ${battery.vehicleId}. Threshold: ${tempThreshold}°C`);
    }
    if (battery.soc < socThreshold && canSendSMS('soc')) {
      await sendSMS(`🔋 LOW SOC: ${battery.soc}% on ${battery.vehicleId}. Threshold: ${socThreshold}%`);
    }
    if (battery.chargingStatus === 'Fault' && canSendSMS('fault')) {
      await sendSMS(`⚡ FAULT on ${battery.vehicleId}. Immediate attention required.`);
    }
  } catch (err) {
    console.error('SMS check error:', err.message);
  }
};

module.exports = { checkAndSendSMS };
