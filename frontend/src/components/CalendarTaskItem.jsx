import React, { useMemo } from 'react';
import { Rnd } from 'react-rnd';
import { format, differenceInMinutes, addMinutes, addDays, parseISO, differenceInCalendarDays } from 'date-fns';

function CalendarTaskItem({ task, colWidth, startOfWeekDate, daysCount = 7, onClick, onUpdate, onToggle }) {
  // Tính toán vị trí ban đầu (x, y) và chiều cao (height)
  const initialPos = useMemo(() => {
    if (!task.startTime) return { x: 0, y: 0, height: 60 };

    const startDate = parseISO(task.startTime);
    // Nếu không có endTime, tự động coi là kéo dài 1 tiếng
    const endDate = task.endTime ? parseISO(task.endTime) : addMinutes(startDate, 60);

    // Tính toán số ngày chênh lệch so với ngày đầu tuần (Thứ 2)
    const dayIndex = differenceInCalendarDays(startDate, startOfWeekDate);
    // Nếu nó nằm ngoài lịch thì tạm thời clamp lại
    const safeDayIndex = Math.max(0, Math.min(daysCount - 1, dayIndex));

    // Tính Y (mỗi phút = 1px). Bắt đầu từ 0h sáng (0 * 60 = 0 phút)
    const minutesFromMidnight = startDate.getHours() * 60 + startDate.getMinutes();
    const yOffset = minutesFromMidnight - 0 * 60; // 0am

    // Tính Chiều cao
    let durationMins = differenceInMinutes(endDate, startDate);
    if (durationMins < 15) durationMins = 15; // Tối thiểu 15 phút

    // Tính toán số cột bị chia sẻ nếu đè chéo
    const colCount = task._colCount || 1;
    const colIndex = task._colIndex || 0;
    const actualWidth = (colWidth / colCount) - 4; // Bớt 4px để có khoảng cách giữa các khối đè nhau
    const xOffset = safeDayIndex * colWidth + (colWidth / colCount) * colIndex;

    return {
      x: xOffset,
      y: yOffset,
      height: durationMins,
      width: actualWidth
    };
  }, [task.startTime, task.endTime, startOfWeekDate, colWidth, task._colCount, task._colIndex]);

  // Xử lý sự kiện kéo (Drag)
  const handleDragStop = (e, d) => {
    // Ngăn chặn nếu không dịch chuyển thực sự
    if (Math.abs(d.x - initialPos.x) < 5 && Math.abs(d.y - initialPos.y) < 5) return;
    
    // d.x, d.y là vị trí mới (tương đối so với container)
    // Tính lại Ngày (dựa trên center của task để tránh lỗi khi task bị đè chéo và thu hẹp width)
    const dayIndex = Math.max(0, Math.min(daysCount - 1, Math.floor((d.x + initialPos.width / 2) / colWidth)));
    
    let y = Math.round(d.y);
    if (y < 0) y = 0;
    
    // Tính ra Giờ mới
    const newStartDate = addDays(startOfWeekDate, dayIndex);
    newStartDate.setHours(Math.floor((y + 0 * 60) / 60));
    newStartDate.setMinutes((y + 0 * 60) % 60);

    const newEndDate = new Date(newStartDate.getTime() + initialPos.height * 60000);
    
    // Gọi callback để update sử dụng Local Time format (không có Z)
    onUpdate(
      task.id, 
      format(newStartDate, "yyyy-MM-dd'T'HH:mm:ss"), 
      format(newEndDate, "yyyy-MM-dd'T'HH:mm:ss")
    );
  };

  // Xử lý sự kiện thay đổi kích thước (Resize Top/Bottom)
  const handleResizeStop = (e, direction, ref, delta, position) => {
    // Nếu kéo mép trên (Top), position.y sẽ thay đổi (làm thay đổi startTime)
    // Nếu kéo mép dưới (Bottom), chiều cao thay đổi (làm thay đổi endTime)
    
    // Dùng position.x kết hợp width/2 để lấy đúng dayIndex, tránh nhảy ngày khi task bị đè chéo (overlap)
    const dayIndex = Math.max(0, Math.min(daysCount - 1, Math.floor((position.x + initialPos.width / 2) / colWidth)));
    
    let y = Math.round(position.y);
    if (y < 0) y = 0;

    const newStartDate = addDays(startOfWeekDate, dayIndex);
    newStartDate.setHours(Math.floor((y + 0 * 60) / 60));
    newStartDate.setMinutes((y + 0 * 60) % 60);

    // Tính ra Giờ kết thúc mới (dựa trên chiều cao mới)
    const newHeight = parseInt(ref.style.height, 10);
    const newEndDate = new Date(newStartDate.getTime() + newHeight * 60000);
    
    // Gọi callback để update sử dụng Local Time format (không có Z)
    onUpdate(
      task.id, 
      format(newStartDate, "yyyy-MM-dd'T'HH:mm:ss"), 
      format(newEndDate, "yyyy-MM-dd'T'HH:mm:ss")
    );
  };

  // Để phân biệt Click và Drag, tránh mở Form khi vừa kéo thả xong
  const dragStartPos = React.useRef(null);

  const handlePointerDown = (e) => {
    dragStartPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e) => {
    if (!dragStartPos.current) {
      onClick({
        left: initialPos.x + 2,
        top: initialPos.y,
        right: initialPos.x + 2 + initialPos.width,
        bottom: initialPos.y + initialPos.height,
        width: initialPos.width,
        height: initialPos.height
      });
      return;
    }
    const dx = e.clientX - dragStartPos.current.x;
    const dy = e.clientY - dragStartPos.current.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Nếu chuột di chuyển quá 3px thì coi như là Drag, không mở Form
    if (distance < 3) {
      onClick({
        left: initialPos.x + 2,
        top: initialPos.y,
        right: initialPos.x + 2 + initialPos.width,
        bottom: initialPos.y + initialPos.height,
        width: initialPos.width,
        height: initialPos.height
      });
    }
    dragStartPos.current = null;
  };

  const getPastelColor = (color) => {
    switch(color) {
      case 'orange': return { bg: '#fcd34d', text: '#78350f' }; // pastel yellow/orange
      case 'green': return { bg: '#bbf7d0', text: '#14532d' };  // pastel green
      case 'red': return { bg: '#fecaca', text: '#7f1d1d' };    // pastel red
      case 'blue': default: return { bg: '#e9d5ff', text: '#4c1d95' }; // pastel purple
    }
  };

  const colors = getPastelColor(task.color);

  const dynamicFontSize = Math.max(0.65, Math.min(0.85, initialPos.height / 50));
  const isSmall = initialPos.height < 35;
  
  const timeTextStart = task.startTime ? format(new Date(task.startTime), 'h:mm a').toLowerCase() : '';
  const timeTextEnd = task.endTime ? format(new Date(task.endTime), 'h:mm a').toLowerCase() : '';

  const style = {
    background: colors.bg,
    padding: isSmall ? '4px 8px' : '10px 12px',
    borderRadius: '12px',
    overflow: 'hidden',
    zIndex: 10,
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: isSmall ? 'center' : 'flex-start',
    gap: '2px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    border: task.completed ? '2px dashed #9ca3af' : 'none',
    opacity: task.completed ? 0.6 : 1
  };

  return (
    <Rnd
      style={style}
      size={{ width: initialPos.width, height: initialPos.height }}
      position={{ x: initialPos.x + 2, y: initialPos.y }} // +2 px margin left
      onDragStop={handleDragStop}
      onResizeStop={handleResizeStop}
      dragGrid={[1, 15]} // Snap drag 15 phút (Y)
      resizeGrid={[1, 15]} // Snap resize 15 phút
      enableResizing={{
        top: true, right: false, bottom: true, left: false,
        topRight: false, bottomRight: false, bottomLeft: false, topLeft: false
      }}
      dragHandleClassName="task-drag-handle"
      bounds="parent"
      minHeight={25}
    >
      <div 
        className="task-drag-handle"
        style={{ width: '100%', height: '100%', cursor: 'grab', position: 'relative', display: 'flex', flexDirection: 'column' }}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div 
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onToggle(task); }}
            style={{
              width: `${Math.max(10, initialPos.height * 0.25)}px`,
              height: `${Math.max(10, initialPos.height * 0.25)}px`,
              maxHeight: '14px', maxWidth: '14px',
              borderRadius: '50%', border: `1.5px solid ${colors.text}`, 
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              backgroundColor: task.completed ? colors.text : 'transparent',
              flexShrink: 0, opacity: 0.6
            }}
          >
            {task.completed && <span style={{ color: colors.bg, fontSize: '8px' }}>✓</span>}
          </div>
          <div style={{ 
              display: 'flex', alignItems: 'center', gap: '6px',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
            }}>
            <strong style={{ 
                color: colors.text, 
                fontSize: `${dynamicFontSize}rem`,
                lineHeight: 1.2,
                fontWeight: '600',
                textDecoration: task.completed ? 'line-through' : 'none',
              }}>
              {task.title}
            </strong>
            {isSmall && timeTextStart && (
              <span style={{ color: colors.text, opacity: 0.7, fontSize: `${Math.max(0.6, dynamicFontSize - 0.1)}rem`, fontWeight: '500' }}>
                {timeTextStart}
              </span>
            )}
          </div>
        </div>
        
        {!isSmall && (
          <div style={{ color: colors.text, fontSize: `${Math.max(0.65, dynamicFontSize - 0.1)}rem`, opacity: 0.8, fontWeight: '500', marginTop: '2px' }}>
            {timeTextStart}
            {initialPos.height > 40 && task.endTime && ` - ${timeTextEnd}`}
          </div>
        )}
      </div>
    </Rnd>
  );
}

export default CalendarTaskItem;
