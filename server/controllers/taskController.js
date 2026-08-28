import db from '../config/database.js';
import { getIO } from '../sockets/socketHandler.js';

function createNotification({ userId, actorId, taskId, type, title, message }) {
  try {
    if (!userId || userId === actorId) return; // Don't notify oneself
    const result = db.prepare(`
      INSERT INTO notifications (user_id, actor_id, task_id, type, title, message)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, actorId, taskId, type, title, message);

    const notification = db.prepare(`
      SELECT n.*, u.name as actor_name, u.avatar as actor_avatar
      FROM notifications n
      LEFT JOIN users u ON n.actor_id = u.id
      WHERE n.id = ?
    `).get(result.lastInsertRowid);

    const io = getIO();
    if (io) {
      io.to(`user_${userId}`).emit('notification:new', notification);
    }
  } catch (err) {
    console.error('Error creating notification:', err);
  }
}

function logActivity({ taskId, userId, action, details }) {
  try {
    db.prepare(`
      INSERT INTO activity_logs (task_id, user_id, action, details)
      VALUES (?, ?, ?, ?)
    `).run(taskId, userId, action, details);
  } catch (err) {
    console.error('Error logging activity:', err);
  }
}

export function getTasks(req, res) {
  try {
    const { projectId, status, priority, assigneeId, search } = req.query;

    let query = `
      SELECT
        t.*,
        p.name as project_name,
        p.code as project_code,
        u_assignee.name as assignee_name,
        u_assignee.avatar as assignee_avatar,
        u_assignee.email as assignee_email,
        u_creator.name as creator_name,
        u_creator.avatar as creator_avatar,
        (SELECT COUNT(*) FROM subtasks WHERE task_id = t.id) as subtasks_count,
        (SELECT COUNT(*) FROM subtasks WHERE task_id = t.id AND is_completed = 1) as subtasks_completed,
        (SELECT COUNT(*) FROM comments WHERE task_id = t.id) as comments_count
      FROM tasks t
      LEFT JOIN projects p ON t.project_id = p.id
      LEFT JOIN users u_assignee ON t.assignee_id = u_assignee.id
      LEFT JOIN users u_creator ON t.creator_id = u_creator.id
      WHERE 1=1
    `;

    const params = [];

    if (projectId) {
      query += ' AND t.project_id = ?';
      params.push(projectId);
    }

    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }

    if (priority) {
      query += ' AND t.priority = ?';
      params.push(priority);
    }

    if (assigneeId) {
      query += ' AND t.assignee_id = ?';
      params.push(assigneeId);
    }

    if (search) {
      query += ' AND (t.title LIKE ? OR t.description LIKE ? OR t.task_code LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY t.order_index ASC, t.created_at DESC';

    const tasks = db.prepare(query).all(...params);

    const formattedTasks = tasks.map(task => ({
      ...task,
      tags: JSON.parse(task.tags || '[]')
    }));

    res.json({ success: true, count: formattedTasks.length, tasks: formattedTasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ success: false, message: error.message });
  }
}

export function getTaskById(req, res) {
  try {
    const { id } = req.params;

    const task = db.prepare(`
      SELECT
        t.*,
        p.name as project_name,
        p.code as project_code,
        u_assignee.name as assignee_name,
        u_assignee.avatar as assignee_avatar,
        u_assignee.email as assignee_email,
        u_creator.name as creator_name,
        u_creator.avatar as creator_avatar
      FROM tasks t
      LEFT JOIN projects p ON t.project_id = p.id
      LEFT JOIN users u_assignee ON t.assignee_id = u_assignee.id
      LEFT JOIN users u_creator ON t.creator_id = u_creator.id
      WHERE t.id = ?
    `).get(id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.tags = JSON.parse(task.tags || '[]');

    const subtasks = db.prepare('SELECT * FROM subtasks WHERE task_id = ? ORDER BY id ASC').all(id);
    const comments = db.prepare(`
      SELECT c.*, u.name as user_name, u.avatar as user_avatar, u.role as user_role
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.task_id = ?
      ORDER BY c.created_at ASC
    `).all(id);

    const activityLogs = db.prepare(`
      SELECT a.*, u.name as user_name, u.avatar as user_avatar
      FROM activity_logs a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.task_id = ?
      ORDER BY a.created_at DESC
      LIMIT 20
    `).all(id);

    res.json({
      success: true,
      task: {
        ...task,
        subtasks,
        comments,
        activityLogs
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function createTask(req, res) {
  try {
    const {
      title,
      description = '',
      project_id,
      status = 'todo',
      priority = 'medium',
      assignee_id = null,
      due_date = null,
      estimated_hours = 0,
      tags = []
    } = req.body;

    if (!title || !project_id) {
      return res.status(400).json({ success: false, message: 'Title and project_id are required' });
    }

    const project = db.prepare('SELECT code FROM projects WHERE id = ?').get(project_id);
    const projectCode = project ? project.code : 'TASK';

    // Generate next task code
    const countRow = db.prepare('SELECT COUNT(*) as count FROM tasks WHERE project_id = ?').get(project_id);
    const taskCode = `${projectCode}-${countRow.count + 101}`;

    const maxOrder = db.prepare('SELECT COALESCE(MAX(order_index), 0) as max_order FROM tasks WHERE project_id = ? AND status = ?').get(project_id, status);

    const result = db.prepare(`
      INSERT INTO tasks (
        task_code, project_id, title, description, status, priority,
        order_index, assignee_id, creator_id, due_date, estimated_hours, tags
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      taskCode,
      project_id,
      title,
      description,
      status,
      priority,
      maxOrder.max_order + 1,
      assignee_id ? Number(assignee_id) : null,
      req.user.id,
      due_date,
      estimated_hours,
      JSON.stringify(tags)
    );

    const createdTaskId = result.lastInsertRowid;

    // Log Activity
    logActivity({
      taskId: createdTaskId,
      userId: req.user.id,
      action: 'created',
      details: `Created task "${title}" [${taskCode}]`
    });

    // Notify assignee if assigned to someone else
    if (assignee_id && Number(assignee_id) !== req.user.id) {
      createNotification({
        userId: Number(assignee_id),
        actorId: req.user.id,
        taskId: createdTaskId,
        type: 'assigned',
        title: 'New Task Assigned',
        message: `${req.user.name} assigned you to "${title}" (${taskCode})`
      });
    }

    const newTask = db.prepare(`
      SELECT
        t.*,
        p.name as project_name,
        p.code as project_code,
        u_assignee.name as assignee_name,
        u_assignee.avatar as assignee_avatar,
        u_assignee.email as assignee_email,
        u_creator.name as creator_name,
        u_creator.avatar as creator_avatar,
        0 as subtasks_count,
        0 as subtasks_completed,
        0 as comments_count
      FROM tasks t
      LEFT JOIN projects p ON t.project_id = p.id
      LEFT JOIN users u_assignee ON t.assignee_id = u_assignee.id
      LEFT JOIN users u_creator ON t.creator_id = u_creator.id
      WHERE t.id = ?
    `).get(createdTaskId);

    newTask.tags = JSON.parse(newTask.tags || '[]');

    const io = getIO();
    if (io) {
      io.emit('task:created', newTask);
    }

    res.status(201).json({ success: true, task: newTask, message: 'Task created successfully' });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
}

export function updateTask(req, res) {
  try {
    const { id } = req.params;
    const existingTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);

    if (!existingTask) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const {
      title = existingTask.title,
      description = existingTask.description,
      status = existingTask.status,
      priority = existingTask.priority,
      assignee_id = existingTask.assignee_id,
      due_date = existingTask.due_date,
      estimated_hours = existingTask.estimated_hours,
      tags = existingTask.tags ? JSON.parse(existingTask.tags) : []
    } = req.body;

    const parsedAssigneeId = assignee_id ? Number(assignee_id) : null;

    db.prepare(`
      UPDATE tasks
      SET title = ?,
          description = ?,
          status = ?,
          priority = ?,
          assignee_id = ?,
          due_date = ?,
          estimated_hours = ?,
          tags = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      title,
      description,
      status,
      priority,
      parsedAssigneeId,
      due_date,
      estimated_hours,
      JSON.stringify(tags),
      id
    );

    // Audit logs & notifications for changes
    if (existingTask.status !== status) {
      logActivity({
        taskId: id,
        userId: req.user.id,
        action: 'status_updated',
        details: `Moved status from ${existingTask.status} to ${status}`
      });

      if (parsedAssigneeId && parsedAssigneeId !== req.user.id) {
        createNotification({
          userId: parsedAssigneeId,
          actorId: req.user.id,
          taskId: id,
          type: 'status_changed',
          title: 'Task Status Updated',
          message: `${req.user.name} changed status of "${title}" to ${status.replace('_', ' ').toUpperCase()}`
        });
      }
    }

    if (existingTask.assignee_id !== parsedAssigneeId && parsedAssigneeId) {
      logActivity({
        taskId: id,
        userId: req.user.id,
        action: 'assigned',
        details: `Assigned task to user #${parsedAssigneeId}`
      });

      createNotification({
        userId: parsedAssigneeId,
        actorId: req.user.id,
        taskId: id,
        type: 'assigned',
        title: 'Task Assigned To You',
        message: `${req.user.name} assigned you to "${title}"`
      });
    }

    const updatedTask = db.prepare(`
      SELECT
        t.*,
        p.name as project_name,
        p.code as project_code,
        u_assignee.name as assignee_name,
        u_assignee.avatar as assignee_avatar,
        u_assignee.email as assignee_email,
        u_creator.name as creator_name,
        u_creator.avatar as creator_avatar,
        (SELECT COUNT(*) FROM subtasks WHERE task_id = t.id) as subtasks_count,
        (SELECT COUNT(*) FROM subtasks WHERE task_id = t.id AND is_completed = 1) as subtasks_completed,
        (SELECT COUNT(*) FROM comments WHERE task_id = t.id) as comments_count
      FROM tasks t
      LEFT JOIN projects p ON t.project_id = p.id
      LEFT JOIN users u_assignee ON t.assignee_id = u_assignee.id
      LEFT JOIN users u_creator ON t.creator_id = u_creator.id
      WHERE t.id = ?
    `).get(id);

    updatedTask.tags = JSON.parse(updatedTask.tags || '[]');

    const io = getIO();
    if (io) {
      io.emit('task:updated', updatedTask);
    }

    res.json({ success: true, task: updatedTask, message: 'Task updated successfully' });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
}

