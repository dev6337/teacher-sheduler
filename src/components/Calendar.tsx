"use client";

import { DAYS, TIMES, getMonday } from '@/store/calendar-store';
import { useCalendar } from '@/store/CalendarContext';
import DayColumn from './DayColumn';
import LessonBlock from './LessonBlock';

export default function Calendar() {
  const { state, dispatch } = useCalendar();
  
  // Calculate dates for the current week
  const weekStart = new Date(state.weekStart);
  const daysWithDates = DAYS.map((day, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return { day, date: d.getDate(), month: d.getMonth() + 1, full: d };
  });
  
  // Check if a date is today
  const isToday = (d: Date) =>
    d.toDateString() === new Date().toDateString();
  
  // Group lessons by dayIndex
  const lessonsByDay = DAYS.map((_, dayIndex) => {
    return {
      dayIndex,
      lessons: state.lessons.filter((l) => l.dayIndex === dayIndex),
    };
  });
  
  // Format week range for display
  const formatWeekRange = () => {
    const start = new Date(state.weekStart);
    const end = new Date(start);
    end.setDate(end.getDate() + 4); // Friday
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' };
    return `${start.toLocaleDateString('ru-RU', options)} - ${end.toLocaleDateString('ru-RU', options)}`;
  };

  return (
    <main className="calendar-container" aria-label="Расписание">
      <div className="calendar-header">
        <button 
          className="nav-btn" 
          onClick={() => dispatch({ type: 'PREV_WEEK' })}
          aria-label="Предыдущая неделя"
        >
          ←
        </button>
        <span className="current-week">{formatWeekRange()}</span>
        <button 
          className="nav-btn" 
          onClick={() => dispatch({ type: 'NEXT_WEEK' })}
          aria-label="Следующая неделя"
        >
          →
        </button>
        <button 
          className="nav-btn today-btn" 
          onClick={() => dispatch({ type: 'SET_WEEK', payload: getMonday(new Date()).getTime() })}
        >
          Сегодня
        </button>
      </div>
      
      <div className="calendar-grid">
        <div className="time-column">
          {TIMES.map((time) => (
            <div key={time} className="time-slot-label">
              {time}
            </div>
          ))}
        </div>
        {daysWithDates.map(({ day, date, month, full }, dayIndex) => (
          <div key={day} className="day-column-wrapper">
            <div className={`day-header ${isToday(full) ? 'today' : ''}`}>
              {day} {date}.{month}
            </div>
            <DayColumn
              dayIndex={dayIndex}
              day={day}
              lessons={lessonsByDay[dayIndex].lessons}
            />
          </div>
        ))}
      </div>

      {/* Empty state hint when no lessons */}
      {state.lessons.length === 0 && (
        <div className="empty-calendar-hint" aria-hidden="true">
          Перетащите ученика сюда
        </div>
      )}
    </main>
  );
}
