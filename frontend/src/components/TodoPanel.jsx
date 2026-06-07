import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableTaskItem } from './SortableTaskItem';
import MiniCalendar from './MiniCalendar';
import { useState, useEffect, useRef } from 'react';

function TodoPanel({ tasks, currentDate, setCurrentDate, setViewMode, onToggle, onDelete, onAddClick, onRenameGroup, onDeleteGroup, onEditClick }) {
  // Load groups from localStorage or use defaults
  const [groups, setGroups] = useState(() => {
    const saved = localStorage.getItem('todo_groups');
    return saved ? JSON.parse(saved) : ['This week', 'This month', 'Personal', 'Books to read'];
  });

  // Save to localStorage whenever groups change
  useEffect(() => {
    localStorage.setItem('todo_groups', JSON.stringify(groups));
  }, [groups]);

  const [collapsedGroups, setCollapsedGroups] = useState({
    'This month': true,
    'Books to read': true
  });

  // Edit group state
  const [editingGroup, setEditingGroup] = useState(null);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef(null);

  // Focus input when editing starts
  useEffect(() => {
    if (editingGroup !== null && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingGroup]);

  const toggleGroup = (groupName) => {
    if (editingGroup === groupName) return; // Không collapse khi đang edit
    setCollapsedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

  const handleAddGroup = () => {
    const baseName = "New Group";
    let newName = baseName;
    let counter = 1;
    while (groups.includes(newName)) {
      newName = `${baseName} ${counter}`;
      counter++;
    }
    setGroups([newName, ...groups]);
    setCollapsedGroups(prev => ({ ...prev, [newName]: false }));
    startEdit(newName);
  };

  const startEdit = (groupName) => {
    setEditingGroup(groupName);
    setEditValue(groupName);
  };

  const saveEdit = () => {
    if (editingGroup !== null) {
      const trimmedValue = editValue.trim();
      if (trimmedValue && trimmedValue !== editingGroup && !groups.includes(trimmedValue)) {
        // Cập nhật danh sách groups
        setGroups(groups.map(g => g === editingGroup ? trimmedValue : g));
        
        // Cập nhật collapsed state
        setCollapsedGroups(prev => {
          const next = { ...prev };
          next[trimmedValue] = next[editingGroup];
          delete next[editingGroup];
          return next;
        });

        // Gọi API cập nhật các task thuộc group cũ sang group mới
        if (onRenameGroup) {
          onRenameGroup(editingGroup, trimmedValue);
        }
      }
      setEditingGroup(null);
    }
  };

  const handleDeleteGroup = (groupName) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa group "${groupName}" không?\nCảnh báo: Toàn bộ task trong group này cũng sẽ bị xóa!`)) {
      setGroups(groups.filter(g => g !== groupName));
      if (onDeleteGroup) {
        onDeleteGroup(groupName);
      }
    }
  };

  return (
    <div style={{
      width: '280px',
      backgroundColor: '#0a0a0a', // Dark mode
      color: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      position: 'relative'
    }}>
      {/* Header */}
      <div style={{ padding: '24px 20px 16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 'bold', color: '#ffffff' }}>Todos</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={handleAddGroup} title="Thêm Group" style={{ background: '#262626', border: 'none', color: '#fff', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </button>
          <button style={{ background: '#262626', border: 'none', color: '#fff', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2px' }}>
            <div style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: 'currentColor' }}></div>
            <div style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: 'currentColor' }}></div>
          </button>
        </div>
      </div>

      <MiniCalendar 
         currentDate={currentDate} 
         onChangeDate={(date) => {
           setCurrentDate(date);
           if (setViewMode) setViewMode('day');
         }} 
      />

      {/* Task Groups */}
      <div className="dark-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 20px', paddingBottom: '20px' }}>
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {groups.map((group) => {
            const groupTasks = tasks.filter(t => t.groupName === group);
            const isCollapsed = collapsedGroups[group];
            const isEditing = editingGroup === group;
            
            return (
              <div key={group} style={{ marginBottom: '12px', background: '#171717', borderRadius: '12px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: isCollapsed ? '0' : '16px' }}>
                  
                  {isEditing ? (
                    <input 
                      ref={inputRef}
                      type="text" 
                      value={editValue} 
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={saveEdit}
                      onKeyDown={(e) => { if(e.key === 'Enter') saveEdit(); }}
                      style={{ flex: 1, background: 'transparent', border: '1px solid #333', color: '#d8b4fe', fontSize: '0.9rem', fontWeight: '600', padding: '2px 4px', borderRadius: '4px', outline: 'none' }}
                    />
                  ) : (
                    <h3 
                      onDoubleClick={() => startEdit(group)}
                      title="Nhấp đúp để sửa tên nhóm"
                      style={{ margin: 0, fontSize: '0.9rem', color: isCollapsed ? '#a3a3a3' : '#d8b4fe', fontWeight: '600', cursor: 'text', flex: 1 }}
                    >
                      {group}
                    </h3>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteGroup(group); }} 
                      title="Xóa nhóm này"
                      style={{ background: 'transparent', border: 'none', color: '#737373', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                    
                    <button 
                      onClick={() => toggleGroup(group)} 
                      style={{ background: 'transparent', border: 'none', color: '#a3a3a3', cursor: 'pointer', fontSize: '1.2rem', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px' }}
                    >
                      {isCollapsed ? '+' : '−'}
                    </button>
                  </div>
                </div>
                
                {!isCollapsed && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {groupTasks.map(task => (
                      <SortableTaskItem 
                        key={task.id} 
                        task={task} 
                        onToggle={onToggle}
                        onDelete={onDelete}
                        onEditClick={onEditClick}
                      />
                    ))}
                    
                    {/* Nút thêm Todo */}
                    <div 
                      onClick={() => onAddClick(group)}
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', opacity: 0.6, marginTop: '8px' }}
                    >
                      <div style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1.5px solid #737373', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                      </div>
                      <span style={{ fontSize: '0.9rem', color: '#737373' }}>Todo</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </SortableContext>
      </div>
    </div>
  );
}

export default TodoPanel;
