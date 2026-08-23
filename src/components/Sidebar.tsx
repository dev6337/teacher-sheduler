"use client";

import { type MouseEvent, type DragEvent } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import StudentCard from './StudentCard';
import AddStudentModal from './AddStudentModal';

export default function Sidebar() {
  const { state, dispatch } = useCalendar();

  const handleAddClick = (e: MouseEvent) => {
    e.preventDefault();
    dispatch({ type: 'TOGGLE_ADD_MODAL' });
  };

  return (
    <>
      <aside className="sidebar" aria-label="Список учеников">
        <div className="sidebar-header">
          <h2 className="sidebar-title">Ученики</h2>
          <button
            className="add-student-btn"
            onClick={handleAddClick}
            aria-label="Добавить ученика"
            title="Добавить ученика"
          >
            +
          </button>
        </div>
        <div className="student-list">
          {state.students.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </div>
      </aside>
      {state.showAddModal && <AddStudentModal />}
    </>
  );
}
