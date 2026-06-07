import { useOutletContext } from 'react-router-dom';
import TaskForm from '../components/TaskForm';
import CalendarTaskItem from '../components/CalendarTaskItem';
import TaskPopover from '../components/TaskPopover';
import { useState, useMemo, useRef, useEffect } from 'react';
import { startOfWeek, addDays, format, addWeeks, subWeeks, differenceInCalendarDays, parseISO, startOfDay, isSameDay } from 'date-fns';
import { useDroppable } from '@dnd-kit/core';

function Dashboard() {
  const taskProps = useOutletContext();
  const [popoverData, setPopoverData] = useState(null);
  
  const containerRef = useRef(null);
  const dateInputRef = useRef(null);
  const [colWidth, setColWidth] = useState(0);

  const { setNodeRef: setCalendarDropRef } = useDroppable({
    id: 'calendar-board',
    data: {
      type: 'calendar-board'
    }
  });

  const days = useMemo(() => {
    if (taskProps.viewMode === 'day') {
      return [taskProps.currentDate];
    }
    const start = startOfWeek(taskProps.currentDate, { weekStartsOn: 1 });
    return Array.from({ length: 7 }).map((_, i) => addDays(start, i));
  }, [taskProps.currentDate, taskProps.viewMode]);

  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(intervalId);
  }, []);

  const todayIndex = useMemo(() => {
    return days.findIndex(d => isSameDay(d, now));
  }, [days, now]);

  const hours = Array.from({ length: 24 }, (_, i) => i); // 0 to 23

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setColWidth(entry.contentRect.width / days.length);
      }
    });
    observer.observe(containerRef.current);
    
    // Bắt buộc tính toán lại ngay khi thay đổi số ngày
    if (containerRef.current) {
      setColWidth(containerRef.current.getBoundingClientRect().width / days.length);
    }
    
    return () => observer.disconnect();
  }, [days.length]);

  const tasksInWeek = useMemo(() => {
    if (!days || days.length === 0) return [];
    const startOfWk = startOfDay(days[0]);
    const endOfWk = days[days.length - 1];
    
    // Lọc các task trong tuần
    const filtered = taskProps.tasks.filter(t => {
      if (!t.startTime) return false;
      const tDate = parseISO(t.startTime);
      return tDate >= startOfWk && differenceInCalendarDays(tDate, endOfWk) <= 0;
    });

    // Thuật toán chia cột chống đè chéo (Overlap) cho từng ngày
    const processedTasks = [];
    
    // Xử lý từng ngày một
    days.forEach(day => {
      const dayTasks = filtered.filter(t => differenceInCalendarDays(parseISO(t.startTime), day) === 0);
      dayTasks.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

      let clusters = [];
      let currentCluster = [];
      let clusterEnd = 0;

      // Bước 1: Gom các task đè nhau vào chung một cụm (Cluster)
      dayTasks.forEach(task => {
        const start = new Date(task.startTime).getTime();
        const end = task.endTime ? new Date(task.endTime).getTime() : start + 60 * 60 * 1000;
        
        if (currentCluster.length === 0) {
          currentCluster.push(task);
          clusterEnd = end;
        } else {
          if (start < clusterEnd) { // Có đè chéo với cụm hiện tại
            currentCluster.push(task);
            clusterEnd = Math.max(clusterEnd, end);
          } else { // Không đè chéo, đóng cụm cũ và tạo cụm mới
            clusters.push(currentCluster);
            currentCluster = [task];
            clusterEnd = end;
          }
        }
      });
      if (currentCluster.length > 0) {
        clusters.push(currentCluster);
      }

      // Bước 2: Trong mỗi cụm, chia cột cho các task
      clusters.forEach(cluster => {
        const columns = [];
        
        cluster.forEach(task => {
          const start = new Date(task.startTime).getTime();
          
          let placed = false;
          for (let i = 0; i < columns.length; i++) {
            const col = columns[i];
            const lastTaskInCol = col[col.length - 1];
            const lastTaskEnd = lastTaskInCol.endTime ? new Date(lastTaskInCol.endTime).getTime() : new Date(lastTaskInCol.startTime).getTime() + 60 * 60 * 1000;
            
            if (start >= lastTaskEnd) { // Thêm vào cột hiện tại nếu không đè
              col.push(task);
              task._colIndex = i;
              placed = true;
              break;
            }
          }
          
          if (!placed) { // Tạo cột mới nếu đè lên tất cả cột
            task._colIndex = columns.length;
            columns.push([task]);
          }
        });
        
        // Tất cả task trong cùng 1 cụm sẽ chia sẻ độ rộng bằng tổng số cột của cụm đó
        cluster.forEach(task => {
          task._colCount = columns.length;
          processedTasks.push(task);
        });
      });
    });

    return processedTasks;
  }, [taskProps.tasks, days]);

  return (
    <div style={{ padding: '2rem', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#ffffff', boxSizing: 'border-box' }}>
        {/* --- HEADER --- */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div 
              onClick={taskProps.toggleSidebar} 
              style={{ 
                padding: '8px', 
                backgroundColor: taskProps.isSidebarOpen ? '#e9d5ff' : '#f3f4f6', 
                borderRadius: '8px', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: taskProps.isSidebarOpen ? '#8b5cf6' : '#4b5563',
                transition: 'all 0.2s ease'
              }} 
              title={taskProps.isSidebarOpen ? "Đóng bảng Todo" : "Mở bảng Todo"}
            >
              {taskProps.isSidebarOpen ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="11 17 6 12 11 7"></polyline>
                  <polyline points="18 17 13 12 18 7"></polyline>
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              )}
            </div>
            
            {/* Clickable Date Header */}
            <div 
              style={{ 
                position: 'relative', 
                display: 'flex', 
                alignItems: 'baseline', 
                gap: '0.5rem', 
                cursor: 'pointer',
                padding: '0.5rem 0.8rem',
                borderRadius: '8px',
                transition: 'background 0.2s ease'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = '#f3f4f6'}
              onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
              onClick={() => {
                if (dateInputRef.current && dateInputRef.current.showPicker) {
                  try {
                    dateInputRef.current.showPicker();
                  } catch (e) {
                    console.error(e);
                  }
                }
              }}
              title="Chọn thời gian"
            >
              <h1 style={{ margin: 0, fontSize: '1.4rem', color: '#111', fontWeight: 'bold' }}>{format(taskProps.currentDate, 'MMMM yyyy')}</h1>
              <span style={{ fontSize: '1.4rem', color: '#111' }}>/</span>
              <span style={{ fontSize: '1.4rem', color: '#111', fontWeight: 'bold' }}>
                {taskProps.viewMode === 'week' 
                  ? `${format(startOfWeek(taskProps.currentDate, { weekStartsOn: 1 }), 'dd/MM')} - ${format(addDays(startOfWeek(taskProps.currentDate, { weekStartsOn: 1 }), 6), 'dd/MM')}`
                  : format(taskProps.currentDate, 'd')} 
                <span style={{fontSize: '0.8rem', marginLeft: '0.4rem', color: '#6b7280', verticalAlign: 'middle'}}>▼</span>
              </span>
              
              <input 
                ref={dateInputRef}
                type={taskProps.viewMode === 'week' ? 'week' : 'date'}
                value={
                  taskProps.viewMode === 'week'
                    ? (() => {
                        const d = new Date(taskProps.currentDate);
                        d.setHours(0, 0, 0, 0);
                        d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
                        const week1 = new Date(d.getFullYear(), 0, 4);
                        const weekNum = 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
                        return `${d.getFullYear()}-W${weekNum.toString().padStart(2, '0')}`;
                      })()
                    : format(taskProps.currentDate, 'yyyy-MM-dd')
                }
                onChange={(e) => {
                  if (!e.target.value) return;
                  if (taskProps.viewMode === 'week') {
                    const parts = e.target.value.split('-W');
                    if (parts.length === 2) {
                      const year = parseInt(parts[0], 10);
                      const week = parseInt(parts[1], 10);
                      const jan4 = new Date(year, 0, 4);
                      const jan4Day = (jan4.getDay() + 6) % 7;
                      const mondayOfWeek1 = new Date(year, 0, 4 - jan4Day);
                      const targetDate = new Date(mondayOfWeek1.getFullYear(), mondayOfWeek1.getMonth(), mondayOfWeek1.getDate() + (week - 1) * 7);
                      taskProps.setCurrentDate(targetDate);
                    }
                  } else {
                    taskProps.setCurrentDate(new Date(e.target.value));
                  }
                }}
                style={{
                  position: 'absolute',
                  top: 0, left: 0,
                  width: '0', height: '0',
                  opacity: 0,
                  pointerEvents: 'none'
                }}
              />
            </div>
            
            <div style={{display:'flex', gap: '1rem', marginLeft: '1rem'}}>
               <button onClick={() => taskProps.setCurrentDate(taskProps.viewMode === 'week' ? subWeeks(taskProps.currentDate, 1) : addDays(taskProps.currentDate, -1))} style={{border:'none', background:'transparent', fontSize:'1.2rem', cursor:'pointer', color: '#4b5563', transition: 'color 0.2s'}} onMouseOver={(e) => e.currentTarget.style.color = '#111'} onMouseOut={(e) => e.currentTarget.style.color = '#4b5563'}>←</button>
               <button onClick={() => taskProps.setCurrentDate(taskProps.viewMode === 'week' ? addWeeks(taskProps.currentDate, 1) : addDays(taskProps.currentDate, 1))} style={{border:'none', background:'transparent', fontSize:'1.2rem', cursor:'pointer', color: '#4b5563', transition: 'color 0.2s'}} onMouseOver={(e) => e.currentTarget.style.color = '#111'} onMouseOut={(e) => e.currentTarget.style.color = '#4b5563'}>→</button>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button 
              onClick={() => { taskProps.setCurrentDate(new Date()); }} 
              style={{ 
                padding: '0.5rem 1rem', 
                border: '1px solid #e5e7eb', 
                borderRadius: '8px', 
                background: '#fff', 
                color: '#374151', 
                fontWeight: '600', 
                fontSize: '0.9rem', 
                cursor: 'pointer', 
                transition: 'all 0.2s ease',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = '#f9fafb'}
              onMouseOut={(e) => e.currentTarget.style.background = '#fff'}
            >
              Today
            </button>
            
            <div style={{ 
              display: 'flex', 
              background: '#f3f4f6', 
              borderRadius: '8px', 
              padding: '4px',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)' 
            }}>
              <button 
                onClick={() => taskProps.setViewMode('day')}
                style={{
                  padding: '0.4rem 1rem',
                  border: 'none',
                  borderRadius: '6px',
                  background: taskProps.viewMode === 'day' ? '#fff' : 'transparent',
                  color: taskProps.viewMode === 'day' ? '#111' : '#6b7280',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  boxShadow: taskProps.viewMode === 'day' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                Day
              </button>
              <button 
                onClick={() => taskProps.setViewMode('week')}
                style={{
                  padding: '0.4rem 1rem',
                  border: 'none',
                  borderRadius: '6px',
                  background: taskProps.viewMode === 'week' ? '#fff' : 'transparent',
                  color: taskProps.viewMode === 'week' ? '#111' : '#6b7280',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  boxShadow: taskProps.viewMode === 'week' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                Week
              </button>
            </div>
            
            <button style={{ padding: '0.6rem 1.2rem', borderRadius: '8px', border: 'none', background: '#111', color: 'white', fontWeight: '600', fontSize: '0.9rem', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = '#374151'} onMouseOut={(e) => e.currentTarget.style.background = '#111'}>Share</button>
          </div>
        </div>

        {taskProps.showForm && (
            <TaskForm
            newTask={taskProps.newTask}
            setNewTask={taskProps.setNewTask}
            onSubmit={taskProps.addTask}
            setShowForm={taskProps.setShowForm}
            formType={taskProps.formType}
            />
        )}

        {/* --- CALENDAR GRID --- */}
        <div className="modern-scrollbar" style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
          
          {/* Days Header */}
          <div style={{ display: 'grid', gridTemplateColumns: `60px repeat(${days.length}, 1fr)`, gap: '0', marginBottom: '2rem' }}>
            <div style={{ color: '#9ca3af', fontSize: '0.8rem', textAlign: 'right', paddingRight: '1rem', paddingTop: '3rem' }}>all day</div>
            {days.map(d => {
              const isToday = format(d, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
              return (
                <div key={d.toString()} style={{ textAlign: 'center', color: isToday ? '#111' : '#6b7280', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 'bold', lineHeight: '1' }}>
                    {format(d, 'dd')}
                  </div>
                  <div style={{ fontSize: '0.9rem', textTransform: 'lowercase', marginTop: '0.2rem', fontWeight: '500' }}>
                    {format(d, 'EEE')}
                  </div>
                  <div style={{ width: '2px', height: '12px', backgroundColor: '#e5e7eb', marginTop: '1rem' }}></div>
                </div>
              );
            })}
          </div>

          {/* Calendar Body */}
          <div style={{ display: 'flex', flex: 1, position: 'relative' }}>
            {/* Trục Thời Gian (Time Axis) */}
            <div style={{ width: '60px', display: 'flex', flexDirection: 'column', color: '#9ca3af', fontSize: '0.85rem', textAlign: 'right', paddingRight: '1rem', zIndex: 1, marginTop: '-8px' }}>
               {hours.map(h => (
                 <div key={h} style={{ height: '60px', position: 'relative' }}>
                   <span>
                     {h === 0 ? '12 am' : h === 12 ? 'noon' : h > 12 ? `${h-12} pm` : `${h} am`}
                   </span>
                 </div>
               ))}
            </div>

            {/* Các Cột Ngày - Khung Vẽ Tuyệt Đối */}
            <div ref={(node) => {
                containerRef.current = node;
                setCalendarDropRef(node);
              }} 
              style={{ flex: 1, position: 'relative', display: 'flex' }}
            >
              {/* Vẽ background grid ngang (Bỏ dọc) */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0, pointerEvents: 'none' }}>
                  {hours.map(h => (
                     <div key={h} style={{ height: '60px', borderTop: '1px solid #f3f4f6', width: '100%' }}></div>
                  ))}
              </div>

              {/* Current Time Indicator (Thanh đỏ dọc) */}
              {todayIndex !== -1 && colWidth > 0 && (
                <div style={{ 
                  position: 'absolute', 
                  top: `${now.getHours() * 60 + now.getMinutes()}px`, 
                  left: '-60px', 
                  width: 'calc(100% + 60px)', 
                  height: '2px', 
                  backgroundColor: '#ef4444', 
                  zIndex: 20, 
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <div style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: '#ef4444',
                    marginLeft: '-5px'
                  }}></div>
                </div>
              )}

              {/* Vẽ các Task bằng react-rnd ở đây */}
              {colWidth > 0 && tasksInWeek.map(t => (
                <CalendarTaskItem
                  key={t.id}
                  task={t}
                  colWidth={colWidth}
                  startOfWeekDate={days[0]}
                  daysCount={days.length}
                  onClick={(rect) => setPopoverData({ task: t, rect })}
                  onUpdate={taskProps.handleFreeFormUpdate}
                  onToggle={taskProps.toggleComplete}
                />
              ))}

              <TaskPopover 
                data={popoverData}
                containerWidth={colWidth * days.length}
                viewMode={taskProps.viewMode}
                onClose={() => setPopoverData(null)}
                onEdit={() => {
                  setPopoverData(null);
                  taskProps.handleEditClick(popoverData.task);
                }}
                onDelete={() => {
                  setPopoverData(null);
                  taskProps.deleteTask(popoverData.task.id);
                }}
                onUnschedule={() => {
                  setPopoverData(null);
                  taskProps.handleFreeFormUpdate(popoverData.task.id, null, null);
                }}
              />
            </div>
          </div>
        </div>
    </div>
  );
}
    
export default Dashboard;