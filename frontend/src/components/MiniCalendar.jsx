import React from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';

function MiniCalendar({ currentDate, onChangeDate }) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const dateFormat = "d";
  const rows = [];

  let days = [];
  let day = startDate;
  let formattedDate = "";

  // Days of week header
  const weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  
  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      formattedDate = format(day, dateFormat);
      const cloneDay = day;
      days.push(
        <div
          key={day.toString()}
          onClick={() => onChangeDate(cloneDay)}
          style={{
            padding: '4px',
            textAlign: 'center',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: isSameDay(day, currentDate) ? 'bold' : 'normal',
            color: !isSameMonth(day, monthStart) 
              ? '#525252' 
              : isSameDay(day, currentDate) ? '#111827' : '#d4d4d8',
            backgroundColor: isSameDay(day, currentDate) ? '#93c5fd' : 'transparent', // Blue if selected
            borderRadius: '50%',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: 'auto'
          }}
        >
          {formattedDate}
        </div>
      );
      day = addDays(day, 1);
    }
    rows.push(
      <div key={day.toString()} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '4px' }}>
        {days}
      </div>
    );
    days = [];
  }

  return (
    <div style={{ padding: '0 20px', marginBottom: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h3 style={{ margin: 0, fontSize: '0.95rem', color: '#f4f4f5', fontWeight: '600' }}>
          Tháng {format(currentDate, 'M, yyyy')}
        </h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => onChangeDate(subMonths(currentDate, 1))} style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}>
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <button onClick={() => onChangeDate(addMonths(currentDate, 1))} style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}>
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '8px' }}>
        {weekDays.map(wd => (
          <div key={wd} style={{ textAlign: 'center', color: '#a1a1aa', fontSize: '0.75rem', fontWeight: '500' }}>
            {wd}
          </div>
        ))}
      </div>
      
      {rows}
    </div>
  );
}

export default MiniCalendar;
