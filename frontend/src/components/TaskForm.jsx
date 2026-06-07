import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';

function TaskForm({ newTask, setNewTask, onSubmit, setShowForm, formType }) {
  const [error, setError] = useState('');

  // Bấm Escape để đóng form
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') setShowForm(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [setShowForm]);

  const handleTimeChange = (field, value) => {
    if (!value) return;
    const dateObj = new Date(value);
    setNewTask({ ...newTask, [field]: dateObj.toISOString() });
  };

  const toLocalDatetime = (isoString) => {
    if (!isoString) return '';
    return format(new Date(isoString), "yyyy-MM-dd'T'HH:mm");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newTask.title || newTask.title.trim() === '') {
      setError('Vui lòng nhập tên công việc!');
      return;
    }
    setError('');
    onSubmit(e);
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
    }}>
      <form 
        onSubmit={handleSubmit}
        style={{
          backgroundColor: '#fff', padding: '2rem', borderRadius: '16px',
          width: '420px', maxWidth: '90vw', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          display: 'flex', flexDirection: 'column', gap: '1.2rem',
          margin: '0 auto'
        }}
      >
        <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#111' }}>
          {formType === 'edit' ? 'Chỉnh sửa Công việc' : 'Thêm công việc mới'}
        </h3>
        
        {error && (
          <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: '#fee2e2', color: '#991b1b', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <input 
          style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem' }}
          placeholder="Tên công việc *" 
          value={newTask.title || ''} 
          onChange={(e) => {
            setNewTask({ ...newTask, title: e.target.value });
            if (e.target.value.trim() !== '') setError('');
          }} 
          autoFocus
        />
        
        <textarea 
          style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '1rem', resize: 'vertical', minHeight: '80px' }}
          placeholder="Mô tả" 
          value={newTask.description || ''} 
          onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} 
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', background: '#f9fafb', padding: '1rem', borderRadius: '12px', border: '1px solid #f3f4f6' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#4b5563', fontWeight: '600', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              Bắt đầu
            </label>
            <input 
              type="datetime-local" 
              style={{ 
                padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #e5e7eb', width: '100%', boxSizing: 'border-box',
                backgroundColor: '#fff', color: '#1f2937', fontSize: '0.9rem', outline: 'none', transition: 'border-color 0.2s',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}
              value={toLocalDatetime(newTask.startTime)}
              onChange={(e) => handleTimeChange('startTime', e.target.value)}
              onFocus={(e) => e.target.style.borderColor = '#a855f7'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', color: '#4b5563', fontWeight: '600', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              Kết thúc
            </label>
            <input 
              type="datetime-local" 
              style={{ 
                padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid #e5e7eb', width: '100%', boxSizing: 'border-box',
                backgroundColor: '#fff', color: '#1f2937', fontSize: '0.9rem', outline: 'none', transition: 'border-color 0.2s',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}
              value={toLocalDatetime(newTask.endTime)}
              onChange={(e) => handleTimeChange('endTime', e.target.value)}
              onFocus={(e) => e.target.style.borderColor = '#a855f7'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: '0.8rem', color: '#4b5563', fontWeight: '600', marginBottom: '10px', display: 'block' }}>Màu sắc phân loại</label>
          <div style={{ display: 'flex', gap: '16px' }}>
            {[
              { key: 'green', hex: '#bbf7d0', title: 'Xanh ngọc' },
              { key: 'blue', hex: '#e9d5ff', title: 'Tím nhạt' },
              { key: 'orange', hex: '#fcd34d', title: 'Vàng' },
              { key: 'red', hex: '#fecaca', title: 'Hồng nhạt' }
            ].map(colorOpt => {
              const isSelected = (newTask.color || 'blue') === colorOpt.key;
              return (
                <div 
                  key={colorOpt.key}
                  onClick={() => setNewTask({ ...newTask, color: colorOpt.key })}
                  title={colorOpt.title}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: colorOpt.hex,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: isSelected ? `2px solid ${colorOpt.hex}` : '2px solid transparent',
                    boxShadow: isSelected ? '0 0 0 3px #fff inset, 0 4px 6px -1px rgba(0,0,0,0.1)' : '0 2px 4px rgba(0,0,0,0.05)',
                    transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  {isSelected && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
          <button type="submit" style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: 'none', background: '#000', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>
            {formType === 'edit' ? 'Lưu thay đổi' : 'Tạo mới'}
          </button>
          <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: '1px solid #d1d5db', background: '#f3f4f6', color: '#374151', fontWeight: 'bold', cursor: 'pointer' }}>
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
}

export default TaskForm;
