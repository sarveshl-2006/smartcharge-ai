import { useState, useEffect } from 'react';
import { MdSave, MdSettings, MdDirectionsBus, MdBolt, MdThermostat, MdBatteryFull, MdPower } from 'react-icons/md';
import api from '../utils/api';
import toast from 'react-hot-toast';

const SettingRow = ({ icon: Icon, label, description, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(0,191,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Icon size={18} color="#00BFFF" />
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{label}</div>
      <div style={{ fontSize: 11, color: '#B0BEC5', marginTop: 2 }}>{description}</div>
    </div>
    <div style={{ minWidth: 180 }}>{children}</div>
  </div>
);

export default function Settings() {
  const [form, setForm] = useState({
    vehicleName: 'Electric Bus 001',
    chargingThreshold: 95,
    temperatureThreshold: 45,
    socThreshold: 20,
    relayAutoControl: true,
    theme: 'dark'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/settings').then(res => {
      if (res.data) setForm(res.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/settings', form);
      toast.success('Settings saved successfully');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
        <MdSettings color="#00BFFF" size={24} />
        <div className="page-title" style={{ margin: 0 }}>Settings</div>
      </div>
      <div className="page-subtitle">Configure system parameters and thresholds</div>

      <div className="grid-2 section" style={{ alignItems: 'start' }}>
        {/* Vehicle Settings */}
        <div className="glass-card">
          <div className="card-title" style={{ marginBottom: 4 }}>Vehicle Configuration</div>
          <SettingRow icon={MdDirectionsBus} label="Vehicle Name" description="Display name for the electric bus">
            <input className="form-input" value={form.vehicleName}
              onChange={e => set('vehicleName', e.target.value)} />
          </SettingRow>
          <SettingRow icon={MdBolt} label="Charging Threshold" description="Stop charging at this SOC level (%)">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input type="range" min={50} max={100} value={form.chargingThreshold}
                onChange={e => set('chargingThreshold', Number(e.target.value))}
                style={{ flex: 1, accentColor: '#00BFFF' }} />
              <span style={{ fontSize: 14, fontWeight: 700, color: '#00BFFF', minWidth: 36, fontFamily: 'JetBrains Mono, monospace' }}>
                {form.chargingThreshold}%
              </span>
            </div>
          </SettingRow>
          <SettingRow icon={MdBatteryFull} label="SOC Alert Threshold" description="Alert when SOC drops below this level (%)">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input type="range" min={5} max={50} value={form.socThreshold}
                onChange={e => set('socThreshold', Number(e.target.value))}
                style={{ flex: 1, accentColor: '#FF5252' }} />
              <span style={{ fontSize: 14, fontWeight: 700, color: '#FF5252', minWidth: 36, fontFamily: 'JetBrains Mono, monospace' }}>
                {form.socThreshold}%
              </span>
            </div>
          </SettingRow>
        </div>

        {/* System Settings */}
        <div className="glass-card">
          <div className="card-title" style={{ marginBottom: 4 }}>System Configuration</div>
          <SettingRow icon={MdThermostat} label="Temperature Threshold" description="Alert when temperature exceeds this value (°C)">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input type="range" min={30} max={70} value={form.temperatureThreshold}
                onChange={e => set('temperatureThreshold', Number(e.target.value))}
                style={{ flex: 1, accentColor: '#FFC107' }} />
              <span style={{ fontSize: 14, fontWeight: 700, color: '#FFC107', minWidth: 42, fontFamily: 'JetBrains Mono, monospace' }}>
                {form.temperatureThreshold}°C
              </span>
            </div>
          </SettingRow>
          <SettingRow icon={MdPower} label="Relay Auto Control" description="Automatically control relay based on charging status">
            <button onClick={() => set('relayAutoControl', !form.relayAutoControl)} style={{
              width: 52, height: 28, borderRadius: 14, border: 'none', cursor: 'pointer',
              background: form.relayAutoControl ? '#00E676' : 'rgba(255,255,255,0.1)',
              position: 'relative', transition: 'background 0.3s ease'
            }}>
              <div style={{
                width: 22, height: 22, borderRadius: '50%', background: '#fff',
                position: 'absolute', top: 3,
                left: form.relayAutoControl ? 27 : 3,
                transition: 'left 0.3s ease',
                boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
              }} />
            </button>
          </SettingRow>
          <SettingRow icon={MdSettings} label="Theme" description="Dashboard color theme">
            <select className="form-input" value={form.theme} onChange={e => set('theme', e.target.value)}
              style={{ width: '100%' }}>
              <option value="dark">Dark (Default)</option>
              <option value="dark-blue">Dark Blue</option>
            </select>
          </SettingRow>
        </div>
      </div>

      {/* Current Values Preview */}
      <div className="glass-card section">
        <div className="card-title" style={{ marginBottom: 14 }}>Current Configuration Summary</div>
        <div className="grid-4">
          {[
            { label: 'Vehicle Name', value: form.vehicleName, color: '#00BFFF' },
            { label: 'Charge Threshold', value: `${form.chargingThreshold}%`, color: '#00E676' },
            { label: 'Temp Threshold', value: `${form.temperatureThreshold}°C`, color: '#FFC107' },
            { label: 'SOC Alert', value: `${form.socThreshold}%`, color: '#FF5252' },
          ].map(item => (
            <div key={item.label} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: '12px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: 10, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{item.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: item.color, fontFamily: 'JetBrains Mono, monospace' }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={handleSave} className="btn-primary" disabled={saving}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 28px', fontSize: 14 }}>
          <MdSave size={18} />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
