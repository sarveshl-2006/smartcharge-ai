import { useState, useEffect } from 'react';
import { MdSolarPower, MdPower, MdEvStation, MdDirectionsBus, MdBolt } from 'react-icons/md';
import api from '../utils/api';

const FlowNode = ({ icon: Icon, label, value, active, color, pulse }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
    padding: '16px 20px', borderRadius: 14,
    background: active ? `${color}15` : 'rgba(255,255,255,0.03)',
    border: `2px solid ${active ? color : 'rgba(255,255,255,0.08)'}`,
    boxShadow: active ? `0 0 20px ${color}30` : 'none',
    transition: 'all 0.5s ease',
    minWidth: 120, textAlign: 'center',
    animation: active && pulse ? 'glow 2s ease-in-out infinite' : 'none'
  }}>
    <div style={{
      width: 48, height: 48, borderRadius: 12,
      background: active ? `${color}20` : 'rgba(255,255,255,0.05)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <Icon size={24} color={active ? color : '#4a5568'} />
    </div>
    <div style={{ fontSize: 12, fontWeight: 700, color: active ? color : '#4a5568' }}>{label}</div>
    {value && <div style={{ fontSize: 10, color: active ? color : '#4a5568', fontFamily: 'JetBrains Mono, monospace' }}>{value}</div>}
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <div className={`status-dot ${active ? 'green' : 'red'}`} style={{ width: 7, height: 7 }} />
      <span style={{ fontSize: 10, color: active ? '#00E676' : '#FF5252' }}>{active ? 'Active' : 'Inactive'}</span>
    </div>
  </div>
);

const FlowArrow = ({ active, color }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
    {[0,1,2].map(i => (
      <div key={i} style={{
        width: 2, height: 12, borderRadius: 1,
        background: active ? color : 'rgba(255,255,255,0.1)',
        opacity: active ? 1 - i * 0.2 : 0.3,
        animation: active ? `pulse ${1 + i * 0.3}s infinite` : 'none'
      }} />
    ))}
    <div style={{ color: active ? color : 'rgba(255,255,255,0.1)', fontSize: 16 }}>▼</div>
  </div>
);

export default function EnergyManagement() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/energy');
        setData(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
    const t = setInterval(fetch, 5000);
    return () => clearInterval(t);
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  const d = data || {};
  const solarActive = d.chargingSource === 'Solar';
  const gridActive = d.chargingSource === 'Grid' || d.gridStatus === 'ON';
  const solarColor = '#00E676';
  const gridColor = '#00BFFF';
  const activeColor = solarActive ? solarColor : gridColor;

  return (
    <div>
      <div className="page-title">Energy Management</div>
      <div className="page-subtitle">Real-time energy source monitoring and flow control</div>

      <div className="grid-2 section" style={{ alignItems: 'start' }}>
        {/* Energy Flow */}
        <div className="glass-card">
          <div className="card-title" style={{ marginBottom: 20 }}>Energy Flow Diagram</div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            {/* Solar + Grid side by side */}
            <div style={{ display: 'flex', gap: 20, marginBottom: 4 }}>
              <FlowNode icon={MdSolarPower} label="Solar Panel" active={solarActive} color={solarColor} pulse
                value={solarActive ? `${d.solarVoltage}V / ${d.solarCurrent}A` : 'Offline'} />
              <FlowNode icon={MdBolt} label="Grid Power" active={gridActive} color={gridColor}
                value={gridActive ? 'Connected' : 'Offline'} />
            </div>
            <FlowArrow active={true} color={activeColor} />
            <FlowNode icon={MdPower} label="Relay Switch" active={d.relayStatus === 'ON'} color={activeColor}
              value={`Status: ${d.relayStatus}`} />
            <FlowArrow active={d.relayStatus === 'ON'} color={activeColor} />
            <FlowNode icon={MdEvStation} label="Wireless Station" active={d.relayStatus === 'ON'} color={activeColor}
              value="WPT Coil Active" />
            <FlowArrow active={d.relayStatus === 'ON'} color={activeColor} />
            <FlowNode icon={MdDirectionsBus} label="Electric Bus" active={d.relayStatus === 'ON'} color={activeColor}
              value="BUS-001" pulse />
          </div>

          <div style={{ marginTop: 20, padding: '12px 16px', borderRadius: 10, background: 'rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: '#B0BEC5', marginBottom: 4 }}>Active Source</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: activeColor }}>
              {solarActive ? '☀️ Solar Energy' : '⚡ Grid Power'}
            </div>
          </div>
        </div>

        {/* Energy Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Solar Info */}
          <div className="glass-card" style={{ borderColor: solarActive ? 'rgba(0,230,118,0.3)' : 'rgba(0,191,255,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <MdSolarPower color={solarColor} size={20} />
              <div className="card-title" style={{ margin: 0 }}>Solar System</div>
              <div className={`badge ${solarActive ? 'badge-success' : 'badge-danger'}`} style={{ marginLeft: 'auto' }}>
                {solarActive ? 'Active' : 'Inactive'}
              </div>
            </div>
            <div className="grid-2">
              {[
                { label: 'Solar Voltage', value: d.solarVoltage, unit: 'V' },
                { label: 'Solar Current', value: d.solarCurrent, unit: 'A' },
                { label: 'Battery Voltage', value: d.solarBatteryVoltage, unit: 'V' },
                { label: 'Battery Level', value: d.solarBatteryPercentage, unit: '%' },
              ].map(item => (
                <div key={item.label} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 8, padding: '10px 12px' }}>
                  <div style={{ fontSize: 10, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 0.5 }}>{item.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: solarColor, fontFamily: 'JetBrains Mono, monospace' }}>
                    {item.value ?? '--'}<span style={{ fontSize: 11, color: '#B0BEC5', marginLeft: 2 }}>{item.unit}</span>
                  </div>
                </div>
              ))}
            </div>
            {/* Solar battery bar */}
            <div style={{ marginTop: 12 }}>
              <div className="flex-between" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 11, color: '#B0BEC5' }}>Solar Battery</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: solarColor }}>{d.solarBatteryPercentage}%</span>
              </div>
              <div className="progress-bar-wrap">
                <div className="progress-bar-fill" style={{ width: `${d.solarBatteryPercentage}%`, background: solarColor }} />
              </div>
            </div>
          </div>

          {/* Grid Info */}
          <div className="glass-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <MdBolt color={gridColor} size={20} />
              <div className="card-title" style={{ margin: 0 }}>Grid Power</div>
              <div className={`badge ${gridActive ? 'badge-primary' : 'badge-danger'}`} style={{ marginLeft: 'auto' }}>
                {d.gridStatus || 'OFF'}
              </div>
            </div>
            <div style={{ fontSize: 13, color: '#B0BEC5' }}>
              {gridActive ? 'Grid power is active as backup source.' : 'Grid power is offline. Solar energy in use.'}
            </div>
          </div>

          {/* Energy Summary */}
          <div className="glass-card">
            <div className="card-title" style={{ marginBottom: 14 }}>Energy Summary</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: "Today's Solar Energy", value: `${d.todaySolarEnergyUsed || 0} Wh`, color: solarColor },
                { label: "Today's Grid Energy", value: `${d.todayGridEnergyUsed || 0} Wh`, color: gridColor },
                { label: 'Total Energy Delivered', value: `${d.totalEnergyDelivered || 0} Wh`, color: '#FFC107' },
              ].map(item => (
                <div key={item.label} className="flex-between" style={{ padding: '10px 14px', background: 'rgba(0,0,0,0.2)', borderRadius: 8 }}>
                  <span style={{ fontSize: 13, color: '#B0BEC5' }}>{item.label}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: item.color, fontFamily: 'JetBrains Mono, monospace' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
