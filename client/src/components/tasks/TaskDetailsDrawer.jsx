import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  Tag,
  User,
  Activity,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api.js';
import SubtaskList from './SubtaskList.jsx';
import CommentSection from './CommentSection.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';

export default function TaskDetailsDrawer({
  taskId,
  onClose,
  onOpenEditModal,
  onTaskUpdated,
  onTaskDeleted,
  users = []
}) {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'activity'
  const { success, error: showError } = useToast();
  const { on, off } = useSocket();

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const res = await api.getTaskById(taskId);
      if (res.success) {
        setTask(res.task);
      }
    } catch (err) {
      showError('Failed to load task details');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      fetchTaskDetails();
    }

    const handleCommentCreated = ({ taskId: cTaskId, comment }) => {
      if (Number(cTaskId) === Number(taskId)) {
        setTask((prev) => prev ? { ...prev, comments: [...(prev.comments || []), comment] } : prev);
      }
    };

    const handleSubtaskUpdated = ({ taskId: sTaskId, subtask }) => {
      if (Number(sTaskId) === Number(taskId)) {
        setTask((prev) =>
          prev
            ? {
                ...prev,
                subtasks: prev.subtasks.map((s) => (s.id === subtask.id ? subtask : s))
              }
            : prev
        );
      }
    };

    on('comment:created', handleCommentCreated);
    on('subtask:updated', handleSubtaskUpdated);

    return () => {
      off('comment:created', handleCommentCreated);
      off('subtask:updated', handleSubtaskUpdated);
    };
  }, [taskId]);

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await api.updateTaskStatus(taskId, newStatus);
      if (res.success) {
        setTask((prev) => ({ ...prev, status: newStatus }));
        onTaskUpdated(res.task);
        success(`Status moved to ${newStatus.replace('_', ' ')}`);
      }
    } catch (err) {
      showError('Failed to update status');
    }
  };

  const handlePriorityChange = async (newPriority) => {
    try {
      const res = await api.updateTask(taskId, { priority: newPriority });
      if (res.success) {
        setTask((prev) => ({ ...prev, priority: newPriority }));
        onTaskUpdated(res.task);
        success(`Priority updated to ${newPriority}`);
      }
    } catch (err) {
      showError('Failed to update priority');
    }
  };

  const handleAssigneeChange = async (newAssigneeId) => {
    try {
      const res = await api.updateTask(taskId, { assignee_id: newAssigneeId ? Number(newAssigneeId) : null });
      if (res.success) {
        setTask(res.task);
        onTaskUpdated(res.task);
        success('Assignee updated');
      }
    } catch (err) {
      showError('Failed to update assignee');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await api.deleteTask(taskId);
      if (res.success) {
        success('Task deleted');
        onTaskDeleted(taskId);
        onClose();
      }
    } catch (err) {
      showError('Failed to delete task');
    }
  };

  if (!taskId) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
        {/* Drawer Header */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-surface-elevated)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                fontWeight: '700',
                color: 'var(--primary)',
                padding: '4px 8px',
                background: 'var(--primary-light)',
                borderRadius: 'var(--radius-sm)'
              }}
            >
              {task?.task_code || `#${taskId}`}
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Project: <strong>{task?.project_name || 'TaskPulse'}</strong>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => onOpenEditModal(task)}
              className="btn btn-secondary btn-sm"
              title="Edit Full Task"
            >
              <Edit2 size={14} /> Edit
            </button>
            <button
              onClick={handleDelete}
              className="btn btn-danger btn-sm btn-icon"
              title="Delete Task"
            >
              <Trash2 size={15} />
            </button>
            <button
              onClick={onClose}
              className="btn btn-ghost btn-icon btn-sm"
              title="Close Drawer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Drawer Tabs */}
        <div
          style={{
            display: 'flex',
            borderBottom: '1px solid var(--border-subtle)',
            background: 'var(--bg-surface)'
          }}
        >
          <button
            onClick={() => setActiveTab('details')}
            style={{
              flex: 1,
              padding: '12px',
              border: 'none',
              background: 'transparent',
              borderBottom: activeTab === 'details' ? '2px solid var(--primary)' : '2px solid transparent',
              color: activeTab === 'details' ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: activeTab === 'details' ? '700' : '500',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            Details & Discussion
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            style={{
              flex: 1,
              padding: '12px',
              border: 'none',
              background: 'transparent',
              borderBottom: activeTab === 'activity' ? '2px solid var(--primary)' : '2px solid transparent',
              color: activeTab === 'activity' ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: activeTab === 'activity' ? '700' : '500',
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Activity size={15} /> Activity Log ({task?.activityLogs?.length || 0})
          </button>
        </div>

        {/* Drawer Body Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              Loading task details...
            </div>
          ) : !task ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              Task details not found.
            </div>
          ) : activeTab === 'activity' ? (
            /* Activity History Audit Stream */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {task.activityLogs && task.activityLogs.length > 0 ? (
                task.activityLogs.map((act) => (
                  <div
                    key={act.id}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-subtle)'
                    }}
                  >
                    <img
                      src={act.user_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${act.user_name}`}
                      alt={act.user_name}
                      className="avatar avatar-sm"
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{act.user_name || 'System'}</span>
                        <span>{new Date(act.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                      </div>
                      <p style={{ fontSize: '0.82rem', marginTop: '2px', color: 'var(--text-secondary)' }}>
                        {act.details}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  No activity history recorded yet.
                </div>
              )}
            </div>
          ) : (
            /* Task Main Details */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Title */}
              <h2 style={{ fontSize: '1.25rem', lineHeight: 1.3 }}>{task.title}</h2>

              {/* Status & Priority Quick Controls */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '12px',
                  padding: '14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div>
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={task.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    style={{ fontSize: '0.85rem' }}
                  >
                    <option value="backlog">Backlog</option>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="in_review">In Review</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Priority</label>
                  <select
                    className="form-select"
                    value={task.priority}
                    onChange={(e) => handlePriorityChange(e.target.value)}
                    style={{ fontSize: '0.85rem' }}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Assignee</label>
                  <select
                    className="form-select"
                    value={task.assignee_id || ''}
                    onChange={(e) => handleAssigneeChange(e.target.value)}
                    style={{ fontSize: '0.85rem' }}
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">Due Date</label>
                  <div
                    style={{
                      padding: '10px 12px',
                      background: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      border: '1px solid var(--border-medium)'
                    }}
                  >
                    <Calendar size={14} color="var(--primary)" />
                    <span>{task.due_date ? new Date(task.due_date).toLocaleDateString([], { dateStyle: 'medium' }) : 'No due date'}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="form-label">Description</label>
                <div
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.88rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {task.description || 'No description provided.'}
                </div>
              </div>

              {/* Tags */}
              {task.tags && task.tags.length > 0 && (
                <div>
                  <label className="form-label">Tags</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {task.tags.map((tag, idx) => (
                      <span key={idx} className="tag-chip" style={{ fontSize: '0.75rem', padding: '4px 9px' }}>
                        <Tag size={12} style={{ marginRight: '4px' }} /> {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)' }} />

              {/* Subtasks Component */}
              <SubtaskList
                taskId={task.id}
                subtasks={task.subtasks || []}
                onSubtasksChange={(updatedSubtasks) => {
                  setTask((prev) => ({ ...prev, subtasks: updatedSubtasks }));
                  onTaskUpdated({
                    ...task,
                    subtasks_count: updatedSubtasks.length,
                    subtasks_completed: updatedSubtasks.filter((s) => s.is_completed === 1).length
                  });
                }}
              />

              <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)' }} />

              {/* Comment Section Component */}
              <CommentSection
                taskId={task.id}
                comments={task.comments || []}
                onCommentsChange={(updatedComments) => {
                  setTask((prev) => ({ ...prev, comments: updatedComments }));
                  onTaskUpdated({ ...task, comments_count: updatedComments.length });
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
