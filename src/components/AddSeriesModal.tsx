"use client";

import { useCallback, useState, useEffect } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { formatDate } from '@/utils/dates';
import { DURATIONS } from '@/store/calendar-store';
import { createUUID } from '@/types/calendar';
import type { UUID, DayOfWeek } from '@/types/calendar';
import { getNewOccurrencesForSeries, materializeSeriesOnce } from '@/lib/materialize';

const WEEKDAYS = [
  { label: 'пн', value: 1 },
  { label: 'вт', value: 2 },
  { label: 'ср', value: 3 },
  { label: 'чт', value: 4 },
  { label: 'пт', value: 5 },
  { label: 'сб', value: 6 },
  { label: 'вс', value: 0 },
];

export default function AddSeriesModal() {
  const { state, dispatch } = useCalendar();
  const [selectedStudent, setSelectedStudent] = useState<UUID | ''>('');
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>(1); // 0=Sunday, 1=Monday...
  const [startDate, setStartDate] = useState(formatDate(new Date()));
  const [endDate, setEndDate] = useState(formatDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))); // +30 days
  const [selectedTime, setSelectedTime] = useState('15:00');
  const [selectedDuration, setSelectedDuration] = useState(60);
  const [selectedFormat, setSelectedFormat] = useState<'online' | 'offline'>('online');
  const [topic, setTopic] = useState('');
  const [toast, setToast] = useState<{ message: string; show: boolean; type: 'error' | 'success' }>({ message: '', show: false, type: 'success' });

  useEffect(() => {
    if (!toast.show) return;
    const timer = setTimeout(() => setToast(prev => ({ ...prev, show: false })), 2500);
    return () => clearTimeout(timer);
  }, [toast.show]);

  const handleClose = useCallback(() => {
    dispatch({ type: 'TOGGLE_SERIES_MODAL' });
  }, [dispatch]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedStudent) {
      setToast({ message: 'Выберите ученика', show: true, type: 'error' });
      return;
    }

    if (startDate > endDate) {
      setToast({ message: 'Дата начала не может быть позже даты конца', show: true, type: 'error' });
      return;
    }

    const series = {
      id: createUUID(),
      studentId: selectedStudent as UUID,
      dayOfWeek,
      startDate,
      endDate,
      time: selectedTime,
      durationMinutes: selectedDuration,
      topic: topic || undefined,
      format: selectedFormat,
      status: 'active' as const,
      createdAt: new Date().toISOString(),
    };

    // Create series and materialize occurrences
    dispatch({ type: 'ADD_SERIES', payload: series });
    
    // Generate and add occurrences
    const occurrences = materializeSeriesOnce(series);
    occurrences.forEach(occ => {
      dispatch({ type: 'ADD_OCCURRENCE', payload: occ });
    });

    dispatch({ type: 'TOGGLE_SERIES_MODAL' });
    setTopic('');
    setSelectedStudent('');
    setDayOfWeek(0);
    setStartDate(formatDate(new Date()));
    setEndDate(formatDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)));
    setSelectedTime('15:00');
    setSelectedDuration(60);
    setSelectedFormat('online');
    setToast({ message: `Серия создана: ${occurrences.length} уроков`, show: true, type: 'success' });
  }, [dispatch, selectedStudent, dayOfWeek, startDate, endDate, selectedTime, selectedDuration, selectedFormat, topic]);

  return (
    <>
      {toast.show && <div className={`toast ${toast.type}`}>{toast.message}</div>}
      <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}>
        <div className="modal">
          <div className="modal-header">
            <h2>Добавить серию уроков</h2>
            <button className="modal-close" onClick={handleClose}>
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="modal-body">
            <div className="form-group">
              <label>Ученик*</label>
              <select value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value as UUID | '')}>
                <option value="">— выберите —</option>
                {state.students.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>День недели*</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
                {WEEKDAYS.map(wd => (
                  <button
                    key={wd.value}
                    type="button"
                    onClick={() => setDayOfWeek(wd.value as DayOfWeek)}
                    style={{
                      padding: '10px',
                      border: dayOfWeek === wd.value ? '2px solid var(--accent)' : '1px solid var(--line-primary)',
                      background: dayOfWeek === wd.value ? 'var(--accent-light)' : 'transparent',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      fontWeight: dayOfWeek === wd.value ? '600' : '400',
                    }}
                  >
                    {wd.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label>Начало*</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Конец*</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label>Время*</label>
                <input type="time" value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Длительность*</label>
                <select value={selectedDuration} onChange={(e) => setSelectedDuration(Number(e.target.value))}>
                  {DURATIONS.map(d => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Тема</label>
              <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Например: Синтаксис" />
            </div>

            <div className="form-group">
              <label>Формат*</label>
              <div style={{ display: 'flex', gap: '12px' }}>
                {(['online', 'offline'] as const).map(fmt => (
                  <label key={fmt} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input type="radio" value={fmt} checked={selectedFormat === fmt} onChange={(e) => setSelectedFormat(e.target.value as 'online' | 'offline')} />
                    {fmt === 'online' ? '🌐 Онлайн' : '📍 Офлайн'}
                  </label>
                ))}
              </div>
            </div>
          </form>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={handleClose}>Отмена</button>
            <button className="btn btn-primary" onClick={handleSubmit}>Создать</button>
          </div>
        </div>
      </div>
    </>
  );
}
