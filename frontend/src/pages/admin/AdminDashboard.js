import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data)).catch(() => {});
    api.get('/admin/users').then(r => setUsers(r.data)).catch(() => {});
    api.get('/admin/jobs').then(r => setJobs(r.data)).catch(() => {});
  }, []);

  const toggleUser = async (id) => {
    try {
      const { data } = await api.put(`/admin/users/${id}/toggle-active`);
      setUsers(users.map(u => u.id === id ? data : u));
    } catch { alert('Failed'); }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await api.delete(`/admin/jobs/${id}`);
      setJobs(jobs.filter(j => j.id !== id));
    } catch { alert('Failed'); }
  };

  const StatCard = ({ label, value, color }) => (
    <div style={{ ...styles.statCard, borderTop: `4px solid ${color}` }}>
      <p style={styles.statValue}>{value}</p>
      <p style={styles.statLabel}>{label}</p>
    </div>
  );

  return (
    <div style={styles.page}>
      <div style={styles.sidebar}>
        <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
        <p style={styles.userName}>{user?.name}</p>
        <p style={styles.userRole}>Admin</p>
        <nav style={styles.nav}>
          {[['overview', '📊 Overview'], ['users', '👥 Users'], ['jobs', '💼 Jobs']].map(([t, label]) => (
            <button key={t} style={{ ...styles.navBtn, ...(tab === t ? styles.navBtnActive : {}) }}
              onClick={() => setTab(t)}>{label}</button>
          ))}
        </nav>
      </div>

      <div style={styles.main}>
        {tab === 'overview' && (
          <div>
            <h2 style={styles.heading}>Platform Overview</h2>
            <div style={styles.statsGrid}>
              <StatCard label="Total Users" value={stats.totalUsers || 0} color="#4f46e5" />
              <StatCard label="Employers" value={stats.employers || 0} color="#e94560" />
              <StatCard label="Job Seekers" value={stats.seekers || 0} color="#22c55e" />
              <StatCard label="Total Jobs" value={stats.totalJobs || 0} color="#f59e0b" />
              <StatCard label="Active Jobs" value={stats.activeJobs || 0} color="#06b6d4" />
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div>
            <h2 style={styles.heading}>All Users ({users.length})</h2>
            <div style={styles.table}>
              <div style={styles.tableHeader}>
                <span>Name</span><span>Email</span><span>Role</span><span>Status</span><span>Action</span>
              </div>
              {users.map(u => (
                <div key={u.id} style={styles.tableRow}>
                  <span style={{ fontWeight: 600 }}>{u.name}</span>
                  <span style={{ color: '#666', fontSize: 13 }}>{u.email}</span>
                  <span style={{ ...styles.roleBadge, background: u.role === 'ADMIN' ? '#fef3c7' : u.role === 'EMPLOYER' ? '#ede9fe' : '#dcfce7', color: u.role === 'ADMIN' ? '#92400e' : u.role === 'EMPLOYER' ? '#5b21b6' : '#166534' }}>
                    {u.role}
                  </span>
                  <span style={{ color: u.active ? '#22c55e' : '#ef4444', fontWeight: 600, fontSize: 13 }}>
                    {u.active ? 'Active' : 'Inactive'}
                  </span>
                  {u.role !== 'ADMIN' && (
                    <button style={{ ...styles.actionBtn, color: u.active ? '#ef4444' : '#22c55e' }}
                      onClick={() => toggleUser(u.id)}>
                      {u.active ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'jobs' && (
          <div>
            <h2 style={styles.heading}>All Jobs ({jobs.length})</h2>
            <div style={styles.list}>
              {jobs.map(job => (
                <div key={job.id} style={styles.card}>
                  <div style={styles.cardTop}>
                    <div>
                      <h3 style={styles.jobTitle}>{job.title}</h3>
                      <p style={styles.meta}>by {job.employer?.name} • {job.location || 'Remote'} • {job.jobType?.replace('_', ' ')}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <span style={{ ...styles.statusBadge, background: job.status === 'ACTIVE' ? '#dcfce7' : '#fee2e2', color: job.status === 'ACTIVE' ? '#16a34a' : '#dc2626' }}>
                        {job.status}
                      </span>
                      <button style={{ ...styles.actionBtn, color: '#ef4444' }} onClick={() => deleteJob(job.id)}>Delete</button>
                    </div>
                  </div>
                  <p style={{ color: '#888', fontSize: 13 }}>Posted {new Date(job.postedAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', minHeight: '100vh', background: '#f8faff' },
  sidebar: { width: 240, background: '#1a1a2e', padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' },
  avatar: { width: 64, height: 64, borderRadius: '50%', background: '#e94560', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 700, marginBottom: 12 },
  userName: { color: '#fff', fontWeight: 600, margin: '0 0 4px', textAlign: 'center' },
  userRole: { color: '#aaa', fontSize: 13, margin: '0 0 24px' },
  nav: { width: '100%', display: 'flex', flexDirection: 'column', gap: 8 },
  navBtn: { background: 'transparent', border: 'none', color: '#ccc', padding: '10px 14px', borderRadius: 8, cursor: 'pointer', textAlign: 'left', fontSize: 14 },
  navBtnActive: { background: '#e94560', color: '#fff' },
  main: { flex: 1, padding: 32 },
  heading: { fontSize: 22, color: '#1a1a2e', marginBottom: 24 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 },
  statCard: { background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.07)', textAlign: 'center' },
  statValue: { fontSize: 36, fontWeight: 700, color: '#1a1a2e', margin: '0 0 6px' },
  statLabel: { color: '#888', fontSize: 14, margin: 0 },
  table: { background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
  tableHeader: { display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1fr 1fr', padding: '12px 20px', background: '#f8faff', fontWeight: 600, fontSize: 13, color: '#555', gap: 10 },
  tableRow: { display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1fr 1fr', padding: '14px 20px', borderTop: '1px solid #f0f0f0', alignItems: 'center', gap: 10, fontSize: 14 },
  roleBadge: { padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, display: 'inline-block' },
  actionBtn: { background: 'transparent', border: '1px solid currentColor', padding: '5px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600 },
  list: { display: 'flex', flexDirection: 'column', gap: 14 },
  card: { background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  jobTitle: { margin: '0 0 4px', fontSize: 16, color: '#1a1a2e' },
  meta: { color: '#666', fontSize: 13, margin: 0 },
  statusBadge: { padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }
};
