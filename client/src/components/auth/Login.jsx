import React, { useState, useEffect } from 'react';
import { Layers, ArrowRight, ShieldCheck, Zap, Users, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

export default function Login({ onSwitchToRegister }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState([]);

  useEffect(() => {
    api.getDemoAccounts()
      .then((res) => {
        if (res.success) setDemoAccounts(res.demoAccounts);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    await login(email, password);
    setLoading(false);
  };

  const handleDemoLogin = async (acc) => {
    setEmail(acc.email);
    setPassword(acc.defaultPassword || 'Password123!');
    setLoading(true);
    await login(acc.email, acc.defaultPassword || 'Password123!');
    setLoading(false);
  };

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        width: '100vw',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'var(--bg-app)',
        backgroundImage:
          'radial-gradient(circle at 10% 20%, rgba(99, 102, 241, 0.15) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(6, 182, 212, 0.12) 0%, transparent 40%)'
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '960px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-lg), var(--shadow-glow)'
        }}
      >
        {/* Left Side: Brand Promo */}
        <div
          style={{
            padding: '40px',
            background: 'linear-gradient(145deg, rgba(99, 102, 241, 0.12) 0%, rgba(168, 85, 247, 0.08) 100%)',
            borderRight: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 15px var(--primary-glow)'
                }}
              >
                <Layers size={24} color="#fff" />
              </div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: '800' }}>
                Task<span style={{ color: 'var(--primary)' }}>Pulse</span>
              </h1>
            </div>

            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', lineHeight: 1.25, marginBottom: '14px' }}>
              Next-Gen Real-Time Task Management
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '28px' }}>
              Synchronize your engineering and design teams with live Kanban boards, subtask workflows, instant notification alerts, and productivity metrics.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                <Zap size={18} color="var(--primary)" />
                <span>Zero-latency WebSocket synchronization</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                <ShieldCheck size={18} color="var(--status-completed)" />
                <span>JWT Authentication & Role-Based Authorization</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                <Users size={18} color="var(--accent-cyan)" />
                <span>Live team presence & discussion threads</span>
              </div>
            </div>
          </div>

          {/* Quick Demo Login Cards */}
          <div style={{ marginTop: '32px' }}>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                marginBottom: '10px'
              }}
            >
              <Sparkles size={13} color="var(--accent-purple)" /> Instant 1-Click Demo Personas:
            </span>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {demoAccounts.slice(0, 4).map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => handleDemoLogin(acc)}
                  className="btn btn-secondary btn-sm"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                    gap: '8px',
                    padding: '8px',
                    textAlign: 'left'
                  }}
                  title={`Sign in as ${acc.name} (${acc.role})`}
                >
                  <img
                    src={acc.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${acc.name}`}
                    alt={acc.name}
                    className="avatar avatar-sm"
                  />
                  <div style={{ overflow: 'hidden', lineHeight: 1.1 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: '700', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {acc.name}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                      {acc.role}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800' }}>Sign In to TaskPulse</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Enter your credentials or click any demo persona on the left.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="name@taskpulse.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', marginTop: '12px', fontSize: '0.95rem' }}
              disabled={loading}
            >
              {loading ? 'Authenticating...' : 'Sign In'} <ArrowRight size={16} />
            </button>
          </form>

          <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Don't have an account?{' '}
            <button
              onClick={onSwitchToRegister}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontWeight: '700',
                cursor: 'pointer',
                fontSize: '0.85rem'
              }}
            >
              Register Here
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
