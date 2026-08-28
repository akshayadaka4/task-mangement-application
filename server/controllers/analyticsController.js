import db from '../config/database.js';

export function getWorkspaceStats(req, res) {
  try {
    const { projectId } = req.query;

    const projectFilter = projectId ? 'WHERE project_id = ?' : '';
    const params = projectId ? [projectId] : [];

    // Total tasks
    const totalTasks = db.prepare(`SELECT COUNT(*) as count FROM tasks ${projectFilter}`).get(...params).count;

    // Status breakdown
    const statusRows = db.prepare(`
      SELECT status, COUNT(*) as count
      FROM tasks
      ${projectFilter}
      GROUP BY status
    `).all(...params);

    const statusCounts = {
      backlog: 0,
      todo: 0,
      in_progress: 0,
      in_review: 0,
      completed: 0
    };
    statusRows.forEach(r => {
      statusCounts[r.status] = r.count;
    });

    // Priority breakdown
    const priorityRows = db.prepare(`
      SELECT priority, COUNT(*) as count
      FROM tasks
      ${projectFilter}
      GROUP BY priority
    `).all(...params);

    const priorityCounts = {
      low: 0,
      medium: 0,
      high: 0,
      urgent: 0
    };
    priorityRows.forEach(r => {
      priorityCounts[r.priority] = r.count;
    });

    // Overdue tasks
    const overdueTasks = db.prepare(`
      SELECT COUNT(*) as count
      FROM tasks
      WHERE status != 'completed'
      AND due_date IS NOT NULL
      AND due_date < date('now')
      ${projectId ? 'AND project_id = ?' : ''}
    `).get(...params).count;

    // Completion percentage
    const completionRate = totalTasks > 0 ? Math.round((statusCounts.completed / totalTasks) * 100) : 0;

    // Team workload distribution
    const workload = db.prepare(`
      SELECT
        u.id as user_id,
        u.name as user_name,
        u.avatar as user_avatar,
        COUNT(t.id) as total_assigned,
        SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_count,
        SUM(CASE WHEN t.status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_count
      FROM users u
      LEFT JOIN tasks t ON u.id = t.assignee_id ${projectId ? 'AND t.project_id = ?' : ''}
      GROUP BY u.id
      ORDER BY total_assigned DESC
    `).all(...params);

    // Recent activity stream
    const recentActivity = db.prepare(`
      SELECT
        a.*,
        u.name as user_name,
        u.avatar as user_avatar,
        t.title as task_title,
        t.task_code
      FROM activity_logs a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN tasks t ON a.task_id = t.id
      ${projectId ? 'WHERE t.project_id = ?' : ''}
      ORDER BY a.created_at DESC
      LIMIT 10
    `).all(...params);

    res.json({
      success: true,
      stats: {
        totalTasks,
        completedTasks: statusCounts.completed,
        inProgressTasks: statusCounts.in_progress,
        overdueTasks,
        completionRate,
        statusCounts,
        priorityCounts,
        workload,
        recentActivity
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
}
