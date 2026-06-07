import { FaTrash, FaCheck } from 'react-icons/fa';
import React from 'react';

const TaskList =  React.memo(({ tasks, onToggle, onDelete }) => {
  console.log('TaskList đang bị vẽ lại (Re-render)!'); // In ra để test
  return (
    // DANH SÁCH TASKS (Anh/chị hãy cắt HTML từ Dashboard.jsx dán vào đây)
    // Và nhớ thay đổi các biến theo hướng dẫn nhé!
    <div className="task-list">
            {tasks.map(task => (
                <div 
                    key = {task.id}
                    className = {`task-item task-color-${task.color || 'blue'} ${task.completed ? 'task-completed' : ''}`}
                >
                    <div className="task-item-body">
                        <h4 className="task-title">{task.title}</h4>
                        {task.description && <p className="task-description">{task.description}</p>}
                    </div>
                    <div className="task-item-actions">
                        <button onClick={() => onToggle(task)} className="task-action-btn" style={{ color: task.completed ? '#16a34a' : '#9ca3af' }} title={task.completed ? 'Đánh dấu chưa xong' : 'Đánh dấu hoàn thành'}>
                            <FaCheck />
                        </button>
                        <button onClick={() => onDelete(task.id)} className="task-action-btn task-action-delete" title="Xóa">
                            <FaTrash />
                        </button>
                    </div>
                </div>
            ))}
            </div>
  );
});

export default TaskList;
