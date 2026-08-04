import { useState, useEffect } from 'react';
import { MdTrendingUp, MdBolt, MdSolarPower, MdTimer, MdBatteryFull, MdEco, MdCheckCircle, MdWarning } from 'react-icons/md';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, PieChart, Pie, Cell } from 'recharts';
import api from '../utils/api';
import { useSocket } from '../context/SocketContext';

const KPICard = ({ icon: Icon, label, value, unit, sub, color, trend }) => (
  <div className="glass-card fade-in" style={{ position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={20} color={color} />
      </div>
      {trend !== undefined && (
        <span style={{ fontSize: 11, fontWeight: 600, color: trend >= 0 ? '#00E676' : '#FF5252' }}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div style={{ fontSize: 32, fontWeight: 800, color, fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>
      {value}<span style={{ fontSize: 14, color: '#B0BEC5', marginLeft: 4 }}>{unit}</span>
    </div>
    <div style={{ fontSize: 11, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 1, marginTop: 6 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color, marginTop: 4 }}>{sub}</div>}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#162033', border: '1px solid rgba(0,191,255,0.2)', borderRadius: 8, padding: '8px 12px' }}>
      <p style={{ fontSize: 11, color: '#B0BEC5', marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ fontSize: 12, color: p.fill || p.color, fontFamily: 'JetBrains Mono' }}>{p.name}: {p.value}</p>)}
    </div>
  );
};

export default function KPIDashboard() {
  const [kpi, setKpi] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line no-unused-vars
  const { connected } = useSocket();

  useEffect(() => {
    const fetch = async () => {
      try {
        const [kpiRes, histRes] = await Promise.all([
          api.get('/kpi'),
          api.get('/charging-history?filter=30days')
        ]);
        setKpi(kpiRes.data);
        // Build daily energy chart
        const daily = {};
        histRes.data.forEach(r => {
          const d = new Date(r.chargingStartTime).toLocaleDateString('en', { month: 'short', day: 'numeric' });
          daily[d] = (daily[d] || 0) + (r.energyDelivered || 0);
        });
        setHistory(Object.entries(daily).slice(-14).map(([date, energy]) => ({ date, energy: parseFloat(energy.toFixed(1)) })));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;
  const k = kpi || {};

  const pieData = [
    { name: 'Solar', value: k.solarPct || 0, color: '#00E676' },
    { name: 'Grid', value: 100 - (k.solarPct || 0), color: '#00BFFF' },
  ];

  const radialData = [
    { name: 'Success Rate', value: k.successRate || 0, fill: '#00E676' },
    { name: 'Uptime', value: k.uptime || 0, fill: '#00BFFF' },
    { name: 'SOH', value: k.currentSOH || 0, fill: '#FFC107' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
        <MdTrendingUp color="#00BFFF" size={24} />
        <div className="page-title" style={{ margin: 0 }}>KPI Dashboard</div>
      </div>
      <div className="page-subtitle">Key performance indicators — last 30 days</div>

      {/* KPI Cards */}
      <div className="grid-4 section">
        <KPICard icon={MdBolt} label="Total Sessions (30d)" value={k.totalSessions30} unit="" color="#00BFFF" trend={12} sub={`${k.totalSessions7} this week`} />
        <KPICard icon={MdBatteryFull} label="Total Energy (30d)" value={k.totalEnergy30} unit="Wh" color="#00E676" trend={8} sub={`${k.totalEnergy7} Wh this week`} />
        <KPICard icon={MdEco} label="CO₂ Saved" value={k.co2Saved} unit="kg" color="#00E676" trend={15} sub="vs grid-only charging" />
        <KPICard icon={MdTimer} label="Avg Duration" value={k.avgDuration} unit="min" color="#FFC107" sub={`+${k.avgSOCGain}% avg SOC gain`} />
        <KPICard icon={MdSolarPower} label="Solar Usage" value={k.solarPct} unit="%" color="#00E676" trend={5} sub="of total sessions" />
        <KPICard icon={MdCheckCircle} label="Success Rate" value={k.successRate} unit="%" color="#00E676" sub="completed sessions" />
        <KPICard icon={MdTrendingUp} label="System Uptime" value={k.uptime} unit="%" color="#00BFFF" sub="last 30 days" />
        <KPICard icon={MdWarning} label="Unread Alerts" value={k.unreadAlerts} unit="" color={k.unreadAlerts > 0 ? '#FF5252' : '#00E676'} sub={k.unreadAlerts > 0 ? 'Needs attention' : 'All clear'} />
      </div>

      {/* Charts Row */}
      <div className="grid-2 section">
        {/* Daily Energy Bar Chart */}
        <div className="glass-card">
          <div className="card-title" style={{ marginBottom: 16 }}>Daily Energy Delivered (Last 14 Days)</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: '#B0BEC5', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#B0BEC5', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="energy" fill="#00BFFF" radius={[4, 4, 0, 0]} name="Energy (Wh)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Energy Source Pie */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="card-title" style={{ marginBottom: 16 }}>Energy Source Distribution</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flex: 1 }}>
            <ResponsiveContainer width="60%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {pieData.map(d => (
                <div key={d.name} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: '#B0BEC5' }}>{d.name}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: d.color, fontFamily: 'JetBrains Mono' }}>{d.value}%</span>
                  </div>
                  <div className="progress-bar-wrap">
                    <div className="progress-bar-fill" style={{ width: `${d.value}%`, background: d.color }} />
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 16, padding: '10px 12px', background: 'rgba(0,0,0,0.2)', borderRadius: 8 }}>
                <div style={{ fontSize: 10, color: '#B0BEC5', textTransform: 'uppercase' }}>Total Delivered</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#FFC107', fontFamily: 'JetBrains Mono' }}>{k.totalEnergyDelivered} Wh</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Radial Performance */}
      <div className="glass-card section">
        <div className="card-title" style={{ marginBottom: 16 }}>System Performance Metrics</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <ResponsiveContainer width={200} height={200}>
            <RadialBarChart cx="50%" cy="50%" innerRadius={30} outerRadius={90} data={radialData} startAngle={90} endAngle={-270}>
              <RadialBar dataKey="value" cornerRadius={6} />
              <Tooltip content={<CustomTooltip />} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            {radialData.map(d => (
              <div key={d.name} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: '12px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: d.fill, fontFamily: 'JetBrains Mono' }}>{d.value}%</div>
                <div style={{ fontSize: 11, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>{d.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
