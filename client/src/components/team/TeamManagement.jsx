import React, { useState } from 'react';
import {
  Users,
  ShieldCheck,
  Mail,
  Briefcase,
  CheckCircle2,
  Clock,
  Radio
} from 'lucide-react';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function TeamManagement({ users = [], onRefreshUsers }) {
  const { user: currentUser } = useAuth();
  const { onlineUsers } = useSocket();
  const { success, error: showError } = useToast();
  const [updatingId, setUpdatingId] = useState(null);

  const isUserOnline = (userId) => {
    return onlineUsers.some((u) => u.id === userId);
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdatingId(userId);
      const res = await api.updateUserRole(userId, newRole);
      if (res.success) {
        success(`User role updated to ${newRole}`);
        if (onRefreshUsers) onRefreshUsers();
      }
    } catch (err) {
      showError(err.message || 'Failed to update user role');
    } finally {
      setUpdatingId(null);
    }
  };

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>Team Directory & Access Roles</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Manage team members, permissions, and monitor active real-time collaboration.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <span className="presence-dot presence-online" />
          <span>{onlineUsers.length} Active Now</span>
        </div>
      </div>

      {/* Team Roster Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '18px' }}>
        {users.map((member) => {
          const online = isUserOnline(member.id);
          const isSelf = member.id === currentUser?.id;

          return (
            <div
              key={member.id}
              className="glass-panel"
              style={{
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                position: 'relative',
                transition: 'transform var(--transition-fast)'
              }}
            >
              {/* Top Row: Avatar, Name, Online Dot */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ position: 'relative' }}>
                  <img
                    src={member.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}`}
                    alt={member.name}
                    className="avatar avatar-lg"
                  />
                  <span
                    className={`presence-dot ${online ? 'presence-online' : 'presence-offline'}`}
                    style={{
                      position: 'absolute',
                      bottom: '2px',
                      right: '2px',
                      border: '2px solid var(--bg-surface)'
                    }}
                    title={online ? 'Online right now' : 'Offline'}
                  />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '700', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {member.name}
                    </h3>
                    {isSelf && (
                      <span className="tag-chip" style={{ fontSize: '0.65rem', color: 'var(--primary)' }}>
                        You
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <Briefcase size={12} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {member.job_title || 'Team Member'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Email */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <Mail size={14} color="var(--text-muted)" />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{member.email}</span>
              </div>

              {/* Task Stats Pill Row */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px',
                  padding: '10px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-elevated)',
                  textAlign: 'center'
                }}
              >
                <div>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block' }}>Assigned</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '700' }}>{member.assigned_tasks || 0}</span>
                </div>
                <div>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block' }}>In Prog</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--status-in-progress)' }}>
                    {member.in_progress_tasks || 0}
                  </span>
                </div>
                <div>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block' }}>Done</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--status-completed)' }}>
                    {member.completed_tasks || 0}
                  </span>
                </div>
              </div>

              {/* Role Selection (Admin only or display) */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <ShieldCheck size={15} color="var(--primary)" /> Role:
                </div>

                {isAdmin && !isSelf ? (
                  <select
                    className="form-select"
                    value={member.role}
                    onChange={(e) => handleRoleChange(member.id, e.target.value)}
                    disabled={updatingId === member.id}
                    style={{ width: '130px', padding: '4px 8px', fontSize: '0.78rem', textTransform: 'capitalize' }}
                  >
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="member">Member</option>
                    <option value="viewer">Viewer</option>
                  </select>
                ) : (
                  <span className="badge badge-medium" style={{ textTransform: 'capitalize', fontSize: '0.75rem' }}>
                    {member.role}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
