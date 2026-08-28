import db from '../config/database.js';

export function getProjects(req, res) {
  try {
    const projects = db.prepare(`
      SELECT
        p.*,
        u.name as owner_name,
        u.avatar as owner_avatar,
        (SELECT COUNT(*) FROM tasks WHERE project_id = p.id) as total_tasks,
        (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND status = 'completed') as completed_tasks,
        (SELECT COUNT(*) FROM project_members WHERE project_id = p.id) as member_count
      FROM projects p
      LEFT JOIN users u ON p.owner_id = u.id
      ORDER BY p.created_at ASC
    `).all();

    res.json({ success: true, count: projects.length, projects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function getProjectById(req, res) {
  try {
    const { id } = req.params;
    const project = db.prepare(`
      SELECT p.*, u.name as owner_name, u.avatar as owner_avatar
      FROM projects p
      LEFT JOIN users u ON p.owner_id = u.id
      WHERE p.id = ?
    `).get(id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const members = db.prepare(`
      SELECT u.id, u.name, u.email, u.avatar, u.job_title, pm.role as project_role
      FROM project_members pm
      JOIN users u ON pm.user_id = u.id
      WHERE pm.project_id = ?
    `).all(id);

    res.json({ success: true, project: { ...project, members } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function createProject(req, res) {
  try {
    const { name, code, description = '' } = req.body;

    if (!name || !code) {
      return res.status(400).json({ success: false, message: 'Project name and code prefix are required' });
    }

    const existingCode = db.prepare('SELECT id FROM projects WHERE code = ?').get(code.toUpperCase());
    if (existingCode) {
      return res.status(409).json({ success: false, message: 'Project code is already in use' });
    }

    const result = db.prepare(`
      INSERT INTO projects (name, code, description, owner_id)
      VALUES (?, ?, ?, ?)
    `).run(name, code.toUpperCase(), description, req.user.id);

    const projectId = result.lastInsertRowid;

    // Add creator as admin member
    db.prepare('INSERT INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)').run(projectId, req.user.id, 'admin');

    // Add all existing team members to the new project for seamless collaboration
    const allUsers = db.prepare('SELECT id FROM users WHERE id != ?').all(req.user.id);
    const insertMember = db.prepare('INSERT OR IGNORE INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)');
    allUsers.forEach(u => insertMember.run(projectId, u.id, 'member'));

    const newProject = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
    res.status(201).json({ success: true, project: newProject, message: 'Project created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
