const nodemailer = require('nodemailer');
const Settings = require('../models/Settings');
const Alert = require('../models/Alert');

// Track last alert times to avoid spam (1 alert per type per 10 min)
const alertCooldowns = {};
const COOLDOWN_MS = 10 * 60 * 1000;

const canAlert = (type) => {
  const last = alertCooldowns[type] || 0;
  if (Date.now() - last > COOLDOWN_MS) {
    alertCooldowns[type] = Date.now();
    return true;
  }
  return false;
};

const getTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });
};

const sendEmail = async (subject, html) => {
  const transporter = getTransporter();
  if (!transporter || !process.env.ALERT_EMAIL) return;
  try {
    await transporter.sendMail({
      from: `"SmartCharge AI" <${process.env.EMAIL_USER}>`,
      to: process.env.ALERT_EMAIL,
      subject,
      html
    });
    console.log('Alert email sent:', subject);
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

const saveAlert = async (type, severity, message) => {
  try {
    await Alert.create({ type, severity, message });
  } catch (err) {
    console.error('Alert save error:', err.message);
  }
};

const checkAndSendAlerts = async (battery) => {
  try {
    const settings = await Settings.findOne();
    const tempThreshold = settings?.temperatureThreshold || 45;
    const socThreshold = settings?.socThreshold || 20;

    // High temperature alert
    if (battery.temperature > tempThreshold && canAlert('high_temp')) {
      const msg = `🌡️ HIGH TEMPERATURE: ${battery.temperature}°C exceeds threshold of ${tempThreshold}°C on ${battery.vehicleId}`;
      await saveAlert('Temperature', 'Critical', msg);
      await sendEmail('🚨 SmartCharge Alert: High Temperature', `<h2 style="color:#FF5252">${msg}</h2><p>Please check the charging system immediately.</p>`);
    }

    // Low SOC alert
    if (battery.soc < socThreshold && canAlert('low_soc')) {
      const msg = `🔋 LOW BATTERY: SOC ${battery.soc}% is below threshold of ${socThreshold}% on ${battery.vehicleId}`;
      await saveAlert('Battery', 'Warning', msg);
      await sendEmail('⚠️ SmartCharge Alert: Low Battery', `<h2 style="color:#FFC107">${msg}</h2><p>Consider initiating a charging session.</p>`);
    }

    // Fault alert
    if (battery.chargingStatus === 'Fault' && canAlert('fault')) {
      const msg = `⚡ SYSTEM FAULT detected on ${battery.vehicleId}`;
      await saveAlert('Fault', 'Critical', msg);
      await sendEmail('🚨 SmartCharge Alert: System Fault', `<h2 style="color:#FF5252">${msg}</h2><p>Immediate attention required.</p>`);
    }

    // SOH degradation alert
    if (battery.soh < 80 && canAlert('low_soh')) {
      const msg = `🔋 BATTERY DEGRADED: SOH ${battery.soh}% on ${battery.vehicleId} — maintenance recommended`;
      await saveAlert('Battery', 'Warning', msg);
      await sendEmail('⚠️ SmartCharge Alert: Battery Degradation', `<h2 style="color:#FFC107">${msg}</h2>`);
    }
  } catch (err) {
    console.error('Alert check error:', err.message);
  }
};

module.exports = { checkAndSendAlerts, saveAlert };
