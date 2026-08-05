import { useState, useEffect, useRef } from 'react';
import { MdPsychology, MdBatteryFull, MdBolt, MdSchedule, MdWarning, MdThermostat } from 'react-icons/md';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../utils/api';
import { useSocket } from '../context/SocketContext';
import { format } from 'date-fns';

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

const MAX_POINTS = 30;

export default function AIAnalytics() {
  const [battery, setBattery] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Real-time trend buffers from live ESP32 data
  const [socTrend, setSocTrend] = useState([]);
  const [tempTrend, setTempTrend] = useState([]);
  const [voltTrend, setVoltTrend] = useState([]);
  const [currTrend, setCurrTrend] = useState([]);

  const { liveData } = useSocket();
  const prevLive = useRef(null);

  // Append real ESP32 live values to trend buffers
  useEffect(() => {
    if (!liveData?.battery) return;
    const b = liveData.battery;
    if (prevLive.current && prevLive.current === b.updatedAt) return;
    prevLive.current = b.updatedAt;

    const time = format(new Date(), 'HH:mm:ss');
    const append = (setter, value) =>
      setter(prev => [...prev.slice(-MAX_POINTS + 1), { time, value }]);

    append(setSocTrend, b.soc ?? 0);
    append(setTempTrend, b.temperature ?? 0);
    append(setVoltTrend, b.voltage ?? 0);
    append(setCurrTrend, b.current ?? 0);

    setBattery(b);
  }, [liveData]);

  // Initial load
  useEffect(() => {
    const fetchInitial = async () => {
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
    fetchInitial();
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  const b = battery || {};
  const soh = b.soh || 0;
  const faultRisk = soh < 80 ? 'High' : soh < 90 ? 'Medium' : 'Low';
  const faultColor = faultRisk === 'High' ? '#FF5252' : faultRisk === 'Medium' ? '#FFC107' : '#00E676';
  const remainingLife = Math.round((soh / 100) * 8 * 12);

  // Efficiency from real charging history
  const efficiency = history.length
    ? Math.round(history.reduce((s, h) => s + ((h.socAfter - h.socBefore) / Math.max(h.chargingDuration, 1)), 0) / history.length * 100) / 100
    : 0;

  const predCards = [
    { icon: MdBatteryFull, label: 'Battery Health (SOH)', value: `${soh}%`, sub: soh >= 90 ? 'Excellent' : soh >= 80 ? 'Good' : 'Degraded', color: soh >= 90 ? '#00E676' : soh >= 80 ? '#FFC107' : '#FF5252' },
    { icon: MdBolt, label: 'Charging Efficiency', value: `${efficiency}`, sub: 'SOC gain per min (avg)', color: '#00BFFF' },
    { icon: MdSchedule, label: 'Remaining Battery Life', value: `${remainingLife} mo`, sub: `~${Math.round(remainingLife / 12)} years`, color: '#00E676' },
    { icon: MdSchedule, label: 'Remaining Charge Time', value: b.remainingChargingTime ? `${b.remainingChargingTime} min` : 'N/A', sub: 'From ESP32 sensor', color: '#FFC107' },
    { icon: MdWarning, label: 'Fault Prediction', value: faultRisk, sub: 'Risk Level', color: faultColor },
    { icon: MdThermostat, label: 'Temperature', value: `${b.temperature ?? '--'}°C`, sub: b.temperature > 40 ? 'Above Normal' : 'Normal', color: b.temperature > 40 ? '#FFC107' : '#00E676' },
  ];

  const charts = [
    { title: 'SOC Live Trend', data: socTrend, color: '#00E676', unit: '%' },
    { title: 'Temperature Live Trend', data: tempTrend, color: '#FFC107', unit: '°C' },
    { title: 'Voltage Live Trend', data: voltTrend, color: '#00BFFF', unit: 'V' },
    { title: 'Current Live Trend', data: currTrend, color: '#FF5252', unit: 'A' },
  ];

  const sessionTrend = history.map(h => ({
    date: format(new Date(h.chargingStartTime), 'MM/dd'),
    duration: Math.round(h.chargingDuration),
    energy: h.energyDelivered,
    soc: h.socAfter
  }));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
        <MdPsychology color="#00BFFF" size={24} />
        <div className="page-title" style={{ margin: 0 }}>AI Battery Analytics</div>
      </div>
      <div className="page-subtitle">Live ESP32 sensor data — real-time trends and battery health insights</div>

      {/* Prediction Cards */}
      <div className="grid-3 section">
        {predCards.map(card => (
          <div key={card.label} className="glass-card fade-in" style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${card.color}, transparent)` }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: `${card.color}18`, border: `1px solid ${card.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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

      {/* Live Trend Charts — real ESP32 data */}
      <div className="grid-2 section">
        {charts.map(chart => (
          <div key={chart.title} className="glass-card">
            <div className="card-title" style={{ marginBottom: 16 }}>
              {chart.title}
              {chart.data.length === 0 && <span style={{ fontSize: 11, color: '#FF5252', marginLeft: 8 }}>— waiting for ESP32...</span>}
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chart.data}>
                <defs>
                  <linearGradient id={`grad${chart.color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chart.color} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={chart.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" tick={{ fill: '#B0BEC5', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: '#B0BEC5', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="value" stroke={chart.color} strokeWidth={2}
                  fill={`url(#grad${chart.color.replace('#', '')})`} name={chart.unit} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ))}
      </div>

      {/* Real Charging Session Trend */}
      <div className="glass-card section">
        <div className="card-title" style={{ marginBottom: 16 }}>
          Charging Session Trend (Last 14 Real Sessions)
          {sessionTrend.length === 0 && <span style={{ fontSize: 11, color: '#FF5252', marginLeft: 8 }}>— no sessions yet</span>}
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={sessionTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fill: '#B0BEC5', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#B0BEC5', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="duration" stroke="#00BFFF" strokeWidth={2} dot={{ fill: '#00BFFF', r: 3 }} name="Duration (min)" />
            <Line type="monotone" dataKey="energy" stroke="#00E676" strokeWidth={2} dot={{ fill: '#00E676', r: 3 }} name="Energy (Wh)" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
