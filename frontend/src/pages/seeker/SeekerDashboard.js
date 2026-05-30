import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import MatchScoreBadge from '../../components/MatchScoreBadge';

export default function SeekerDashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [, setProfile] = useState(null);
  const [tab, setTab] = useState('applications');
  const [profileForm, setProfileForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/seeker/applications').then(r => setApplications(r.data)).catch(() => {});
    api.get('/seeker/profile').then(r => {
      setProfile(r.data);
      setProfileForm(r.data);
    }).catch(() => {});
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/seeker/profile', profileForm);
      setProfile(data);
      alert('Profile saved!');
    } catch { alert('Failed to save'); } finally { setSaving(false); }
  };

  const statusColor = { PENDING: '#f59e0b', REVIEWED: '#3b82f6', SHORTLISTED: '#8b5cf6', REJECTED: '#ef4444', HIRED: '#22c55e' };

  return (
    <div style={styles.page}>
      <div style={styles.sidebar}>
        <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
        <p style={styles.userName}>{user?.name}</p>
        <p style={styles.userRole}>Job Seeker</p>
        <nav style={styles.nav}>
          {['applications', 'profile'].map(t => (
            <button key={t} style={{ ...styles.navBtn, ...(tab === t ? styles.navBtnActive : {}) }}
              onClick={() => setTab(t)}>
              {t === 'applications' ? '📋 My Applications' : '👤 My Profile'}
            </button>
          ))}
          <Link to="/jobs" style={styles.navLink}>🔍 Browse Jobs</Link>
        </nav>
      </div>

      <div style={styles.main}>
        {tab === 'applications' && (
          <div>
            <h2 style={styles.heading}>My Applications ({applications.length})</h2>
            {applications.length === 0 ? (
              <div style={styles.empty}>
                <p>No applications yet.</p>
                <Link to="/jobs" style={styles.browseBtn}>Browse Jobs</Link>
              </div>
            ) : (
              <div style={styles.list}>
                {applications.map(app => (
                  <div key={app.id} style={styles.card}>
                    <div style={styles.cardTop}>
                      <div>
                        <h3 style={styles.jobTitle}>{app.job?.title}</h3>
                        <p style={styles.company}>{app.job?.employer?.name}</p>
                        <p style={styles.location}>📍 {app.job?.location || 'Remote'}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ ...styles.statusBadge, background: statusColor[app.status] + '20', color: statusColor[app.status] }}>
                          {app.status}
                        </span>
                        {app.matchScore !== null && (
                          <div style={{ marginTop: 10 }}>
                            <MatchScoreBadge score={app.matchScore} />
                          </div>
                        )}
                      </div>
                    </div>
                    {app.employerNote && (
                      <p style={styles.note}>💬 Employer note: {app.employerNote}</p>
                    )}
                    <p style={styles.date}>Applied on {new Date(app.appliedAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <div>
            <h2 style={styles.heading}>My Profile</h2>
            <form onSubmit={saveProfile} style={styles.form}>
              <label style={styles.label}>Headline</label>
              <input style={styles.input} placeholder="e.g. Full Stack Developer" value={profileForm.headline || ''}
                onChange={e => setProfileForm({ ...profileForm, headline: e.target.value })} />

              <label style={styles.label}>Skills (comma-separated)</label>
              <input style={styles.input} placeholder="e.g. Java,Spring Boot,React,MySQL" value={profileForm.skills || ''}
                onChange={e => setProfileForm({ ...profileForm, skills: e.target.value })} />

              <label style={styles.label}>Summary</label>
              <textarea style={styles.textarea} rows={4} placeholder="Tell employers about yourself..."
                value={profileForm.summary || ''} onChange={e => setProfileForm({ ...profileForm, summary: e.target.value })} />

              <label style={styles.label}>Current Job Title</label>
              <input style={styles.input} placeholder="e.g. Software Engineer" value={profileForm.currentJobTitle || ''}
                onChange={e => setProfileForm({ ...profileForm, currentJobTitle: e.target.value })} />

              <label style={styles.label}>Experience (years)</label>
              <input style={styles.input} type="number" min={0} value={profileForm.experienceYears || ''}
                onChange={e => setProfileForm({ ...profileForm, experienceYears: parseInt(e.target.value) })} />

              <label style={styles.label}>Education</label>
              <input style={styles.input} placeholder="e.g. B.Tech Computer Science" value={profileForm.education || ''}
                onChange={e => setProfileForm({ ...profileForm, education: e.target.value })} />

              <label style={styles.label}>Location</label>
              <input style={styles.input} placeholder="e.g. Bangalore, India" value={profileForm.location || ''}
                onChange={e => setProfileForm({ ...profileForm, location: e.target.value })} />

              <label style={styles.label}>Resume URL</label>
              <input style={styles.input} placeholder="Link to your resume (Google Drive, etc.)" value={profileForm.resumeUrl || ''}
                onChange={e => setProfileForm({ ...profileForm, resumeUrl: e.target.value })} />

              <button style={styles.saveBtn} type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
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
  navLink: { color: '#ccc', padding: '10px 14px', borderRadius: 8, textDecoration: 'none', fontSize: 14 },
  main: { flex: 1, padding: 32 },
  heading: { fontSize: 22, color: '#1a1a2e', marginBottom: 20 },
  list: { display: 'flex', flexDirection: 'column', gap: 16 },
  card: { background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  jobTitle: { margin: '0 0 4px', fontSize: 17, color: '#1a1a2e' },
  company: { color: '#e94560', fontWeight: 600, fontSize: 14, margin: '0 0 4px' },
  location: { color: '#666', fontSize: 13 },
  statusBadge: { padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  note: { color: '#555', fontSize: 13, background: '#f9f9f9', padding: '8px 12px', borderRadius: 6, marginTop: 8 },
  date: { color: '#aaa', fontSize: 12, marginTop: 8 },
  empty: { textAlign: 'center', padding: 60, color: '#888' },
  browseBtn: { display: 'inline-block', marginTop: 12, background: '#e94560', color: '#fff', padding: '10px 24px', borderRadius: 8, textDecoration: 'none', fontWeight: 600 },
  form: { background: '#fff', borderRadius: 12, padding: 28, boxShadow: '0 2px 8px rgba(0,0,0,0.07)', maxWidth: 600 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 },
  input: { width: '100%', padding: '11px 14px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, marginBottom: 16, boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '11px 14px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, marginBottom: 16, boxSizing: 'border-box', resize: 'vertical' },
  saveBtn: { background: '#e94560', color: '#fff', border: 'none', padding: '12px 28px', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' }
};
