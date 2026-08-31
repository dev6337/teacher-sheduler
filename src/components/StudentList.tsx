"use client";

import { useState } from 'react';
import styles from './StudentList.module.css';
import { useCalendar } from '@/store/CalendarContext';
import { COLORS } from '@/store/calendar-store';
import type { UUID, Student } from '@/types/calendar';

function getInitials(name: string): string {
  return name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
}

export default function StudentList() {
  const { state, dispatch, isLoaded } = useCalendar();
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editName, setEditName] = useState('');
  const [editGrade, setEditGrade] = useState('');
  const [editColor, setEditColor] = useState<any>('indigo');
  const [deletingId, setDeletingId] = useState<UUID | null>(null);

  // Show skeleton only when no data exists
  if (!isLoaded && state.students.length === 0) {
    return <StudentsSkeleton />;
  }

  const filtered = state.students.filter(s =>
    s.name.toLowerCase().includes(state.studentSearch.toLowerCase())
  );

  // Count occurrences per student and total hours (non-cancelled only)
  const counts = new Map<UUID, number>();
  const minutes = new Map<UUID, number>();
  for (const occ of state.occurrences) {
    if (occ.status === 'cancelled') continue;
    counts.set(occ.studentId, (counts.get(occ.studentId) ?? 0) + 1);
    minutes.set(occ.studentId, (minutes.get(occ.studentId) ?? 0) + occ.durationMinutes);
  }

  const handleEditOpen = (student: Student) => {
    setEditingStudent(student);
    setEditName(student.name);
    setEditGrade(student.grade);
    setEditColor(student.color);
  };

  const handleEditSave = () => {
    if (!editingStudent || !editName.trim()) return;
    dispatch({
      type: 'UPDATE_STUDENT',
      payload: {
        ...editingStudent,
        name: editName.trim(),
        grade: editGrade.trim(),
        color: editColor,
      },
    });
    setEditingStudent(null);
  };

  const handleDeleteConfirm = (id: UUID) => {
    dispatch({ type: 'REMOVE_STUDENT', payload: id });
    setDeletingId(null);
  };

  return (
    <div>
      <div className={styles.studentsHeader}>
        <div className={styles.studentsTitleRow}>
          <div className={styles.studentsTitle}>все ученики</div>
          <div className={styles.studentCount}>
            {filtered.length} из {state.students.length}
          </div>
        </div>
        <div className={styles.search}>
          <svg className={styles.searchIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
          </svg>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Поиск по имени"
            value={state.studentSearch}
            onChange={(e) => dispatch({ type: 'SET_STUDENT_SEARCH', payload: e.target.value })}
          />
        </div>
      </div>
      {filtered.length === 0 ? (
        <EmptyState hasSearch={state.studentSearch.length > 0} />
      ) : (
        <ul className={styles.studentsList}>
          {filtered.map(student => {
            const color = COLORS.find(c => c.name === student.color);
            const colorValue = color?.value ?? COLORS[0].value;
            const count = counts.get(student.id) ?? 0;
            const hours = Math.round((minutes.get(student.id) ?? 0) / 60);

            return (
              <li
                key={student.id}
                className={styles.student}
                style={{ ['--student-color' as string]: colorValue }}
              >
                <div className={styles.avatar}>{getInitials(student.name)}</div>
                <div className={styles.studentBody}>
                  <div className={styles.studentName}>{student.name}</div>
                  <div className={styles.studentGrade}>{student.grade}</div>
                </div>
                <div className={styles.studentStats}>
                  <div className={`${styles.studentLessonsCount} mono`}>{count}</div>
                  <div className={styles.studentHours}>{hours} ч всего</div>
                </div>
                <div className={styles.studentActions}>
                  <button
                    className={styles.actionBtn}
                    onClick={() => handleEditOpen(student)}
                    title="Редактировать"
                  >
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-7.5-1.5l5.5-5.5a2.121 2.121 0 013 3l-5.5 5.5M15 12H9" />
                    </svg>
                  </button>
                  <button
                    className={styles.actionBtn}
                    onClick={() => setDeletingId(student.id)}
                    title="Удалить"
                  >
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Edit Modal */}
      {editingStudent && (
        <div className="modal-overlay active" onClick={() => setEditingStudent(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-handle" />
            <div className="modal-header">
              <h2 className="modal-title">Редактировать ученика</h2>
              <button className="modal-close" onClick={() => setEditingStudent(null)}>
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleEditSave(); }}>
              <div className="form-group">
                <label className="form-label">имя</label>
                <input
                  type="text"
                  className="form-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">класс / уровень</label>
                <input
                  type="text"
                  className="form-input"
                  value={editGrade}
                  onChange={(e) => setEditGrade(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">цвет</label>
                <div className="color-picker">
                  {COLORS.map(c => (
                    <button
                      key={c.name}
                      type="button"
                      className={`color-swatch ${editColor === c.name ? 'active' : ''}`}
                      style={{ background: c.value }}
                      onClick={() => setEditColor(c.name)}
                    />
                  ))}
                </div>
              </div>
              <button type="submit" className="btn-primary">
                Сохранить
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingId && (
        <div className="modal-overlay active" onClick={() => setDeletingId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Удалить ученика?</h2>
            </div>
            <div className="modal-body">
              <p>Все уроки этого ученика также будут удалены. Это действие необратимо.</p>
            </div>
            <div className="modal-footer" style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-secondary" onClick={() => setDeletingId(null)}>
                Отмена
              </button>
              <button className="btn-danger" onClick={() => handleDeleteConfirm(deletingId)}>
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StudentsSkeleton() {
  return (
    <div>
      <div className={styles.studentsHeader}>
        <div className={styles.studentsTitleRow}>
          <div className={`${styles.studentsTitle} skeleton`} style={{ width: '100px' }} />
          <div className={`${styles.studentsTitle} skeleton`} style={{ width: '60px' }} />
        </div>
        <div className={`${styles.searchInput} skeleton`} style={{ height: '44px' }} />
      </div>
      {[...Array(3)].map((_, i) => (
        <div key={i} className={`${styles.student} skeleton`} style={{ height: '68px' }} />
      ))}
    </div>
  );
}

function EmptyState({ hasSearch }: { hasSearch: boolean }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        {hasSearch ? '🔍' : '👥'}
      </div>
      <div className="empty-state-title">
        {hasSearch ? 'Ничего не найдено' : 'Пока нет учеников'}
      </div>
      <div className="empty-state-description">
        {hasSearch
          ? 'Попробуйте изменить поисковый запрос'
          : 'Нажмите + чтобы добавить первого ученика'
        }
      </div>
    </div>
  );
}
