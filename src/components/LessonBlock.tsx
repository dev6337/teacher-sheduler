"use client";

import {
  type MouseEvent,
  type KeyboardEvent,
  useCallback,
  useRef,
  useState,
  useEffect,
} from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { TIMES } from '@/store/calendar-store';
import type { Lesson, Student } from '@/types/calendar';

interface LessonBlockProps {
  lesson: Lesson;
  student: Student;
}

const SLOT_HEIGHT = 80; // px, совпадает с CSS minmax
const MIN_DURATION = 1;
const MAX_DURATION = 12; // 12 часов макс

export default function LessonBlock({ lesson, student }: LessonBlockProps) {
  const { state, dispatch } = useCalendar();
  const blockRef = useRef<HTMLDivElement>(null);
  const lessonRef = useRef(lesson);
  lessonRef.current = lesson;

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeStartDuration, setResizeStartDuration] = useState(0);

  const startSlot = TIMES[lesson.startSlot];
  const endSlot = lesson.duration > 1
    ? TIMES[Math.min(lesson.startSlot + lesson.duration - 1, TIMES.length - 1)]
    : null;
  const timeLabel = endSlot ? `${startSlot}–${endSlot}` : startSlot;

  const handleDelete = useCallback(
    (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (confirm(`Удалить урок "${student.name}"?`)) {
        dispatch({
          type: 'UNSCHEDULE_LESSON',
          payload: { lessonId: lesson.id },
        });
      }
    },
    [dispatch, lesson.id, student.name]
  );

  // --- Move (drag) logic — vertical + horizontal ---
  const handleMouseDown = useCallback(
    (e: MouseEvent) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest('.resize-handle')) return;

      e.preventDefault();

      // Capture in locals — closures read these, not stale React state
      const initialSlot = lesson.startSlot;
      const initialDuration = lesson.duration;
      const initialTop = initialSlot * SLOT_HEIGHT;
      const grabMouseY = e.clientY; // absolute mouse Y when grab happened

      setIsDragging(true);

      document.body.classList.add('dragging-calendar');

      const handleMouseMove = (ev: MouseEvent) => {
        // --- Horizontal: dayIndex from mouse X ---
        const wrappers = document.querySelectorAll('.day-column-wrapper');
        let newDayIndex = lessonRef.current.dayIndex;
        wrappers.forEach((wrapper, index) => {
          const wr = wrapper.getBoundingClientRect();
          if (ev.clientX >= wr.left && ev.clientX < wr.right) {
            newDayIndex = index;
          }
        });

        // --- Vertical: block top follows mouse, snapped to slot grid ---
        const delta = ev.clientY - grabMouseY;
        const snappedTop = Math.round((initialTop + delta) / SLOT_HEIGHT) * SLOT_HEIGHT;
        const newStartSlot = Math.max(
          0,
          Math.min(TIMES.length - initialDuration, snappedTop / SLOT_HEIGHT)
        );

        dispatch({
          type: 'MOVE_LESSON',
          payload: {
            lessonId: lesson.id,
            newDayIndex,
            newStartSlot,
          },
        });
      };

      const handleMouseUp = () => {
        setIsDragging(false);
        document.body.classList.remove('dragging-calendar');
        document.removeEventListener('mousemove', handleMouseMove as unknown as EventListener);
        document.removeEventListener('mouseup', handleMouseUp as unknown as EventListener);
      };

      document.addEventListener('mousemove', handleMouseMove as unknown as EventListener);
      document.addEventListener('mouseup', handleMouseUp as unknown as EventListener);
    },
    [dispatch, lesson.id, lesson.startSlot, lesson.duration]
  );

  // --- Resize logic ---
  const handleResizeMouseDown = useCallback(
    (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsResizing(true);
      setResizeStartDuration(lesson.duration);

      const handleMouseMove = (ev: MouseEvent) => {
        // New duration from absolute mouse Y relative to lesson top
        const blockTop = blockRef.current?.getBoundingClientRect().top ?? 0;
        const deltaFromTop = ev.clientY - blockTop;
        const newDuration = Math.max(
          MIN_DURATION,
          Math.min(MAX_DURATION, Math.round(deltaFromTop / SLOT_HEIGHT) + 1)
        );

        dispatch({
          type: 'RESIZE_LESSON',
          payload: {
            lessonId: lesson.id,
            newDuration,
          },
        });
      };

      const handleMouseUp = () => {
        setIsResizing(false);
        document.body.classList.remove('dragging-calendar');
        document.removeEventListener('mousemove', handleMouseMove as unknown as EventListener);
        document.removeEventListener('mouseup', handleMouseUp as unknown as EventListener);
      };

      document.body.classList.add('dragging-calendar');
      document.addEventListener('mousemove', handleMouseMove as unknown as EventListener);
      document.addEventListener('mouseup', handleMouseUp as unknown as EventListener);
    },
    [dispatch, lesson]
  );

  // --- Keyboard navigation ---
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const { key, shiftKey } = e;

      switch (key) {
        case 'Delete':
        case 'Backspace': {
          e.preventDefault();
          dispatch({
            type: 'UNSCHEDULE_LESSON',
            payload: { lessonId: lesson.id },
          });
          break;
        }

        case 'ArrowUp': {
          e.preventDefault();
          if (shiftKey) {
            // Resize up
            const newDuration = Math.max(MIN_DURATION, lesson.duration - 1);
            dispatch({
              type: 'RESIZE_LESSON',
              payload: { lessonId: lesson.id, newDuration },
            });
          } else {
            // Move up 1 slot
            if (lesson.startSlot > 0) {
              dispatch({
                type: 'MOVE_LESSON',
                payload: {
                  lessonId: lesson.id,
                  newDayIndex: lesson.dayIndex,
                  newStartSlot: lesson.startSlot - 1,
                },
              });
            }
          }
          break;
        }

        case 'ArrowDown': {
          e.preventDefault();
          if (shiftKey) {
            // Resize down
            const newDuration = Math.min(MAX_DURATION, lesson.duration + 1);
            dispatch({
              type: 'RESIZE_LESSON',
              payload: { lessonId: lesson.id, newDuration },
            });
          } else {
            // Move down 1 slot
            const maxStartSlot = TIMES.length - lesson.duration;
            if (lesson.startSlot < maxStartSlot) {
              dispatch({
                type: 'MOVE_LESSON',
                payload: {
                  lessonId: lesson.id,
                  newDayIndex: lesson.dayIndex,
                  newStartSlot: lesson.startSlot + 1,
                },
              });
            }
          }
          break;
        }

        case 'ArrowLeft': {
          e.preventDefault();
          // Move to previous day
          if (lesson.dayIndex > 0) {
            dispatch({
              type: 'MOVE_LESSON',
              payload: {
                lessonId: lesson.id,
                newDayIndex: lesson.dayIndex - 1,
                newStartSlot: lesson.startSlot,
              },
            });
          }
          break;
        }

        case 'ArrowRight': {
          e.preventDefault();
          // Move to next day
          if (lesson.dayIndex < 4) {
            dispatch({
              type: 'MOVE_LESSON',
              payload: {
                lessonId: lesson.id,
                newDayIndex: lesson.dayIndex + 1,
                newStartSlot: lesson.startSlot,
              },
            });
          }
          break;
        }
      }
    },
    [dispatch, lesson]
  );

  const isDraggingClass = isDragging ? 'dragging' : '';
  const isResizingClass = isResizing ? 'resizing' : '';

  // Calculate top/height based on slot positions (80px per slot)
  const topPx = lesson.startSlot * SLOT_HEIGHT;
  const heightPx = lesson.duration * SLOT_HEIGHT;

  return (
    <div
      ref={blockRef}
      className={`lesson-block ${isDraggingClass} ${isResizingClass}`}
      style={{
        top: `${topPx}px`,
        height: `${heightPx}px`,
      }}
      onMouseDown={handleMouseDown}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`Урок с ${student.name}, ${timeLabel}, ${lesson.duration} час${
        lesson.duration > 1 ? (lesson.duration < 5 ? 'а' : 'ов') : ''
      }`}
      title={`${student.name} — ${timeLabel}`}
    >
      <div className="lesson-content">
        <div className="lesson-student-name">{student.name}</div>
        <div className="lesson-time">{timeLabel}</div>
      </div>
      <div
        className="resize-handle"
        onMouseDown={(e) => {
          e.stopPropagation();
          handleResizeMouseDown(e);
        }}
        onKeyDown={(e) => e.preventDefault()}
        role="slider"
        aria-label="Изменить размер урока"
        aria-valuenow={lesson.duration}
        aria-valuemin={MIN_DURATION}
        aria-valuemax={MAX_DURATION}
        tabIndex={0}
      />
      <button
        className="delete-lesson"
        onClick={handleDelete}
        aria-label="Удалить урок"
        onMouseDown={(e) => e.stopPropagation()}
      >
        ×
      </button>
    </div>
  );
}
