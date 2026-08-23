"use client";

import { DAYS, TIMES } from '@/store/calendar-store';
import { useCalendar } from '@/store/CalendarContext';
import DayColumn from './DayColumn';
import LessonBlock from './LessonBlock';

export default function Calendar() {
  const { state } = useCalendar();

  // Group lessons by dayIndex
  const lessonsByDay = DAYS.map((_, dayIndex) => {
    return {
      dayIndex,
      lessons: state.lessons.filter((l) => l.dayIndex === dayIndex),
    };
  });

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
        {DAYS.map((day, dayIndex) => (
          <div key={day} className="day-column-wrapper">
            <div className="day-header">{day}</div>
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
