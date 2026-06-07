import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export function TaskCardOverlay({ task }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px', cursor: 'grabbing',
      opacity: task.completed ? 0.5 : 1, padding: '8px', background: '#1f1f1f',
      borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.5)', width: '240px'
    }}>
      <div style={{
          width: '16px', height: '16px', borderRadius: '4px', border: '1.5px solid #525252', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          backgroundColor: task.completed ? '#525252' : 'transparent', flexShrink: 0
        }}>
        {task.completed && <span style={{ color: 'white', fontSize: '10px' }}>✓</span>}
      </div>
      <span style={{ 
        flex: 1, color: task.completed ? '#737373' : '#d4d4d4', fontSize: '0.9rem',
        textDecoration: task.completed ? 'line-through' : 'none',
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
      }}>
        {task.title}
      </span>
    </div>
  );
}

export function CalendarTaskOverlay({ task }) {
  const getPastelColor = (color) => {
    switch(color) {
      case 'orange': return { bg: '#fcd34d', text: '#78350f' };
      case 'green': return { bg: '#bbf7d0', text: '#14532d' };
      case 'red': return { bg: '#fecaca', text: '#7f1d1d' };
      case 'blue': default: return { bg: '#e9d5ff', text: '#4c1d95' };
    }
  };

  const colors = getPastelColor(task.color);

  return (
    <div style={{
      width: '180px',
      height: '60px',
      background: colors.bg,
      padding: '10px 12px',
      borderRadius: '12px',
      overflow: 'hidden',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-start',
      gap: '2px',
      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)',
      border: task.completed ? '2px dashed #9ca3af' : 'none',
      opacity: task.completed ? 0.6 : 0.9,
      cursor: 'grabbing'
    }}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '4px',
        color: colors.text,
        fontWeight: '600',
        fontSize: '0.85rem'
      }}>
        {task.completed && (
          <div style={{
            width: '12px', height: '12px', borderRadius: '50%', backgroundColor: colors.text,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: colors.bg, fontSize: '8px', flexShrink: 0
          }}>✓</div>
        )}
        <span style={{ 
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          textDecoration: task.completed ? 'line-through' : 'none'
        }}>{task.title}</span>
      </div>
      <div style={{
        fontSize: '0.75rem',
        color: colors.text,
        opacity: 0.8
      }}>
        1 hr
      </div>
    </div>
  );
}

export function SortableTaskItem({ task, onToggle, onDelete, onEditClick }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });

  const isScheduled = !!task.startTime;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'grab',
    opacity: task.completed ? 0.5 : 1,
    border: !isScheduled ? '1.5px dashed rgba(255, 255, 255, 0.4)' : '1px solid transparent',
    padding: '8px',
    borderRadius: '8px',
    margin: '-8px' // offset padding
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners} 
      className="todo-item" 
      title={isScheduled ? "Đã có trên lịch" : "Chưa xếp lịch (Hãy kéo vào lịch)"}
      onClick={() => {
        if (onEditClick) onEditClick(task);
      }}
    >
      {/* Checkbox (Square with rounded corners) */}
      <div 
        onClick={(e) => { e.stopPropagation(); onToggle(task); }}
        onPointerDown={(e) => e.stopPropagation()} // Chặn sự kiện drag
        style={{
          width: '16px', 
          height: '16px', 
          borderRadius: '4px', 
          border: '1.5px solid #525252', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          cursor: 'pointer',
          backgroundColor: task.completed ? '#525252' : 'transparent',
          flexShrink: 0
        }}
      >
        {task.completed && <span style={{ color: 'white', fontSize: '10px' }}>✓</span>}
      </div>

      <span style={{ 
        flex: 1, 
        color: task.completed ? '#737373' : '#d4d4d4', 
        fontSize: '0.9rem',
        textDecoration: task.completed ? 'line-through' : 'none',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
      }}>
        {task.title}
      </span>
      
      <button 
        className="delete-btn"
        onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
        onPointerDown={(e) => e.stopPropagation()} // Chặn sự kiện drag
        style={{ 
          background: 'none', 
          border: 'none', 
          cursor: 'pointer',
          padding: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        title="Xóa"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
      </button>
    </div>
  );
}