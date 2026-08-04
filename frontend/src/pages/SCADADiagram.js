import { useSocket } from '../context/SocketContext';
import { MdSolarPower, MdBolt, MdEvStation, MdDirectionsBus, MdPower, MdBattery5Bar } from 'react-icons/md';

const Node = ({ x, y, icon: Icon, label, value, active, color, size = 56 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-size/2} y={-size/2} width={size} height={size} rx={12}
      fill={active ? `${color}20` : 'rgba(255,255,255,0.03)'}
      stroke={active ? color : 'rgba(255,255,255,0.1)'} strokeWidth={active ? 2 : 1} />
    {active && <rect x={-size/2} y={-size/2} width={size} height={size} rx={12}
      fill="none" stroke={color} strokeWidth={1} opacity={0.4}>
      <animate attributeName="opacity" values="0.4;0.1;0.4" dur="2s" repeatCount="indefinite" />
    </rect>}
    <foreignObject x={-12} y={-20} width={24} height={24}>
      <div xmlns="http://www.w3.org/1999/xhtml" style={{ display:'flex', alignItems:'center', justifyContent:'center' }}>
        <Icon size={20} color={active ? color : '#4a5568'} />
      </div>
    </foreignObject>
    <text x={0} y={10} textAnchor="middle" fill={active ? color : '#4a5568'} fontSize={9} fontWeight={600}>{label}</text>
    {value && <text x={0} y={22} textAnchor="middle" fill={active ? color : '#4a5568'} fontSize={8} fontFamily="JetBrains Mono, monospace">{value}</text>}
    {active && <circle cx={size/2 - 6} cy={-size/2 + 6} r={4} fill={color}>
      <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" />
    </circle>}
  </g>
);

const FlowLine = ({ x1, y1, x2, y2, active, color, vertical = false }) => {
  const mid = vertical ? `M${x1},${y1} L${x2},${y2}` : `M${x1},${y1} L${x2},${y2}`;
  return (
    <g>
      <path d={mid} stroke={active ? color : 'rgba(255,255,255,0.08)'} strokeWidth={active ? 2 : 1} fill="none" strokeDasharray={active ? '6,3' : 'none'}>
        {active && <animate attributeName="stroke-dashoffset" values="18;0" dur="1s" repeatCount="indefinite" />}
      </path>
      {active && <>
        <circle r={4} fill={color} opacity={0.8}>
          <animateMotion dur="1.5s" repeatCount="indefinite" path={mid} />
        </circle>
      </>}
    </g>
  );
};

const Meter = ({ x, y, label, value, unit, color }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-35} y={-20} width={70} height={40} rx={6} fill="rgba(0,0,0,0.4)" stroke={`${color}40`} strokeWidth={1} />
    <text x={0} y={-6} textAnchor="middle" fill="#B0BEC5" fontSize={8} textTransform="uppercase">{label}</text>
    <text x={0} y={10} textAnchor="middle" fill={color} fontSize={13} fontWeight={800} fontFamily="JetBrains Mono, monospace">{value}{unit}</text>
  </g>
);

