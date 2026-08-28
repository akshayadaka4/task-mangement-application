import db from '../config/database.js';

export function getUsers(req, res) {
  try {
    const users = db.prepare(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        u.avatar,
        u.job_title,
        u.created_at,
        (SELECT COUNT(*) FROM tasks WHERE assignee_id = u.id) as assigned_tasks,
        (SELECT COUNT(*) FROM tasks WHERE assignee_id = u.id AND status = 'completed') as completed_tasks,
        (SELECT COUNT(*) FROM tasks WHERE assignee_id = u.id AND status = 'in_progress') as in_progress_tasks
      FROM users u
      ORDER BY u.name ASC
    `).all();

    res.json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function updateUserRole(req, res) {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['admin', 'manager', 'member', 'viewer'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    const updated = db.prepare('SELECT id, name, email, role, avatar, job_title FROM users WHERE id = ?').get(id);

    res.json({ success: true, user: updated, message: 'Role updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
