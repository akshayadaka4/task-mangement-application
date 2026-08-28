import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  Users,
  Activity,
  TrendingUp,
  FolderKanban
} from 'lucide-react';
import api from '../../services/api.js';

export default function AnalyticsDashboard({ currentProject }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [currentProject]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.getAnalytics(currentProject?.id);
      if (res.success) {
        setStats(res.stats);
      }
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
        Loading team analytics & productivity insights...
      </div>
    );
  }

  if (!stats) return null;

  const { totalTasks, completedTasks, inProgressTasks, overdueTasks, completionRate, statusCounts, priorityCounts, workload, recentActivity } = stats;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Title & Scope */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>Productivity & Velocity Analytics</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Real-time collaboration metrics for {currentProject ? `Project "${currentProject.name}"` : 'All Workspace Projects'}
          </p>
        </div>
        <button onClick={fetchStats} className="btn btn-secondary btn-sm">
          <Activity size={15} /> Refresh Metrics
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        {/* Total Tasks */}
        <div
          className="glass-panel"
          style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)'
            }}
          >
            <FolderKanban size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              Total Tasks
            </span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: '800', lineHeight: 1.1 }}>{totalTasks}</h3>
          </div>
        </div>

        {/* Completion Rate */}
        <div
          className="glass-panel"
          style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(52, 211, 153, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--status-completed)'
            }}
          >
            <CheckCircle2 size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              Completion Rate
            </span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: '800', lineHeight: 1.1, color: 'var(--status-completed)' }}>
              {completionRate}%
            </h3>
          </div>
        </div>

        {/* In Progress Tasks */}
        <div
          className="glass-panel"
          style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(129, 140, 248, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--status-in-progress)'
            }}
          >
            <Clock size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              In Progress
            </span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: '800', lineHeight: 1.1 }}>{inProgressTasks}</h3>
          </div>
        </div>

        {/* Overdue Tasks */}
        <div
          className="glass-panel"
          style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: 'var(--radius-lg)',
              background: 'rgba(239, 68, 68, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--priority-urgent)'
            }}
          >
            <AlertTriangle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              Overdue Tasks
            </span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: '800', lineHeight: 1.1, color: overdueTasks > 0 ? 'var(--priority-urgent)' : 'inherit' }}>
              {overdueTasks}
            </h3>
          </div>
        </div>
      </div>

      {/* Charts Grid: Status Breakdown & Priority Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        {/* Status Distribution */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} color="var(--primary)" /> Tasks by Status Workflow
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { key: 'backlog', label: 'Backlog', color: 'var(--status-backlog)', count: statusCounts.backlog },
              { key: 'todo', label: 'To Do', color: 'var(--status-todo)', count: statusCounts.todo },
              { key: 'in_progress', label: 'In Progress', color: 'var(--status-in-progress)', count: statusCounts.in_progress },
              { key: 'in_review', label: 'In Review', color: 'var(--status-in-review)', count: statusCounts.in_review },
              { key: 'completed', label: 'Completed', color: 'var(--status-completed)', count: statusCounts.completed }
            ].map((st) => {
              const pct = totalTasks > 0 ? Math.round((st.count / totalTasks) * 100) : 0;
              return (
                <div key={st.key} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: st.color }} />
                      {st.label}
                    </span>
                    <span style={{ fontWeight: '600' }}>
                      {st.count} ({pct}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', backgroundColor: st.color, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flame size={18} color="var(--priority-urgent)" /> Task Priority Breakdown
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { key: 'urgent', label: 'Urgent 🔥', color: 'var(--priority-urgent)', count: priorityCounts.urgent },
              { key: 'high', label: 'High', color: 'var(--priority-high)', count: priorityCounts.high },
              { key: 'medium', label: 'Medium', color: 'var(--priority-medium)', count: priorityCounts.medium },
              { key: 'low', label: 'Low', color: 'var(--priority-low)', count: priorityCounts.low }
            ].map((pr) => {
              const pct = totalTasks > 0 ? Math.round((pr.count / totalTasks) * 100) : 0;
              return (
                <div key={pr.key} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: pr.color }} />
                      {pr.label}
                    </span>
                    <span style={{ fontWeight: '600' }}>
                      {pr.count} ({pct}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-surface-elevated)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', backgroundColor: pr.color, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Team Workload Distribution */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Users size={18} color="var(--primary)" /> Team Workload Distribution
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
          {workload.map((member) => {
            const memberRate = member.total_assigned > 0 ? Math.round((member.completed_count / member.total_assigned) * 100) : 0;
            return (
              <div
                key={member.user_id}
                style={{
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px'
                }}
              >
                <img
                  src={member.user_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.user_name}`}
                  alt={member.user_name}
                  className="avatar"
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '700', fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {member.user_name}
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)' }}>
                      {member.total_assigned} tasks
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>{member.completed_count} done · {member.in_progress_count} in prog</span>
                    <span>{memberRate}% rate</span>
                  </div>
                  <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--bg-surface-hover)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${memberRate}%`, height: '100%', backgroundColor: 'var(--status-completed)' }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
