import { NavLink } from 'react-router-dom';
import { MdDashboard, MdBolt, MdHistory, MdPsychology, MdMonitor, MdSettings, MdEvStation, MdNotifications, MdPeople, MdTrendingUp, MdSchema, MdCalendarMonth, MdSecurity } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useTranslation } from 'react-i18next';

const navItems = [
  { to: '/', icon: MdDashboard, key: 'dashboard', roles: ['admin','operator','viewer'] },
  { to: '/kpi', icon: MdTrendingUp, key: 'kpi', roles: ['admin','operator','viewer'] },
  { to: '/energy', icon: MdBolt, key: 'energy', roles: ['admin','operator','viewer'] },
  { to: '/history', icon: MdHistory, key: 'history', roles: ['admin','operator','viewer'] },
  { to: '/analytics', icon: MdPsychology, key: 'analytics', roles: ['admin','operator','viewer'] },
  { to: '/scada', icon: MdSchema, key: 'scada', roles: ['admin','operator','viewer'] },
  { to: '/heatmap', icon: MdCalendarMonth, key: 'heatmap', roles: ['admin','operator','viewer'] },
  { to: '/system', icon: MdMonitor, key: 'system', roles: ['admin','operator','viewer'] },
  { to: '/alerts', icon: MdNotifications, key: 'alerts', roles: ['admin','operator','viewer'] },
  { to: '/settings', icon: MdSettings, key: 'settings', roles: ['admin','operator'] },
  { to: '/users', icon: MdPeople, key: 'users', roles: ['admin'] },
  { to: '/audit', icon: MdSecurity, key: 'audit', roles: ['admin'] },
];

const roleColors = { admin: '#FF5252', operator: '#FFC107', viewer: '#00BFFF' };
const roleBg = { admin: 'rgba(255,82,82,0.15)', operator: 'rgba(255,193,7,0.15)', viewer: 'rgba(0,191,255,0.15)' };

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const { connected } = useSocket();
  const { t } = useTranslation();
  const filtered = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <>
      {open && <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }} />}
      <aside style={{
        position: 'fixed', left: 0, top: 0, bottom: 0, width: 240,
        background: 'rgba(11,17,32,0.97)', backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(0,191,255,0.12)',
        display: 'flex', flexDirection: 'column', zIndex: 100,
        transition: 'transform 0.3s ease',
        transform: open ? 'translateX(0)' : window.innerWidth < 768 ? 'translateX(-100%)' : 'translateX(0)'
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 20px 14px', borderBottom: '1px solid rgba(0,191,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #00BFFF, #0080ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 15px rgba(0,191,255,0.4)' }}>
              <MdEvStation size={20} color="white" />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>SmartCharge</div>
              <div style={{ fontSize: 10, color: '#00BFFF', fontWeight: 500 }}>AI CHARGING SYSTEM</div>
            </div>
          </div>
        </div>

        {/* User badge */}
        {user && (
          <div style={{ padding: '10px 16px', borderBottom: '1px solid rgba(0,191,255,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #00BFFF, #0080ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>
                {user.name[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>{user.name}</div>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, padding: '1px 6px', borderRadius: 4, background: roleBg[user.role], color: roleColors[user.role] }}>
                  {user.role}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 12px', overflowY: 'auto' }}>
          <div style={{ fontSize: 10, color: '#B0BEC5', fontWeight: 600, letterSpacing: 1.5, padding: '6px 8px 10px', textTransform: 'uppercase' }}>Navigation</div>
          {filtered.map(({ to, icon: Icon, key }) => (
            <NavLink key={to} to={to} end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '9px 12px', borderRadius: 10, marginBottom: 2,
                textDecoration: 'none', fontSize: 13, fontWeight: 500,
                transition: 'all 0.2s ease',
                background: isActive ? 'rgba(0,191,255,0.12)' : 'transparent',
                color: isActive ? '#00BFFF' : '#B0BEC5',
                borderLeft: isActive ? '3px solid #00BFFF' : '3px solid transparent',
              })}>
              <Icon size={17} />
              {t(key)}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid rgba(0,191,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div className={`status-dot ${connected ? 'green' : 'red'}`} />
            <span style={{ fontSize: 11, color: '#B0BEC5' }}>{connected ? 'Live Connected' : 'Reconnecting...'}</span>
          </div>
          <div style={{ fontSize: 10, color: '#4a5568', marginTop: 4 }}>v2.0.0 — BUS-001</div>
        </div>
      </aside>
    </>
  );
}
