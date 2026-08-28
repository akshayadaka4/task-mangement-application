import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard.jsx';

export default function KanbanColumn({
  column,
  tasks = [],
  onSelectTask,
  onMoveTask,
  onQuickAdd
}) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    try {
      const dataStr = e.dataTransfer.getData('text/plain');
      if (dataStr) {
        const { id, status: oldStatus } = JSON.parse(dataStr);
        if (oldStatus !== column.id) {
          onMoveTask(id, column.id);
        }
      }
    } catch (err) {
      console.error('Drop error:', err);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        flex: '1 1 300px',
        minWidth: '280px',
        maxWidth: '340px',
        background: isDragOver ? 'var(--primary-light)' : 'var(--bg-surface)',
        border: isDragOver ? '1px dashed var(--primary)' : '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        maxHeight: 'calc(100vh - 160px)',
        transition: 'all var(--transition-fast)',
        overflow: 'hidden'
      }}
    >
      {/* Column Header */}
      <div
        style={{
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface-elevated)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              width: '10px',
              height: '10px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: column.color
            }}
          />
          <h3 style={{ fontSize: '0.9rem', fontWeight: '700' }}>{column.title}</h3>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: '700',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--bg-surface-hover)',
              color: 'var(--text-secondary)'
            }}
          >
            {tasks.length}
          </span>
        </div>

        <button
          onClick={() => onQuickAdd(column.id)}
          className="btn btn-ghost btn-icon btn-sm"
          title={`Add task to ${column.title}`}
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Column Cards Stream */}
      <div
        style={{
          padding: '14px',
          flex: 1,
          overflowY: 'auto',
          minHeight: '150px'
        }}
      >
        {tasks.length === 0 ? (
          <div
            style={{
              padding: '30px 10px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
              border: '1px dashed var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              margin: '8px 0'
            }}
          >
            No tasks in {column.title}
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onSelectTask={onSelectTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
