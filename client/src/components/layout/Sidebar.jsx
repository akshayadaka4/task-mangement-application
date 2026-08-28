import React from 'react';
import {
  Kanban,
  ListTodo,
  BarChart3,
  Users,
  FolderKanban,
  CheckCircle,
  AlertTriangle,
  Flame,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Sidebar({
  activeView,
  onSelectView,
  filterType,
  onSelectFilter,
  tasks = [],
  projects = [],
  currentProject,
  onSelectProject
}) {
  const { user } = useAuth();

  const myTasksCount = tasks.filter((t) => t.assignee_id === user?.id).length;
  const urgentCount = tasks.filter((t) => t.priority === 'urgent' && t.status !== 'completed').length;
  const inProgressCount = tasks.filter((t) => t.status === 'in_progress').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  const navItems = [
    { id: 'kanban', label: 'Kanban Board', icon: <Kanban size={18} /> },
    { id: 'list', label: 'Task List View', icon: <ListTodo size={18} /> },
    { id: 'analytics', label: 'Analytics & Insights', icon: <BarChart3 size={18} /> },
    { id: 'team', label: 'Team Members', icon: <Users size={18} /> }
  ];

  const quickFilters = [
    { id: 'all', label: 'All Tasks', icon: <FolderKanban size={16} />, count: tasks.length },
    { id: 'my_tasks', label: 'Assigned to Me', icon: <UserCheck size={16} />, count: myTasksCount },
    { id: 'urgent', label: 'Urgent Priority', icon: <Flame size={16} color="var(--priority-urgent)" />, count: urgentCount },
    { id: 'in_progress', label: 'In Progress', icon: <AlertTriangle size={16} color="var(--status-in-progress)" />, count: inProgressCount },
    { id: 'completed', label: 'Completed', icon: <CheckCircle size={16} color="var(--status-completed)" />, count: completedCount }
  ];

  return (
    <aside
      style={{
        width: '260px',
        borderRight: '1px solid var(--border-subtle)',
        background: 'var(--bg-surface)',
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 68px)',
        padding: '20px 16px',
        flexShrink: 0,
        overflowY: 'auto'
      }}
    >
      {/* Main Views Navigation */}
      <div style={{ marginBottom: '24px' }}>
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: '700',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            paddingLeft: '12px',
            display: 'block',
            marginBottom: '10px'
          }}
        >
          Workspaces & Views
        </span>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  background: isActive ? 'var(--primary-light)' : 'transparent',
                  color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: isActive ? '700' : '500',
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all var(--transition-fast)'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span style={{ color: isActive ? 'var(--primary)' : 'var(--text-muted)' }}>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Filters */}
      <div style={{ marginBottom: '24px' }}>
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: '700',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            paddingLeft: '12px',
            display: 'block',
            marginBottom: '10px'
          }}
        >
          Quick Filters
        </span>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
          {quickFilters.map((f) => {
            const isFilterActive = filterType === f.id;
            return (
              <button
                key={f.id}
                onClick={() => onSelectFilter(f.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  background: isFilterActive ? 'var(--bg-surface-elevated)' : 'transparent',
                  color: isFilterActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: isFilterActive ? '600' : '500',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  transition: 'background var(--transition-fast)'
                }}
                onMouseEnter={(e) => {
                  if (!isFilterActive) e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
                }}
                onMouseLeave={(e) => {
                  if (!isFilterActive) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {f.icon}
                  <span>{f.label}</span>
                </div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    padding: '2px 7px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-surface-hover)',
                    color: 'var(--text-muted)',
                    fontWeight: '600'
                  }}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Workspace Projects */}
      <div style={{ flex: 1 }}>
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: '700',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            paddingLeft: '12px',
            display: 'block',
            marginBottom: '10px'
          }}
        >
          Projects ({projects.length})
        </span>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
          {projects.map((p) => {
            const isSelected = currentProject?.id === p.id;
            return (
              <div
                key={p.id}
                onClick={() => onSelectProject(isSelected ? null : p)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '7px 12px',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? 'var(--primary-light)' : 'transparent',
                  color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                  fontSize: '0.8rem',
                  fontWeight: isSelected ? '700' : '500',
                  transition: 'all var(--transition-fast)'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: isSelected ? 'var(--primary)' : 'var(--text-muted)'
                    }}
                  />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.name}
                  </span>
                </div>
                <span className="tag-chip" style={{ fontSize: '0.65rem' }}>{p.code}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Info */}
      <div
        style={{
          marginTop: 'auto',
          padding: '12px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-surface-elevated)',
          border: '1px solid var(--border-subtle)',
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <span>WebSocket Live Sync</span>
        <span style={{ color: 'var(--status-completed)', fontWeight: '700' }}>ONLINE</span>
      </div>
    </aside>
  );
}
