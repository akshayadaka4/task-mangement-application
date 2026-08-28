import React, { useState, useRef, useEffect } from 'react';
import {
  Layers,
  Search,
  Moon,
  Sun,
  LogOut,
  ChevronDown,
  Plus,
  Radio,
  User,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';
import NotificationBell from './NotificationBell.jsx';

export default function Navbar({
  projects = [],
  currentProject,
  onSelectProject,
  onOpenCreateTask,
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  onSelectTask
}) {
  const { user, logout } = useAuth();
  const { isConnected, onlineUsers } = useSocket();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showProjectMenu, setShowProjectMenu] = useState(false);
  const profileMenuRef = useRef(null);
  const projectMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
      if (projectMenuRef.current && !projectMenuRef.current.contains(e.target)) {
        setShowProjectMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header
      style={{
        height: '68px',
        borderBottom: '1px solid var(--border-subtle)',
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 28px',
        zIndex: 50,
        position: 'sticky',
        top: 0
      }}
    >
      {/* Left: Brand & Project Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 15px var(--primary-glow)'
            }}
          >
            <Layers size={20} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.2rem', fontWeight: '800', lineHeight: 1 }}>
              Task<span style={{ color: 'var(--primary)' }}>Pulse</span>
            </h1>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.05em' }}>
              REAL-TIME COLLAB
            </span>
          </div>
        </div>

        {/* Project Selector */}
        <div style={{ position: 'relative' }} ref={projectMenuRef}>
          <button
            onClick={() => setShowProjectMenu(!showProjectMenu)}
            className="btn btn-secondary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px' }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--primary)'
              }}
            />
            <span style={{ fontWeight: '600', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentProject ? currentProject.name : 'All Projects'}
            </span>
            <ChevronDown size={14} color="var(--text-muted)" />
          </button>

          {showProjectMenu && (
            <div
              className="glass-panel"
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                width: '240px',
                padding: '6px',
                zIndex: 100,
                boxShadow: 'var(--shadow-lg)'
              }}
            >
              <div
                onClick={() => {
                  onSelectProject(null);
                  setShowProjectMenu(false);
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: !currentProject ? '700' : '500',
                  color: !currentProject ? 'var(--primary)' : 'var(--text-primary)',
                  backgroundColor: !currentProject ? 'var(--primary-light)' : 'transparent'
                }}
              >
                🌐 All Projects
              </div>
              {projects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    onSelectProject(p);
                    setShowProjectMenu(false);
                  }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: currentProject?.id === p.id ? '700' : '500',
                    color: currentProject?.id === p.id ? 'var(--primary)' : 'var(--text-primary)',
                    backgroundColor: currentProject?.id === p.id ? 'var(--primary-light)' : 'transparent',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                  <span className="tag-chip" style={{ fontSize: '0.65rem' }}>{p.code}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Middle: Search Bar */}
      <div style={{ flex: 1, maxWidth: '420px', margin: '0 24px' }}>
        <div style={{ position: 'relative' }}>
          <Search
            size={16}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Search tasks, descriptions, codes (e.g. TP-101)..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{
              paddingLeft: '38px',
              paddingRight: '14px',
              paddingTop: '8px',
              paddingBottom: '8px',
              fontSize: '0.85rem',
              borderRadius: 'var(--radius-full)'
            }}
          />
        </div>
      </div>

      {/* Right Controls: Create Button, Live Presence, Theme Toggle, Notification Bell, Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {/* Quick New Task Button */}
        <button className="btn btn-primary btn-sm" onClick={onOpenCreateTask}>
          <Plus size={16} /> New Task
        </button>

        {/* Live Presence Avatars & Connection Marker */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '4px 10px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)'
          }}
          title={isConnected ? `Real-Time Sync Active (${onlineUsers.length} team members online)` : 'Connecting to real-time sync...'}
        >
          <span className={`presence-dot ${isConnected ? 'presence-online' : 'presence-offline'}`} />
          <span style={{ fontSize: '0.72rem', fontWeight: '600', color: 'var(--text-secondary)' }}>
            {onlineUsers.length} Online
          </span>

          <div className="avatar-group" style={{ marginLeft: '4px' }}>
            {onlineUsers.slice(0, 3).map((u) => (
              <img
                key={u.id}
                src={u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.name}`}
                alt={u.name}
                className="avatar avatar-sm"
                title={`${u.name} (${u.role})`}
              />
            ))}
          </div>
        </div>

        {/* Theme Switcher */}
        <button
          className="btn btn-ghost btn-icon"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={19} color="#fbbf24" /> : <Moon size={19} color="#6366f1" />}
        </button>

        {/* Real-Time Notification Bell */}
        <NotificationBell onSelectTask={onSelectTask} />

        {/* User Profile & Menu */}
        <div style={{ position: 'relative' }} ref={profileMenuRef}>
          <div
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 'var(--radius-md)',
              transition: 'background var(--transition-fast)'
            }}
          >
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
              alt={user?.name}
              className="avatar"
            />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: '700' }}>{user?.name}</span>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                {user?.role}
              </span>
            </div>
            <ChevronDown size={14} color="var(--text-muted)" />
          </div>

          {showProfileMenu && (
            <div
              className="glass-panel"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '220px',
                padding: '8px',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 100
              }}
            >
              <div
                style={{
                  padding: '8px 12px',
                  borderBottom: '1px solid var(--border-subtle)',
                  marginBottom: '6px'
                }}
              >
                <div style={{ fontSize: '0.85rem', fontWeight: '700' }}>{user?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</div>
                <span className="badge badge-low" style={{ marginTop: '6px', fontSize: '0.65rem' }}>
                  {user?.job_title || user?.role}
                </span>
              </div>

              <button
                onClick={() => logout()}
                className="btn btn-ghost"
                style={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  color: 'var(--priority-urgent)',
                  fontSize: '0.82rem'
                }}
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
