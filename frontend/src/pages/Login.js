import { useState } from 'react';
import { MdEvStation, MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdPerson, MdSecurity, MdAdminPanelSettings, MdEngineering, MdRemoveRedEye } from 'react-icons/md';
import { GoogleLogin } from '@react-oauth/google';
import { GoogleOAuthProvider } from '@react-oauth/google';
import api from '../utils/api';
import toast from 'react-hot-toast';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || 'your_google_client_id';

const ROLES = [
  { value: 'admin', label: 'Admin', icon: MdAdminPanelSettings, color: '#FF5252', bg: 'rgba(255,82,82,0.12)', desc: 'Full system access' },
  { value: 'operator', label: 'Operator', icon: MdEngineering, color: '#FFC107', bg: 'rgba(255,193,7,0.12)', desc: 'Monitor & control' },
  { value: 'viewer', label: 'Viewer', icon: MdRemoveRedEye, color: '#00BFFF', bg: 'rgba(0,191,255,0.12)', desc: 'Read-only access' },
];

const saveAndRedirect = (data) => {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  window.location.href = '/';
};

export default function Login() {
  const [tab, setTab] = useState('signin'); // signin | signup
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState('viewer');

  const [signIn, setSignIn] = useState({ email: '', password: '' });
  const [signUp, setSignUp] = useState({ name: '', email: '', password: '', confirm: '' });

  // ── Sign In ──────────────────────────────────────────────
  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', signIn);
      if (res.data.requireOTP) {
        setPendingEmail(res.data.email);
        setOtpStep(true);
        toast.success('OTP sent to your email');
      } else {
        toast.success(`Welcome back, ${res.data.user.name}!`);
        saveAndRedirect(res.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  // ── Sign Up ──────────────────────────────────────────────
  const handleSignUp = async (e) => {
    e.preventDefault();
    if (signUp.password !== signUp.confirm) return toast.error('Passwords do not match');
    if (signUp.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name: signUp.name, email: signUp.email, password: signUp.password, role: selectedRole });
      toast.success(`Account created! Welcome, ${res.data.user.name}`);
      saveAndRedirect(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  // ── OTP Verify ───────────────────────────────────────────
  const handleOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/verify-otp', { email: pendingEmail, otp });
      toast.success('Verified! Welcome back.');
      saveAndRedirect(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  // ── Google OAuth ─────────────────────────────────────────
  const handleGoogle = async (credentialResponse) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/google', { credential: credentialResponse.credential, role: selectedRole });
      toast.success(`Welcome, ${res.data.user.name}!`);
      saveAndRedirect(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google sign-in failed');
    } finally { setLoading(false); }
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div style={{
        minHeight: '100vh', background: '#0B1120',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20, position: 'relative', overflow: 'hidden'
      }}>
        {/* Background */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,191,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,191,255,0.03) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
        <div style={{ position: 'absolute', top: '15%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: 'rgba(0,191,255,0.05)', filter: 'blur(100px)' }} />
        <div style={{ position: 'absolute', bottom: '15%', right: '10%', width: 350, height: 350, borderRadius: '50%', background: 'rgba(0,128,255,0.06)', filter: 'blur(100px)' }} />

        <div style={{ width: '100%', maxWidth: 460, position: 'relative', zIndex: 1 }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ width: 68, height: 68, borderRadius: 20, background: 'linear-gradient(135deg, #00BFFF, #0080ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', boxShadow: '0 0 40px rgba(0,191,255,0.4)', animation: 'glow 3s ease-in-out infinite' }}>
              <MdEvStation size={34} color="white" />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 4 }}>SmartCharge AI</h1>
            <p style={{ fontSize: 12, color: '#B0BEC5' }}>AI-Based Smart Wireless Charging System for Electric Buses</p>
          </div>

          {/* Card */}
          <div style={{ background: 'rgba(22,32,51,0.92)', backdropFilter: 'blur(24px)', border: '1px solid rgba(0,191,255,0.15)', borderRadius: 22, overflow: 'hidden' }}>

            {/* OTP Step */}
            {otpStep ? (
              <div style={{ padding: 32 }}>
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                  <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(0,191,255,0.1)', border: '1px solid rgba(0,191,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                    <MdSecurity size={28} color="#00BFFF" />
                  </div>
                  <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Two-Factor Authentication</h2>
                  <p style={{ fontSize: 12, color: '#B0BEC5' }}>Enter the 6-digit OTP sent to<br /><span style={{ color: '#00BFFF', fontWeight: 600 }}>{pendingEmail}</span></p>
                </div>
                <form onSubmit={handleOTP}>
                  <input className="form-input" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="0  0  0  0  0  0" maxLength={6} required
                    style={{ textAlign: 'center', fontSize: 28, fontWeight: 800, letterSpacing: 12, fontFamily: 'JetBrains Mono', marginBottom: 20 }} />
                  <button type="submit" className="btn-primary" style={{ width: '100%', padding: 13, fontSize: 15 }} disabled={loading || otp.length < 6}>
                    {loading ? 'Verifying...' : 'Verify OTP'}
                  </button>
                  <button type="button" onClick={() => { setOtpStep(false); setOtp(''); }} style={{ width: '100%', marginTop: 10, background: 'none', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#B0BEC5', padding: 10, cursor: 'pointer', fontSize: 13 }}>
                    ← Back to Sign In
                  </button>
                </form>
              </div>
            ) : (
              <>
                {/* Tabs */}
                <div style={{ display: 'flex', borderBottom: '1px solid rgba(0,191,255,0.1)' }}>
                  {[{ key: 'signin', label: 'Sign In' }, { key: 'signup', label: 'Sign Up' }].map(t => (
                    <button key={t.key} onClick={() => setTab(t.key)} style={{
                      flex: 1, padding: '16px', background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: 14, fontWeight: 700, fontFamily: 'Inter, sans-serif',
                      color: tab === t.key ? '#00BFFF' : '#B0BEC5',
                      borderBottom: tab === t.key ? '2px solid #00BFFF' : '2px solid transparent',
                      transition: 'all 0.2s ease'
                    }}>{t.label}</button>
                  ))}
                </div>

                <div style={{ padding: 28 }}>
                  {/* Role selector — shown on both tabs */}
                  <div style={{ marginBottom: 20 }}>
                    <label className="form-label">Select Role</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
                      {ROLES.map(role => (
                        <button key={role.value} type="button" onClick={() => setSelectedRole(role.value)} style={{
                          padding: '10px 8px', borderRadius: 10, cursor: 'pointer', textAlign: 'center',
                          background: selectedRole === role.value ? role.bg : 'rgba(255,255,255,0.03)',
                          border: `1.5px solid ${selectedRole === role.value ? role.color : 'rgba(255,255,255,0.08)'}`,
                          transition: 'all 0.2s ease',
                          boxShadow: selectedRole === role.value ? `0 0 12px ${role.color}30` : 'none'
                        }}>
                          <role.icon size={20} color={selectedRole === role.value ? role.color : '#4a5568'} style={{ marginBottom: 4 }} />
                          <div style={{ fontSize: 12, fontWeight: 700, color: selectedRole === role.value ? role.color : '#B0BEC5' }}>{role.label}</div>
                          <div style={{ fontSize: 9, color: '#4a5568', marginTop: 2 }}>{role.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ── SIGN IN FORM ── */}
                  {tab === 'signin' && (
                    <form onSubmit={handleSignIn}>
                      <div style={{ marginBottom: 14 }}>
                        <label className="form-label">Email Address</label>
                        <div style={{ position: 'relative' }}>
                          <MdEmail style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#B0BEC5' }} size={16} />
                          <input className="form-input" type="email" value={signIn.email}
                            onChange={e => setSignIn({ ...signIn, email: e.target.value })}
                            style={{ paddingLeft: 38 }} placeholder="your@email.com" required />
                        </div>
                      </div>
                      <div style={{ marginBottom: 22 }}>
                        <label className="form-label">Password</label>
                        <div style={{ position: 'relative' }}>
                          <MdLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#B0BEC5' }} size={16} />
                          <input className="form-input" type={showPass ? 'text' : 'password'} value={signIn.password}
                            onChange={e => setSignIn({ ...signIn, password: e.target.value })}
                            style={{ paddingLeft: 38, paddingRight: 38 }} placeholder="••••••••" required />
                          <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#B0BEC5', cursor: 'pointer' }}>
                            {showPass ? <MdVisibilityOff size={16} /> : <MdVisibility size={16} />}
                          </button>
                        </div>
                      </div>
                      <button type="submit" className="btn-primary" style={{ width: '100%', padding: 13, fontSize: 15, marginBottom: 16 }} disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                      </button>

                      {/* Divider */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                        <span style={{ fontSize: 11, color: '#4a5568', fontWeight: 600 }}>OR CONTINUE WITH</span>
                        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                      </div>

                      {/* Google Sign In */}
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <GoogleLogin onSuccess={handleGoogle} onError={() => toast.error('Google sign-in failed')}
                          theme="filled_black" shape="rectangular" size="large" width="400"
                          text="signin_with" logo_alignment="left" />
                      </div>

                      <p style={{ textAlign: 'center', fontSize: 12, color: '#B0BEC5', marginTop: 16 }}>
                        Don't have an account?{' '}
                        <button type="button" onClick={() => setTab('signup')} style={{ background: 'none', border: 'none', color: '#00BFFF', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                          Sign Up
                        </button>
                      </p>
                    </form>
                  )}

                  {/* ── SIGN UP FORM ── */}
                  {tab === 'signup' && (
                    <form onSubmit={handleSignUp}>
                      <div style={{ marginBottom: 14 }}>
                        <label className="form-label">Full Name</label>
                        <div style={{ position: 'relative' }}>
                          <MdPerson style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#B0BEC5' }} size={16} />
                          <input className="form-input" type="text" value={signUp.name}
                            onChange={e => setSignUp({ ...signUp, name: e.target.value })}
                            style={{ paddingLeft: 38 }} placeholder="John Doe" required />
                        </div>
                      </div>
                      <div style={{ marginBottom: 14 }}>
                        <label className="form-label">Email Address</label>
                        <div style={{ position: 'relative' }}>
                          <MdEmail style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#B0BEC5' }} size={16} />
                          <input className="form-input" type="email" value={signUp.email}
                            onChange={e => setSignUp({ ...signUp, email: e.target.value })}
                            style={{ paddingLeft: 38 }} placeholder="your@email.com" required />
                        </div>
                      </div>
                      <div style={{ marginBottom: 14 }}>
                        <label className="form-label">Password</label>
                        <div style={{ position: 'relative' }}>
                          <MdLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#B0BEC5' }} size={16} />
                          <input className="form-input" type={showPass ? 'text' : 'password'} value={signUp.password}
                            onChange={e => setSignUp({ ...signUp, password: e.target.value })}
                            style={{ paddingLeft: 38, paddingRight: 38 }} placeholder="Min. 6 characters" required />
                          <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#B0BEC5', cursor: 'pointer' }}>
                            {showPass ? <MdVisibilityOff size={16} /> : <MdVisibility size={16} />}
                          </button>
                        </div>
                      </div>
                      <div style={{ marginBottom: 20 }}>
                        <label className="form-label">Confirm Password</label>
                        <div style={{ position: 'relative' }}>
                          <MdLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#B0BEC5' }} size={16} />
                          <input className="form-input" type={showConfirm ? 'text' : 'password'} value={signUp.confirm}
                            onChange={e => setSignUp({ ...signUp, confirm: e.target.value })}
                            style={{ paddingLeft: 38, paddingRight: 38, borderColor: signUp.confirm && signUp.password !== signUp.confirm ? '#FF5252' : undefined }}
                            placeholder="Re-enter password" required />
                          <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#B0BEC5', cursor: 'pointer' }}>
                            {showConfirm ? <MdVisibilityOff size={16} /> : <MdVisibility size={16} />}
                          </button>
                        </div>
                        {signUp.confirm && signUp.password !== signUp.confirm && (
                          <p style={{ fontSize: 11, color: '#FF5252', marginTop: 4 }}>Passwords do not match</p>
                        )}
                      </div>

                      {/* Role info banner */}
                      {(() => {
                        const r = ROLES.find(r => r.value === selectedRole);
                        return (
                          <div style={{ padding: '10px 14px', borderRadius: 8, background: r.bg, border: `1px solid ${r.color}30`, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
                            <r.icon size={18} color={r.color} />
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 700, color: r.color }}>Registering as {r.label}</div>
                              <div style={{ fontSize: 11, color: '#B0BEC5' }}>{r.desc}</div>
                            </div>
                          </div>
                        );
                      })()}

                      <button type="submit" className="btn-primary" style={{ width: '100%', padding: 13, fontSize: 15, marginBottom: 16 }} disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account'}
                      </button>

                      {/* Divider */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                        <span style={{ fontSize: 11, color: '#4a5568', fontWeight: 600 }}>OR SIGN UP WITH</span>
                        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                      </div>

                      {/* Google Sign Up */}
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <GoogleLogin onSuccess={handleGoogle} onError={() => toast.error('Google sign-up failed')}
                          theme="filled_black" shape="rectangular" size="large" width="400"
                          text="signup_with" logo_alignment="left" />
                      </div>

                      <p style={{ textAlign: 'center', fontSize: 12, color: '#B0BEC5', marginTop: 16 }}>
                        Already have an account?{' '}
                        <button type="button" onClick={() => setTab('signin')} style={{ background: 'none', border: 'none', color: '#00BFFF', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                          Sign In
                        </button>
                      </p>
                    </form>
                  )}
                </div>
              </>
            )}
          </div>

          <p style={{ textAlign: 'center', fontSize: 11, color: '#4a5568', marginTop: 20 }}>
            SmartCharge AI v2.0 — Secure Industrial Monitoring Platform
          </p>
        </div>
      </div>
    </GoogleOAuthProvider>
  );
}
