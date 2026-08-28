import React, { useState, useEffect } from 'react';
import { X, Plus, Save } from 'lucide-react';
import api from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function TaskModal({
  isOpen,
  onClose,
  initialData = null,
  projects = [],
  currentProject = null,
  users = [],
  onTaskSaved
}) {
  const isEditing = !!initialData?.id;
  const { success, error: showError } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project_id: currentProject?.id || (projects[0]?.id || 1),
    status: initialData?.defaultStatus || 'todo',
    priority: 'medium',
    assignee_id: '',
    due_date: '',
    estimated_hours: 0,
    tagInput: '',
    tags: []
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        project_id: initialData.project_id || currentProject?.id || (projects[0]?.id || 1),
        status: initialData.status || initialData.defaultStatus || 'todo',
        priority: initialData.priority || 'medium',
        assignee_id: initialData.assignee_id || '',
        due_date: initialData.due_date || '',
        estimated_hours: initialData.estimated_hours || 0,
        tagInput: '',
        tags: Array.isArray(initialData.tags) ? initialData.tags : []
      });
    } else {
      setFormData({
        title: '',
        description: '',
        project_id: currentProject?.id || (projects[0]?.id || 1),
        status: 'todo',
        priority: 'medium',
        assignee_id: '',
        due_date: '',
        estimated_hours: 0,
        tagInput: '',
        tags: ['Feature']
      });
    }
  }, [initialData, currentProject, projects]);

  if (!isOpen) return null;

  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = formData.tagInput.trim().replace(/,/g, '');
      if (val && !formData.tags.includes(val)) {
        setFormData({
          ...formData,
          tags: [...formData.tags, val],
          tagInput: ''
        });
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((t) => t !== tagToRemove)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showError('Please enter a task title');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        project_id: Number(formData.project_id),
        status: formData.status,
        priority: formData.priority,
        assignee_id: formData.assignee_id ? Number(formData.assignee_id) : null,
        due_date: formData.due_date || null,
        estimated_hours: Number(formData.estimated_hours) || 0,
        tags: formData.tags
      };

      if (isEditing) {
        const res = await api.updateTask(initialData.id, payload);
        if (res.success) {
          success('Task updated successfully');
          onTaskSaved(res.task);
          onClose();
        }
      } else {
        const res = await api.createTask(payload);
        if (res.success) {
          success('Task created successfully');
          onTaskSaved(res.task);
          onClose();
        }
      }
    } catch (err) {
      showError(err.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700' }}>
            {isEditing ? `Edit Task (${initialData.task_code || `#${initialData.id}`})` : 'Create New Task'}
          </h3>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div className="modal-body">
            {/* Title */}
            <div className="form-group">
              <label className="form-label">Task Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Implement WebSockets live sync and alerts"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                autoFocus
              />
            </div>

            {/* Project & Status Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Project *</label>
                <select
                  className="form-select"
                  value={formData.project_id}
                  onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                  required
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="backlog">Backlog</option>
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="in_review">In Review</option>
                  <option value="completed">Done</option>
                </select>
              </div>
            </div>

            {/* Priority & Assignee Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="form-select"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent Priority 🔥</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Assignee</label>
                <select
                  className="form-select"
                  value={formData.assignee_id}
                  onChange={(e) => setFormData({ ...formData, assignee_id: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.job_title || u.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Due Date & Estimated Hours Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Estimated Hours</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="form-input"
                  placeholder="e.g. 8"
                  value={formData.estimated_hours}
                  onChange={(e) => setFormData({ ...formData, estimated_hours: e.target.value })}
                />
              </div>
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                placeholder="Provide detailed context, acceptance criteria, or technical notes..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            {/* Tags */}
            <div className="form-group">
              <label className="form-label">Tags (Type and press Enter)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                {formData.tags.map((tag) => (
                  <span key={tag} className="tag-chip" style={{ padding: '3px 8px' }}>
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      style={{
                        background: 'none',
                        border: 'none',
                        marginLeft: '4px',
                        cursor: 'pointer',
                        color: 'var(--text-muted)'
                      }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                className="form-input"
                placeholder="Add tags (e.g. Frontend, Bug, Security, WebSockets)..."
                value={formData.tagInput}
                onChange={(e) => setFormData({ ...formData, tagInput: e.target.value })}
                onKeyDown={handleAddTag}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {isEditing ? <Save size={16} /> : <Plus size={16} />}
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
