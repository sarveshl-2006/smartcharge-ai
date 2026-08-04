import { useState, useEffect } from 'react';
import { MdMemory, MdEvStation, MdDirectionsBus, MdWifi, MdPower, MdStorage, MdApi, MdDashboard, MdRefresh } from 'react-icons/md';
import api from '../utils/api';
import { format } from 'date-fns';

const statusConfig = {
  Online: { color: '#00E676', dot: 'green', label: 'Online' },
  Offline: { color: '#FF5252', dot: 'red', label: 'Offline' },
  Warning: { color: '#FFC107', dot: 'orange', label: 'Warning' },
  ON: { color: '#00E676', dot: 'green', label: 'ON' },
  OFF: { color: '#FF5252', dot: 'red', label: 'OFF' },
};

const StatusRow = ({ icon: Icon, label, status, description }) => {
  const cfg = statusConfig[status] || statusConfig.Offline;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 16, padding: '14px 16px',
      borderRadius: 10, background: 'rgba(0,0,0,0.2)',
      border: `1px solid ${cfg.color}18`, marginBottom: 8,
      transition: 'all 0.3s ease'
    }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: `${cfg.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={20} color={cfg.color} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{label}</div>
        <div style={{ fontSize: 11, color: '#B0BEC5', marginTop: 2 }}>{description}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div className={`status-dot ${cfg.dot}`} />
        <span style={{ fontSize: 12, fontWeight: 600, color: cfg.color, minWidth: 60, textAlign: 'right' }}>{cfg.label}</span>
      </div>
    </div>
  );
};

export default function SystemStatus() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/system-status');
      setData(res.data);
      setLastUpdate(new Date());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
    const t = setInterval(fetchData, 10000);
    return () => clearInterval(t);
  }, []);

  const d = data || {};

  const systems = [
    { icon: MdMemory, label: 'ESP32 Microcontroller', status: d.esp32Connection, description: 'Main controller for wireless charging management' },
    { icon: MdEvStation, label: 'Charging Station', status: d.stationConnection, description: 'Wireless power transfer station connection' },
    { icon: MdDirectionsBus, label: 'Electric Bus (BUS-001)', status: d.busConnection, description: 'Vehicle onboard communication module' },
    { icon: MdWifi, label: 'Wireless Communication', status: d.wirelessCommStatus, description: 'ESP-NOW / WiFi communication link' },
    { icon: MdPower, label: 'Relay Control', status: d.relayStatus, description: 'Power relay switching status' },
    { icon: MdStorage, label: 'Database (MongoDB)', status: d.databaseStatus, description: 'Data storage and retrieval service' },
    { icon: MdApi, label: 'REST API Server', status: d.apiStatus, description: 'Backend API service health' },
    { icon: MdDashboard, label: 'Dashboard Service', status: d.dashboardStatus, description: 'Frontend monitoring dashboard' },
  ];

  const onlineCount = systems.filter(s => s.status === 'Online' || s.status === 'ON').length;
  const overallHealth = onlineCount === systems.length ? 'All Systems Operational' : onlineCount >= 6 ? 'Minor Issues Detected' : 'Critical Issues';
  const healthColor = onlineCount === systems.length ? '#00E676' : onlineCount >= 6 ? '#FFC107' : '#FF5252';

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: 4 }}>
        <div className="page-title">System Status</div>
        <button onClick={fetchData} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
          <MdRefresh size={16} /> Refresh
        </button>
      </div>
      <div className="page-subtitle">
        Real-time system health monitoring
        {lastUpdate && <span style={{ marginLeft: 8 }}>— Last updated: {format(lastUpdate, 'HH:mm:ss')}</span>}
      </div>

      {/* Overall Health Banner */}
      <div className="section" style={{
        padding: '16px 20px', borderRadius: 12,
        background: `${healthColor}10`, border: `1px solid ${healthColor}30`,
        display: 'flex', alignItems: 'center', gap: 12
      }}>
        <div className={`status-dot ${onlineCount === systems.length ? 'green' : onlineCount >= 6 ? 'orange' : 'red'}`} style={{ width: 14, height: 14 }} />
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: healthColor }}>{overallHealth}</div>
          <div style={{ fontSize: 12, color: '#B0BEC5' }}>{onlineCount} of {systems.length} systems operational</div>
        </div>
        <div style={{ marginLeft: 'auto', fontSize: 24, fontWeight: 800, color: healthColor, fontFamily: 'JetBrains Mono, monospace' }}>
          {Math.round((onlineCount / systems.length) * 100)}%
        </div>
      </div>

      {/* System List */}
      <div className="grid-2 section" style={{ alignItems: 'start' }}>
        <div className="glass-card">
          <div className="card-title" style={{ marginBottom: 14 }}>Hardware Systems</div>
          {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
            systems.slice(0, 4).map(s => <StatusRow key={s.label} {...s} />)
          )}
        </div>
        <div className="glass-card">
          <div className="card-title" style={{ marginBottom: 14 }}>Software Services</div>
          {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
            systems.slice(4).map(s => <StatusRow key={s.label} {...s} />)
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4 section">
        {[
          { label: 'Online', count: systems.filter(s => s.status === 'Online' || s.status === 'ON').length, color: '#00E676' },
          { label: 'Warning', count: systems.filter(s => s.status === 'Warning').length, color: '#FFC107' },
          { label: 'Offline', count: systems.filter(s => s.status === 'Offline' || s.status === 'OFF').length, color: '#FF5252' },
          { label: 'Total', count: systems.length, color: '#00BFFF' },
        ].map(item => (
          <div key={item.label} className="glass-card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: item.color, fontFamily: 'JetBrains Mono, monospace' }}>{item.count}</div>
            <div style={{ fontSize: 12, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 1 }}>{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
