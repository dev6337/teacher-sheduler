"use client";

import { type DragEvent, type CSSProperties } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { TIMES } from '@/store/calendar-store';
import type { Lesson } from '@/types/calendar';
import LessonBlock from './LessonBlock';
import type { Student } from '@/types/calendar';

interface DayColumnProps {
  dayIndex: number;
  day: string;
  lessons: Lesson[];
}

export default function DayColumn({ dayIndex, lessons }: DayColumnProps) {
  const { state, dispatch } = useCalendar();

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: DragEvent, slot: string) => {
    e.preventDefault();

    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data.studentId) {
        // Parse slot "dayIndex-timeIndex" or just "timeIndex"
        const [timeIndexStr] = slot.split('-');
        const timeIndex = parseInt(timeIndexStr, 10);
        if (!isNaN(timeIndex)) {
          dispatch({
            type: 'SCHEDULE_LESSON',
            payload: {
              studentId: data.studentId,
              dayIndex,
              startSlot: timeIndex,
            },
          });
        }
      }
    } catch {
      // Ignore parse errors
    }
  };

  const handleSlotDrop = (e: DragEvent, timeIndex: number) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data.studentId) {
        const studentId = data.studentId;
        
        // Check if student exists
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
      }
    } catch {
      // Ignore parse errors
    }
  };

  const dayLessons = lessons
    .filter((l) => l.dayIndex === dayIndex)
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
