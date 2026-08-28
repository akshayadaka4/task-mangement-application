import db from '../config/database.js';
import { getIO } from '../sockets/socketHandler.js';

export function getComments(req, res) {
  try {
    const { taskId } = req.params;
    const comments = db.prepare(`
      SELECT c.*, u.name as user_name, u.avatar as user_avatar, u.role as user_role
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.task_id = ?
      ORDER BY c.created_at ASC
    `).all(taskId);

    res.json({ success: true, comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function createComment(req, res) {
  try {
    const { taskId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    const task = db.prepare('SELECT id, title, task_code, assignee_id, creator_id FROM tasks WHERE id = ?').get(taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const result = db.prepare(`
      INSERT INTO comments (task_id, user_id, content)
      VALUES (?, ?, ?)
    `).run(taskId, req.user.id, content.trim());

    const newComment = db.prepare(`
      SELECT c.*, u.name as user_name, u.avatar as user_avatar, u.role as user_role
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `).get(result.lastInsertRowid);

    // Audit log
    db.prepare(`
      INSERT INTO activity_logs (task_id, user_id, action, details)
      VALUES (?, ?, 'comment_added', ?)
    `).run(taskId, req.user.id, `Added a comment: "${content.substring(0, 50)}${content.length > 50 ? '...' : ''}"`);

    // Notify assignee if not current user
    if (task.assignee_id && task.assignee_id !== req.user.id) {
      const notifRes = db.prepare(`
        INSERT INTO notifications (user_id, actor_id, task_id, type, title, message)
        VALUES (?, ?, ?, 'commented', 'New Comment on Task', ?)
      `).run(task.assignee_id, req.user.id, taskId, `${req.user.name} commented on "${task.title}"`);

      const notif = db.prepare(`
        SELECT n.*, u.name as actor_name, u.avatar as actor_avatar
        FROM notifications n
        LEFT JOIN users u ON n.actor_id = u.id
        WHERE n.id = ?
      `).get(notifRes.lastInsertRowid);

      const io = getIO();
      if (io) {
        io.to(`user_${task.assignee_id}`).emit('notification:new', notif);
      }
    }

    // Broadcast comment via WebSocket
    const io = getIO();
    if (io) {
      io.emit('comment:created', { taskId: Number(taskId), comment: newComment });
    }

    res.status(201).json({ success: true, comment: newComment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function deleteComment(req, res) {
  try {
    const { commentId } = req.params;
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(commentId);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    db.prepare('DELETE FROM comments WHERE id = ?').run(commentId);

    const io = getIO();
    if (io) {
      io.emit('comment:deleted', { taskId: comment.task_id, commentId: Number(commentId) });
    }

    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
