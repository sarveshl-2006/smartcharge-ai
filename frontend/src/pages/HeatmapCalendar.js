import { useState, useEffect } from 'react';
import { MdCalendarMonth, MdBolt } from 'react-icons/md';
import api from '../utils/api';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, subMonths, addMonths } from 'date-fns';

const getColor = (value, max, mode) => {
  if (value === 0) return 'rgba(255,255,255,0.04)';
  const i = value / max;
  const base = mode === 'sessions' ? [0, 191, 255] : [0, 230, 118];
  return `rgba(${base[0]},${base[1]},${base[2]},${0.15 + i * 0.85})`;
};

export default function HeatmapCalendar() {
  const [records, setRecords] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [mode, setMode] = useState('sessions');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/charging-history?filter=30days')
      .then(res => setRecords(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const firstDayOfWeek = startOfMonth(currentMonth).getDay();

  const dayMap = {};
  records.forEach(r => {
    const d = format(new Date(r.chargingStartTime), 'yyyy-MM-dd');
    if (!dayMap[d]) dayMap[d] = { sessions: 0, energy: 0, records: [] };
    dayMap[d].sessions++;
    dayMap[d].energy += r.energyDelivered || 0;
    dayMap[d].records.push(r);
  });

  const maxSessions = Math.max(1, ...Object.values(dayMap).map(d => d.sessions));
  const maxEnergy = Math.max(1, ...Object.values(dayMap).map(d => d.energy));
  const selectedData = selectedDay ? dayMap[format(selectedDay, 'yyyy-MM-dd')] : null;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
        <MdCalendarMonth color="#00BFFF" size={24} />
        <div className="page-title" style={{ margin: 0 }}>Charging Activity Heatmap</div>
      </div>
      <div className="page-subtitle">Visual calendar of daily charging sessions and energy delivered</div>

      <div className="grid-2 section" style={{ alignItems: 'start' }}>
        {/* Calendar */}
        <div className="glass-card">
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <button onClick={() => setCurrentMonth(m => subMonths(m, 1))} className="btn-outline" style={{ padding: '6px 14px', fontSize: 12 }}>← Prev</button>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>{format(currentMonth, 'MMMM yyyy')}</div>
            <button onClick={() => setCurrentMonth(m => addMonths(m, 1))} className="btn-outline" style={{ padding: '6px 14px', fontSize: 12 }}>Next →</button>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            {[{ key: 'sessions', label: 'Sessions', color: '#00BFFF' }, { key: 'energy', label: 'Energy (Wh)', color: '#00E676' }].map(m => (
              <button key={m.key} onClick={() => setMode(m.key)}
                className={mode === m.key ? 'btn-primary' : 'btn-outline'}
                style={{ flex: 1, padding: '6px', fontSize: 12 }}>{m.label}</button>
            ))}
          </div>

          {/* Weekday headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3, marginBottom: 6 }}>
            {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: 10, color: '#B0BEC5', fontWeight: 600, padding: '3px 0' }}>{d}</div>
            ))}
          </div>

          {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3 }}>
              {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`e${i}`} />)}
              {days.map(day => {
                const key = format(day, 'yyyy-MM-dd');
                const data = dayMap[key] || { sessions: 0, energy: 0 };
                const val = mode === 'sessions' ? data.sessions : data.energy;
                const max = mode === 'sessions' ? maxSessions : maxEnergy;
                const isSelected = selectedDay && isSameDay(day, selectedDay);
                return (
                  <div key={key} onClick={() => setSelectedDay(isSelected ? null : day)} style={{
                    aspectRatio: '1', borderRadius: 6, cursor: 'pointer',
                    background: getColor(val, max, mode),
                    border: isSelected ? '2px solid #00BFFF' : '1px solid rgba(255,255,255,0.04)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s ease'
                  }}>
                    <span style={{ fontSize: 11, color: val > 0 ? '#fff' : '#4a5568', fontWeight: val > 0 ? 600 : 400 }}>
                      {format(day, 'd')}
                    </span>
                    {val > 0 && <span style={{ fontSize: 8, color: mode === 'sessions' ? '#00BFFF' : '#00E676', fontFamily: 'JetBrains Mono' }}>
                      {mode === 'sessions' ? val : val.toFixed(0)}
                    </span>}
                  </div>
                );
              })}
            </div>
          )}

          {/* Legend */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 14, justifyContent: 'center' }}>
            <span style={{ fontSize: 10, color: '#B0BEC5' }}>Less</span>
            {[0.1, 0.3, 0.55, 0.75, 1].map((v, i) => (
              <div key={i} style={{ width: 14, height: 14, borderRadius: 3, background: getColor(v * (mode === 'sessions' ? maxSessions : maxEnergy), mode === 'sessions' ? maxSessions : maxEnergy, mode) }} />
            ))}
            <span style={{ fontSize: 10, color: '#B0BEC5' }}>More</span>
          </div>
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Day detail */}
          <div className="glass-card">
            <div className="card-title" style={{ marginBottom: 12 }}>
              {selectedDay ? `Sessions — ${format(selectedDay, 'MMMM d, yyyy')}` : 'Click a day to view sessions'}
            </div>
            {selectedData && selectedData.sessions > 0 ? (
              <div>
                <div className="grid-2" style={{ gap: 10, marginBottom: 12 }}>
                  {[
                    { label: 'Sessions', value: selectedData.sessions, color: '#00BFFF' },
                    { label: 'Energy (Wh)', value: selectedData.energy.toFixed(1), color: '#00E676' },
                  ].map(item => (
                    <div key={item.label} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 8, padding: '10px', textAlign: 'center' }}>
                      <div style={{ fontSize: 22, fontWeight: 700, color: item.color, fontFamily: 'JetBrains Mono' }}>{item.value}</div>
                      <div style={{ fontSize: 10, color: '#B0BEC5', textTransform: 'uppercase' }}>{item.label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ maxHeight: 180, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {selectedData.records.map((r, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: 'rgba(0,0,0,0.2)', borderRadius: 6 }}>
                      <div>
                        <div style={{ fontSize: 12, color: '#fff', fontFamily: 'JetBrains Mono' }}>
                          {format(new Date(r.chargingStartTime), 'HH:mm')} — {r.chargingEndTime ? format(new Date(r.chargingEndTime), 'HH:mm') : 'N/A'}
                        </div>
                        <div style={{ fontSize: 10, color: '#B0BEC5' }}>{r.energySource} · {r.chargingDuration} min</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 12, color: '#00E676', fontFamily: 'JetBrains Mono' }}>{r.energyDelivered} Wh</div>
                        <span className={`badge ${r.chargingStatus === 'Complete' ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: 9 }}>{r.chargingStatus}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '24px 0', color: '#4a5568' }}>
                <MdBolt size={32} style={{ marginBottom: 8 }} />
                <div style={{ fontSize: 12 }}>{selectedDay ? 'No sessions on this day' : 'Select a day from the calendar'}</div>
              </div>
            )}
          </div>

          {/* Monthly summary */}
          <div className="glass-card">
            <div className="card-title" style={{ marginBottom: 12 }}>Monthly Summary</div>
            {[
              { label: 'Total Sessions', value: records.length, color: '#00BFFF' },
              { label: 'Total Energy (Wh)', value: records.reduce((s, r) => s + (r.energyDelivered || 0), 0).toFixed(1), color: '#00E676' },
              { label: 'Active Days', value: Object.keys(dayMap).length, color: '#FFC107' },
              { label: 'Solar Sessions', value: records.filter(r => r.energySource === 'Solar').length, color: '#00E676' },
              { label: 'Grid Sessions', value: records.filter(r => r.energySource === 'Grid').length, color: '#00BFFF' },
              { label: 'Completed', value: records.filter(r => r.chargingStatus === 'Complete').length, color: '#00E676' },
            ].map(item => (
              <div key={item.label} className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: 12, color: '#B0BEC5' }}>{item.label}</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: item.color, fontFamily: 'JetBrains Mono' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
