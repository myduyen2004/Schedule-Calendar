import { Outlet, useLocation } from 'react-router-dom';
import { DndContext, pointerWithin, DragOverlay } from '@dnd-kit/core';
import IconNav from './IconNav';
import TodoPanel from './TodoPanel';
import useTasks from '../hooks/useTasks';
import { useState, useMemo } from 'react';
import { TaskCardOverlay, CalendarTaskOverlay } from './SortableTaskItem';

function MainLayout() {
  const taskProps = useTasks();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();
  const isDashboard = location.pathname === '/dashboard';

  // Tìm task đang được kéo
  const activeTask = useMemo(() => {
    if (!taskProps.activeId) return null;
    return taskProps.tasks.find(t => t.id === taskProps.activeId);
  }, [taskProps.activeId, taskProps.tasks]);

  const isOverCalendar = taskProps.activeOverId === 'calendar-board' || (taskProps.activeOverId && taskProps.activeOverId.toString().startsWith('slot-'));

  return (
    <DndContext 
      collisionDetection={pointerWithin} 
      onDragStart={taskProps.handleDragStart} 
      onDragOver={taskProps.handleDragOver}
      onDragEnd={taskProps.handleDragEnd}
    >
      <div className="app-container">
        {/* Cột 1: Menu Icon cực hẹp */}
        <IconNav toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        {/* Cột 2: Danh sách Task (Đã lấy dữ liệu từ useTasks truyền vào) */}
        {isSidebarOpen && isDashboard && (
          <TodoPanel 
            tasks={taskProps.filteredTasks}
            currentDate={taskProps.currentDate}
            setCurrentDate={taskProps.setCurrentDate}
            setViewMode={taskProps.setViewMode}
            onToggle={taskProps.toggleComplete}
            onDelete={taskProps.deleteTask}
            onAddClick={taskProps.handleAddClick}
            onRenameGroup={taskProps.renameGroupTasks}
            onDeleteGroup={taskProps.deleteGroupTasks}
            onEditClick={taskProps.handleEditClick}
          />
        )}

        {/* Cột 3: Nội dung chính (Sẽ dùng làm Calendar) */}
        <div className="main-content" style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
          <Outlet context={{ ...taskProps, isSidebarOpen, toggleSidebar: () => setIsSidebarOpen(!isSidebarOpen) }} />
        </div>
      </div>
      
      {/* Hiển thị thẻ Task bay lơ lửng khi kéo */}
      <DragOverlay>
        {activeTask ? (
          isOverCalendar ? <CalendarTaskOverlay task={activeTask} /> : <TaskCardOverlay task={activeTask} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

export default MainLayout;
