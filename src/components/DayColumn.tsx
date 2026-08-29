"use client";

import { type DragEvent } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { TIMES } from '@/store/calendar-store';
import type { Lesson, Student } from '@/types/calendar';
import LessonBlock from './LessonBlock';

interface DayColumnProps {
  dayIndex: number;
  lessons: Lesson[];
}

export default function DayColumn({ dayIndex, lessons }: DayColumnProps) {
  const { state, dispatch } = useCalendar();

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleSlotDrop = (e: DragEvent, timeIndex: number) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (!data.studentId) return;

      const studentId = data.studentId;
      const student = state.students.find((s) => s.id === studentId);
      if (!student) return;

      dispatch({
        type: 'SCHEDULE_LESSON',
        payload: {
          studentId,
          dayIndex,
          startSlot: timeIndex,
        },
      });
    } catch {
      // Ignore parse errors
    }
  };

  // lessons are already filtered by dayIndex from Calendar.tsx
  const dayLessons = lessons
    .map((lesson) => {
      const student = state.students.find((s) => s.id === lesson.studentId);
      return student ? { lesson, student } : null;
    })
    .filter(Boolean) as { lesson: Lesson; student: Student }[];

  return (
    <div className="day-column" onDragOver={handleDragOver}>
      {/* Time slot backgrounds */}
      {TIMES.map((time, timeIndex) => {
        const slotKey = `${dayIndex}-${timeIndex}`;
        return (
          <div
            key={slotKey}
            className={`time-slot-bg`}
            onDragOver={handleDragOver}
            onDrop={(e) => handleSlotDrop(e, timeIndex)}
            data-slot={slotKey}
          />
        );
      })}
      {/* Lesson blocks overlay */}
      {dayLessons.map(({ lesson, student }) => (
        <LessonBlock key={lesson.id} lesson={lesson} student={student} />
      ))}
    </div>
  );
}
