import { useState, useEffect } from 'react';
import { MdSecurity, MdRefresh, MdDeleteSweep, MdSearch } from 'react-icons/md';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const actionColors = {
  LOGIN: '#00E676', LOGIN_2FA: '#00E676', LOGOUT: '#B0BEC5',
  ENABLE_2FA: '#00BFFF', DISABLE_2FA: '#FFC107',
  CREATE: '#00BFFF', UPDATE: '#FFC107', DELETE: '#FF5252',
  SETTINGS_UPDATE: '#FFC107', DEFAULT: '#B0BEC5'
};

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 50 });
      if (search) params.append('action', search);
      const res = await api.get(`/audit?${params}`);
      setLogs(res.data.logs);
      setTotal(res.data.total);
    } catch (err) { toast.error('Failed to load audit logs'); }
    finally { setLoading(false); }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchLogs(); }, [page, search]);

  const clearOld = async () => {
    if (!window.confirm('Clear logs older than 30 days?')) return;
    try {
      await api.delete('/audit/clear');
      toast.success('Old logs cleared');
      fetchLogs();
    } catch { toast.error('Failed to clear logs'); }
  };

  const roleColors = { admin: '#FF5252', operator: '#FFC107', viewer: '#00BFFF', system: '#B0BEC5' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <MdSecurity color="#00BFFF" size={24} />
          <div className="page-title" style={{ margin: 0 }}>Audit Log</div>
          <span style={{ background: 'rgba(0,191,255,0.1)', border: '1px solid rgba(0,191,255,0.2)', borderRadius: 12, padding: '2px 10px', fontSize: 11, color: '#00BFFF', fontWeight: 600 }}>
            {total} records
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={fetchLogs} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <MdRefresh size={16} /> Refresh
          </button>
          <button onClick={clearOld} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#FF5252', borderColor: 'rgba(255,82,82,0.3)' }}>
            <MdDeleteSweep size={16} /> Clear Old
          </button>
        </div>
      </div>
      <div className="page-subtitle">Complete record of all user actions and system events</div>

      {/* Search */}
      <div className="glass-card section" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <MdSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#B0BEC5' }} size={16} />
            <input className="form-input" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by action (LOGIN, UPDATE, DELETE...)" style={{ paddingLeft: 36 }}
              onKeyDown={e => e.key === 'Enter' && fetchLogs()} />
          </div>
          <button onClick={fetchLogs} className="btn-primary" style={{ padding: '10px 20px', fontSize: 13 }}>Search</button>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ overflowX: 'auto', padding: 0 }}>
        {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Role</th>
                <th>Action</th>
                <th>Resource</th>
                <th>Details</th>
                <th>IP Address</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: '#B0BEC5', padding: 40 }}>No audit logs found</td></tr>
              ) : logs.map(log => (
                <tr key={log._id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{format(new Date(log.createdAt), 'MM/dd HH:mm:ss')}</td>
                  <td style={{ color: '#fff', fontWeight: 600 }}>{log.userName || 'System'}</td>
                  <td>
                    <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', padding: '2px 6px', borderRadius: 4, color: roleColors[log.userRole] || '#B0BEC5', background: `${roleColors[log.userRole] || '#B0BEC5'}18` }}>
                      {log.userRole}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: 11, fontWeight: 700, color: actionColors[log.action] || actionColors.DEFAULT, fontFamily: 'JetBrains Mono' }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ color: '#00BFFF' }}>{log.resource}</td>
                  <td style={{ color: '#B0BEC5', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11 }}>
                    {log.details || '—'}
                  </td>
                  <td style={{ color: '#B0BEC5', fontSize: 11 }}>{log.ipAddress || '—'}</td>
                  <td>
                    <span className={`badge ${log.status === 'Success' ? 'badge-success' : 'badge-danger'}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {total > 50 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} className="btn-outline" disabled={page === 1} style={{ padding: '6px 16px', fontSize: 12 }}>← Prev</button>
          <span style={{ padding: '6px 16px', fontSize: 12, color: '#B0BEC5' }}>Page {page} of {Math.ceil(total / 50)}</span>
          <button onClick={() => setPage(p => p + 1)} className="btn-outline" disabled={page >= Math.ceil(total / 50)} style={{ padding: '6px 16px', fontSize: 12 }}>Next →</button>
        </div>
      )}
    </div>
  );
}
