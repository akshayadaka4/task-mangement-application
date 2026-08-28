# TaskPulse - Real-Time Collaborative Task Management System

A modern, production-grade full-stack task management application designed for agile development teams, featuring real-time collaboration, WebSocket live synchronization, drag-and-drop Kanban boards, sortable task lists, role-based authorization (JWT), in-app notifications, and productivity analytics.

---

## ✨ Key Features & Capabilities

- 🔐 **Authentication & Authorization**: Secure JWT-based authentication with bcrypt password hashing and role-based permissions (`Admin`, `Manager`, `Member`, `Viewer`).
- ⚡ **Real-Time Collaboration**: Instant bidirectional synchronization via WebSockets (Socket.io). Moving a task, posting comments, or changing assignees updates across all connected team members in real-time.
- 📋 **Interactive Kanban Board**: Fluid HTML5 drag-and-drop task movement across customizable workflow columns (`Backlog`, `To Do`, `In Progress`, `In Review`, `Done`).
- 📊 **Sortable & Filterable List View**: Multi-column sorting (Code, Title, Priority, Due Date), status dropdowns, fast search, and instant filters.
- ✅ **Subtasks & Progress Tracking**: Hierarchical subtask breakdown with real-time checkbox toggling and animated progress indicators.
- 💬 **Discussion & Audit Trail**: Real-time comment stream on tasks with author roles and complete activity history logs.
- 🔔 **Live In-App Notifications**: Real-time toast alerts and animated notification bell with badge counters for task assignments, status changes, and team comments.
- 📈 **Productivity & Velocity Analytics**: Interactive dashboards for completion rates, overdue tasks, status/priority breakdowns, and team workload distribution.
- 👥 **Team Roster & Live Presence**: Live online/offline presence markers and workload visibility.
- 🌙 **Dark & Light Mode**: Glassmorphic theme system with CSS design tokens.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Vanilla CSS Design System, Lucide React Icons, Socket.io-client
- **Backend**: Node.js, Express.js (ES Modules), Socket.io, Better-SQLite3
- **Database**: SQLite (Automated schema migration & pre-seeded realistic project data)
- **Security**: JSON Web Tokens (JWT), Bcrypt password hashing, CORS

---

## 🚀 Quick Start Guide

### 1. Install All Dependencies
From the project root:
```bash
npm run install:all
```

### 2. Start Client & Server Concurrently
```bash
npm run dev
```
- **Backend API & WebSockets**: `http://localhost:5050`
- **Frontend Web Application**: `http://localhost:5173`

---

## 👤 Pre-Seeded Demo Accounts (1-Click Login)

The app comes pre-configured with 5 realistic demo accounts for instant evaluation:

| Name | Role | Email | Default Password |
|---|---|---|---|
| **Sarah Connor** | Admin | `sarah@taskpulse.io` | `Password123!` |
| **Alex Rivera** | Manager / Lead Architect | `alex@taskpulse.io` | `Password123!` |
| **Elena Rostova** | Product Designer | `elena@taskpulse.io` | `Password123!` |
| **Marcus Chen** | Frontend Engineer | `marcus@taskpulse.io` | `Password123!` |
| **Priya Sharma** | QA & Security Engineer | `priya@taskpulse.io` | `Password123!` |

*(You can also register a brand-new custom account anytime on the registration page)*

---

## 📡 API Endpoints Reference

### Authentication
- `POST /api/auth/register` - Create account & generate JWT
- `POST /api/auth/login` - Authenticate & obtain JWT
- `GET /api/auth/demo-accounts` - Fetch pre-seeded demo accounts
- `GET /api/auth/me` - Get authenticated profile
- `PUT /api/auth/profile` - Update user profile

### Tasks & Subtasks
- `GET /api/tasks` - Fetch tasks (supports `?projectId=`, `?status=`, `?priority=`, `?search=`)
- `GET /api/tasks/:id` - Fetch task details with subtasks, comments, and activity logs
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task details
- `PATCH /api/tasks/:id/status` - Move status / Kanban column
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:taskId/subtasks` - Create subtask
- `PATCH /api/tasks/subtasks/:subtaskId/toggle` - Toggle subtask completion
- `DELETE /api/tasks/subtasks/:subtaskId` - Remove subtask

### Real-Time Comments & Notifications
- `GET /api/comments/task/:taskId` - Get task comments
- `POST /api/comments/task/:taskId` - Post comment (broadcasts live via WebSocket)
- `GET /api/notifications` - Get user notifications with unread count
- `PATCH /api/notifications/:id/read` - Mark single notification as read
- `PATCH /api/notifications/read-all` - Mark all notifications as read

### Analytics & Team
- `GET /api/analytics/stats` - Fetch productivity metrics, velocity, and workload distribution
- `GET /api/users` - Fetch team member directory with workload stats
- `PATCH /api/users/:id/role` - Update member role (Admin access required)
