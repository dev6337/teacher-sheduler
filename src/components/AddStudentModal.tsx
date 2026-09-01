"use client";

import { useCallback, useState, useEffect } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { COLORS } from '@/store/calendar-store';
import type { StudentColor } from '@/types/calendar';
import { createUUID } from '@/types/calendar';

export default function AddStudentModal() {
  const { state, dispatch } = useCalendar();
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  const [selectedColor, setSelectedColor] = useState<StudentColor>('indigo');
  const [toast, setToast] = useState<{ message: string; show: boolean }>({ message: '', show: false });

  useEffect(() => {
    if (!toast.show) return;
    const timer = setTimeout(() => setToast(prev => ({ ...prev, show: false })), 2500);
    return () => clearTimeout(timer);
  }, [toast.show]);

  const handleClose = useCallback(() => {
    dispatch({ type: 'TOGGLE_STUDENT_MODAL' });
  }, [dispatch]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setToast({ message: 'Введите имя ученика', show: true });
      return;
    }

    const student = {
      id: createUUID(),
      name: name.trim(),
      grade: grade.trim() || 'без уровня',
      subject: 'Математика',
      color: selectedColor,
      contacts: [],
      createdAt: new Date().toISOString(),
    };

    dispatch({ type: 'ADD_STUDENT', payload: student });
    dispatch({ type: 'TOGGLE_STUDENT_MODAL' });
    dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'students' });
    setName('');
    setGrade('');
    setSelectedColor('indigo');
    setToast({ message: 'Ученик добавлен', show: true });
  }, [dispatch, name, grade, selectedColor]);

  if (!state.showAddStudentModal) return null;

  return (
    <>
      {toast.show && <div className="toast">{toast.message}</div>}
      <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}>
        <div className="modal">
          <div className="modal-handle" />
          <div className="modal-header">
            <h2 className="modal-title">Новый ученик</h2>
            <button className="modal-close" data-close onClick={handleClose}>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">имя</label>
              <input
                type="text"
                className="form-input"
                placeholder="Имя и фамилия"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">класс / уровень</label>
              <input
                type="text"
                className="form-input"
                placeholder="Например: 9 класс"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">цвет</label>
              <div className="color-picker">
                {COLORS.map(c => (
                  <button
                    key={c.name}
                    type="button"
                    className={`color-swatch ${selectedColor === c.name ? 'active' : ''}`}
                    style={{ background: c.value }}
                    onClick={() => setSelectedColor(c.name)}
                  />
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={!name.trim()}
            >
              Добавить ученика
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
