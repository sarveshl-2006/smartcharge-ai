import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const getColor = (value, type) => {
  if (type === 'temp') {
    if (value > 45) return '#FF5252';
    if (value > 35) return '#FFC107';
    return '#00E676';
  }
  if (type === 'soc') {
    if (value < 20) return '#FF5252';
    if (value < 40) return '#FFC107';
    return '#00E676';
  }
  return '#00BFFF';
};

export default function Gauge({ value, max, label, unit, type = 'default' }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  const color = getColor(value, type);

  return (
    <div className="glass-card" style={{ textAlign: 'center', padding: '20px 16px' }}>
      <div style={{ width: 120, margin: '0 auto 12px' }}>
        <CircularProgressbar
          value={pct}
          text={`${value}${unit}`}
          styles={buildStyles({
            textSize: '16px',
            textColor: '#fff',
            pathColor: color,
            trailColor: 'rgba(255,255,255,0.06)',
            pathTransitionDuration: 1,
          })}
        />
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 1 }}>
        {label}
      </div>
      <div style={{ fontSize: 11, color, marginTop: 4 }}>
        {pct}% of {max}{unit}
      </div>
    </div>
  );
}
