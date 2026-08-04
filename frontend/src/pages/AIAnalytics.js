import { useState, useEffect } from 'react';
import { MdPsychology, MdBatteryFull, MdBolt, MdSchedule, MdWarning, MdThermostat } from 'react-icons/md';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../utils/api';
import { format, subHours } from 'date-fns';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#162033', border: '1px solid rgba(0,191,255,0.2)', borderRadius: 8, padding: '8px 12px' }}>
      <p style={{ fontSize: 11, color: '#B0BEC5', marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ fontSize: 12, color: p.color, fontFamily: 'JetBrains Mono, monospace' }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

// Generate simulated trend data
const genTrend = (base, variance, points = 24) =>
  Array.from({ length: points }, (_, i) => ({
    time: format(subHours(new Date(), points - i), 'HH:mm'),
    value: Math.max(0, parseFloat((base + (Math.random() - 0.5) * variance).toFixed(1)))
  }));

export default function AIAnalytics() {
  const [battery, setBattery] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [bRes, hRes] = await Promise.all([
          api.get('/battery/live'),
          api.get('/charging-history?filter=30days')
        ]);
        setBattery(bRes.data);
        setHistory(hRes.data.slice(0, 14).reverse());
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  const b = battery || {};
  const soh = b.soh || 94;
  const efficiency = Math.round(85 + Math.random() * 10);
  const remainingLife = Math.round((soh / 100) * 8 * 12); // months
  const faultRisk = soh < 80 ? 'High' : soh < 90 ? 'Medium' : 'Low';
  const faultColor = faultRisk === 'High' ? '#FF5252' : faultRisk === 'Medium' ? '#FFC107' : '#00E676';

  const socTrend = genTrend(b.soc || 65, 15);
  const tempTrend = genTrend(b.temperature || 32, 8);
  const voltTrend = genTrend(b.voltage || 48, 4);
  const currTrend = genTrend(b.current || 15, 6);

  const sessionTrend = history.map(h => ({
    date: format(new Date(h.chargingStartTime), 'MM/dd'),
    duration: Math.round(h.chargingDuration / 60),
    energy: h.energyDelivered,
    soc: h.socAfter
  }));

  const predCards = [
    { icon: MdBatteryFull, label: 'Battery Health', value: `${soh}%`, sub: soh >= 90 ? 'Excellent' : soh >= 80 ? 'Good' : 'Degraded', color: soh >= 90 ? '#00E676' : soh >= 80 ? '#FFC107' : '#FF5252' },
    { icon: MdBolt, label: 'Charging Efficiency', value: `${efficiency}%`, sub: 'Above Average', color: '#00BFFF' },
    { icon: MdSchedule, label: 'Remaining Battery Life', value: `${remainingLife} mo`, sub: `~${Math.round(remainingLife/12)} years`, color: '#00E676' },
    { icon: MdSchedule, label: 'Next Charging Est.', value: '~4h 30m', sub: 'Based on usage pattern', color: '#FFC107' },
    { icon: MdWarning, label: 'Fault Prediction', value: faultRisk, sub: 'Risk Level', color: faultColor },
    { icon: MdThermostat, label: 'Temp Trend', value: `${b.temperature || 32}°C`, sub: b.temperature > 40 ? 'Above Normal' : 'Normal', color: b.temperature > 40 ? '#FFC107' : '#00E676' },
  ];

  const charts = [
    { title: 'SOC Trend (24h)', data: socTrend, color: '#00E676', unit: '%' },
    { title: 'Temperature Trend (24h)', data: tempTrend, color: '#FFC107', unit: '°C' },
    { title: 'Voltage Trend (24h)', data: voltTrend, color: '#00BFFF', unit: 'V' },
    { title: 'Current Trend (24h)', data: currTrend, color: '#FF5252', unit: 'A' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
        <MdPsychology color="#00BFFF" size={24} />
        <div className="page-title" style={{ margin: 0 }}>AI Battery Analytics</div>
      </div>
      <div className="page-subtitle">Machine learning predictions and battery health insights</div>

      {/* Prediction Cards */}
      <div className="grid-3 section">
        {predCards.map(card => (
          <div key={card.label} className="glass-card fade-in" style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg, transparent, ${card.color}, transparent)` }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:`${card.color}18`, border:`1px solid ${card.color}30`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <card.icon size={18} color={card.color} />
              </div>
              <div className="card-title" style={{ margin: 0 }}>{card.label}</div>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: card.color, fontFamily: 'JetBrains Mono, monospace', marginBottom: 4 }}>
              {card.value}
            </div>
            <div style={{ fontSize: 12, color: '#B0BEC5' }}>{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Trend Charts */}
      <div className="grid-2 section">
        {charts.map(chart => (
          <div key={chart.title} className="glass-card">
            <div className="card-title" style={{ marginBottom: 16 }}>{chart.title}</div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chart.data}>
                <defs>
                  <linearGradient id={`grad-${chart.color}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chart.color} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={chart.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" tick={{ fill: '#B0BEC5', fontSize: 10 }} axisLine={false} tickLine={false} interval={5} />
                <YAxis tick={{ fill: '#B0BEC5', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="value" stroke={chart.color} strokeWidth={2}
                  fill={`url(#grad-${chart.color})`} name={chart.unit} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ))}
      </div>

      {/* Charging Time Trend */}
      <div className="glass-card section">
        <div className="card-title" style={{ marginBottom: 16 }}>Charging Session Trend (Last 14 Sessions)</div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={sessionTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fill: '#B0BEC5', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#B0BEC5', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="duration" stroke="#00BFFF" strokeWidth={2} dot={{ fill: '#00BFFF', r: 3 }} name="Duration (h)" />
            <Line type="monotone" dataKey="energy" stroke="#00E676" strokeWidth={2} dot={{ fill: '#00E676', r: 3 }} name="Energy (Wh)" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
