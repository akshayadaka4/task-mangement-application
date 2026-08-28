const BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('taskpulse_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401) {
        // Clear invalid token if expired
        localStorage.removeItem('taskpulse_token');
        localStorage.removeItem('taskpulse_user');
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getDemoAccounts: () => request('/auth/demo-accounts'),
  getMe: () => request('/auth/me'),
  updateProfile: (data) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),

  // Tasks
  getTasks: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') query.append(key, val);
    });
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return request(`/tasks${queryString}`);
  },
  getTaskById: (id) => request(`/tasks/${id}`),
  createTask: (taskData) => request('/tasks', { method: 'POST', body: JSON.stringify(taskData) }),
  updateTask: (id, taskData) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(taskData) }),
  updateTaskStatus: (id, status, order_index) =>
    request(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, order_index }) }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),

  // Subtasks
  createSubtask: (taskId, title) =>
    request(`/tasks/${taskId}/subtasks`, { method: 'POST', body: JSON.stringify({ title }) }),
  toggleSubtask: (subtaskId) =>
    request(`/tasks/subtasks/${subtaskId}/toggle`, { method: 'PATCH' }),
  deleteSubtask: (subtaskId) =>
    request(`/tasks/subtasks/${subtaskId}`, { method: 'DELETE' }),

  // Projects
  getProjects: () => request('/projects'),
  getProjectById: (id) => request(`/projects/${id}`),
  createProject: (projectData) => request('/projects', { method: 'POST', body: JSON.stringify(projectData) }),

  // Comments
  getComments: (taskId) => request(`/comments/task/${taskId}`),
  createComment: (taskId, content) =>
    request(`/comments/task/${taskId}`, { method: 'POST', body: JSON.stringify({ content }) }),
  deleteComment: (commentId) => request(`/comments/${commentId}`, { method: 'DELETE' }),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotificationAsRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsAsRead: () => request('/notifications/read-all', { method: 'PATCH' }),
  clearNotification: (id) => request(`/notifications/${id}`, { method: 'DELETE' }),

  // Users & Analytics
  getUsers: () => request('/users'),
  updateUserRole: (id, role) => request(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  getAnalytics: (projectId) => request(`/analytics/stats${projectId ? `?projectId=${projectId}` : ''}`)
};

export default api;
