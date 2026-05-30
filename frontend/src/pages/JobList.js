import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function JobList() {
  const [jobs, setJobs] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [filters, setFilters] = useState({ location: '', jobType: '', industry: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs');
      setJobs(data);
    } catch { } finally { setLoading(false); }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!keyword.trim()) return fetchJobs();
    try {
      const { data } = await api.get(`/jobs/search?keyword=${keyword}`);
      setJobs(data);
    } catch { }
  };

  const handleFilter = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.location) params.append('location', filters.location);
      if (filters.jobType) params.append('jobType', filters.jobType);
      if (filters.industry) params.append('industry', filters.industry);
      const { data } = await api.get(`/jobs/filter?${params}`);
      setJobs(data);
    } catch { }
  };

  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Find Your Dream Job</h1>
        <p style={styles.heroSub}>Thousands of opportunities waiting for you</p>
        <form onSubmit={handleSearch} style={styles.searchBar}>
          <input style={styles.searchInput} placeholder="Search jobs, skills, companies..."
            value={keyword} onChange={e => setKeyword(e.target.value)} />
          <button style={styles.searchBtn} type="submit">Search</button>
        </form>
      </div>

      <div style={styles.container}>
        <div style={styles.filterRow}>
          <input style={styles.filterInput} placeholder="Location" value={filters.location}
            onChange={e => setFilters({ ...filters, location: e.target.value })} />
          <select style={styles.filterInput} value={filters.jobType}
            onChange={e => setFilters({ ...filters, jobType: e.target.value })}>
            <option value="">All Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="REMOTE">Remote</option>
          </select>
          <input style={styles.filterInput} placeholder="Industry" value={filters.industry}
            onChange={e => setFilters({ ...filters, industry: e.target.value })} />
          <button style={styles.filterBtn} onClick={handleFilter}>Filter</button>
          <button style={styles.clearBtn} onClick={fetchJobs}>Clear</button>
        </div>

        {loading ? <p style={{ textAlign: 'center', padding: 40 }}>Loading jobs...</p> : (
          <div style={styles.grid}>
            {jobs.length === 0 ? (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#888', padding: 40 }}>No jobs found</p>
            ) : jobs.map(job => (
              <Link to={`/jobs/${job.id}`} key={job.id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.jobTitle}>{job.title}</h3>
                  <span style={styles.badge}>{job.jobType?.replace('_', ' ') || 'Full Time'}</span>
                </div>
                <p style={styles.company}>{job.employer?.name}</p>
                <p style={styles.location}>📍 {job.location || 'Remote'}</p>
                {job.salaryRange && <p style={styles.salary}>💰 {job.salaryRange}</p>}
                <p style={styles.desc}>{job.description?.substring(0, 100)}...</p>
                <div style={styles.tags}>
                  {job.requiredSkills?.split(',').slice(0, 3).map(s => (
                    <span key={s} style={styles.tag}>{s.trim()}</span>
                  ))}
                </div>
                <p style={styles.date}>Posted {new Date(job.postedAt).toLocaleDateString()}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#f8faff' },
  hero: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', padding: '60px 32px', textAlign: 'center' },
  heroTitle: { color: '#fff', fontSize: 42, margin: '0 0 10px', fontWeight: 700 },
  heroSub: { color: '#aaa', fontSize: 18, marginBottom: 30 },
  searchBar: { display: 'flex', maxWidth: 600, margin: '0 auto', gap: 0 },
  searchInput: { flex: 1, padding: '14px 18px', fontSize: 15, border: 'none', borderRadius: '8px 0 0 8px', outline: 'none' },
  searchBtn: { padding: '14px 28px', background: '#e94560', color: '#fff', border: 'none', borderRadius: '0 8px 8px 0', fontSize: 15, fontWeight: 600, cursor: 'pointer' },
  container: { maxWidth: 1100, margin: '0 auto', padding: '30px 20px' },
  filterRow: { display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' },
  filterInput: { padding: '10px 14px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, flex: 1, minWidth: 120 },
  filterBtn: { padding: '10px 20px', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 },
  clearBtn: { padding: '10px 20px', background: '#eee', color: '#333', border: 'none', borderRadius: 8, cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 },
  card: { background: '#fff', borderRadius: 12, padding: 22, textDecoration: 'none', color: 'inherit', boxShadow: '0 2px 10px rgba(0,0,0,0.07)', transition: 'transform 0.2s', display: 'block' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  jobTitle: { margin: 0, fontSize: 17, color: '#1a1a2e', fontWeight: 700 },
  badge: { background: '#e8f4ff', color: '#2563eb', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' },
  company: { color: '#e94560', fontWeight: 600, margin: '4px 0', fontSize: 14 },
  location: { color: '#666', fontSize: 13, margin: '4px 0' },
  salary: { color: '#22c55e', fontSize: 13, fontWeight: 600, margin: '4px 0' },
  desc: { color: '#777', fontSize: 13, margin: '10px 0', lineHeight: 1.5 },
  tags: { display: 'flex', gap: 6, flexWrap: 'wrap', margin: '10px 0' },
  tag: { background: '#f0f4ff', color: '#4f46e5', padding: '3px 10px', borderRadius: 20, fontSize: 12 },
  date: { color: '#aaa', fontSize: 12, marginTop: 8 }
};
