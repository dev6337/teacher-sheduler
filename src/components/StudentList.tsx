"use client";

import styles from './StudentList.module.css';
import { useCalendar } from '@/store/CalendarContext';
import { COLORS } from '@/store/calendar-store';

function getInitials(name: string): string {
  return name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
}

export default function StudentList() {
  const { state, dispatch, isLoaded } = useCalendar();

  // Show skeleton only when no data exists
  if (!isLoaded && state.students.length === 0) {
    return <StudentsSkeleton />;
  }

  const filtered = state.students.filter(s =>
    s.name.toLowerCase().includes(state.studentSearch.toLowerCase())
  );

  // Count lessons per student and total hours
  const counts = new Map<number, number>();
  const minutes = new Map<number, number>();
  for (const lesson of state.lessons) {
    counts.set(lesson.studentId, (counts.get(lesson.studentId) ?? 0) + 1);
    minutes.set(lesson.studentId, (minutes.get(lesson.studentId) ?? 0) + lesson.durationMinutes);
  }

  return (
    <div>
      <div className={styles.studentsHeader}>
        <div className={styles.studentsTitleRow}>
          <div className={styles.studentsTitle}>все ученики</div>
          <div className="mono" style={{
            fontSize: '12px',
            color: 'var(--ink-muted)',
            background: 'var(--bg-card)',
            padding: '4px 10px',
            borderRadius: '12px',
            border: '1px solid var(--line-primary)',
            boxShadow: 'var(--shadow-sm)',
          }}>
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
              </li>
            );
          })}
        </ul>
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
