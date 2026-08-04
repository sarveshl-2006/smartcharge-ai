import { useState, useEffect } from 'react';
import { MdPeople, MdAdd, MdEdit, MdDelete, MdCheck, MdClose } from 'react-icons/md';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const roleColors = { admin: '#FF5252', operator: '#FFC107', viewer: '#00BFFF' };
const roleBg = { admin: 'rgba(255,82,82,0.15)', operator: 'rgba(255,193,7,0.15)', viewer: 'rgba(0,191,255,0.15)' };

const emptyForm = { name: '', email: '', password: '', role: 'operator' };

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/users/${editId}`, { name: form.name, role: form.role, isActive: true });
        toast.success('User updated');
      } else {
        await api.post('/users', form);
        toast.success('User created');
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally { setSaving(false); }
  };

  const handleEdit = (user) => {
    setForm({ name: user.name, email: user.email, password: '', role: user.role });
    setEditId(user._id);
    setShowForm(true);
  };

  const handleToggleActive = async (user) => {
    try {
      await api.put(`/users/${user._id}`, { ...user, isActive: !user.isActive });
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch { toast.error('Failed to update user'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <MdPeople color="#00BFFF" size={24} />
          <div className="page-title" style={{ margin: 0 }}>User Management</div>
        </div>
        <button onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm); }}
          className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <MdAdd size={18} /> Add User
        </button>
      </div>
      <div className="page-subtitle">Manage operator access and roles</div>

      {/* Role legend */}
      <div className="glass-card section" style={{ padding: '12px 20px' }}>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#B0BEC5', fontWeight: 600 }}>Role Permissions:</span>
          {[
            { role: 'admin', desc: 'Full access — all pages, user management, settings' },
            { role: 'operator', desc: 'Can view all pages and change settings' },
            { role: 'viewer', desc: 'Read-only access to monitoring pages' },
          ].map(r => (
            <div key={r.role} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', background: roleBg[r.role], color: roleColors[r.role] }}>{r.role}</span>
              <span style={{ fontSize: 11, color: '#B0BEC5' }}>{r.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="glass-card section">
          <div className="flex-between" style={{ marginBottom: 16 }}>
            <div className="card-title" style={{ margin: 0 }}>{editId ? 'Edit User' : 'Create New User'}</div>
            <button onClick={() => { setShowForm(false); setEditId(null); }} style={{ background: 'none', border: 'none', color: '#B0BEC5', cursor: 'pointer' }}>
              <MdClose size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
              <div>
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required placeholder="John Doe" />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required placeholder="user@smartcharge.io" disabled={!!editId} />
              </div>
              {!editId && (
                <div>
                  <label className="form-label">Password</label>
                  <input className="form-input" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required placeholder="••••••••" />
                </div>
              )}
              <div>
                <label className="form-label">Role</label>
                <select className="form-input" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="admin">Admin</option>
                  <option value="operator">Operator</option>
                  <option value="viewer">Viewer</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MdCheck size={16} /> {saving ? 'Saving...' : editId ? 'Update User' : 'Create User'}
              </button>
              <button type="button" className="btn-outline" onClick={() => { setShowForm(false); setEditId(null); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Users Table */}
      <div className="glass-card" style={{ overflowX: 'auto', padding: 0 }}>
        {loading ? <div className="loading-wrap"><div className="spinner" /></div> : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 600, color: '#fff' }}>{u.name}</td>
                  <td style={{ color: '#B0BEC5' }}>{u.email}</td>
                  <td>
                    <span style={{ padding: '3px 10px', borderRadius: 4, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', background: roleBg[u.role], color: roleColors[u.role] }}>
                      {u.role}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ color: '#B0BEC5' }}>{u.lastLogin ? format(new Date(u.lastLogin), 'MM/dd HH:mm') : 'Never'}</td>
                  <td style={{ color: '#B0BEC5' }}>{format(new Date(u.createdAt), 'MM/dd/yyyy')}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => handleEdit(u)} style={{ background: 'rgba(0,191,255,0.1)', border: '1px solid rgba(0,191,255,0.2)', borderRadius: 6, padding: '4px 8px', color: '#00BFFF', cursor: 'pointer' }}>
                        <MdEdit size={14} />
                      </button>
                      <button onClick={() => handleToggleActive(u)} style={{ background: u.isActive ? 'rgba(255,193,7,0.1)' : 'rgba(0,230,118,0.1)', border: `1px solid ${u.isActive ? 'rgba(255,193,7,0.2)' : 'rgba(0,230,118,0.2)'}`, borderRadius: 6, padding: '4px 8px', color: u.isActive ? '#FFC107' : '#00E676', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => handleDelete(u._id)} style={{ background: 'rgba(255,82,82,0.1)', border: '1px solid rgba(255,82,82,0.2)', borderRadius: 6, padding: '4px 8px', color: '#FF5252', cursor: 'pointer' }}>
                        <MdDelete size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
