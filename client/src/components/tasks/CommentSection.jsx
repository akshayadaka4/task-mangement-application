import React, { useState } from 'react';
import { MessageSquare, Send, Trash2 } from 'lucide-react';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function CommentSection({ taskId, comments = [], onCommentsChange }) {
  const { user } = useAuth();
  const { error: showError } = useToast();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      setLoading(true);
      const res = await api.createComment(taskId, content.trim());
      if (res.success) {
        onCommentsChange([...comments, res.comment]);
        setContent('');
      }
    } catch (err) {
      showError(err.message || 'Failed to post comment');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      const res = await api.deleteComment(commentId);
      if (res.success) {
        onCommentsChange(comments.filter((c) => c.id !== commentId));
      }
    } catch (err) {
      showError(err.message || 'Failed to delete comment');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700' }}>
        <MessageSquare size={16} color="var(--accent-cyan)" />
        <span>Discussion ({comments.length})</span>
      </div>

      {/* Comments List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {comments.length === 0 ? (
          <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            No comments yet. Start the conversation!
          </div>
        ) : (
          comments.map((c) => {
            const isAuthor = c.user_id === user?.id || user?.role === 'admin';
            return (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <img
                  src={c.user_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.user_name}`}
                  alt={c.user_name}
                  className="avatar avatar-sm"
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: '700' }}>{c.user_name}</span>
                      <span className="tag-chip" style={{ fontSize: '0.65rem' }}>{c.user_role || 'member'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {new Date(c.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                      {isAuthor && (
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="btn btn-ghost btn-icon btn-sm"
                          title="Delete comment"
                          style={{ padding: '2px', color: 'var(--text-muted)' }}
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                    {c.content}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* New Comment Input */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <textarea
          className="form-textarea"
          placeholder="Write a comment or update team members..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={loading}
          rows={2}
          style={{ minHeight: '60px', fontSize: '0.85rem' }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={loading || !content.trim()}
          >
            <Send size={14} /> Send Comment
          </button>
        </div>
      </form>
    </div>
  );
}
