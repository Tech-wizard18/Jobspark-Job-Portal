import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import MatchScoreBadge from '../../components/MatchScoreBadge';

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [tab, setTab] = useState('jobs');
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [profile, setProfile] = useState({});
  const [jobForm, setJobForm] = useState({ title: '', description: '', requirements: '', requiredSkills: '', location: '', jobType: 'FULL_TIME', salaryRange: '', experienceLevel: 'MID', industry: '', status: 'ACTIVE' });
  const [editingJob, setEditingJob] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/employer/jobs').then(r => setJobs(r.data)).catch(() => {});
    api.get('/employer/profile').then(r => setProfile(r.data)).catch(() => {});
  }, []);

  const loadApplications = async (job) => {
    setSelectedJob(job);
    setTab('applications');
    try {
      const { data } = await api.get(`/employer/jobs/${job.id}/applications`);
      setApplications(data);
    } catch { setApplications([]); }
  };

  const submitJob = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingJob) {
        const { data } = await api.put(`/employer/jobs/${editingJob.id}`, jobForm);
        setJobs(jobs.map(j => j.id === data.id ? data : j));
      } else {
        const { data } = await api.post('/employer/jobs', jobForm);
        setJobs([data, ...jobs]);
      }
      setTab('jobs');
      setEditingJob(null);
      resetForm();
      alert(editingJob ? 'Job updated!' : 'Job posted successfully!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save job');
    } finally { setSaving(false); }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await api.delete(`/employer/jobs/${id}`);
      setJobs(jobs.filter(j => j.id !== id));
    } catch { alert('Failed to delete'); }
  };

  const updateStatus = async (appId, status) => {
    try {
      const { data } = await api.put(`/employer/applications/${appId}/status`, { status });
      setApplications(applications.map(a => a.id === appId ? data : a));
    } catch { alert('Failed to update'); }
  };

  const startEdit = (job) => {
    setEditingJob(job);
    setJobForm({ title: job.title, description: job.description, requirements: job.requirements, requiredSkills: job.requiredSkills || '', location: job.location || '', jobType: job.jobType || 'FULL_TIME', salaryRange: job.salaryRange || '', experienceLevel: job.experienceLevel || 'MID', industry: job.industry || '', status: job.status || 'ACTIVE' });
    setTab('post');
  };

  const resetForm = () => setJobForm({ title: '', description: '', requirements: '', requiredSkills: '', location: '', jobType: 'FULL_TIME', salaryRange: '', experienceLevel: 'MID', industry: '', status: 'ACTIVE' });

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/employer/profile', profile);
      alert('Profile saved!');
    } catch { alert('Failed to save'); }
  };

  const statusColor = { PENDING: '#f59e0b', REVIEWED: '#3b82f6', SHORTLISTED: '#8b5cf6', REJECTED: '#ef4444', HIRED: '#22c55e' };

  return (
    <div style={styles.page}>
      <div style={styles.sidebar}>
        <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
        <p style={styles.userName}>{user?.name}</p>
        <p style={styles.userRole}>Employer</p>
        <nav style={styles.nav}>
          {[['jobs', '📋 My Jobs'], ['post', '➕ Post Job'], ['applications', '👥 Applications'], ['profile', '🏢 Company Profile']].map(([t, label]) => (
            <button key={t} style={{ ...styles.navBtn, ...(tab === t ? styles.navBtnActive : {}) }}
              onClick={() => { setTab(t); if (t !== 'post') { setEditingJob(null); resetForm(); } }}>
              {label}
            </button>
          ))}
        </nav>
      </div>

      <div style={styles.main}>
        {tab === 'jobs' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={styles.heading}>My Job Postings ({jobs.length})</h2>
              <button style={styles.primaryBtn} onClick={() => setTab('post')}>+ Post New Job</button>
            </div>
            {jobs.length === 0 ? (
              <div style={styles.empty}><p>No jobs posted yet.</p></div>
            ) : (
              <div style={styles.list}>
                {jobs.map(job => (
                  <div key={job.id} style={styles.card}>
                    <div style={styles.cardTop}>
                      <div>
                        <h3 style={styles.jobTitle}>{job.title}</h3>
                        <p style={styles.meta}>📍 {job.location || 'Remote'} • {job.jobType?.replace('_', ' ')} • {job.salaryRange || 'Not specified'}</p>
                      </div>
                      <span style={{ ...styles.statusBadge, background: job.status === 'ACTIVE' ? '#dcfce7' : '#fee2e2', color: job.status === 'ACTIVE' ? '#16a34a' : '#dc2626' }}>
                        {job.status}
                      </span>
                    </div>
                    <div style={styles.cardActions}>
                      <button style={styles.actionBtn} onClick={() => loadApplications(job)}>View Applications</button>
                      <button style={styles.actionBtn} onClick={() => startEdit(job)}>Edit</button>
                      <button style={{ ...styles.actionBtn, color: '#ef4444' }} onClick={() => deleteJob(job.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'post' && (
          <div>
            <h2 style={styles.heading}>{editingJob ? 'Edit Job' : 'Post a New Job'}</h2>
            <form onSubmit={submitJob} style={styles.form}>
              <label style={styles.label}>Job Title *</label>
              <input style={styles.input} required placeholder="e.g. Senior Java Developer" value={jobForm.title}
                onChange={e => setJobForm({ ...jobForm, title: e.target.value })} />

              <label style={styles.label}>Job Description *</label>
              <textarea style={styles.textarea} required rows={5} placeholder="Describe the role, responsibilities..."
                value={jobForm.description} onChange={e => setJobForm({ ...jobForm, description: e.target.value })} />

              <label style={styles.label}>Requirements *</label>
              <textarea style={styles.textarea} required rows={4} placeholder="List the requirements..."
                value={jobForm.requirements} onChange={e => setJobForm({ ...jobForm, requirements: e.target.value })} />

              <label style={styles.label}>Required Skills (comma-separated)</label>
              <input style={styles.input} placeholder="e.g. Java,Spring Boot,MySQL,React" value={jobForm.requiredSkills}
                onChange={e => setJobForm({ ...jobForm, requiredSkills: e.target.value })} />

              <div style={styles.row}>
                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Location</label>
                  <input style={styles.input} placeholder="e.g. Bangalore / Remote" value={jobForm.location}
                    onChange={e => setJobForm({ ...jobForm, location: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Job Type</label>
                  <select style={styles.input} value={jobForm.jobType} onChange={e => setJobForm({ ...jobForm, jobType: e.target.value })}>
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="REMOTE">Remote</option>
                  </select>
                </div>
              </div>

              <div style={styles.row}>
                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Salary Range</label>
                  <input style={styles.input} placeholder="e.g. ₹8-12 LPA" value={jobForm.salaryRange}
                    onChange={e => setJobForm({ ...jobForm, salaryRange: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Experience Level</label>
                  <select style={styles.input} value={jobForm.experienceLevel} onChange={e => setJobForm({ ...jobForm, experienceLevel: e.target.value })}>
                    <option value="ENTRY">Entry Level</option>
                    <option value="MID">Mid Level</option>
                    <option value="SENIOR">Senior Level</option>
                  </select>
                </div>
              </div>

              <div style={styles.row}>
                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Industry</label>
                  <input style={styles.input} placeholder="e.g. Technology, Finance" value={jobForm.industry}
                    onChange={e => setJobForm({ ...jobForm, industry: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={styles.label}>Status</label>
                  <select style={styles.input} value={jobForm.status} onChange={e => setJobForm({ ...jobForm, status: e.target.value })}>
                    <option value="ACTIVE">Active</option>
                    <option value="DRAFT">Draft</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              </div>

              <button style={styles.primaryBtn} type="submit" disabled={saving}>
                {saving ? 'Saving...' : editingJob ? 'Update Job' : 'Post Job'}
              </button>
            </form>
          </div>
        )}

        {tab === 'applications' && (
          <div>
            <h2 style={styles.heading}>
              Applications {selectedJob ? `for "${selectedJob.title}"` : ''} ({applications.length})
            </h2>
            {applications.length === 0 ? (
              <div style={styles.empty}><p>No applications yet for this job.</p></div>
            ) : (
              <div style={styles.list}>
                {applications.map(app => (
                  <div key={app.id} style={styles.card}>
                    <div style={styles.cardTop}>
                      <div>
                        <h3 style={styles.jobTitle}>{app.applicant?.name}</h3>
                        <p style={styles.meta}>{app.applicant?.email}</p>
                        {app.coverLetter && <p style={styles.coverLetter}>"{app.coverLetter.substring(0, 120)}..."</p>}
                        {app.resumeUrl && <a href={app.resumeUrl} target="_blank" rel="noreferrer" style={styles.resumeLink}>📄 View Resume</a>}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        {app.matchScore !== null && <MatchScoreBadge score={app.matchScore} />}
                        <p style={styles.date}>{new Date(app.appliedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div style={styles.cardActions}>
                      <span style={{ ...styles.statusBadge, background: statusColor[app.status] + '20', color: statusColor[app.status], marginRight: 12 }}>
                        {app.status}
                      </span>
                      {['REVIEWED', 'SHORTLISTED', 'REJECTED', 'HIRED'].map(s => (
                        <button key={s} style={{ ...styles.actionBtn, ...(app.status === s ? { fontWeight: 700 } : {}) }}
                          onClick={() => updateStatus(app.id, s)}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <div>
            <h2 style={styles.heading}>Company Profile</h2>
            <form onSubmit={saveProfile} style={styles.form}>
              <label style={styles.label}>Company Name</label>
              <input style={styles.input} value={profile.companyName || ''} onChange={e => setProfile({ ...profile, companyName: e.target.value })} />
              <label style={styles.label}>Industry</label>
              <input style={styles.input} placeholder="e.g. Technology" value={profile.industry || ''} onChange={e => setProfile({ ...profile, industry: e.target.value })} />
              <label style={styles.label}>Company Description</label>
              <textarea style={styles.textarea} rows={4} value={profile.companyDescription || ''} onChange={e => setProfile({ ...profile, companyDescription: e.target.value })} />
              <label style={styles.label}>Website</label>
              <input style={styles.input} placeholder="https://yourcompany.com" value={profile.website || ''} onChange={e => setProfile({ ...profile, website: e.target.value })} />
              <label style={styles.label}>Location</label>
              <input style={styles.input} value={profile.location || ''} onChange={e => setProfile({ ...profile, location: e.target.value })} />
              <label style={styles.label}>Company Size</label>
              <input style={styles.input} placeholder="e.g. 50-200 employees" value={profile.companySize || ''} onChange={e => setProfile({ ...profile, companySize: e.target.value })} />
              <button style={styles.primaryBtn} type="submit">Save Profile</button>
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
  main: { flex: 1, padding: 32 },
  heading: { fontSize: 22, color: '#1a1a2e', marginBottom: 20 },
  list: { display: 'flex', flexDirection: 'column', gap: 16 },
  card: { background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  jobTitle: { margin: '0 0 4px', fontSize: 17, color: '#1a1a2e' },
  meta: { color: '#666', fontSize: 13, margin: 0 },
  statusBadge: { padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  cardActions: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
  actionBtn: { background: '#f0f4ff', border: 'none', color: '#4f46e5', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13 },
  primaryBtn: { background: '#e94560', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  empty: { textAlign: 'center', padding: 60, color: '#888' },
  form: { background: '#fff', borderRadius: 12, padding: 28, boxShadow: '0 2px 8px rgba(0,0,0,0.07)', maxWidth: 700 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 },
  input: { width: '100%', padding: '11px 14px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, marginBottom: 16, boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '11px 14px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, marginBottom: 16, boxSizing: 'border-box', resize: 'vertical' },
  row: { display: 'flex', gap: 16 },
  coverLetter: { color: '#555', fontSize: 13, fontStyle: 'italic', margin: '6px 0' },
  resumeLink: { color: '#4f46e5', fontSize: 13, textDecoration: 'none' },
  date: { color: '#aaa', fontSize: 12, marginTop: 8 }
};
