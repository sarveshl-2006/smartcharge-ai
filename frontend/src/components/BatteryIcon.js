export default function BatteryIcon({ soc = 0, charging = false }) {
  const color = soc < 20 ? '#FF5252' : soc < 40 ? '#FFC107' : '#00E676';
  const segments = 5;
  const filled = Math.round((soc / 100) * segments);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: 60, height: 110 }}>
        {/* Battery terminal */}
        <div style={{
          width: 24, height: 6, background: 'rgba(255,255,255,0.3)',
          borderRadius: '3px 3px 0 0', margin: '0 auto'
        }} />
        {/* Battery body */}
        <div style={{
          width: 60, height: 104, border: `2px solid ${color}`,
          borderRadius: 8, padding: 4, display: 'flex',
          flexDirection: 'column-reverse', gap: 3,
          boxShadow: `0 0 15px ${color}40`,
          background: 'rgba(0,0,0,0.3)'
        }}>
          {Array.from({ length: segments }).map((_, i) => (
            <div key={i} style={{
              flex: 1, borderRadius: 4,
              background: i < filled ? color : 'rgba(255,255,255,0.06)',
              transition: 'background 0.5s ease',
              boxShadow: i < filled ? `0 0 6px ${color}80` : 'none',
              animation: charging && i < filled ? 'pulse 1.5s infinite' : 'none'
            }} />
          ))}
        </div>
        {/* Charging bolt */}
        {charging && (
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: 22, color: '#FFC107',
            textShadow: '0 0 10px #FFC107',
            animation: 'pulse 1s infinite'
          }}>⚡</div>
        )}
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, color, fontFamily: 'JetBrains Mono, monospace' }}>
        {soc}%
      </div>
    </div>
  );
}
