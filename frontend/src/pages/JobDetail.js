import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import MatchScoreBadge from '../components/MatchScoreBadge';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [matchScore, setMatchScore] = useState(null);
  const [applying, setApplying] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then(r => setJob(r.data)).catch(() => navigate('/jobs'));

    if (user?.role === 'JOB_SEEKER') {
      api.get(`/seeker/match-score/${id}`)
        .then(r => setMatchScore(r.data.matchScore))
        .catch(() => {});

      api.get('/seeker/applications')
        .then(r => {
          const applied = r.data.some(a => a.job?.id === parseInt(id));
          setAlreadyApplied(applied);
        }).catch(() => {});
    }
  }, [id, user, navigate]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    try {
      await api.post('/seeker/applications', { jobId: parseInt(id), coverLetter });
      toast.success('Application submitted successfully! 🎉');
      setAlreadyApplied(true);
      setShowApplyForm(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (!job) return <div style={{ textAlign: 'center', padding: 80 }}>Loading...</div>;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>{job.title}</h1>
            <p style={styles.company}>{job.employer?.name}</p>
            <div style={styles.meta}>
              {job.location && <span style={styles.metaItem}>📍 {job.location}</span>}
              {job.jobType && <span style={styles.metaItem}>💼 {job.jobType.replace('_', ' ')}</span>}
              {job.salaryRange && <span style={styles.metaItem}>💰 {job.salaryRange}</span>}
              {job.experienceLevel && <span style={styles.metaItem}>⭐ {job.experienceLevel}</span>}
            </div>
          </div>
          <div style={styles.actions}>
            {user?.role === 'JOB_SEEKER' && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>Your Match Score</p>
                <MatchScoreBadge score={matchScore} />
              </div>
            )}
            {user?.role === 'JOB_SEEKER' && (
              alreadyApplied ? (
                <div style={styles.appliedBadge}>✅ Already Applied</div>
              ) : (
                <button style={styles.applyBtn} onClick={() => setShowApplyForm(true)}>
                  Apply Now
                </button>
              )
            )}
            {!user && (
              <button style={styles.applyBtn} onClick={() => navigate('/login')}>
                Login to Apply
              </button>
            )}
          </div>
        </div>

        {showApplyForm && (
          <div style={styles.applyForm}>
            <h3 style={{ marginTop: 0 }}>Submit Your Application</h3>
            <form onSubmit={handleApply}>
              <textarea
                style={styles.textarea}
                placeholder="Write a cover letter (optional but recommended)..."
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
                rows={6}
              />
              <div style={{ display: 'flex', gap: 10 }}>
                <button style={styles.applyBtn} type="submit" disabled={applying}>
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
                <button style={styles.cancelBtn} type="button" onClick={() => setShowApplyForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div style={styles.body}>
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Job Description</h2>
            <p style={styles.text}>{job.description}</p>
          </div>

          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Requirements</h2>
            <p style={styles.text}>{job.requirements}</p>
          </div>

          {job.requiredSkills && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Required Skills</h2>
              <div style={styles.tags}>
                {job.requiredSkills.split(',').map(s => (
                  <span key={s} style={styles.tag}>{s.trim()}</span>
                ))}
              </div>
            </div>
          )}

          {job.deadline && (
            <p style={styles.deadline}>
              ⏰ Application Deadline: {new Date(job.deadline).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#f8faff', padding: '30px 20px' },
  container: { maxWidth: 860, margin: '0 auto' },
  header: { background: '#fff', borderRadius: 12, padding: 30, marginBottom: 20, boxShadow: '0 2px 10px rgba(0,0,0,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20 },
  title: { margin: '0 0 6px', fontSize: 28, color: '#1a1a2e' },
  company: { color: '#e94560', fontWeight: 600, fontSize: 16, margin: '0 0 14px' },
  meta: { display: 'flex', gap: 16, flexWrap: 'wrap' },
  metaItem: { color: '#555', fontSize: 14, background: '#f0f4ff', padding: '4px 12px', borderRadius: 20 },
  actions: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end' },
  applyBtn: { background: '#e94560', color: '#fff', border: 'none', padding: '12px 28px', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' },
  cancelBtn: { background: '#eee', color: '#333', border: 'none', padding: '12px 20px', borderRadius: 8, fontSize: 15, cursor: 'pointer' },
  appliedBadge: { background: '#dcfce7', color: '#16a34a', padding: '10px 20px', borderRadius: 8, fontWeight: 600, fontSize: 14 },
  applyForm: { background: '#fff', borderRadius: 12, padding: 24, marginBottom: 20, boxShadow: '0 2px 10px rgba(0,0,0,0.07)' },
  textarea: { width: '100%', padding: 12, border: '1px solid #ddd', borderRadius: 8, fontSize: 14, resize: 'vertical', boxSizing: 'border-box', marginBottom: 14 },
  body: { background: '#fff', borderRadius: 12, padding: 30, boxShadow: '0 2px 10px rgba(0,0,0,0.07)' },
  section: { marginBottom: 28 },
  sectionTitle: { fontSize: 18, color: '#1a1a2e', marginBottom: 12, borderBottom: '2px solid #f0f4ff', paddingBottom: 8 },
  text: { color: '#555', lineHeight: 1.7, whiteSpace: 'pre-wrap' },
  tags: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  tag: { background: '#f0f4ff', color: '#4f46e5', padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500 },
  deadline: { color: '#f59e0b', fontWeight: 600, fontSize: 14, marginTop: 16 }
};
