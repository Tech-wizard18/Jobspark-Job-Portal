import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'JOB_SEEKER' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login({ userId: data.userId, name: data.name, email: data.email, role: data.role }, data.token);
      toast.success('Account created successfully!');
      if (data.role === 'EMPLOYER') navigate('/employer');
      else navigate('/seeker');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Account</h2>
        <p style={styles.sub}>Join thousands of professionals on Talent Sync</p>
        <form onSubmit={handleSubmit}>
          <input style={styles.input} placeholder="Full Name" required
            value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input style={styles.input} type="email" placeholder="Email" required
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <input style={styles.input} type="password" placeholder="Password (min 6 chars)" required minLength={6}
            value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          <input style={styles.input} placeholder="Phone (optional)"
            value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <select style={styles.input} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
            <option value="JOB_SEEKER">I'm looking for a job</option>
            <option value="EMPLOYER">I'm hiring</option>
          </select>
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p style={styles.footer}>
          Already have an account? <Link to="/login" style={styles.link}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f4ff' },
  card: { background: '#fff', padding: 40, borderRadius: 12, width: 400, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' },
  title: { margin: '0 0 6px', fontSize: 24, color: '#1a1a2e' },
  sub: { color: '#888', marginBottom: 24, fontSize: 14 },
  input: { width: '100%', padding: '12px 14px', marginBottom: 14, border: '1px solid #ddd', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' },
  btn: { width: '100%', padding: 13, background: '#e94560', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' },
  footer: { textAlign: 'center', marginTop: 20, fontSize: 14, color: '#666' },
  link: { color: '#e94560', textDecoration: 'none', fontWeight: 600 }
};
