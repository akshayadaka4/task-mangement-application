import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  Calendar,
  CheckSquare,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Trash2,
  Edit2,
  Clock,
  AlertCircle
} from 'lucide-react';

const STATUS_OPTIONS = [
  { id: 'backlog', label: 'Backlog', color: 'var(--status-backlog)' },
  { id: 'todo', label: 'To Do', color: 'var(--status-todo)' },
  { id: 'in_progress', label: 'In Progress', color: 'var(--status-in-progress)' },
  { id: 'in_review', label: 'In Review', color: 'var(--status-in-review)' },
  { id: 'completed', label: 'Done', color: 'var(--status-completed)' }
];

export default function TaskListView({
  tasks = [],
  onSelectTask,
  onOpenCreateTask,
  onMoveTask,
  onDeleteTask
}) {
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const sortedTasks = useMemo(() => {
    return [...tasks]
      .filter((t) => (statusFilter ? t.status === statusFilter : true))
      .filter((t) => (priorityFilter ? t.priority === priorityFilter : true))
      .sort((a, b) => {
        let valA = a[sortBy] || '';
        let valB = b[sortBy] || '';

        if (sortBy === 'priority') {
          const rank = { urgent: 4, high: 3, medium: 2, low: 1 };
          valA = rank[a.priority] || 0;
          valB = rank[b.priority] || 0;
        }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [tasks, sortBy, sortOrder, statusFilter, priorityFilter]);

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'urgent': return 'badge-urgent';
      case 'high': return 'badge-high';
      case 'medium': return 'badge-medium';
      case 'low': return 'badge-low';
      default: return 'badge-medium';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Controls Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: '150px', padding: '6px 12px', fontSize: '0.82rem' }}
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{ width: '150px', padding: '6px 12px', fontSize: '0.82rem' }}
          >
            <option value="">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Showing <strong>{sortedTasks.length}</strong> tasks
          </span>
          <button className="btn btn-primary btn-sm" onClick={() => onOpenCreateTask()}>
            <Plus size={16} /> New Task
          </button>
        </div>
      </div>

      {/* Tasks Table */}
      <div
        className="glass-panel"
        style={{
          overflowX: 'auto',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr
              style={{
                borderBottom: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-elevated)',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em'
              }}
            >
              <th style={{ padding: '14px 18px', width: '100px' }}>
                <span
                  onClick={() => handleSort('task_code')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                >
                  Code <ArrowUpDown size={12} />
                </span>
              </th>
              <th style={{ padding: '14px 18px' }}>
                <span
                  onClick={() => handleSort('title')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                >
                  Task Title <ArrowUpDown size={12} />
                </span>
              </th>
              <th style={{ padding: '14px 18px', width: '160px' }}>Status</th>
              <th style={{ padding: '14px 18px', width: '120px' }}>
                <span
                  onClick={() => handleSort('priority')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                >
                  Priority <ArrowUpDown size={12} />
                </span>
              </th>
              <th style={{ padding: '14px 18px', width: '160px' }}>Assignee</th>
              <th style={{ padding: '14px 18px', width: '130px' }}>
                <span
                  onClick={() => handleSort('due_date')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                >
                  Due Date <ArrowUpDown size={12} />
                </span>
              </th>
              <th style={{ padding: '14px 18px', width: '100px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedTasks.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No tasks match the selected filters.
                </td>
              </tr>
            ) : (
              sortedTasks.map((task) => {
                const isOverdue =
                  task.due_date &&
                  task.status !== 'completed' &&
                  new Date(task.due_date) < new Date(new Date().toDateString());

                return (
                  <tr
                    key={task.id}
                    onClick={() => onSelectTask(task.id)}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      transition: 'background var(--transition-fast)'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {/* Task Code */}
                    <td style={{ padding: '14px 18px', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {task.task_code || `#${task.id}`}
                    </td>

                    {/* Title & tags */}
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontWeight: '600', fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                          {task.title}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {task.tags && task.tags.map((t, idx) => (
                            <span key={idx} className="tag-chip" style={{ fontSize: '0.65rem' }}>
                              {t}
                            </span>
                          ))}
                          {task.subtasks_count > 0 && (
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                              <CheckSquare size={12} /> {task.subtasks_completed}/{task.subtasks_count}
                            </span>
                          )}
                          {task.comments_count > 0 && (
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                              <MessageSquare size={12} /> {task.comments_count}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Status Dropdown */}
                    <td style={{ padding: '14px 18px' }} onClick={(e) => e.stopPropagation()}>
                      <select
                        className="form-select"
                        value={task.status}
                        onChange={(e) => onMoveTask(task.id, e.target.value)}
                        style={{
                          padding: '4px 8px',
                          fontSize: '0.78rem',
                          fontWeight: '600',
                          borderRadius: 'var(--radius-sm)'
                        }}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Priority */}
                    <td style={{ padding: '14px 18px' }}>
                      <span className={`badge ${getPriorityBadgeClass(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>

                    {/* Assignee */}
                    <td style={{ padding: '14px 18px' }}>
                      {task.assignee_name ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <img
                            src={task.assignee_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${task.assignee_name}`}
                            alt={task.assignee_name}
                            className="avatar avatar-sm"
                          />
                          <span style={{ fontSize: '0.82rem', fontWeight: '500' }}>{task.assignee_name}</span>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          Unassigned
                        </span>
                      )}
                    </td>

                    {/* Due Date */}
                    <td style={{ padding: '14px 18px' }}>
                      {task.due_date ? (
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.8rem',
                            color: isOverdue ? 'var(--priority-urgent)' : 'var(--text-secondary)',
                            fontWeight: isOverdue ? '700' : 'normal'
                          }}
                        >
                          {isOverdue ? <AlertCircle size={13} /> : <Calendar size={13} />}
                          {new Date(task.due_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>-</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '14px 18px', textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <button
                          onClick={() => onSelectTask(task.id)}
                          className="btn btn-ghost btn-icon btn-sm"
                          title="Edit Task"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="btn btn-ghost btn-icon btn-sm"
                          title="Delete Task"
                          style={{ color: 'var(--priority-urgent)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
