import { useState, useEffect } from 'react';
import { MdNotifications, MdCheck, MdCheckCircle, MdWarning, MdError, MdInfo, MdRefresh } from 'react-icons/md';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const severityConfig = {
  Critical: { color: '#FF5252', bg: 'rgba(255,82,82,0.1)', border: 'rgba(255,82,82,0.25)', icon: MdError },
  Warning: { color: '#FFC107', bg: 'rgba(255,193,7,0.1)', border: 'rgba(255,193,7,0.25)', icon: MdWarning },
  Info: { color: '#00BFFF', bg: 'rgba(0,191,255,0.1)', border: 'rgba(0,191,255,0.25)', icon: MdInfo },
};

export default function AlertsPanel() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { user } = useAuth();
  const canAck = ['admin', 'operator'].includes(user?.role);

  const fetchAlerts = async () => {
    try {
      const res = await api.get('/alerts');
      setAlerts(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAlerts(); }, []);

  const acknowledge = async (id) => {
    try {
      await api.put(`/alerts/${id}/acknowledge`);
      toast.success('Alert acknowledged');
      fetchAlerts();
    } catch { toast.error('Failed to acknowledge'); }
  };

  const acknowledgeAll = async () => {
    try {
      await api.put('/alerts/acknowledge-all');
      toast.success('All alerts acknowledged');
      fetchAlerts();
    } catch { toast.error('Failed to acknowledge all'); }
  };

  const filtered = alerts.filter(a => {
    if (filter === 'unread') return !a.acknowledged;
    if (filter === 'critical') return a.severity === 'Critical';
    if (filter === 'warning') return a.severity === 'Warning';
    return true;
  });

  const unreadCount = alerts.filter(a => !a.acknowledged).length;

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <MdNotifications color="#00BFFF" size={24} />
          <div className="page-title" style={{ margin: 0 }}>Alerts & Notifications</div>
          {unreadCount > 0 && (
            <span style={{ background: '#FF5252', color: '#fff', borderRadius: 12, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>
              {unreadCount} new
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={fetchAlerts} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <MdRefresh size={16} /> Refresh
          </button>
          {canAck && unreadCount > 0 && (
            <button onClick={acknowledgeAll} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
              <MdCheckCircle size={16} /> Acknowledge All
            </button>
          )}
        </div>
      </div>
      <div className="page-subtitle">System fault detection and threshold breach notifications</div>

      {/* Stats */}
      <div className="grid-4 section">
        {[
          { label: 'Total Alerts', value: alerts.length, color: '#00BFFF' },
          { label: 'Unread', value: unreadCount, color: '#FF5252' },
          { label: 'Critical', value: alerts.filter(a => a.severity === 'Critical').length, color: '#FF5252' },
          { label: 'Warnings', value: alerts.filter(a => a.severity === 'Warning').length, color: '#FFC107' },
        ].map(s => (
          <div key={s.label} className="glass-card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: s.color, fontFamily: 'JetBrains Mono, monospace' }}>{s.value}</div>
            <div style={{ fontSize: 11, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 1 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-card section" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { key: 'all', label: 'All' },
            { key: 'unread', label: 'Unread' },
            { key: 'critical', label: 'Critical' },
            { key: 'warning', label: 'Warning' },
          ].map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className={filter === f.key ? 'btn-primary' : 'btn-outline'}
              style={{ padding: '6px 16px', fontSize: 12 }}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading ? <div className="loading-wrap"><div className="spinner" /></div> :
          filtered.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: 40 }}>
              <MdCheckCircle size={40} color="#00E676" style={{ marginBottom: 10 }} />
              <div style={{ color: '#00E676', fontWeight: 600 }}>No alerts found</div>
              <div style={{ color: '#B0BEC5', fontSize: 12, marginTop: 4 }}>All systems operating normally</div>
            </div>
          ) : filtered.map(alert => {
            const cfg = severityConfig[alert.severity] || severityConfig.Info;
            const Icon = cfg.icon;
            return (
              <div key={alert._id} style={{
                background: alert.acknowledged ? 'rgba(22,32,51,0.5)' : cfg.bg,
                border: `1px solid ${alert.acknowledged ? 'rgba(255,255,255,0.06)' : cfg.border}`,
                borderRadius: 12, padding: '14px 16px',
                display: 'flex', alignItems: 'center', gap: 14,
                opacity: alert.acknowledged ? 0.6 : 1,
                transition: 'all 0.3s ease'
              }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={20} color={cfg.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
                      {alert.severity}
                    </span>
                    <span style={{ fontSize: 10, color: '#B0BEC5' }}>{alert.type}</span>
                    {alert.acknowledged && (
                      <span style={{ fontSize: 10, color: '#00E676', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <MdCheck size={12} /> Acknowledged by {alert.acknowledgedBy}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: '#fff', fontWeight: 500 }}>{alert.message}</div>
                  <div style={{ fontSize: 11, color: '#B0BEC5', marginTop: 4 }}>
                    {format(new Date(alert.createdAt), 'MMM dd, yyyy HH:mm:ss')}
                  </div>
                </div>
                {canAck && !alert.acknowledged && (
                  <button onClick={() => acknowledge(alert._id)} style={{
                    background: 'rgba(0,230,118,0.1)', border: '1px solid rgba(0,230,118,0.25)',
                    borderRadius: 8, padding: '6px 12px', color: '#00E676',
                    cursor: 'pointer', fontSize: 12, fontWeight: 600,
                    display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0
                  }}>
                    <MdCheck size={14} /> Ack
                  </button>
                )}
              </div>
            );
          })
        }
      </div>
    </div>
  );
}
