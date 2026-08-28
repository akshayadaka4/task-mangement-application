import React, { useState } from 'react';
import { Filter, X, Plus } from 'lucide-react';
import KanbanColumn from './KanbanColumn.jsx';

const COLUMNS = [
  { id: 'backlog', title: 'Backlog', color: 'var(--status-backlog)' },
  { id: 'todo', title: 'To Do', color: 'var(--status-todo)' },
  { id: 'in_progress', title: 'In Progress', color: 'var(--status-in-progress)' },
  { id: 'in_review', title: 'In Review', color: 'var(--status-in-review)' },
  { id: 'completed', title: 'Done', color: 'var(--status-completed)' }
];

export default function KanbanBoard({
  tasks = [],
  onSelectTask,
  onMoveTask,
  onOpenCreateTask,
  users = []
}) {
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');

  const filteredTasks = tasks.filter((t) => {
    if (priorityFilter && t.priority !== priorityFilter) return false;
    if (assigneeFilter && t.assignee_id !== Number(assigneeFilter)) return false;
    return true;
  });

  const getTasksByStatus = (status) => {
    return filteredTasks.filter((t) => t.status === status);
  };

  const handleQuickAdd = (status) => {
    onOpenCreateTask({ defaultStatus: status });
  };

  const activeFiltersCount = (priorityFilter ? 1 : 0) + (assigneeFilter ? 1 : 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Board Filter Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            <Filter size={15} /> Filters:
          </div>

          {/* Priority filter buttons */}
          {['low', 'medium', 'high', 'urgent'].map((p) => {
            const isSelected = priorityFilter === p;
            return (
              <button
                key={p}
                onClick={() => setPriorityFilter(isSelected ? '' : p)}
                className="btn btn-sm"
                style={{
                  fontSize: '0.75rem',
                  textTransform: 'capitalize',
                  background: isSelected ? 'var(--primary-light)' : 'var(--bg-surface-elevated)',
                  borderColor: isSelected ? 'var(--primary)' : 'var(--border-medium)',
                  color: isSelected ? 'var(--primary)' : 'var(--text-secondary)'
                }}
              >
                {p}
              </button>
            );
          })}

          {/* Assignee selector */}
          <select
            className="form-select"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            style={{ width: '160px', padding: '5px 10px', fontSize: '0.8rem' }}
          >
            <option value="">All Assignees</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>

          {activeFiltersCount > 0 && (
            <button
              onClick={() => {
                setPriorityFilter('');
                setAssigneeFilter('');
              }}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '0.75rem', color: 'var(--priority-urgent)' }}
            >
              <X size={13} /> Clear Filters
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Showing <strong>{filteredTasks.length}</strong> of <strong>{tasks.length}</strong> tasks
          </span>
          <button className="btn btn-primary btn-sm" onClick={() => onOpenCreateTask()}>
            <Plus size={15} /> Add Task
          </button>
        </div>
      </div>

      {/* Kanban Horizontal Scroll Columns */}
      <div
        style={{
          display: 'flex',
          gap: '18px',
          overflowX: 'auto',
          paddingBottom: '16px',
          flex: 1,
          alignItems: 'stretch'
        }}
      >
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            tasks={getTasksByStatus(col.id)}
            onSelectTask={onSelectTask}
            onMoveTask={onMoveTask}
            onQuickAdd={handleQuickAdd}
          />
        ))}
      </div>
    </div>
  );
}
