import React, { useState } from 'react';
import { CheckSquare, Square, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import api from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function SubtaskList({ taskId, subtasks = [], onSubtasksChange }) {
  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const { error: showError } = useToast();

  const completedCount = subtasks.filter((s) => s.is_completed === 1).length;
  const progressPercent = subtasks.length > 0 ? Math.round((completedCount / subtasks.length) * 100) : 0;

  const handleToggle = async (subtask) => {
    try {
      const res = await api.toggleSubtask(subtask.id);
      if (res.success) {
        onSubtasksChange(
          subtasks.map((s) => (s.id === subtask.id ? res.subtask : s))
        );
      }
    } catch (err) {
      showError(err.message || 'Failed to toggle subtask');
    }
  };

  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      setLoading(true);
      const res = await api.createSubtask(taskId, newTitle.trim());
      if (res.success) {
        onSubtasksChange([...subtasks, res.subtask]);
        setNewTitle('');
      }
    } catch (err) {
      showError(err.message || 'Failed to add subtask');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSubtask = async (subtaskId) => {
    try {
      const res = await api.deleteSubtask(subtaskId);
      if (res.success) {
        onSubtasksChange(subtasks.filter((s) => s.id !== subtaskId));
      }
    } catch (err) {
      showError(err.message || 'Failed to delete subtask');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Subtask Progress Bar Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700' }}>
          <CheckCircle2 size={16} color="var(--primary)" />
          <span>Subtasks Checklist</span>
        </div>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '600' }}>
          {completedCount} of {subtasks.length} ({progressPercent}%)
        </span>
      </div>

      {/* Progress Track */}
      <div
        style={{
          width: '100%',
          height: '6px',
          backgroundColor: 'var(--bg-surface-elevated)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            width: `${progressPercent}%`,
            height: '100%',
            background: progressPercent === 100
              ? 'var(--status-completed)'
              : 'linear-gradient(90deg, var(--primary) 0%, var(--accent-cyan) 100%)',
            transition: 'width 0.3s ease-out'
          }}
        />
      </div>

      {/* Subtask Items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
        {subtasks.map((s) => (
          <div
            key={s.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-subtle)',
              transition: 'all var(--transition-fast)'
            }}
          >
            <div
              onClick={() => handleToggle(s)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                flex: 1
              }}
            >
              {s.is_completed === 1 ? (
                <CheckSquare size={17} color="var(--status-completed)" />
              ) : (
                <Square size={17} color="var(--text-muted)" />
              )}
              <span
                style={{
                  fontSize: '0.85rem',
                  color: s.is_completed === 1 ? 'var(--text-muted)' : 'var(--text-primary)',
                  textDecoration: s.is_completed === 1 ? 'line-through' : 'none'
                }}
              >
                {s.title}
              </span>
            </div>

            <button
              onClick={() => handleDeleteSubtask(s.id)}
              className="btn btn-ghost btn-icon btn-sm"
              title="Delete subtask"
              style={{ color: 'var(--text-muted)' }}
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>

      {/* Add Subtask Input Form */}
      <form onSubmit={handleAddSubtask} style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
        <input
          type="text"
          className="form-input"
          placeholder="Add a new subtask item (Press Enter)..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          disabled={loading}
          style={{ fontSize: '0.85rem', padding: '8px 12px' }}
        />
        <button type="submit" className="btn btn-secondary btn-sm" disabled={loading || !newTitle.trim()}>
          <Plus size={15} /> Add
        </button>
      </form>
    </div>
  );
}
