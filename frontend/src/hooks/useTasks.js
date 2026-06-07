import { useState, useEffect, useMemo, useCallback } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import taskService from '../services/taskService';
import { useSearchParams } from 'react-router-dom';
import { format, startOfWeek, addDays } from 'date-fns';

function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState('add');
  const [activeGroup, setActiveGroup] = useState('This week');
  const [newTask, setNewTask] = useState({ title: '', description: '', color: 'blue', groupName: 'This week'});
  
  // UI State cho Calendar
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('week'); // 'week' hoặc 'day'
  
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = searchParams.get('filter') || 'all';

  const setFilter = (newFilter) => {
    setSearchParams({ filter: newFilter });
  };

  const handleAddClick = (groupName) => {
    setFormType('add');
    setActiveGroup(groupName || 'This week');
    setNewTask({ title: '', description: '', color: 'blue', groupName: groupName || 'This week' });
    setShowForm(true);
  };

  const handleEditClick = (task) => {
    setFormType('edit');
    setNewTask(task);
    setShowForm(true);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (formType === 'add') {
      try{
          const orderIndex = tasks.length > 0 ? Math.max(...tasks.map(t => t.orderIndex || 0)) + 1 : 0;
          const taskToCreate = { ...newTask, orderIndex };
          const data = await taskService.createTask(taskToCreate);
          setTasks([...tasks, data]);
          setShowForm(false);
      }catch(err){
          console.log("Xảy ra lỗi khi thêm task", err)
      }
    } else {
      try {
        await taskService.updateTask(newTask.id, newTask);
        // Dùng luôn newTask (local) để giao diện không bị lệch múi giờ do Backend trả về
        setTasks(tasks.map(t => t.id === newTask.id ? newTask : t));
        setShowForm(false);
      } catch(err) {
        console.log("Xảy ra lỗi khi cập nhật task", err)
      }
    }
  }

  useEffect(() => {
    const fetchTasks = async () => {
        setLoading(true)
        try{
            const data = await taskService.getAllTasks();
            setTasks(data || [])
        }catch(err){
            console.log("Xảy ra lỗi khi lấy danh sách task: " + err)
        }finally{
            setLoading(false)
        }
    }
    fetchTasks();
    }, []);

    const handleDelete = useCallback (async (id) => {
        if(!window.confirm('Bạn có chắc muốn xóa?')) return
        try{
            await taskService.deleteTask(id);
            setTasks(tasks.filter(t => t.id !== id));
        }catch(err){
            console.log("Xảy ra lỗi khi xóa task " + err);
        }
    },[tasks])

    const handleToggleComplete = useCallback(async (task) => {
        // Cập nhật giao diện ngay lập tức (Optimistic Update)
        const updatedLocalTask = {...task, completed: !task.completed};
        setTasks(tasks.map(t => t.id === task.id ? updatedLocalTask : t));
        
        try{
            // Gọi API lưu xuống database nhưng không dùng data trả về ghi đè lại 
            // để tránh lỗi backend trả về thời gian bị lệch múi giờ làm task biến mất khỏi ô lưới.
            await taskService.updateTask(task.id, updatedLocalTask);
        }catch(err){
            console.log("Xảy ra lỗi khi cập nhật task" + err)
            // Rollback nếu lỗi
            setTasks(tasks.map(t => t.id === task.id ? task : t));
        }
    },[tasks])

    const renameGroupTasks = useCallback(async (oldGroupName, newGroupName) => {
        const tasksToRename = tasks.filter(t => t.groupName === oldGroupName);
        if (tasksToRename.length === 0) return;

        // Optimistic update
        const updatedTasks = tasks.map(t => 
            t.groupName === oldGroupName ? { ...t, groupName: newGroupName } : t
        );
        setTasks(updatedTasks);

        try {
            await Promise.all(
                tasksToRename.map(t => 
                    taskService.updateTask(t.id, { ...t, groupName: newGroupName })
                )
            );
        } catch (error) {
            console.error("Lỗi khi đổi tên group: ", error);
            // Rollback (có thể thực hiện nếu cần thiết)
        }
    }, [tasks]);

    const deleteGroupTasks = useCallback(async (groupName) => {
        const tasksToDelete = tasks.filter(t => t.groupName === groupName);
        if (tasksToDelete.length === 0) return;

        // Optimistic update
        setTasks(tasks.filter(t => t.groupName !== groupName));

        try {
            await Promise.all(
                tasksToDelete.map(t => taskService.deleteTask(t.id))
            );
        } catch (error) {
            console.error("Lỗi khi xóa tasks của group: ", error);
        }
    }, [tasks]);

    const [activeId, setActiveId] = useState(null);
    const [activeOverId, setActiveOverId] = useState(null);

    const handleDragStart = (event) => {
      setActiveId(event.active.id);
    };

    const handleDragOver = (event) => {
      setActiveOverId(event.over?.id || null);
    };

    // Xử lý kéo thả
    const handleDragEnd = async (event) => {
      setActiveId(null);
      setActiveOverId(null);
      const { active, over } = event;
      if (!over) return;

      // 1. Nếu thả vào một ô Lịch (Calendar Slot cũ) hoặc thả vào toàn bộ Lịch (Calendar Board mới)
      if (over.id.toString().startsWith('slot-') || over.id === 'calendar-board') {
        // Tìm task đang được kéo
        const taskToUpdate = tasks.find(t => t.id === active.id);
        if (taskToUpdate) {
          try {
            // Mặc định ném vào 9h sáng hôm nay nếu thả vào lịch chung chung
            let startTime = new Date();
            startTime.setHours(9, 0, 0, 0);

            if (over.id === 'calendar-board' && active.rect.current.translated && over.rect) {
              const dropRect = active.rect.current.translated;
              const boardRect = over.rect;
              
              const offsetX = dropRect.left - boardRect.left;
              const colCount = viewMode === 'week' ? 7 : 1;
              const colWidth = boardRect.width / colCount;
              const dayIndex = Math.floor((offsetX + dropRect.width / 2) / colWidth);
              const safeDayIndex = Math.max(0, Math.min(colCount - 1, dayIndex));
              
              const startOfWk = viewMode === 'week' ? startOfWeek(currentDate, { weekStartsOn: 1 }) : currentDate;
              const targetDay = addDays(startOfWk, safeDayIndex);
              
              const offsetY = dropRect.top - boardRect.top;
              let totalMinutes = Math.floor(offsetY);
              if (totalMinutes < 0) totalMinutes = 0;
              if (totalMinutes > 24 * 60) totalMinutes = 24 * 60;
              
              const snappedMinutes = Math.round(totalMinutes / 15) * 15;
              
              startTime = new Date(targetDay);
              startTime.setHours(0, snappedMinutes, 0, 0);
            } else if (over.id.toString().startsWith('slot-')) {
               const timeString = over.id.replace('slot-', ''); // yyyy-MM-dd'T'HH:mm:ss
               startTime = new Date(timeString);
            }

            const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);
            
            const updatedTask = { 
              ...taskToUpdate, 
              startTime: format(startTime, "yyyy-MM-dd'T'HH:mm:ss"), 
              endTime: format(endTime, "yyyy-MM-dd'T'HH:mm:ss") 
            };
            
            // Cập nhật State nội bộ
            setTasks(tasks.map(t => t.id === active.id ? updatedTask : t));
            
            // Gửi API updateTask
            await taskService.updateTask(active.id, updatedTask);
          } catch (error) {
            console.error("Lỗi khi thả vào lịch:", error);
          }
        }
        return;
      }

      // 2. Nếu kéo thả đổi chỗ trong danh sách (TodoPanel)
      if (active.id !== over.id) {
        const oldIndex = tasks.findIndex(t => t.id === active.id);
        const newIndex = tasks.findIndex(t => t.id === over.id);

        if (oldIndex !== -1 && newIndex !== -1) {
          const newTasks = arrayMove(tasks, oldIndex, newIndex);
          
          const reorderRequests = newTasks.map((t, index) => ({
            id: t.id,
            orderIndex: index
          }));

          setTasks(newTasks.map((t, index) => ({ ...t, orderIndex: index })));

          try {
            await taskService.reorderTasks(reorderRequests);
          } catch (error) {
            console.error("Lỗi khi lưu vị trí kéo thả", error);
          }
        }
      }
    };

    const handleResizeEnd = async (taskId, newEndTime) => {
      const taskToUpdate = tasks.find(t => t.id === taskId);
      if (taskToUpdate) {
        const updatedTask = { ...taskToUpdate, endTime: newEndTime };
        setTasks(tasks.map(t => t.id === taskId ? updatedTask : t));
        try {
          await taskService.updateTask(taskId, updatedTask);
        } catch (error) {
          console.error("Lỗi khi cập nhật thời gian kết thúc", error);
        }
      }
    };

    const handleFreeFormUpdate = async (taskId, newStartTime, newEndTime) => {
      const taskToUpdate = tasks.find(t => t.id === taskId);
      if (taskToUpdate) {
        const updatedTask = { 
            ...taskToUpdate, 
            startTime: newStartTime, 
            endTime: newEndTime 
        };
        // Optimistic update
        setTasks(tasks.map(t => t.id === taskId ? updatedTask : t));
        try {
          await taskService.updateTask(taskId, updatedTask);
        } catch (error) {
          console.error("Lỗi khi cập nhật thời gian tự do", error);
          setTasks(tasks.map(t => t.id === taskId ? taskToUpdate : t)); // Rollback
        }
      }
    };

    const filteredTasks = useMemo(() => {
      let result = [...tasks].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
      return result.filter(t => {
        if (filter === 'done') return t.completed;
        if (filter === 'pending') return !t.completed;
        return true;
      });
    }, [tasks, filter]);

  return {
    tasks,
    loading,
    filteredTasks,
    showForm,
    formType,
    newTask,
    filter,
    activeGroup,
    activeId,
    activeOverId,
    currentDate,
    viewMode,
    setCurrentDate,
    setViewMode,
    setShowForm,
    setNewTask,
    setFilter,
    handleAddClick,
    handleEditClick,
    addTask: handleTaskSubmit,
    deleteTask: handleDelete,
    toggleComplete: handleToggleComplete,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleResizeEnd,
    handleFreeFormUpdate,
    renameGroupTasks,
    deleteGroupTasks
  };
}

export default useTasks;
