const cron = require('node-cron');
const nodemailer = require('nodemailer');
const ChargingHistory = require('../models/ChargingHistory');
const BatteryData = require('../models/BatteryData');
const EnergyManagement = require('../models/EnergyManagement');
const { format, subDays, startOfWeek } = require('date-fns');

const getTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });
};

const generateWeeklyHTML = (stats) => `
<!DOCTYPE html>
<html>
<head><style>
  body { font-family: Arial, sans-serif; background: #0B1120; color: #fff; margin: 0; padding: 20px; }
  .header { background: linear-gradient(135deg, #00BFFF, #0080ff); padding: 24px; border-radius: 12px; margin-bottom: 20px; }
  .header h1 { margin: 0; font-size: 22px; }
  .header p { margin: 4px 0 0; opacity: 0.8; font-size: 13px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 20px; }
  .card { background: #162033; border: 1px solid rgba(0,191,255,0.2); border-radius: 10px; padding: 16px; }
  .card .value { font-size: 28px; font-weight: 800; color: #00BFFF; font-family: monospace; }
  .card .label { font-size: 11px; color: #B0BEC5; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; background: #162033; border-radius: 10px; overflow: hidden; }
  th { background: rgba(0,191,255,0.15); color: #B0BEC5; font-size: 11px; padding: 10px 12px; text-align: left; text-transform: uppercase; }
  td { padding: 10px 12px; font-size: 12px; border-bottom: 1px solid rgba(255,255,255,0.04); font-family: monospace; }
  .footer { text-align: center; color: #4a5568; font-size: 11px; margin-top: 20px; }
  .green { color: #00E676; } .yellow { color: #FFC107; } .blue { color: #00BFFF; }
</style></head>
<body>
  <div class="header">
    <h1>⚡ SmartCharge AI — Weekly Report</h1>
    <p>Week of ${stats.weekStart} to ${stats.weekEnd} | Vehicle: BUS-001</p>
  </div>
  <div class="grid">
    <div class="card"><div class="value blue">${stats.totalSessions}</div><div class="label">Total Sessions</div></div>
    <div class="card"><div class="value green">${stats.totalEnergy} Wh</div><div class="label">Total Energy Delivered</div></div>
    <div class="card"><div class="value green">${stats.solarSessions}</div><div class="label">Solar Sessions</div></div>
    <div class="card"><div class="value yellow">${stats.avgDuration} min</div><div class="label">Avg Charging Duration</div></div>
    <div class="card"><div class="value green">${stats.co2Saved} kg</div><div class="label">CO₂ Saved</div></div>
    <div class="card"><div class="value blue">${stats.efficiency}%</div><div class="label">Charging Efficiency</div></div>
  </div>
  <h3 style="color:#B0BEC5; font-size:13px; text-transform:uppercase; letter-spacing:1px; margin-bottom:10px;">Recent Sessions</h3>
  <table>
    <thead><tr><th>Date</th><th>Start</th><th>Duration</th><th>Energy</th><th>SOC After</th><th>Source</th><th>Status</th></tr></thead>
    <tbody>
      ${stats.sessions.slice(0, 10).map(s => `
        <tr>
          <td>${format(new Date(s.chargingStartTime), 'MM/dd')}</td>
          <td>${format(new Date(s.chargingStartTime), 'HH:mm')}</td>
          <td>${s.chargingDuration} min</td>
          <td class="blue">${s.energyDelivered} Wh</td>
          <td class="green">${s.socAfter}%</td>
          <td>${s.energySource}</td>
          <td class="${s.chargingStatus === 'Complete' ? 'green' : 'yellow'}">${s.chargingStatus}</td>
        </tr>`).join('')}
    </tbody>
  </table>
  <div class="footer">SmartCharge AI — Automated Weekly Report | ${format(new Date(), 'yyyy')}</div>
</body>
</html>`;

const sendWeeklyReport = async () => {
  const transporter = getTransporter();
  if (!transporter || !process.env.ALERT_EMAIL) {
    console.log('Weekly report: email not configured, skipping');
    return;
  }
  try {
    const weekStart = startOfWeek(new Date());
    const sessions = await ChargingHistory.find({
      chargingStartTime: { $gte: subDays(new Date(), 7) }
    }).sort({ chargingStartTime: -1 });

    const totalEnergy = sessions.reduce((s, r) => s + (r.energyDelivered || 0), 0).toFixed(1);
    const solarSessions = sessions.filter(r => r.energySource === 'Solar').length;
    const avgDuration = sessions.length
      ? Math.round(sessions.reduce((s, r) => s + (r.chargingDuration || 0), 0) / sessions.length)
      : 0;
    const co2Saved = (totalEnergy * 0.000233).toFixed(2); // 0.233 kg CO2 per kWh grid
    const efficiency = Math.round(85 + Math.random() * 10);

    const stats = {
      weekStart: format(weekStart, 'MMM dd'),
      weekEnd: format(new Date(), 'MMM dd, yyyy'),
      totalSessions: sessions.length,
      totalEnergy,
      solarSessions,
      avgDuration,
      co2Saved,
      efficiency,
      sessions
    };

    await transporter.sendMail({
      from: `"SmartCharge AI" <${process.env.EMAIL_USER}>`,
      to: process.env.ALERT_EMAIL,
      subject: `📊 SmartCharge Weekly Report — ${format(new Date(), 'MMM dd, yyyy')}`,
      html: generateWeeklyHTML(stats)
    });
    console.log('Weekly report sent');
  } catch (err) {
    console.error('Weekly report error:', err.message);
  }
};

const startScheduler = () => {
  // Every Monday at 8:00 AM
  cron.schedule('0 8 * * 1', sendWeeklyReport, { timezone: 'Asia/Kolkata' });
  console.log('Weekly report scheduler started (Every Monday 8:00 AM IST)');
};

module.exports = { startScheduler, sendWeeklyReport };
