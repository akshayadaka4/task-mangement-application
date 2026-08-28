import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from './context/AuthContext.jsx';
import { useSocket } from './context/SocketContext.jsx';
import { useToast } from './context/ToastContext.jsx';
import api from './services/api.js';

import Navbar from './components/layout/Navbar.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import KanbanBoard from './components/kanban/KanbanBoard.jsx';
import TaskListView from './components/list/TaskListView.jsx';
import AnalyticsDashboard from './components/analytics/AnalyticsDashboard.jsx';
import TeamManagement from './components/team/TeamManagement.jsx';
import TaskDetailsDrawer from './components/tasks/TaskDetailsDrawer.jsx';
import TaskModal from './components/tasks/TaskModal.jsx';
import Login from './components/auth/Login.jsx';
import Register from './components/auth/Register.jsx';

export default function App() {
  const { isAuthenticated, loading: authLoading, user } = useAuth();
  const { on, off } = useSocket();
  const { success, error: showError } = useToast();

  const [authView, setAuthView] = useState('login'); // 'login' | 'register'
  const [theme, setTheme] = useState(() => localStorage.getItem('taskpulse_theme') || 'dark');

  // Application Data States
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  // Navigation & View States
  const [activeView, setActiveView] = useState('kanban'); // 'kanban' | 'list' | 'analytics' | 'team'
  const [filterType, setFilterType] = useState('all'); // 'all' | 'my_tasks' | 'urgent' | 'in_progress' | 'completed'
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Drawers
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTaskData, setEditingTaskData] = useState(null);

  // Apply Theme Attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('taskpulse_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Fetch Projects & Users
  const loadInitialData = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [projRes, usersRes] = await Promise.all([
        api.getProjects(),
        api.getUsers()
      ]);
      if (projRes.success) setProjects(projRes.projects);
      if (usersRes.success) setUsers(usersRes.users);
    } catch (err) {
      console.error('Error fetching initial data:', err);
    }
  }, [isAuthenticated]);

  // Fetch Tasks with filters
  const loadTasks = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setLoadingTasks(true);
      const params = {};
      if (currentProject) params.projectId = currentProject.id;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.getTasks(params);
      if (res.success) {
        setTasks(res.tasks);
      }
    } catch (err) {
      console.error('Error loading tasks:', err);
    } finally {
      setLoadingTasks(false);
    }
  }, [isAuthenticated, currentProject, searchQuery]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // WebSocket Live Sync Listeners
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleTaskCreated = (newTask) => {
      setTasks((prev) => {
        if (prev.some((t) => t.id === newTask.id)) return prev;
        return [newTask, ...prev];
      });
    };

    const handleTaskUpdated = (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === updatedTask.id ? { ...t, ...updatedTask } : t))
      );
    };

    const handleTaskMoved = ({ taskId, status, order_index, task }) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === Number(taskId) ? (task ? { ...t, ...task } : { ...t, status, order_index }) : t))
      );
    };

    const handleTaskDeleted = ({ taskId }) => {
      setTasks((prev) => prev.filter((t) => t.id !== Number(taskId)));
      if (selectedTaskId === Number(taskId)) setSelectedTaskId(null);
    };

    on('task:created', handleTaskCreated);
    on('task:updated', handleTaskUpdated);
    on('task:moved', handleTaskMoved);
    on('task:deleted', handleTaskDeleted);

    return () => {
      off('task:created', handleTaskCreated);
      off('task:updated', handleTaskUpdated);
      off('task:moved', handleTaskMoved);
      off('task:deleted', handleTaskDeleted);
    };
  }, [isAuthenticated, selectedTaskId]);

  // Handle Drag & Drop status transition
  const handleMoveTask = async (taskId, newStatus) => {
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      await api.updateTaskStatus(taskId, newStatus);
    } catch (err) {
      showError('Failed to move task');
      loadTasks(); // rollback on failure
    }
  };

  // Handle Delete task
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await api.deleteTask(taskId);
      if (res.success) {
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        success('Task deleted');
      }
    } catch (err) {
      showError('Failed to delete task');
    }
  };

  // Filter tasks based on Sidebar filter
  const displayedTasks = tasks.filter((t) => {
    if (filterType === 'my_tasks') return t.assignee_id === user?.id;
    if (filterType === 'urgent') return t.priority === 'urgent' && t.status !== 'completed';
    if (filterType === 'in_progress') return t.status === 'in_progress';
    if (filterType === 'completed') return t.status === 'completed';
    return true;
  });

  if (authLoading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-app)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-medium)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Initializing TaskPulse...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return authView === 'login' ? (
      <Login onSwitchToRegister={() => setAuthView('register')} />
    ) : (
      <Register onSwitchToLogin={() => setAuthView('login')} />
    );
  }

  return (
    <div className="app-container">
      <div className="main-content">
        {/* Top Navbar */}
        <Navbar
          projects={projects}
          currentProject={currentProject}
          onSelectProject={(p) => setCurrentProject(p)}
          onOpenCreateTask={(initial) => {
            setEditingTaskData(initial || null);
            setIsCreateModalOpen(true);
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSelectTask={(id) => setSelectedTaskId(id)}
        />

        {/* Workspace Body: Sidebar + Main Views */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <Sidebar
            activeView={activeView}
            onSelectView={setActiveView}
            filterType={filterType}
            onSelectFilter={setFilterType}
            tasks={tasks}
            projects={projects}
            currentProject={currentProject}
            onSelectProject={(p) => setCurrentProject(p)}
          />

          <main className="page-body">
            {activeView === 'kanban' && (
              <KanbanBoard
                tasks={displayedTasks}
                onSelectTask={(id) => setSelectedTaskId(id)}
                onMoveTask={handleMoveTask}
                onOpenCreateTask={(initial) => {
                  setEditingTaskData(initial || null);
                  setIsCreateModalOpen(true);
                }}
                users={users}
              />
            )}

            {activeView === 'list' && (
              <TaskListView
                tasks={displayedTasks}
                onSelectTask={(id) => setSelectedTaskId(id)}
                onOpenCreateTask={() => {
                  setEditingTaskData(null);
                  setIsCreateModalOpen(true);
                }}
                onMoveTask={handleMoveTask}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {activeView === 'analytics' && (
              <AnalyticsDashboard currentProject={currentProject} />
            )}

            {activeView === 'team' && (
              <TeamManagement
                users={users}
                onRefreshUsers={loadInitialData}
              />
            )}
          </main>
        </div>
      </div>

      {/* Task Details Drawer */}
      {selectedTaskId && (
        <TaskDetailsDrawer
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
          onOpenEditModal={(taskData) => {
            setEditingTaskData(taskData);
            setIsCreateModalOpen(true);
          }}
          onTaskUpdated={(updatedTask) => {
            setTasks((prev) =>
              prev.map((t) => (t.id === updatedTask.id ? { ...t, ...updatedTask } : t))
            );
          }}
          onTaskDeleted={(deletedId) => {
            setTasks((prev) => prev.filter((t) => t.id !== deletedId));
            setSelectedTaskId(null);
          }}
          users={users}
        />
      )}

      {/* Create / Edit Task Modal */}
      <TaskModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingTaskData(null);
        }}
        initialData={editingTaskData}
        projects={projects}
        currentProject={currentProject}
        users={users}
        onTaskSaved={(savedTask) => {
          setTasks((prev) => {
            const index = prev.findIndex((t) => t.id === savedTask.id);
            if (index >= 0) {
              const updated = [...prev];
              updated[index] = { ...updated[index], ...savedTask };
              return updated;
            }
            return [savedTask, ...prev];
          });
        }}
      />
    </div>
  );
}
