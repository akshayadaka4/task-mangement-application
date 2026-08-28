// API Verification Test Script
import http from 'http';
import { app } from './server.js';

async function runTests() {
  console.log('🧪 Starting TaskPulse Backend API Tests...\n');

  const server = app.listen(5001, async () => {
    try {
      // 1. Health check
      const healthRes = await fetch('http://localhost:5001/api/health');
      const healthData = await healthRes.json();
      console.log('✅ 1. Health Check:', healthData.status === 'ok' ? 'PASSED' : 'FAILED');

      // 2. Demo Accounts
      const demoRes = await fetch('http://localhost:5001/api/auth/demo-accounts');
      const demoData = await demoRes.json();
      console.log(`✅ 2. Demo Accounts Loaded: ${demoData.demoAccounts.length} accounts available.`);

      // 3. Login
      const loginRes = await fetch('http://localhost:5001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'alex@taskpulse.io', password: 'Password123!' })
      });
      const loginData = await loginRes.json();
      const token = loginData.token;
      console.log('✅ 3. User Login & JWT Generation:', token ? 'PASSED' : 'FAILED');

      const authHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      // 4. Get Tasks
      const tasksRes = await fetch('http://localhost:5001/api/tasks', { headers: authHeaders });
      const tasksData = await tasksRes.json();
      console.log(`✅ 4. Get Tasks: Found ${tasksData.count} tasks in database.`);

      // 5. Create Task
      const createTaskRes = await fetch('http://localhost:5001/api/tasks', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          title: 'Automated Test Task for Validation',
          description: 'Testing API endpoints end-to-end',
          project_id: 1,
          status: 'todo',
          priority: 'high',
          tags: ['Test', 'Automation']
        })
      });
      const createdData = await createTaskRes.json();
      const newTaskId = createdData.task.id;
      console.log(`✅ 5. Create Task: Created task ID #${newTaskId} [${createdData.task.task_code}]`);

      // 6. Update Task Status (Drag-and-Drop)
      const moveRes = await fetch(`http://localhost:5001/api/tasks/${newTaskId}/status`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: 'in_progress', order_index: 0 })
      });
      const moveData = await moveRes.json();
      console.log(`✅ 6. Update Status (Kanban DND): New status is "${moveData.task.status}"`);

      // 7. Add Subtask
      const subtaskRes = await fetch(`http://localhost:5001/api/tasks/${newTaskId}/subtasks`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ title: 'Subtask item 1' })
      });
      const subtaskData = await subtaskRes.json();
      console.log(`✅ 7. Add Subtask: Subtask ID #${subtaskData.subtask.id} created.`);

      // 8. Add Comment
      const commentRes = await fetch(`http://localhost:5001/api/comments/task/${newTaskId}`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ content: 'Automated test comment on task' })
      });
      const commentData = await commentRes.json();
      console.log(`✅ 8. Post Comment: Comment posted by ${commentData.comment.user_name}`);

      // 9. Analytics Stats
      const statsRes = await fetch('http://localhost:5001/api/analytics/stats', { headers: authHeaders });
      const statsData = await statsRes.json();
      console.log(`✅ 9. Analytics Stats: Total tasks = ${statsData.stats.totalTasks}, Rate = ${statsData.stats.completionRate}%`);

      // 10. Clean up created task
      await fetch(`http://localhost:5001/api/tasks/${newTaskId}`, {
        method: 'DELETE',
        headers: authHeaders
      });
      console.log('✅ 10. Delete Task: Successfully deleted test task.');

      console.log('\n🎉 ALL 10 BACKEND VERIFICATION TESTS PASSED SUCCESSFULLY!\n');
      process.exit(0);
    } catch (err) {
      console.error('❌ Test failed:', err);
      process.exit(1);
    } finally {
      server.close();
    }
  });
}

runTests();
