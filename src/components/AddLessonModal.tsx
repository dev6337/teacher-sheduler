"use client";

import { useCallback, useState } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { useLessonId } from '@/store/CalendarContext';
import { formatDate } from '@/utils/dates';
import { DURATIONS } from '@/store/calendar-store';
import Toast from './Toast';

export default function AddLessonModal() {
  const { state, dispatch } = useCalendar();
  const generateLessonId = useLessonId();
  const [topic, setTopic] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<number | ''>('');
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [selectedTime, setSelectedTime] = useState('15:00');
  const [selectedDuration, setSelectedDuration] = useState(60);
  const [selectedFormat, setSelectedFormat] = useState<'online' | 'offline'>('online');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; show: boolean }>({ message: '', show: false });

  const handleClose = useCallback(() => {
    dispatch({ type: 'CLOSE_ADD_LESSON_MODAL' });
  }, [dispatch]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedStudent) {
      setToast({ message: 'Выберите ученика', show: true });
      return;
    }

    setIsSubmitting(true);
    
    // Simulate async operation for better UX
    await new Promise(resolve => setTimeout(resolve, 100));

    const lesson = {
      id: generateLessonId(),
      studentId: selectedStudent as number,
      date: selectedDate,
      time: selectedTime,
      durationMinutes: selectedDuration,
      topic: topic || undefined,
      format: selectedFormat,
    };

    dispatch({ type: 'ADD_LESSON', payload: lesson });
    handleClose();
    setTopic('');
    setSelectedStudent('');
    setSelectedDate(formatDate(new Date()));
    setSelectedTime('15:00');
    setSelectedDuration(60);
    setSelectedFormat('online');
    setIsSubmitting(false);
    setToast({ message: 'Урок добавлен', show: true });
  }, [dispatch, generateLessonId, handleClose, selectedStudent, selectedDate, selectedTime, selectedDuration, selectedFormat, topic]);

  if (!state.showAddLessonModal) return null;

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
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(Number(e.target.value))}
                required
                disabled={isSubmitting}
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
                disabled={isSubmitting}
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
                  disabled={isSubmitting}
                />
              </div>
              <div className="form-group">
                <label className="form-label">длительность</label>
                <select
                  className="form-select mono"
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(Number(e.target.value))}
                  disabled={isSubmitting}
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
                disabled={isSubmitting}
              />
            </div>
            <div className="form-group">
              <label className="form-label">формат</label>
              <select
                className="form-select"
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value as 'online' | 'offline')}
                disabled={isSubmitting}
              >
                <option value="online">Онлайн</option>
                <option value="offline">Очно</option>
              </select>
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={!selectedStudent || isSubmitting}
            >
              {isSubmitting ? 'Добавление...' : 'Добавить урок'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
