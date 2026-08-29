"use client";

import { DAYS, TIMES } from '@/store/calendar-store';
import { useCalendar } from '@/store/CalendarContext';
import { formatDayDate } from '@/utils/dates';
import DayColumn from './DayColumn';

export default function Calendar() {
  const { state } = useCalendar();
  
  const weekStart = new Date(state.weekStart);
  
  const isToday = (d: Date) =>
    d.toDateString() === new Date().toDateString();

  return (
    <main className="calendar-container" aria-label="Расписание">
      <div className="calendar-grid">
        <div className="time-column">
          {TIMES.map((time) => (
            <div key={time} className="time-slot-label">
              {time}
            </div>
          ))}
        </div>
        {DAYS.map((day, dayIndex) => {
          const d = new Date(weekStart);
          d.setDate(d.getDate() + dayIndex);
          return (
            <div key={day} className="day-column-wrapper">
              <div className={`day-header ${isToday(d) ? 'today' : ''}`}>
                {day} {formatDayDate(d)}
              </div>
              <DayColumn
                dayIndex={dayIndex}
                lessons={state.lessons.filter((l) => l.dayIndex === dayIndex)}
              />
            </div>
          );
        })}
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
