import bcrypt from 'bcryptjs';
import db from '../config/database.js';
import { generateToken } from '../middleware/auth.js';

export function register(req, res) {
  try {
    const { name, email, password, role = 'member', job_title = 'Team Member' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);
    const defaultAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;

    const result = db.prepare(`
      INSERT INTO users (name, email, password, role, avatar, job_title)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, email.toLowerCase(), hashedPassword, role, defaultAvatar, job_title);

    const newUser = db.prepare('SELECT id, name, email, role, avatar, job_title, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
    const token = generateToken(newUser);

    // Auto-join to default projects
    const defaultProjects = db.prepare('SELECT id FROM projects').all();
    const insertMember = db.prepare('INSERT OR IGNORE INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)');
    defaultProjects.forEach(p => {
      insertMember.run(p.id, newUser.id, 'member');
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: newUser
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Error registering user: ' + error.message });
  }
}

export function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const { password: _, ...userProfile } = user;
    const token = generateToken(userProfile);

    res.json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: userProfile
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Error logging in: ' + error.message });
  }
}

export function getCurrentUser(req, res) {
  try {
    const user = db.prepare('SELECT id, name, email, role, avatar, job_title, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function getDemoAccounts(req, res) {
  try {
    const users = db.prepare('SELECT id, name, email, role, avatar, job_title FROM users ORDER BY id ASC LIMIT 5').all();
    res.json({
      success: true,
      demoAccounts: users.map(u => ({
        ...u,
        defaultPassword: 'Password123!'
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export function updateProfile(req, res) {
  try {
    const { name, job_title, avatar } = req.body;
    db.prepare(`
      UPDATE users
      SET name = COALESCE(?, name),
          job_title = COALESCE(?, job_title),
          avatar = COALESCE(?, avatar)
      WHERE id = ?
    `).run(name, job_title, avatar, req.user.id);

    const updatedUser = db.prepare('SELECT id, name, email, role, avatar, job_title, created_at FROM users WHERE id = ?').get(req.user.id);
    res.json({ success: true, user: updatedUser, message: 'Profile updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
