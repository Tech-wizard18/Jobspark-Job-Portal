import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  const getDashboardLink = () => {
    if (user?.role === 'ADMIN') return '/admin';
    if (user?.role === 'EMPLOYER') return '/employer';
    return '/seeker';
  };

  return (
    <div style={styles.page}>
      {/* Hero */}
      <section style={styles.hero}>
        <h1 style={styles.heroTitle}>Find Jobs That Actually <span style={styles.highlight}>Match You</span></h1>
        <p style={styles.heroSub}>
          JobSpark uses smart skill matching to show you how well you fit each role — before you even apply.
        </p>
        <div style={styles.heroBtns}>
          <Link to="/jobs" style={styles.primaryBtn}>Browse Jobs</Link>
          {user ? (
            <Link to={getDashboardLink()} style={styles.secondaryBtn}>Go to Dashboard</Link>
          ) : (
            <Link to="/register" style={styles.secondaryBtn}>Post a Job</Link>
          )}
        </div>
      </section>

      {/* Unique Feature Callout */}
      <section style={styles.featureSection}>
        <div style={styles.featureCard}>
          <div style={styles.featureIcon}>🎯</div>
          <h3 style={styles.featureTitle}>Smart Match Score</h3>
          <p style={styles.featureDesc}>See your % skill match for every job before applying. No more guessing if you're a good fit.</p>
        </div>
        <div style={styles.featureCard}>
          <div style={styles.featureIcon}>⚡</div>
          <h3 style={styles.featureTitle}>One-Click Apply</h3>
          <p style={styles.featureDesc}>Build your profile once, apply to any job instantly with your saved resume and skills.</p>
        </div>
        <div style={styles.featureCard}>
          <div style={styles.featureIcon}>📊</div>
          <h3 style={styles.featureTitle}>Track Applications</h3>
          <p style={styles.featureDesc}>Know exactly where you stand — Pending, Shortlisted, or Hired, all in one place.</p>
        </div>
      </section>

      {/* CTA */}
      <section style={styles.cta}>
        <h2 style={styles.ctaTitle}>Ready to find your next opportunity?</h2>
        <div style={styles.heroBtns}>
          <Link to="/register?role=JOB_SEEKER" style={styles.primaryBtn}>I'm Looking for Work</Link>
          <Link to="/register?role=EMPLOYER" style={styles.secondaryBtn}>I'm Hiring</Link>
        </div>
      </section>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#f8faff' },
  hero: { background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)', padding: '100px 32px', textAlign: 'center' },
  heroTitle: { color: '#fff', fontSize: 52, fontWeight: 800, margin: '0 0 16px', lineHeight: 1.2 },
  highlight: { color: '#e94560' },
  heroSub: { color: '#aaa', fontSize: 20, maxWidth: 600, margin: '0 auto 36px', lineHeight: 1.6 },
  heroBtns: { display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' },
  primaryBtn: { background: '#e94560', color: '#fff', padding: '14px 32px', borderRadius: 8, textDecoration: 'none', fontWeight: 700, fontSize: 16 },
  secondaryBtn: { background: 'transparent', color: '#fff', padding: '14px 32px', borderRadius: 8, textDecoration: 'none', fontWeight: 700, fontSize: 16, border: '2px solid rgba(255,255,255,0.3)' },
  featureSection: { display: 'flex', gap: 24, padding: '60px 40px', justifyContent: 'center', flexWrap: 'wrap', maxWidth: 1000, margin: '0 auto' },
  featureCard: { background: '#fff', borderRadius: 16, padding: 32, flex: '1 1 260px', boxShadow: '0 4px 20px rgba(0,0,0,0.07)', textAlign: 'center' },
  featureIcon: { fontSize: 40, marginBottom: 16 },
  featureTitle: { fontSize: 20, fontWeight: 700, color: '#1a1a2e', margin: '0 0 10px' },
  featureDesc: { color: '#666', lineHeight: 1.6, fontSize: 15 },
  cta: { background: '#1a1a2e', padding: '60px 32px', textAlign: 'center' },
  ctaTitle: { color: '#fff', fontSize: 32, fontWeight: 700, marginBottom: 28 }
};