export default function SCADADiagram() {
  const { liveData, connected } = useSocket();
  const b = liveData?.battery || {};
  const e = liveData?.energy || {};

  const solarActive = e.chargingSource === 'Solar';
  const gridActive = e.chargingSource === 'Grid' || e.gridStatus === 'ON';
  const relayOn = e.relayStatus === 'ON' || b.relayStatus === 'ON';
  const charging = b.chargingStatus === 'Charging';
  const solarColor = '#00E676';
  const gridColor = '#00BFFF';
  const activeColor = solarActive ? solarColor : gridColor;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <div className="page-title">SCADA Mimic Diagram</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 6, background: connected ? 'rgba(0,230,118,0.08)' : 'rgba(255,82,82,0.08)', border: `1px solid ${connected ? 'rgba(0,230,118,0.2)' : 'rgba(255,82,82,0.2)'}` }}>
          <div className={`status-dot ${connected ? 'green' : 'red'}`} />
          <span style={{ fontSize: 11, fontWeight: 600, color: connected ? '#00E676' : '#FF5252' }}>{connected ? 'LIVE' : 'OFFLINE'}</span>
        </div>
      </div>
      <div className="page-subtitle">Real-time animated system single-line diagram</div>

      <div className="glass-card section" style={{ padding: 0, overflow: 'hidden' }}>
        <svg width="100%" viewBox="0 0 800 520" style={{ display: 'block', background: 'rgba(0,0,0,0.2)' }}>
          {/* Grid lines */}
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 34} x2={800} y2={i * 34} stroke="rgba(0,191,255,0.03)" strokeWidth={1} />
          ))}
          {Array.from({ length: 24 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 34} y1={0} x2={i * 34} y2={520} stroke="rgba(0,191,255,0.03)" strokeWidth={1} />
          ))}

          {/* Title */}
          <text x={400} y={28} textAnchor="middle" fill="rgba(0,191,255,0.6)" fontSize={11} fontWeight={600} letterSpacing={2}>
            AI-BASED SMART WIRELESS CHARGING SYSTEM — BUS-001
          </text>

          {/* === SOLAR PANEL === */}
          <Node x={160} y={100} icon={MdSolarPower} label="Solar Panel" value={solarActive ? `${e.solarVoltage || 0}V` : 'OFF'} active={solarActive} color={solarColor} />
          <FlowLine x1={160} y1={128} x2={160} y2={185} active={solarActive} color={solarColor} vertical />

          {/* === GRID === */}
          <Node x={400} y={100} icon={MdBolt} label="Grid Power" value={gridActive ? 'ON' : 'OFF'} active={gridActive} color={gridColor} />
          <FlowLine x1={400} y1={128} x2={400} y2={185} active={gridActive} color={gridColor} vertical />

          {/* === SOLAR BATTERY === */}
          <Node x={160} y={220} icon={MdBattery5Bar} label="Solar Battery" value={`${e.solarBatteryPercentage || 0}%`} active={solarActive} color={solarColor} />
          <FlowLine x1={160} y1={248} x2={280} y2={300} active={solarActive} color={solarColor} />

          {/* === GRID LINE === */}
          <FlowLine x1={400} y1={185} x2={320} y2={300} active={gridActive} color={gridColor} />

          {/* === RELAY === */}
          <Node x={300} y={330} icon={MdPower} label="Main Relay" value={relayOn ? 'CLOSED' : 'OPEN'} active={relayOn} color={activeColor} size={60} />

          {/* Relay status box */}
          <rect x={240} y={370} width={120} height={22} rx={4} fill={relayOn ? 'rgba(0,230,118,0.15)' : 'rgba(255,82,82,0.15)'} stroke={relayOn ? 'rgba(0,230,118,0.3)' : 'rgba(255,82,82,0.3)'} strokeWidth={1} />
          <text x={300} y={385} textAnchor="middle" fill={relayOn ? '#00E676' : '#FF5252'} fontSize={9} fontWeight={700}>
            {relayOn ? '● RELAY CLOSED — POWER ON' : '○ RELAY OPEN — POWER OFF'}
          </text>

          <FlowLine x1={300} y1={360} x2={300} y2={415} active={relayOn} color={activeColor} vertical />

          {/* === WIRELESS CHARGING STATION === */}
          <Node x={300} y={445} icon={MdEvStation} label="WPT Station" value="Coil Active" active={relayOn} color={activeColor} size={64} />

          {/* Wireless signal arcs */}
          {relayOn && [1, 2, 3].map(i => (
            <ellipse key={i} cx={300} cy={445} rx={i * 18} ry={i * 8} fill="none" stroke={activeColor} strokeWidth={1} opacity={0.3 / i}>
              <animate attributeName="opacity" values={`${0.4 / i};0;${0.4 / i}`} dur={`${1 + i * 0.3}s`} repeatCount="indefinite" />
            </ellipse>
          ))}

          <FlowLine x1={300} y1={477} x2={560} y2={430} active={charging} color={activeColor} />

          {/* === ELECTRIC BUS === */}
          <Node x={600} y={400} icon={MdDirectionsBus} label="BUS-001" value={`SOC: ${b.soc || 0}%`} active={charging} color={activeColor} size={72} />

          {/* Bus battery bar */}
          <rect x={564} y={435} width={72} height={10} rx={3} fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
          <rect x={566} y={437} width={Math.max(2, (b.soc || 0) * 0.68)} height={6} rx={2}
            fill={b.soc < 20 ? '#FF5252' : b.soc < 40 ? '#FFC107' : '#00E676'} />

          {/* === METERS === */}
          <Meter x={620} y={100} label="Voltage" value={b.voltage || 0} unit="V" color="#00BFFF" />
          <Meter x={700} y={160} label="Current" value={b.current || 0} unit="A" color="#00BFFF" />
          <Meter x={620} y={220} label="Power" value={b.power || 0} unit="W" color="#FFC107" />
          <Meter x={700} y={280} label="Temp" value={b.temperature || 0} unit="°C" color={b.temperature > 45 ? '#FF5252' : '#FFC107'} />

          {/* === STATUS LEGEND === */}
          <rect x={20} y={440} width={200} height={70} rx={8} fill="rgba(0,0,0,0.4)" stroke="rgba(0,191,255,0.15)" strokeWidth={1} />
          <text x={30} y={458} fill="#B0BEC5" fontSize={9} fontWeight={600} letterSpacing={1}>SYSTEM LEGEND</text>
          {[
            { color: '#00E676', label: 'Active / Online' },
            { color: '#FFC107', label: 'Warning / Standby' },
            { color: '#FF5252', label: 'Fault / Offline' },
            { color: '#00BFFF', label: 'Grid / Communication' },
          ].map((item, i) => (
            <g key={i} transform={`translate(30, ${468 + i * 10})`}>
              <circle cx={4} cy={0} r={3} fill={item.color} />
              <text x={12} y={4} fill="#B0BEC5" fontSize={8}>{item.label}</text>
            </g>
          ))}

          {/* === CHARGING STATUS BANNER === */}
          <rect x={480} y={460} width={300} height={50} rx={8}
            fill={charging ? 'rgba(0,230,118,0.1)' : 'rgba(255,255,255,0.03)'}
            stroke={charging ? 'rgba(0,230,118,0.3)' : 'rgba(255,255,255,0.08)'} strokeWidth={1} />
          <text x={630} y={480} textAnchor="middle" fill={charging ? '#00E676' : '#B0BEC5'} fontSize={11} fontWeight={700}>
            {charging ? '⚡ WIRELESS CHARGING ACTIVE' : '○ CHARGING INACTIVE'}
          </text>
          <text x={630} y={498} textAnchor="middle" fill="#B0BEC5" fontSize={9}>
            Source: {e.chargingSource || 'N/A'} | Energy: {b.energyDelivered || 0} Wh | Remaining: {b.remainingChargingTime || 0} min
          </text>
        </svg>
      </div>

      {/* Live values strip */}
      <div className="grid-4 section">
        {[
          { label: 'Charging Status', value: b.chargingStatus || 'Idle', color: charging ? '#00E676' : '#B0BEC5' },
          { label: 'Energy Source', value: e.chargingSource || 'N/A', color: solarActive ? '#00E676' : '#00BFFF' },
          { label: 'Relay', value: relayOn ? 'CLOSED' : 'OPEN', color: relayOn ? '#00E676' : '#FF5252' },
          { label: 'System', value: b.systemStatus || 'Waiting', color: b.systemStatus === 'Active' ? '#00E676' : '#FFC107' },
        ].map(item => (
          <div key={item.label} className="glass-card" style={{ textAlign: 'center', padding: '12px 16px' }}>
            <div style={{ fontSize: 10, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{item.label}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: item.color, fontFamily: 'JetBrains Mono' }}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
