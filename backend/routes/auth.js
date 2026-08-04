const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const OTP = require('../models/OTP');
const AuditLog = require('../models/AuditLog');
const { protect } = require('../middleware/auth');
const router = express.Router();

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const getTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });
};

const sendOTPEmail = async (email, otpCode, name) => {
  const transporter = getTransporter();
  if (!transporter) return;
  await transporter.sendMail({
    from: `"SmartCharge AI" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: '🔐 SmartCharge Login OTP',
    html: `<div style="background:#0B1120;padding:28px;border-radius:14px;font-family:Arial;max-width:480px">
      <div style="background:linear-gradient(135deg,#00BFFF,#0080ff);padding:16px 20px;border-radius:10px;margin-bottom:20px">
        <h2 style="color:#fff;margin:0;font-size:18px">⚡ SmartCharge AI</h2>
        <p style="color:rgba(255,255,255,0.8);margin:4px 0 0;font-size:12px">Two-Factor Authentication</p>
      </div>
      <p style="color:#B0BEC5;font-size:14px">Hello <strong style="color:#fff">${name}</strong>,</p>
      <p style="color:#B0BEC5;font-size:13px">Your one-time login code is:</p>
      <div style="background:#162033;border:1px solid rgba(0,191,255,0.3);border-radius:10px;padding:20px;text-align:center;margin:16px 0">
        <div style="font-size:40px;font-weight:800;color:#00BFFF;letter-spacing:10px;font-family:monospace">${otpCode}</div>
      </div>
      <p style="color:#B0BEC5;font-size:12px">⏱ Expires in <strong style="color:#FFC107">10 minutes</strong>. Do not share this code.</p>
      <p style="color:#4a5568;font-size:11px;margin-top:20px">SmartCharge AI — Electric Bus Charging System</p>
    </div>`
  });
};

// ─── REGISTER ───────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    // Only admin can create admin accounts — first user gets admin
    const userCount = await User.countDocuments();
    const assignedRole = userCount === 0 ? 'admin' : (role || 'viewer');

    const user = await User.create({ name, email, password, role: assignedRole });
    await AuditLog.create({ userId: user._id, userName: user.name, userRole: user.role, action: 'REGISTER', resource: 'Auth', status: 'Success' });

    res.status(201).json({
      token: generateToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error('Register error:', err);
    const payload = { message: 'Registration failed' };
    if (process.env.NODE_ENV !== 'production') {
      payload.detail = err.message;
      payload.stack = err.stack && err.stack.split('\n').slice(0,3).join(' | ');
    }
    res.status(500).json(payload);
  }
});

// ─── LOGIN ───────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    if (!user.isActive)
      return res.status(403).json({ message: 'Account has been deactivated. Contact admin.' });

    if (user.twoFactorEnabled && process.env.EMAIL_USER) {
      const otpCode = crypto.randomInt(100000, 999999).toString();
      await OTP.deleteMany({ email });
      await OTP.create({ email, otp: otpCode, expiresAt: new Date(Date.now() + 10 * 60000) });
      await sendOTPEmail(email, otpCode, user.name);
      return res.json({ requireOTP: true, email });
    }

    user.lastLogin = new Date();
    await user.save();
    await AuditLog.create({ userId: user._id, userName: user.name, userRole: user.role, action: 'LOGIN', resource: 'Auth', status: 'Success' });
    res.json({ token: generateToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, twoFactorEnabled: user.twoFactorEnabled } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── VERIFY OTP ──────────────────────────────────────────────
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const record = await OTP.findOne({ email, used: false });
    if (!record || record.otp !== otp || record.expiresAt < new Date())
      return res.status(401).json({ message: 'Invalid or expired OTP' });
    record.used = true;
    await record.save();
    const user = await User.findOne({ email });
    user.lastLogin = new Date();
    await user.save();
    await AuditLog.create({ userId: user._id, userName: user.name, userRole: user.role, action: 'LOGIN_2FA', resource: 'Auth', status: 'Success' });
    res.json({ token: generateToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GOOGLE OAUTH ────────────────────────────────────────────
router.post('/google', async (req, res) => {
  try {
    const { credential, role } = req.body;
    if (!credential) return res.status(400).json({ message: 'Google credential required' });

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();
    const { email, name, picture, sub: googleId } = payload;

    let user = await User.findOne({ email });
    if (!user) {
      // New Google user — assign requested role (viewer by default)
      const userCount = await User.countDocuments();
      const assignedRole = userCount === 0 ? 'admin' : (role || 'viewer');
      user = await User.create({
        name, email, password: crypto.randomBytes(32).toString('hex'),
        role: assignedRole, googleId, avatar: picture, isActive: true
      });
      await AuditLog.create({ userId: user._id, userName: user.name, userRole: user.role, action: 'REGISTER_GOOGLE', resource: 'Auth', status: 'Success' });
    } else {
      if (!user.isActive) return res.status(403).json({ message: 'Account deactivated. Contact admin.' });
      if (!user.googleId) { user.googleId = googleId; user.avatar = picture; }
    }

    user.lastLogin = new Date();
    await user.save();
    await AuditLog.create({ userId: user._id, userName: user.name, userRole: user.role, action: 'LOGIN_GOOGLE', resource: 'Auth', status: 'Success' });
    res.json({ token: generateToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (err) {
    console.error('Google auth error:', err.message);
    res.status(401).json({ message: 'Google authentication failed' });
  }
});

// ─── TOGGLE 2FA ──────────────────────────────────────────────
router.put('/toggle-2fa', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.twoFactorEnabled = !user.twoFactorEnabled;
    await user.save();
    await AuditLog.create({ userId: user._id, userName: user.name, userRole: user.role, action: user.twoFactorEnabled ? 'ENABLE_2FA' : 'DISABLE_2FA', resource: 'Auth', status: 'Success' });
    res.json({ twoFactorEnabled: user.twoFactorEnabled });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', protect, (req, res) => {
  res.json({ id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role, twoFactorEnabled: req.user.twoFactorEnabled, avatar: req.user.avatar });
});

module.exports = router;
