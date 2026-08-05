import { useState, useEffect } from 'react';
import { MdDirectionsBus, MdBolt, MdSolarPower, MdFavorite, MdPower, MdCheckCircle, MdTimer } from 'react-icons/md';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../utils/api';
import { useSocket } from '../context/SocketContext';
import StatusCard from '../components/StatusCard';
import BatteryIcon from '../components/BatteryIcon';
import Gauge from '../components/Gauge';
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

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const { liveData } = useSocket();

  // Use WebSocket live data
  useEffect(() => {
    if (liveData) {
      setData(liveData);
      setLoading(false);
    }
  }, [liveData]);

  // Initial load + history (REST once)
  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const [summaryRes, histRes] = await Promise.all([
          api.get('/dashboard/summary'),
          api.get('/charging-history?filter=7days')
        ]);
        setData(summaryRes.data);
        const chartData = histRes.data.slice(0, 10).reverse().map(h => ({
          time: format(new Date(h.chargingStartTime), 'MM/dd'),
          soc: h.socAfter,
          energy: h.energyDelivered,
        }));
        setHistory(chartData);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchInitial();
  }, []);

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  const b = data?.battery || {};
  const e = data?.energy || {};
  const hasRealData = !!data?.battery;

  const statusCards = [
    { title: 'Vehicle ID', value: b.vehicleId || 'BUS-001', status: 'Active', icon: MdDirectionsBus },
    { title: 'Charging Status', value: b.chargingStatus || 'Idle', status: b.chargingStatus || 'Waiting', icon: MdBolt },
    { title: 'Energy Source', value: e.chargingSource || 'Solar', status: 'Active', icon: MdSolarPower },
    { title: 'Battery Health', value: b.batteryHealth || 'Good', status: b.batteryHealth || 'Good', icon: MdFavorite },
    { title: 'Relay Status', value: b.relayStatus || 'OFF', status: b.relayStatus === 'ON' ? 'Active' : 'Waiting', icon: MdPower },
    { title: 'System Status', value: b.systemStatus || 'Waiting', status: b.systemStatus || 'Waiting', icon: MdCheckCircle },
  ];

  const chargingPct = b.soc || 0;
  const startTime = b.chargingStartTime ? format(new Date(b.chargingStartTime), 'HH:mm:ss') : '--:--:--';
  const endTime = b.chargingEndTime ? format(new Date(b.chargingEndTime), 'HH:mm:ss') : 'In Progress';
  const duration = b.chargingDuration ? `${Math.floor(b.chargingDuration / 60)}h ${b.chargingDuration % 60}m` : '--';

  return (
    <div>
      {/* ESP32 Connection Banner */}
      {!hasRealData ? (
        <div style={{
          background: 'rgba(255,82,82,0.08)', border: '1px solid rgba(255,82,82,0.3)',
          borderRadius: 12, padding: '14px 20px', marginBottom: 16,
          display: 'flex', alignItems: 'center', gap: 12
        }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#FF5252', flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#FF5252' }}>⚠️ ESP32 Not Connected — No Real Data</div>
            <div style={{ fontSize: 11, color: '#B0BEC5', marginTop: 2 }}>
              MAC: <span style={{ color: '#00BFFF', fontFamily: 'JetBrains Mono' }}>00:70:07:25:52:C4</span> &nbsp;|&nbsp;
              Flash firmware → connect to <span style={{ color: '#FFC107' }}>IOT</span> WiFi → POST to <span style={{ color: '#00BFFF', fontFamily: 'JetBrains Mono' }}>10.65.95.250:8888</span>
            </div>
          </div>
        </div>
      ) : (
        <div style={{
          background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.3)',
          borderRadius: 12, padding: '14px 20px', marginBottom: 16,
          display: 'flex', alignItems: 'center', gap: 12
        }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#00E676', flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#00E676' }}>✅ ESP32 Live — Real Sensor Data Active</div>
            <div style={{ fontSize: 11, color: '#B0BEC5', marginTop: 2 }}>
              MAC: <span style={{ color: '#00BFFF', fontFamily: 'JetBrains Mono' }}>00:70:07:25:52:C4</span> &nbsp;|&nbsp;
              Last update: <span style={{ color: '#00E676', fontFamily: 'JetBrains Mono' }}>{b.updatedAt ? new Date(b.updatedAt).toLocaleTimeString() : '--'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Hero */}
      <div className="section" style={{
        background: 'linear-gradient(135deg, rgba(0,191,255,0.08), rgba(0,128,255,0.04))',
        border: '1px solid rgba(0,191,255,0.12)', borderRadius: 16, padding: '24px 28px',
        position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position:'absolute', right:20, top:'50%', transform:'translateY(-50%)', opacity:0.04, fontSize:120 }}>⚡</div>
        <div style={{ fontSize: 11, color: '#00BFFF', fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 6 }}>
          Real-Time Monitoring Dashboard
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 6 }}>
          AI-Based Smart Wireless Charging System
        </h1>
        <p style={{ fontSize: 13, color: '#B0BEC5' }}>
          Electric Bus Charging Station — Live Monitoring & Analytics
        </p>
        <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
          {[
            { label: 'SOC', value: `${b.soc || 0}%`, color: '#00E676' },
            { label: 'Power', value: `${b.power || 0}W`, color: '#00BFFF' },
            { label: 'Temp', value: `${b.temperature || 0}°C`, color: '#FFC107' },
            { label: 'SOH', value: `${b.soh || 0}%`, color: '#00E676' },
          ].map(item => (
            <div key={item.label} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 8, padding: '8px 16px', border: `1px solid ${item.color}20` }}>
              <div style={{ fontSize: 10, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 1 }}>{item.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: item.color, fontFamily: 'JetBrains Mono, monospace' }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Status Cards */}
      <div className="section">
        <div className="page-subtitle">Quick Status Overview</div>
        <div className="grid-6">
          {statusCards.map(card => <StatusCard key={card.title} {...card} />)}
        </div>
      </div>

      {/* Live Battery + Gauges */}
      <div className="section grid-2" style={{ alignItems: 'start' }}>
        {/* Battery Card */}
        <div className="glass-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:'linear-gradient(90deg, transparent, #00E676, transparent)' }} />
          <div className="flex-between" style={{ marginBottom: 20 }}>
            <div>
              <div className="card-title">Live Battery Monitor</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{b.vehicleId || 'BUS-001'}</div>
            </div>
            <BatteryIcon soc={b.soc || 0} charging={b.chargingStatus === 'Charging'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { label: 'Voltage', value: b.voltage, unit: 'V', color: '#00BFFF' },
              { label: 'Current', value: b.current, unit: 'A', color: '#00BFFF' },
              { label: 'Power', value: b.power, unit: 'W', color: '#FFC107' },
              { label: 'Temperature', value: b.temperature, unit: '°C', color: b.temperature > 45 ? '#FF5252' : '#FFC107' },
              { label: 'SOC', value: `${b.soc}`, unit: '%', color: '#00E676' },
              { label: 'SOH', value: `${b.soh}`, unit: '%', color: '#00E676' },
            ].map(item => (
              <div key={item.label} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: '10px 14px' }}>
                <div style={{ fontSize: 10, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: item.color, fontFamily: 'JetBrains Mono, monospace' }}>
                  {item.value ?? '--'}<span style={{ fontSize: 12, color: '#B0BEC5', marginLeft: 2 }}>{item.unit}</span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 16, padding: '12px 14px', background: 'rgba(0,0,0,0.2)', borderRadius: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'Start Time', value: startTime },
                { label: 'End Time', value: endTime },
                { label: 'Duration', value: duration },
                { label: 'Energy Delivered', value: `${b.energyDelivered || 0} Wh` },
                { label: 'Remaining Time', value: `${b.remainingChargingTime || 0} min` },
                { label: 'Charging Mode', value: e.chargingSource || 'Solar' },
              ].map(item => (
                <div key={item.label}>
                  <div style={{ fontSize: 10, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 0.5 }}>{item.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', fontFamily: 'JetBrains Mono, monospace' }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Gauges + Progress */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="grid-2">
            <Gauge value={b.soc || 0} max={100} label="SOC" unit="%" type="soc" />
            <Gauge value={b.temperature || 0} max={60} label="Temperature" unit="°C" type="temp" />
            <Gauge value={b.voltage || 0} max={60} label="Voltage" unit="V" />
            <Gauge value={b.current || 0} max={30} label="Current" unit="A" />
          </div>

          {/* Charging Progress */}
          <div className="glass-card">
            <div className="card-title" style={{ marginBottom: 16 }}>Charging Progress</div>
            <div style={{ marginBottom: 12 }}>
              <div className="flex-between" style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: '#B0BEC5' }}>Battery Level</span>
                <span style={{ fontSize: 16, fontWeight: 700, color: '#00E676', fontFamily: 'JetBrains Mono, monospace' }}>{chargingPct}%</span>
              </div>
              <div className="progress-bar-wrap">
                <div className="progress-bar-fill" style={{
                  width: `${chargingPct}%`,
                  background: chargingPct < 20 ? '#FF5252' : chargingPct < 40 ? '#FFC107' : 'linear-gradient(90deg, #00BFFF, #00E676)'
                }} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
              <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 8, padding: '8px 12px' }}>
                <div style={{ fontSize: 10, color: '#B0BEC5', textTransform: 'uppercase' }}>Started</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', fontFamily: 'JetBrains Mono, monospace' }}>{startTime}</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 8, padding: '8px 12px' }}>
                <div style={{ fontSize: 10, color: '#B0BEC5', textTransform: 'uppercase' }}>Est. Completion</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#FFC107', fontFamily: 'JetBrains Mono, monospace' }}>
                  {b.remainingChargingTime ? `${b.remainingChargingTime} min` : 'N/A'}
                </div>
              </div>
            </div>
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MdTimer color="#00BFFF" size={16} />
              <span style={{ fontSize: 12, color: '#B0BEC5' }}>Mode: </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#00BFFF' }}>{e.chargingSource || 'Solar'} Wireless Charging</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="section grid-2">
        <div className="glass-card">
          <div className="card-title" style={{ marginBottom: 16 }}>SOC Trend (Last 10 Sessions)</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fill: '#B0BEC5', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#B0BEC5', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="soc" stroke="#00E676" strokeWidth={2} dot={false} name="SOC %" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card">
          <div className="card-title" style={{ marginBottom: 16 }}>Energy Delivered (Wh)</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fill: '#B0BEC5', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#B0BEC5', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="energy" stroke="#00BFFF" strokeWidth={2} dot={false} name="Energy Wh" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