export function updateTaskStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, order_index } = req.body;

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const oldStatus = task.status;
    db.prepare(`
      UPDATE tasks
      SET status = ?,
          order_index = COALESCE(?, order_index),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, order_index !== undefined ? order_index : null, id);

    logActivity({
      taskId: id,
      userId: req.user.id,
      action: 'status_updated',
      details: `Status changed from ${oldStatus} to ${status}`
    });

    if (task.assignee_id && task.assignee_id !== req.user.id) {
      createNotification({
        userId: task.assignee_id,
        actorId: req.user.id,
        taskId: id,
        type: 'status_changed',
        title: 'Task Status Changed',
        message: `${req.user.name} moved "${task.title}" to ${status.replace('_', ' ')}`
      });
    }

    const updatedTask = db.prepare(`
      SELECT
        t.*,
        p.name as project_name,
        p.code as project_code,
        u_assignee.name as assignee_name,
        u_assignee.avatar as assignee_avatar,
        u_assignee.email as assignee_email,
        u_creator.name as creator_name,
        u_creator.avatar as creator_avatar,
        (SELECT COUNT(*) FROM subtasks WHERE task_id = t.id) as subtasks_count,
        (SELECT COUNT(*) FROM subtasks WHERE task_id = t.id AND is_completed = 1) as subtasks_completed,
        (SELECT COUNT(*) FROM comments WHERE task_id = t.id) as comments_count
      FROM tasks t
      LEFT JOIN projects p ON t.project_id = p.id
      LEFT JOIN users u_assignee ON t.assignee_id = u_assignee.id
      LEFT JOIN users u_creator ON t.creator_id = u_creator.id
      WHERE t.id = ?
    `).get(id);

    updatedTask.tags = JSON.parse(updatedTask.tags || '[]');

    const io = getIO();
    if (io) {
      io.emit('task:moved', { taskId: id, status, order_index, task: updatedTask });
    }

    res.json({ success: true, task: updatedTask, message: 'Status updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function deleteTask(req, res) {
  try {
    const { id } = req.params;
    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    db.prepare('DELETE FROM tasks WHERE id = ?').run(id);

    const io = getIO();
    if (io) {
      io.emit('task:deleted', { taskId: Number(id) });
    }

    res.json({ success: true, message: 'Task deleted successfully', taskId: Number(id) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

// Subtasks
export function createSubtask(req, res) {
  try {
    const { taskId } = req.params;
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Subtask title is required' });
    }

    const result = db.prepare(`
      INSERT INTO subtasks (task_id, title, is_completed)
      VALUES (?, ?, 0)
    `).run(taskId, title);

    const newSubtask = db.prepare('SELECT * FROM subtasks WHERE id = ?').get(result.lastInsertRowid);

    logActivity({
      taskId,
      userId: req.user.id,
      action: 'subtask_created',
      details: `Added subtask: "${title}"`
    });

    const io = getIO();
    if (io) {
      io.emit('subtask:created', { taskId: Number(taskId), subtask: newSubtask });
    }

    res.status(201).json({ success: true, subtask: newSubtask });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function toggleSubtask(req, res) {
  try {
    const { subtaskId } = req.params;
    const subtask = db.prepare('SELECT * FROM subtasks WHERE id = ?').get(subtaskId);

    if (!subtask) {
      return res.status(404).json({ success: false, message: 'Subtask not found' });
    }

    const newStatus = subtask.is_completed === 1 ? 0 : 1;
    db.prepare('UPDATE subtasks SET is_completed = ? WHERE id = ?').run(newStatus, subtaskId);

    const updated = db.prepare('SELECT * FROM subtasks WHERE id = ?').get(subtaskId);

    const io = getIO();
    if (io) {
      io.emit('subtask:updated', { taskId: subtask.task_id, subtask: updated });
    }

    res.json({ success: true, subtask: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function deleteSubtask(req, res) {
  try {
    const { subtaskId } = req.params;
    const subtask = db.prepare('SELECT * FROM subtasks WHERE id = ?').get(subtaskId);

    if (!subtask) {
      return res.status(404).json({ success: false, message: 'Subtask not found' });
    }

    db.prepare('DELETE FROM subtasks WHERE id = ?').run(subtaskId);

    const io = getIO();
    if (io) {
      io.emit('subtask:deleted', { taskId: subtask.task_id, subtaskId: Number(subtaskId) });
    }

    res.json({ success: true, message: 'Subtask deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
