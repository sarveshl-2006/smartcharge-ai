export default function StatusCard({ title, value, status, icon: Icon, unit = '' }) {
  const statusColor = status === 'Active' || status === 'ON' || status === 'Good' || status === 'Charging'
    ? '#00E676'
    : status === 'Waiting' || status === 'Fair'
    ? '#FFC107'
    : '#FF5252';

  return (
    <div className="glass-card fade-in" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, transparent, ${statusColor}, transparent)`
      }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="card-title">{title}</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#fff', fontFamily: 'JetBrains Mono, monospace' }}>
            {value}{unit}
          </div>
        </div>
        {Icon && (
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: `${statusColor}18`,
            border: `1px solid ${statusColor}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Icon size={20} color={statusColor} />
          </div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10 }}>
        <div className={`status-dot ${status === 'Active' || status === 'ON' || status === 'Good' || status === 'Charging' ? 'green' : status === 'Waiting' || status === 'Fair' ? 'orange' : 'red'}`} />
        <span style={{ fontSize: 11, color: statusColor, fontWeight: 600 }}>{status}</span>
      </div>
    </div>
  );
}
