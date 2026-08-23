"use client";

import { type ChangeEvent, useState } from 'react';
import { useCalendar, useStudentId } from '@/store/CalendarContext';

export default function AddStudentModal() {
  const { dispatch } = useCalendar();
  const generateId = useStudentId();
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  const [subject, setSubject] = useState('');

  const handleSubmit = (e: ChangeEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) return;

    dispatch({
      type: 'ADD_STUDENT',
      payload: {
        id: generateId(),
        name: name.trim(),
        grade: grade.trim() || 'Не указан',
        subject: subject.trim() || 'Математика',
      },
    });

    setName('');
    setGrade('');
    setSubject('');
    dispatch({ type: 'CLOSE_ADD_MODAL' });
  };

  const handleCancel = () => {
    dispatch({ type: 'CLOSE_ADD_MODAL' });
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleCancel();
    }
  };

  return (
    <div className="modal-overlay active" onClick={handleOverlayClick} role="dialog" aria-modal="true" aria-label="Добавить ученика">
      <div className="modal">
        <h3 className="modal-title">Новый ученик</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="studentName">Имя</label>
            <input
              type="text"
              id="studentName"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Например: Анна"
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="studentGrade">Класс</label>
            <input
              type="text"
              id="studentGrade"
              className="form-input"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              placeholder="Например: 9 класс"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="studentSubject">Предмет</label>
            <input
              type="text"
              id="studentSubject"
              className="form-input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Например: Алгебра"
            />
          </div>
          <div className="modal-actions">
            <button type="submit" className="btn btn-primary">Добавить</button>
            <button type="button" className="btn btn-secondary" onClick={handleCancel}>Отмена</button>
          </div>
        </form>
      </div>
    </div>
  );
}
