import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'EMPLOYER') return '/employer';
    return '/seeker';
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>Talent Sync</Link>
      <div style={styles.links}>
        <Link to="/jobs" style={styles.link}>Browse Jobs</Link>
        {user ? (
          <>
            <Link to={getDashboardLink()} style={styles.link}>Dashboard</Link>
            <button onClick={handleLogout} style={styles.btn}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.btnLink}>Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '14px 32px', background: '#1a1a2e', color: '#fff',
    position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
  },
  brand: { color: '#e94560', fontWeight: 700, fontSize: 22, textDecoration: 'none' },
  links: { display: 'flex', alignItems: 'center', gap: 20 },
  link: { color: '#ccc', textDecoration: 'none', fontSize: 15 },
  btn: {
    background: 'transparent', border: '1px solid #e94560', color: '#e94560',
    padding: '6px 16px', borderRadius: 6, cursor: 'pointer', fontSize: 14
  },
  btnLink: {
    background: '#e94560', color: '#fff', padding: '7px 18px',
    borderRadius: 6, textDecoration: 'none', fontSize: 14, fontWeight: 600
  }
};
