"use client";

import { useCallback, useState, useEffect } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { formatDate } from '@/utils/dates';
import { DURATIONS } from '@/store/calendar-store';
import { createUUID } from '@/types/calendar';
import type { UUID } from '@/types/calendar';
import { checkTimeConflict } from '@/lib/conflict';

export default function AddLessonModal() {
  const { state, dispatch } = useCalendar();
  const [topic, setTopic] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<UUID | ''>('');
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [selectedTime, setSelectedTime] = useState('15:00');
  const [selectedDuration, setSelectedDuration] = useState(60);
  const [selectedFormat, setSelectedFormat] = useState<'online' | 'offline'>('online');
  const [toast, setToast] = useState<{ message: string; show: boolean; type: 'error' | 'success' }>({ message: '', show: false, type: 'success' });

  useEffect(() => {
    if (!toast.show) return;
    const timer = setTimeout(() => setToast(prev => ({ ...prev, show: false })), 2500);
    return () => clearTimeout(timer);
  }, [toast.show]);

  const handleClose = useCallback(() => {
    dispatch({ type: 'TOGGLE_LESSON_MODAL' });
  }, [dispatch]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedStudent) {
      setToast({ message: 'Выберите ученика', show: true, type: 'error' });
      return;
    }

    // Check for time conflicts
    if (checkTimeConflict(selectedStudent, selectedDate, selectedTime, selectedDuration, state.occurrences)) {
      setToast({ message: 'Пересечение: в этот день на это время уже есть урок', show: true, type: 'error' });
      return;
    }

    const occurrence = {
      id: createUUID(),
      seriesId: undefined,
      studentId: selectedStudent as UUID,
      date: selectedDate,
      time: selectedTime,
      durationMinutes: selectedDuration,
      topic: topic || undefined,
      format: selectedFormat,
      status: 'scheduled' as const,
      createdAt: new Date().toISOString(),
    };

    dispatch({ type: 'ADD_OCCURRENCE', payload: occurrence });
    dispatch({ type: 'TOGGLE_LESSON_MODAL' });
    setTopic('');
    setSelectedStudent('');
    setSelectedDate(formatDate(new Date()));
    setSelectedTime('15:00');
    setSelectedDuration(60);
    setSelectedFormat('online');
    setToast({ message: 'Урок добавлен', show: true, type: 'success' });
  }, [dispatch, selectedStudent, selectedDate, selectedTime, selectedDuration, selectedFormat, topic, state.occurrences]);

  if (!state.showAddLessonModal) return null;

  return (
    <>
      {toast.show && <div className={`toast ${toast.type}`}>{toast.message}</div>}
      <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}>
        <div className="modal">
          <div className="modal-handle" />
          <div className="modal-header">
            <h2 className="modal-title">Новый урок</h2>
            <button className="modal-close" data-close onClick={handleClose}>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">ученик</label>
              <select
                className="form-select"
                value={selectedStudent || ''}
                onChange={(e) => setSelectedStudent(e.target.value as UUID)}
                required
              >
                <option value="">Выберите ученика</option>
                {state.students.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">дата</label>
              <input
                type="date"
                className="form-input mono"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">время</label>
                <input
                  type="time"
                  className="form-input mono"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">длительность</label>
                <select
                  className="form-select mono"
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(Number(e.target.value))}
                >
                  {DURATIONS.map(d => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">тема</label>
              <input
                type="text"
                className="form-input"
                placeholder="Например: квадратные уравнения"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">формат</label>
              <select
                className="form-select"
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value as 'online' | 'offline')}
              >
                <option value="online">Онлайн</option>
                <option value="offline">Очно</option>
              </select>
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={!selectedStudent}
            >
              Добавить урок
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
