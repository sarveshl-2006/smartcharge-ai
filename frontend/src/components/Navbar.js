import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdMenu, MdNotifications, MdLogout, MdWifi, MdWifiOff, MdLightMode, MdDarkMode, MdLanguage } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useTheme } from '../context/ThemeContext';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import api from '../utils/api';

const roleColors = { admin: '#FF5252', operator: '#FFC107', viewer: '#00BFFF' };
const LANGUAGES = [{ code: 'en', label: 'English', flag: '🇬🇧' }, { code: 'ta', label: 'தமிழ்', flag: '🇮🇳' }, { code: 'hi', label: 'हिंदी', flag: '🇮🇳' }];

export default function Navbar({ onMenuClick }) {
  const [time, setTime] = useState(new Date());
  const [showProfile, setShowProfile] = useState(false);
  const [showLang, setShowLang] = useState(false);
  const [alertCount, setAlertCount] = useState(0);
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const { theme, toggleTheme } = useTheme();
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    const tick = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const fetchAlerts = async () => {
      try { const res = await api.get('/alerts/unread-count'); setAlertCount(res.data.count); } catch {}
    };
    fetchAlerts();
    const t = setInterval(fetchAlerts, 15000);
    return () => clearInterval(t);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };
  const changeLanguage = (code) => { i18n.changeLanguage(code); localStorage.setItem('language', code); setShowLang(false); };

  return (
    <header style={{
      position: 'fixed', top: 0, left: 240, right: 0, height: 60,
      background: theme === 'light' ? 'rgba(240,244,248,0.95)' : 'rgba(11,17,32,0.95)',
      backdropFilter: 'blur(20px)',
      borderBottom: `1px solid ${theme === 'light' ? 'rgba(0,191,255,0.2)' : 'rgba(0,191,255,0.1)'}`,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 24px', zIndex: 90
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button onClick={onMenuClick} className="menu-btn" style={{ background: 'none', border: 'none', color: '#B0BEC5', cursor: 'pointer' }}>
          <MdMenu size={22} />
        </button>
        <div>
          <div style={{ fontSize: 11, color: '#B0BEC5' }}>{format(time, 'EEEE, MMMM d, yyyy')}</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#00BFFF', fontFamily: 'JetBrains Mono, monospace' }}>{format(time, 'HH:mm:ss')}</div>
        </div>
        {/* Live indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 6, background: connected ? 'rgba(0,230,118,0.08)' : 'rgba(255,82,82,0.08)', border: `1px solid ${connected ? 'rgba(0,230,118,0.2)' : 'rgba(255,82,82,0.2)'}` }}>
          {connected ? <MdWifi size={14} color="#00E676" /> : <MdWifiOff size={14} color="#FF5252" />}
          <span style={{ fontSize: 11, fontWeight: 600, color: connected ? '#00E676' : '#FF5252' }}>{connected ? 'LIVE' : 'OFFLINE'}</span>
        </div>
        {/* ESP32 status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 6, background: esp32Online ? 'rgba(0,230,118,0.08)' : 'rgba(255,82,82,0.08)', border: `1px solid ${esp32Online ? 'rgba(0,230,118,0.2)' : 'rgba(255,82,82,0.2)'}` }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: esp32Online ? '#00E676' : '#FF5252' }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: esp32Online ? '#00E676' : '#FF5252' }}>ESP32: {esp32Online ? 'ON' : 'OFF'}</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Theme toggle */}
        <button onClick={toggleTheme} style={{ background: 'rgba(0,191,255,0.08)', border: '1px solid rgba(0,191,255,0.15)', borderRadius: 8, padding: '6px 8px', color: '#B0BEC5', cursor: 'pointer' }}>
          {theme === 'dark' ? <MdLightMode size={18} /> : <MdDarkMode size={18} />}
        </button>

        {/* Language switcher */}
        <div style={{ position: 'relative' }}>
          <button onClick={() => setShowLang(!showLang)} style={{ background: 'rgba(0,191,255,0.08)', border: '1px solid rgba(0,191,255,0.15)', borderRadius: 8, padding: '6px 10px', color: '#B0BEC5', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
            <MdLanguage size={16} />
            <span style={{ fontSize: 11, fontWeight: 600 }}>{i18n.language?.toUpperCase()}</span>
          </button>
          {showLang && (
            <div style={{ position: 'absolute', right: 0, top: '110%', background: '#162033', border: '1px solid rgba(0,191,255,0.2)', borderRadius: 10, padding: 6, minWidth: 140, zIndex: 200 }}>
              {LANGUAGES.map(lang => (
                <button key={lang.code} onClick={() => changeLanguage(lang.code)} style={{
                  display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                  background: i18n.language === lang.code ? 'rgba(0,191,255,0.1)' : 'none',
                  border: 'none', color: i18n.language === lang.code ? '#00BFFF' : '#B0BEC5',
                  padding: '8px 12px', cursor: 'pointer', fontSize: 13, borderRadius: 6, textAlign: 'left'
                }}>
                  <span>{lang.flag}</span> {lang.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Alerts */}
        <button onClick={() => navigate('/alerts')} style={{ background: 'rgba(0,191,255,0.08)', border: '1px solid rgba(0,191,255,0.15)', borderRadius: 8, padding: '6px 8px', color: '#B0BEC5', cursor: 'pointer', position: 'relative' }}>
          <MdNotifications size={18} />
          {alertCount > 0 && (
            <span style={{ position: 'absolute', top: 2, right: 2, background: '#FF5252', color: '#fff', borderRadius: '50%', width: 16, height: 16, fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {alertCount > 9 ? '9+' : alertCount}
            </span>
          )}
        </button>

        {/* Profile */}
        <div style={{ position: 'relative' }}>
          <button onClick={() => setShowProfile(!showProfile)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,191,255,0.08)', border: '1px solid rgba(0,191,255,0.15)', borderRadius: 8, padding: '6px 12px', color: '#fff', cursor: 'pointer' }}>
            <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(135deg, #00BFFF, #0080ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>{user?.name}</div>
              <div style={{ fontSize: 10, color: roleColors[user?.role], fontWeight: 600, textTransform: 'uppercase' }}>{user?.role}</div>
            </div>
          </button>
          {showProfile && (
            <div style={{ position: 'absolute', right: 0, top: '110%', background: '#162033', border: '1px solid rgba(0,191,255,0.2)', borderRadius: 10, padding: 8, minWidth: 180, zIndex: 200 }}>
              <div style={{ padding: '8px 12px', fontSize: 12, color: '#B0BEC5' }}>{user?.email}</div>
              <div style={{ padding: '4px 12px', fontSize: 11, color: roleColors[user?.role], fontWeight: 600, textTransform: 'uppercase' }}>Role: {user?.role}</div>
              <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.06)', margin: '4px 0' }} />
              <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', background: 'none', border: 'none', color: '#FF5252', padding: '8px 12px', cursor: 'pointer', fontSize: 13, borderRadius: 6 }}>
                <MdLogout size={16} /> {t('logout')}
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) { header { left: 0 !important; } .menu-btn { display: flex !important; } }
      `}</style>
    </header>
  );
}
