import React, { useEffect, useRef } from 'react';
import { format, differenceInMinutes } from 'date-fns';
import { vi } from 'date-fns/locale';

function TaskPopover({ data, containerWidth, viewMode, onClose, onEdit, onDelete, onUnschedule }) {
  const popoverRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        onClose();
      }
    };
    // Use a small timeout to avoid immediate close on the same click that opened it
    setTimeout(() => {
      window.addEventListener('mousedown', handleClickOutside);
    }, 10);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (!data) return null;

  const { task, rect } = data;

  // Calculate position (absolute relative to calendar grid)
  // Bo góc và cách card chính một khoảng
  let left = rect.right + 16;
  let top = rect.top - 12;

  // Xử lý tràn màn hình (Overflow)
  if (containerWidth && left + 360 > containerWidth) {
    if (viewMode === 'day') {
      // Chế độ xem ngày: Task thường rất rộng.
      // Nếu tràn phải, ta thụt popover vào trong lòng task, canh sát mép phải của task.
      // Vì tiêu đề nằm ở mép trái, việc này sẽ giúp "né" tiêu đề.
      left = rect.right - 360 - 16;
    } else {
      // Chế độ xem tuần: Task hẹp.
      // Nhảy hẳn sang bên trái của task để không che khuất task.
      left = rect.left - 360 - 16;
    }
  }

  // Đảm bảo không bị âm lề trái (vượt quá mép trái màn hình)
  if (left < 16) {
    left = 16;
  }
  
  // Không cần kiểm tra lề dưới nữa vì overflow-y: auto sẽ tự cuộn

  const getPastelColor = (color) => {
    switch(color) {
      case 'orange': return '#fcd34d';
      case 'green': return '#bbf7d0';
      case 'red': return '#fecaca';
      case 'blue': default: return '#e9d5ff';
    }
  };

  const dotColor = getPastelColor(task.color);
  
  const timeTextStart = task.startTime ? format(new Date(task.startTime), 'HH:mm') : '';
  const timeTextEnd = task.endTime ? format(new Date(task.endTime), 'HH:mm') : '';
  let dateDisplay = '';
  if (task.startTime) {
    // e.g. "Chủ nhật, 31 tháng 5"
    dateDisplay = format(new Date(task.startTime), "EEEE, d 'tháng' M", { locale: vi });
    // Capitalize first letter
    dateDisplay = dateDisplay.charAt(0).toUpperCase() + dateDisplay.slice(1);
  }

  let statusText = 'Chưa hoàn thành';
  let statusColor = '#4b5563'; // Gray
  let StatusIcon = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
  );

  if (task.completed) {
    statusText = 'Hoàn thành';
    statusColor = '#10b981'; // Green
    StatusIcon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
  } else if (task.endTime || task.startTime) {
    const now = new Date();
    const end = new Date(task.endTime || task.startTime);
    const minsDiff = differenceInMinutes(end, now);

    if (minsDiff < 0) {
      statusText = 'Quá hạn';
      statusColor = '#ef4444'; // Red
      StatusIcon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>;
    } else if (minsDiff <= 24 * 60) {
      statusText = 'Gần đến hạn';
      statusColor = '#f59e0b'; // Orange
      StatusIcon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>;
    }
  }

  return (
    <div 
      ref={popoverRef}
      style={{
        position: 'absolute',
        left: `${left}px`,
        top: `${top}px`,
        width: '360px',
        backgroundColor: '#ffffff',
        color: '#1f2937',
        borderRadius: '16px',
        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.05)',
        padding: '20px',
        boxSizing: 'border-box',
        zIndex: 9999,
        fontFamily: 'sans-serif',
        animation: 'popIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        transformOrigin: left > rect.left ? 'left center' : 'right center'
      }}
    >
      <style>
        {`
          @keyframes popIn {
            from { opacity: 0; transform: scale(0.95) translateX(${left > rect.left ? '-10px' : '10px'}); }
            to { opacity: 1; transform: scale(1) translateX(0); }
          }
          .popover-icon {
            cursor: pointer;
            color: #6b7280;
            transition: all 0.2s;
            padding: 4px;
            border-radius: 6px;
          }
          .popover-icon:hover {
            background-color: #f3f4f6;
            color: #111827;
          }
        `}
      </style>

      {/* Top Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginBottom: '16px' }}>
        <div className="popover-icon" onClick={onUnschedule} title="Gỡ khỏi lịch">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="8" y1="14" x2="16" y2="14"></line></svg>
        </div>
        <div className="popover-icon" onClick={onEdit} title="Chỉnh sửa">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
        </div>
        <div className="popover-icon" onClick={() => { onDelete(); onClose(); }} title="Xóa">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        </div>
        <div className="popover-icon" onClick={onClose} title="Đóng">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </div>
      </div>

      {/* Content */}
      <div style={{ display: 'flex', gap: '16px' }}>
        <div style={{ width: '16px', height: '16px', borderRadius: '4px', backgroundColor: dotColor, marginTop: '8px', flexShrink: 0, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.1)' }}></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '600', color: '#111827', lineHeight: 1.3 }}>
            {task.title || '(Không có tiêu đề)'}
          </h3>
          <div style={{ fontSize: '0.95rem', color: '#4b5563', marginTop: '4px' }}>
            {dateDisplay} • {timeTextStart} {timeTextEnd ? `– ${timeTextEnd}` : ''}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '20px', color: statusColor }}>
            {StatusIcon}
            <span style={{ fontSize: '0.95rem', fontWeight: '500' }}>{statusText}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '14px', color: '#4b5563' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span style={{ fontSize: '0.95rem' }}>{task.groupName || 'Chưa phân loại'}</span>
          </div>
          
          {task.description && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginTop: '14px', color: '#4b5563' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{marginTop: '2px'}}><line x1="21" y1="10" x2="3" y2="10"></line><line x1="21" y1="6" x2="3" y2="6"></line><line x1="21" y1="14" x2="3" y2="14"></line><line x1="21" y1="18" x2="3" y2="18"></line></svg>
              <span style={{ fontSize: '0.95rem', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{task.description}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskPopover;
