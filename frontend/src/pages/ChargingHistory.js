import { useState, useEffect } from 'react';
import { MdSearch, MdDownload, MdFilterList, MdPictureAsPdf } from 'react-icons/md';
import { generateChargingReport } from '../utils/pdfReport';
import api from '../utils/api';
import { format } from 'date-fns';

export default function ChargingHistory() {
  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState('30days');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/charging-history?filter=${filter}`);
        setRecords(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [filter]);

  const filtered = records.filter(r =>
    r.vehicleId?.toLowerCase().includes(search.toLowerCase()) ||
    r.energySource?.toLowerCase().includes(search.toLowerCase()) ||
    r.chargingStatus?.toLowerCase().includes(search.toLowerCase())
  );

  const exportCSV = () => {
    const headers = ['Date', 'Vehicle ID', 'Start Time', 'End Time', 'Duration (min)', 'Energy (Wh)', 'SOC Before', 'SOC After', 'Source', 'Status'];
    const rows = filtered.map(r => [
      format(new Date(r.chargingStartTime), 'yyyy-MM-dd'),
      r.vehicleId,
      format(new Date(r.chargingStartTime), 'HH:mm:ss'),
      r.chargingEndTime ? format(new Date(r.chargingEndTime), 'HH:mm:ss') : 'N/A',
      r.chargingDuration,
      r.energyDelivered,
      `${r.socBefore}%`,
      `${r.socAfter}%`,
      r.energySource,
      r.chargingStatus
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'charging_history.csv'; a.click();
  };

  const statusBadge = (status) => {
    const map = { Complete: 'badge-success', Interrupted: 'badge-warning', Fault: 'badge-danger' };
    return <span className={`badge ${map[status] || 'badge-primary'}`}>{status}</span>;
  };

  const sourceBadge = (source) => (
    <span className={`badge ${source === 'Solar' ? 'badge-success' : 'badge-primary'}`}>
      {source === 'Solar' ? '☀️' : '⚡'} {source}
    </span>
  );

  return (
    <div>
      <div className="page-title">Charging History</div>
      <div className="page-subtitle">Complete log of all charging sessions</div>

      {/* Controls */}
      <div className="glass-card section">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <MdSearch style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#B0BEC5' }} size={16} />
            <input className="form-input" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by vehicle, source, status..." style={{ paddingLeft: 36 }} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <MdFilterList color="#B0BEC5" size={18} style={{ alignSelf: 'center' }} />
            {[
              { key: 'today', label: 'Today' },
              { key: '7days', label: '7 Days' },
              { key: '30days', label: '30 Days' },
            ].map(f => (
              <button key={f.key} onClick={() => setFilter(f.key)}
                className={filter === f.key ? 'btn-primary' : 'btn-outline'}
                style={{ padding: '8px 16px', fontSize: 12 }}>
                {f.label}
              </button>
            ))}
          </div>
          <button onClick={exportCSV} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <MdDownload size={16} /> CSV
          </button>
          <button onClick={() => generateChargingReport(filtered, filter)} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <MdPictureAsPdf size={16} /> PDF Report
          </button>
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: '#B0BEC5' }}>
          Showing {filtered.length} records
        </div>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ overflowX: 'auto', padding: 0 }}>
        {loading ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Vehicle ID</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Duration</th>
                <th>Energy (Wh)</th>
                <th>SOC Before</th>
                <th>SOC After</th>
                <th>Source</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', color: '#B0BEC5', padding: 40 }}>No records found</td></tr>
              ) : filtered.map(r => (
                <tr key={r._id}>
                  <td>{format(new Date(r.chargingStartTime), 'MMM dd, yyyy')}</td>
                  <td style={{ color: '#00BFFF' }}>{r.vehicleId}</td>
                  <td>{format(new Date(r.chargingStartTime), 'HH:mm:ss')}</td>
                  <td>{r.chargingEndTime ? format(new Date(r.chargingEndTime), 'HH:mm:ss') : '—'}</td>
                  <td>{r.chargingDuration ? `${Math.floor(r.chargingDuration/60)}h ${r.chargingDuration%60}m` : '—'}</td>
                  <td style={{ color: '#FFC107' }}>{r.energyDelivered}</td>
                  <td>{r.socBefore}%</td>
                  <td style={{ color: '#00E676' }}>{r.socAfter}%</td>
                  <td>{sourceBadge(r.energySource)}</td>
                  <td>{statusBadge(r.chargingStatus)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
