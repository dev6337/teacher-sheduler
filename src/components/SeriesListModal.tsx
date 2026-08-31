"use client";

import { useCallback, useState } from 'react';
import styles from './StudentList.module.css';
import { useCalendar } from '@/store/CalendarContext';
import type { UUID, RecurrenceSeries } from '@/types/calendar';

interface SeriesListModalProps {
  onClose: () => void;
}

export default function SeriesListModal({ onClose }: SeriesListModalProps) {
  const { state, dispatch } = useCalendar();
  const [selectedStudent, setSelectedStudent] = useState<UUID | ''>('');
  const [deleteConfirm, setDeleteConfirm] = useState<UUID | null>(null);

  const handleDeleteClick = useCallback((seriesId: UUID) => {
    setDeleteConfirm(seriesId);
  }, []);

  const handleDeleteConfirm = useCallback((seriesId: UUID) => {
    dispatch({ type: 'REMOVE_SERIES', payload: seriesId });
    setDeleteConfirm(null);
  }, [dispatch]);

  const studentSeries = selectedStudent
    ? state.series.filter(s => s.studentId === selectedStudent && s.status === 'active')
    : [];

  const daysOfWeek = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

  return (
    <>
      {deleteConfirm && (
        <div className="modal-overlay active" onClick={(e) => {
          if (e.target === e.currentTarget) setDeleteConfirm(null);
        }}>
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2>Удалить серию?</h2>
            </div>
            <div className="modal-body">
              <p>Все занятия из этой серии будут удалены.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Отмена</button>
              <button className="btn btn-danger" onClick={() => handleDeleteConfirm(deleteConfirm)}>Удалить</button>
            </div>
          </div>
        </div>
      )}

      <div className="modal-overlay active" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="modal">
          <div className="modal-header">
            <h2>Мои серии</h2>
            <button className="modal-close" onClick={onClose}>
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="modal-body">
            <div className="form-group">
              <label>Ученик</label>
              <select value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value as UUID | '')}>
                <option value="">— все —</option>
                {state.students.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {selectedStudent ? (
              studentSeries.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {studentSeries.map(series => (
                    <div
                      key={series.id}
                      style={{
                        padding: '12px 14px',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--line-primary)',
                        borderRadius: 'var(--radius-md)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--ink-primary)', marginBottom: '4px' }}>
                          {daysOfWeek[series.dayOfWeek]} · {series.time}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                          {series.startDate} → {series.endDate}
                        </div>
                        {series.topic && (
                          <div style={{ fontSize: '12px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                            {series.topic}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteClick(series.id)}
                        style={{
                          padding: '6px 10px',
                          background: 'transparent',
                          border: '1px solid var(--line-primary)',
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--error)',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: '500',
                        }}
                      >
                        Удалить
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: '20px' }}>
                  Нет активных серий
                </div>
              )
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: '20px' }}>
                Выберите ученика
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button className="btn btn-primary" onClick={onClose}>Закрыть</button>
          </div>
        </div>
      </div>
    </>
  );
}
