import bcrypt from 'bcryptjs';
import db, { initDatabase } from '../config/database.js';

export function seed() {
  initDatabase();

  // Check if users already exist
  const existingUsersCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (existingUsersCount > 0) {
    console.log('Database already has data. Skipping seed.');
    return;
  }

  console.log('🌱 Seeding database with realistic initial data...');

  const passwordHash = bcrypt.hashSync('Password123!', 10);

  // 1. Seed Users
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password, role, avatar, job_title)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const usersData = [
    {
      name: 'Sarah Connor',
      email: 'sarah@taskpulse.io',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      job_title: 'Engineering Director'
    },
    {
      name: 'Alex Rivera',
      email: 'alex@taskpulse.io',
      role: 'manager',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      job_title: 'Lead Full-Stack Architect'
    },
    {
      name: 'Elena Rostova',
      email: 'elena@taskpulse.io',
      role: 'member',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      job_title: 'Senior Product Designer'
    },
    {
      name: 'Marcus Chen',
      email: 'marcus@taskpulse.io',
      role: 'member',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
      job_title: 'Senior Frontend Engineer'
    },
    {
      name: 'Priya Sharma',
      email: 'priya@taskpulse.io',
      role: 'member',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      job_title: 'QA & Security Engineer'
    }
  ];

  const userIds = [];
  for (const u of usersData) {
    const res = insertUser.run(u.name, u.email, passwordHash, u.role, u.avatar, u.job_title);
    userIds.push(res.lastInsertRowid);
  }

  // 2. Seed Projects
  const insertProject = db.prepare(`
    INSERT INTO projects (name, code, description, owner_id)
    VALUES (?, ?, ?, ?)
  `);

  const p1 = insertProject.run(
    'TaskPulse Platform 2.0',
    'TP',
    'Enterprise real-time task orchestration, automated workflows, and collaboration engine.',
    userIds[0]
  );
  const p2 = insertProject.run(
    'Cloud Migration & DevSecOps',
    'OPS',
    'Modernizing core microservices infrastructure and multi-region failover cluster.',
    userIds[1]
  );

  const projectId1 = p1.lastInsertRowid;
  const projectId2 = p2.lastInsertRowid;

  // 3. Add Project Members
  const insertMember = db.prepare(`
    INSERT INTO project_members (project_id, user_id, role)
    VALUES (?, ?, ?)
  `);

  userIds.forEach(uid => {
    insertMember.run(projectId1, uid, uid === userIds[0] ? 'admin' : 'member');
    insertMember.run(projectId2, uid, uid === userIds[1] ? 'admin' : 'member');
  });

  // 4. Seed Tasks
  const insertTask = db.prepare(`
    INSERT INTO tasks (
      task_code, project_id, title, description, status, priority, order_index,
      assignee_id, creator_id, due_date, estimated_hours, tags
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tasksData = [
    {
      code: 'TP-101',
      proj: projectId1,
      title: 'Architect WebSocket Real-Time Synchronization Engine',
      desc: 'Implement two-way Socket.io gateway for live updates, drag-and-drop broadcast, and user presence markers.',
      status: 'in_progress',
      priority: 'urgent',
      order: 0,
      assignee: userIds[1],
      creator: userIds[0],
      due: '2026-09-02',
      hours: 16,
      tags: JSON.stringify(['Backend', 'WebSockets', 'Architecture'])
    },
    {
      code: 'TP-102',
      proj: projectId1,
      title: 'Design Glassmorphic Kanban & List Views UI System',
      desc: 'Create responsive, high-contrast dark/light mode tokens, smooth card drag animations, and accessible color contrast.',
      status: 'in_review',
      priority: 'high',
      order: 1,
      assignee: userIds[2],
      creator: userIds[0],
      due: '2026-08-30',
      hours: 12,
      tags: JSON.stringify(['UI/UX', 'Figma', 'CSS'])
    },
    {
      code: 'TP-103',
      proj: projectId1,
      title: 'Implement JWT Role-Based Authorization & Session Guard',
      desc: 'Build secure token exchange, expiration refresh, middleware validation, and permission hierarchy for Admin, Manager, and Members.',
      status: 'completed',
      priority: 'high',
      order: 2,
      assignee: userIds[1],
      creator: userIds[0],
      due: '2026-08-25',
      hours: 8,
      tags: JSON.stringify(['Security', 'Auth', 'API'])
    },
    {
      code: 'TP-104',
      proj: projectId1,
      title: 'Build Interactive Subtasks Checklist with Progress Engine',
      desc: 'Allow hierarchical task breakdown, inline quick-add, completion calculation, and activity tracking.',
      status: 'in_progress',
      priority: 'medium',
      order: 3,
      assignee: userIds[3],
      creator: userIds[1],
      due: '2026-09-05',
      hours: 6,
      tags: JSON.stringify(['Frontend', 'React', 'Feature'])
    },
    {
      code: 'TP-105',
      proj: projectId1,
      title: 'Implement Real-Time Notification Bell & Toast Alerts',
      desc: 'Send instant notification alerts on task assignments, status transitions, and team comments with unread counters.',
      status: 'todo',
      priority: 'high',
      order: 4,
      assignee: userIds[3],
      creator: userIds[1],
      due: '2026-09-08',
      hours: 10,
      tags: JSON.stringify(['Notifications', 'Real-Time', 'UI'])
    },
    {
      code: 'TP-106',
      proj: projectId1,
      title: 'Produce Team Velocity & Productivity Analytics Dashboard',
      desc: 'Compute task completion rates, sprint bottlenecks, priority distributions, and individual workload charts.',
      status: 'todo',
      priority: 'medium',
      order: 5,
      assignee: userIds[0],
      creator: userIds[0],
      due: '2026-09-12',
      hours: 14,
      tags: JSON.stringify(['Analytics', 'Dashboard', 'Metrics'])
    },
    {
      code: 'TP-107',
      proj: projectId1,
      title: 'Conduct Automated End-to-End & Security Penetration Testing',
      desc: 'Verify CORS policies, input validation sanitization, SQL injection prevention, and WebSocket load tolerance.',
      status: 'backlog',
      priority: 'high',
      order: 6,
      assignee: userIds[4],
      creator: userIds[0],
      due: '2026-09-18',
      hours: 20,
      tags: JSON.stringify(['QA', 'Security', 'Testing'])
    },
    {
      code: 'OPS-201',
      proj: projectId2,
      title: 'Deploy Automated CI/CD Pipeline with Zero-Downtime Rollouts',
      desc: 'Configure automated test runner, build artifact generation, container registry caching, and rollback scripts.',
      status: 'in_progress',
      priority: 'high',
      order: 0,
      assignee: userIds[1],
      creator: userIds[1],
      due: '2026-09-04',
      hours: 18,
      tags: JSON.stringify(['DevOps', 'CI/CD', 'Docker'])
    },
    {
      code: 'OPS-202',
      proj: projectId2,
      title: 'Setup Distributed Logging & Real-Time Performance Tracing',
      desc: 'Integrate health checks, latency monitoring, error rate alarms, and audit log persistence.',
      status: 'todo',
      priority: 'medium',
      order: 1,
      assignee: userIds[4],
      creator: userIds[1],
      due: '2026-09-15',
      hours: 12,
      tags: JSON.stringify(['Monitoring', 'Infrastructure'])
    }
  ];

  const taskIds = [];
  for (const t of tasksData) {
    const res = insertTask.run(
      t.code, t.proj, t.title, t.desc, t.status, t.priority, t.order,
      t.assignee, t.creator, t.due, t.hours, t.tags
    );
    taskIds.push(res.lastInsertRowid);
  }

  // 5. Seed Subtasks
  const insertSubtask = db.prepare(`
    INSERT INTO subtasks (task_id, title, is_completed)
    VALUES (?, ?, ?)
  `);

  insertSubtask.run(taskIds[0], 'Configure Socket.io server with CORS and handshake auth', 1);
  insertSubtask.run(taskIds[0], 'Implement room broadcast for project workspace', 1);
  insertSubtask.run(taskIds[0], 'Handle client reconnection and state hydration', 0);
  insertSubtask.run(taskIds[0], 'Emit typing and live presence indicators', 0);

  insertSubtask.run(taskIds[1], 'Define CSS root tokens for light & dark palettes', 1);
  insertSubtask.run(taskIds[1], 'Build smooth HTML5 drag-and-drop column interaction', 1);
  insertSubtask.run(taskIds[1], 'Add priority chip badges and avatar stack', 1);

  insertSubtask.run(taskIds[2], 'Create bcrypt password hashing on signup', 1);
  insertSubtask.run(taskIds[2], 'Build JWT token generator and verify middleware', 1);
  insertSubtask.run(taskIds[2], 'Protect private task endpoints', 1);

  insertSubtask.run(taskIds[3], 'Create subtask CRUD REST API', 1);
  insertSubtask.run(taskIds[3], 'Build inline subtask checkbox toggle component', 0);
  insertSubtask.run(taskIds[3], 'Compute completion percentage progress bar', 0);

  // 6. Seed Comments
  const insertComment = db.prepare(`
    INSERT INTO comments (task_id, user_id, content, created_at)
    VALUES (?, ?, ?, datetime('now', ?))
  `);

  insertComment.run(taskIds[0], userIds[0], 'Let us make sure the WebSocket connection handles auto-reconnect gracefully.', '-2 hours');
  insertComment.run(taskIds[0], userIds[1], 'Handshake authentication with JWT is active and passing test connections!', '-1 hours');
  insertComment.run(taskIds[1], userIds[2], 'Dark mode colors adjusted with high contrast AA compliance.', '-3 hours');
  insertComment.run(taskIds[3], userIds[3], 'Starting work on the subtask progress animation.', '-30 minutes');

  // 7. Seed Notifications
  const insertNotification = db.prepare(`
    INSERT INTO notifications (user_id, actor_id, task_id, type, title, message, is_read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
  `);

  insertNotification.run(
    userIds[1],
    userIds[0],
    taskIds[0],
    'assigned',
    'New Task Assigned',
    'Sarah Connor assigned you to "Architect WebSocket Real-Time Synchronization Engine"',
    0,
    '-2 hours'
  );

  insertNotification.run(
    userIds[2],
    userIds[0],
    taskIds[1],
    'status_changed',
    'Task Moved to In Review',
    'Task "Design Glassmorphic Kanban & List Views UI System" is ready for review',
    0,
    '-1 hours'
  );

  insertNotification.run(
    userIds[3],
    userIds[1],
    taskIds[3],
    'assigned',
    'New Task Assigned',
    'Alex Rivera assigned you to "Build Interactive Subtasks Checklist with Progress Engine"',
    1,
    '-1 day'
  );

  // 8. Seed Activity Logs
  const insertActivity = db.prepare(`
    INSERT INTO activity_logs (task_id, user_id, action, details, created_at)
    VALUES (?, ?, ?, ?, datetime('now', ?))
  `);

  insertActivity.run(taskIds[0], userIds[0], 'created', 'Task created by Sarah Connor', '-1 day');
  insertActivity.run(taskIds[0], userIds[1], 'status_updated', 'Status updated to In Progress', '-4 hours');
  insertActivity.run(taskIds[1], userIds[2], 'status_updated', 'Status updated to In Review', '-2 hours');
  insertActivity.run(taskIds[2], userIds[1], 'status_updated', 'Status marked Completed', '-1 day');

  console.log('✅ Database seeded successfully with realistic task management data.');
}

// Allow direct execution: node seed/seedData.js
if (process.argv[1] && process.argv[1].endsWith('seedData.js')) {
  seed();
}
