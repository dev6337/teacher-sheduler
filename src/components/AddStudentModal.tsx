"use client";

import { useCallback, useState } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { COLORS } from '@/store/calendar-store';
import type { StudentColor } from '@/types/calendar';
import Toast from './Toast';

export default function AddStudentModal() {
  const { state, dispatch } = useCalendar();
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  const [selectedColor, setSelectedColor] = useState<StudentColor>('indigo');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; show: boolean }>({ message: '', show: false });

  const handleClose = useCallback(() => {
    dispatch({ type: 'CLOSE_ADD_STUDENT_MODAL' });
  }, [dispatch]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setToast({ message: 'Введите имя ученика', show: true });
      return;
    }

    setIsSubmitting(true);
    
    // Simulate async operation for better UX
    await new Promise(resolve => setTimeout(resolve, 100));

    const student = {
      id: 0, // will be assigned by reducer
      name: name.trim(),
      grade: grade.trim() || 'без уровня',
      subject: 'Математика',
      color: selectedColor,
    };

    dispatch({ type: 'ADD_STUDENT', payload: student });
    handleClose();
    setName('');
    setGrade('');
    setSelectedColor('indigo');
    setIsSubmitting(false);
    setToast({ message: 'Ученик добавлен', show: true });
  }, [dispatch, handleClose, name, grade, selectedColor]);

  if (!state.showAddStudentModal) return null;

  return (
    <>
      {toast.show && (
        <Toast
          message={toast.message}
          onClose={() => setToast(prev => ({ ...prev, show: false }))}
        />
      )}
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
                disabled={isSubmitting}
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
                disabled={isSubmitting}
              />
            </div>
            <div className="form-group">
              <label className="form-label">цвет</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                {COLORS.map(c => (
                  <button
                    key={c.name}
                    type="button"
                    style={{
                      aspectRatio: '1',
                      borderRadius: '10px',
                      background: c.value,
                      border: selectedColor === c.name ? '2px solid var(--ink-primary)' : '2px solid transparent',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      transform: selectedColor === c.name ? 'scale(1.05)' : 'scale(1)',
                    }}
                    onClick={() => setSelectedColor(c.name)}
                    disabled={isSubmitting}
                  />
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={!name.trim() || isSubmitting}
            >
              {isSubmitting ? 'Добавление...' : 'Добавить ученика'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
