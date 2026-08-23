"use client";

import type { DragEvent, MouseEvent } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import type { Student } from '@/types/calendar';

interface StudentCardProps {
  student: Student;
}

export default function StudentCard({ student }: StudentCardProps) {
  const { dispatch } = useCalendar();

  const handleDragStart = (e: DragEvent) => {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ studentId: student.id })
    );
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDelete = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Удалить ученика "${student.name}"?`)) {
      dispatch({ type: 'REMOVE_STUDENT', payload: student.id });
    }
  };

  return (
    <div
      className="student-card"
      draggable
      onDragStart={handleDragStart}
      data-student-id={student.id}
      role="listitem"
      aria-label={`Ученик: ${student.name}`}
    >
      <div className="student-name">{student.name}</div>
      <div className="student-info">{student.subject}</div>
      <span className="student-grade">{student.grade}</span>
      <button
        className="delete-student-btn"
        onClick={handleDelete}
        aria-label={`Удалить ${student.name}`}
        title="Удалить ученика"
      >
        ×
      </button>
    </div>
  );
}
