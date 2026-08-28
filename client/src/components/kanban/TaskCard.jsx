import React from 'react';
import {
  Calendar,
  CheckSquare,
  MessageSquare,
  Clock,
  AlertCircle
} from 'lucide-react';

export default function TaskCard({ task, onSelectTask, onDragStart }) {
  const isOverdue =
    task.due_date &&
    task.status !== 'completed' &&
    new Date(task.due_date) < new Date(new Date().toDateString());

  const subtasksCompleted = task.subtasks_completed || 0;
  const subtasksTotal = task.subtasks_count || 0;

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ id: task.id, status: task.status }));
    e.dataTransfer.effectAllowed = 'move';
    if (onDragStart) onDragStart(task);
  };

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
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={() => onSelectTask(task.id)}
      style={{
        background: 'var(--bg-card)',
        backdropFilter: 'blur(8px)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '14px 16px',
        marginBottom: '12px',
        cursor: 'grab',
        transition: 'all var(--transition-fast)',
        position: 'relative',
        boxShadow: 'var(--shadow-sm)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.borderColor = 'var(--primary-glow)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'var(--border-subtle)';
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
      }}
    >
      {/* Top Header: Code & Priority */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--text-muted)' }}>
          {task.task_code || `#${task.id}`}
        </span>
        <span className={`badge ${getPriorityBadgeClass(task.priority)}`}>
          {task.priority}
        </span>
      </div>

      {/* Title */}
      <h4
        style={{
          fontSize: '0.88rem',
          fontWeight: '600',
          color: 'var(--text-primary)',
          marginBottom: '8px',
          lineHeight: 1.35
        }}
      >
        {task.title}
      </h4>

      {/* Description Snippet */}
      {task.description && (
        <p
          style={{
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
            marginBottom: '10px',
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical'
          }}
        >
          {task.description}
        </p>
      )}

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '12px' }}>
          {task.tags.map((tag, idx) => (
            <span key={idx} className="tag-chip">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Card Footer: Subtasks, Comments, Due Date, Assignee */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '10px',
          borderTop: '1px solid var(--border-subtle)',
          fontSize: '0.75rem',
          color: 'var(--text-muted)'
        }}
      >
        {/* Left Stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {subtasksTotal > 0 && (
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '3px',
                color: subtasksCompleted === subtasksTotal ? 'var(--status-completed)' : 'var(--text-muted)'
              }}
              title={`Subtasks: ${subtasksCompleted}/${subtasksTotal}`}
            >
              <CheckSquare size={13} /> {subtasksCompleted}/{subtasksTotal}
            </span>
          )}

          {task.comments_count > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }} title={`${task.comments_count} comments`}>
              <MessageSquare size={13} /> {task.comments_count}
            </span>
          )}

          {task.due_date && (
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '3px',
                color: isOverdue ? 'var(--priority-urgent)' : 'var(--text-muted)',
                fontWeight: isOverdue ? '700' : 'normal'
              }}
              title={isOverdue ? 'Overdue!' : `Due ${task.due_date}`}
            >
              {isOverdue ? <AlertCircle size={13} /> : <Calendar size={13} />}
              {new Date(task.due_date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>

        {/* Right Assignee Avatar */}
        <div>
          {task.assignee_name ? (
            <img
              src={task.assignee_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${task.assignee_name}`}
              alt={task.assignee_name}
              className="avatar avatar-sm"
              title={`Assigned to ${task.assignee_name}`}
            />
          ) : (
            <div
              className="avatar avatar-sm"
              style={{ backgroundColor: 'var(--bg-surface-elevated)', borderStyle: 'dashed' }}
              title="Unassigned"
            >
              ?
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
