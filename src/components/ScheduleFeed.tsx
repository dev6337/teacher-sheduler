"use client";

import { useState, useEffect, useRef, forwardRef } from 'react';
import styles from './ScheduleFeed.module.css';
import { useCalendar } from '@/store/CalendarContext';
import { COLORS } from '@/store/calendar-store';
import { formatDate, formatMonthHeader, getWeekdayName, parseDate, getOccurrencesForMonth, formatDayDate } from '@/utils/dates';
import type { LessonOccurrence, Student } from '@/types/calendar';

const todayStr = formatDate(new Date());
const today = parseDate(todayStr);

interface MonthView {
  year: number;
  month: number; // 0-11
  occurrences: Map<string, LessonOccurrence[]>;
}

export default function ScheduleFeed() {
  const { state, isLoaded, dispatch } = useCalendar();
  const [months, setMonths] = useState<MonthView[]>([]);
  const firstMonthRef = useRef<HTMLDivElement>(null);
  const lastMonthRef = useRef<HTMLDivElement>(null);

  // Initialize with current month
  useEffect(() => {
    if (!isLoaded) return;
    const year = today.getFullYear();
    const month = today.getMonth();
    const occ = getOccurrencesForMonth(state.occurrences, year, month);
    setMonths([{ year, month, occurrences: occ }]);
  }, [isLoaded, state.occurrences]);

  // IntersectionObserver for month pagination
  useEffect(() => {
    if (months.length === 0) return;

    const observerOptions = { threshold: 0.5 };

    const firstObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          // Load previous month
          const { year, month } = months[0];
          let prevYear = year;
          let prevMonth = month - 1;
          if (prevMonth < 0) {
            prevMonth = 11;
            prevYear--;
          }
          const occ = getOccurrencesForMonth(state.occurrences, prevYear, prevMonth);
          setMonths((prev) => [{ year: prevYear, month: prevMonth, occurrences: occ }, ...prev]);
        }
      }
    }, observerOptions);

    const lastObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          // Load next month
          const { year, month } = months[months.length - 1];
          let nextYear = year;
          let nextMonth = month + 1;
          if (nextMonth > 11) {
            nextMonth = 0;
            nextYear++;
          }
          const occ = getOccurrencesForMonth(state.occurrences, nextYear, nextMonth);
          setMonths((prev) => [...prev, { year: nextYear, month: nextMonth, occurrences: occ }]);
        }
      }
    }, observerOptions);

    if (firstMonthRef.current) firstObserver.observe(firstMonthRef.current);
    if (lastMonthRef.current) lastObserver.observe(lastMonthRef.current);

    return () => {
      firstObserver.disconnect();
      lastObserver.disconnect();
    };
  }, [months, state.occurrences]);

  if (!isLoaded) {
    return <ScheduleSkeleton />;
  }

  if (months.length === 0 || state.occurrences.filter(o => o.status !== 'cancelled').length === 0) {
    return <EmptyState />;
  }

  const totalLessons = state.occurrences.filter(o => o.status !== 'cancelled').length;

  return (
    <div>
      <div className={styles.feedIntro}>
        <div className={styles.feedTitle}>лента</div>
        <div className={styles.feedCount}>{totalLessons} уроков</div>
      </div>

      {months.map((m, idx) => (
        <MonthBlock
          key={`${m.year}-${m.month}`}
          month={m}
          students={state.students}
          ref={idx === 0 ? firstMonthRef : idx === months.length - 1 ? lastMonthRef : undefined}
        />
      ))}
    </div>
  );
}

interface MonthBlockProps {
  month: MonthView;
  students: Student[];
}

const MonthBlock = forwardRef<HTMLDivElement, MonthBlockProps>(({ month, students }, ref) => {
  const { dispatch } = useCalendar();
  const { occurrences } = month;
  if (occurrences.size === 0) return null;

  // Sort dates
  const dates = Array.from(occurrences.keys()).sort();

  return (
    <div ref={ref}>
      <div className={styles.monthHeader}>
        {formatMonthHeader(new Date(month.year, month.month, 1))}
      </div>
      {dates.map((dateStr) => {
        const occs = occurrences.get(dateStr) || [];
        const isToday = dateStr === todayStr;
        const isPast = dateStr < todayStr;

        return (
          <div
            key={dateStr}
            className={`${styles.singleBlock} ${isPast ? styles.isPast : ''} ${isToday ? styles.isToday : ''}`}
          >
            <div className={styles.singleHeader}>
              <div className={styles.singleDay}>{formatDayDate(parseDate(dateStr))}</div>
              <div className={styles.singleWeekday}>{getWeekdayName(parseDate(dateStr))}</div>
            </div>
            <div className={styles.lessonsContainer}>
              {occs.map((occ) => {
                const student = students.find(s => s.id === occ.studentId);
                const color = student ? COLORS.find(c => c.name === student.color) : undefined;
                const handleCancel = () => {
                  dispatch({ type: 'UPDATE_OCCURRENCE', payload: { ...occ, status: 'cancelled' as const } });
                };
                return (
                  <div
                    key={occ.id}
                    className={styles.lessonCard}
                    style={{ borderLeftColor: color?.value || '#ccc' }}
                  >
                    <div className={styles.lessonContent}>
                      <div className={styles.lessonTime}>{occ.time}</div>
                      <div className={styles.lessonStudent}>{student?.name || 'Неизвестно'}</div>
                      {occ.topic && <div className={styles.lessonTopic}>{occ.topic}</div>}
                      <div className={styles.lessonDuration}>{occ.durationMinutes} мин</div>
                    </div>
                    <button
                      className={styles.lessonCancelBtn}
                      onClick={handleCancel}
                      title="Отменить урок"
                    >
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
});

MonthBlock.displayName = 'MonthBlock';

function ScheduleSkeleton() {
  return (
    <div>
      <div className={styles.feedIntro}>
        <div className={`${styles.feedTitle} skeleton`} style={{ width: '100px' }} />
        <div className={`${styles.feedCount} skeleton`} style={{ width: '60px' }} />
      </div>
      {[...Array(2)].map((_, i) => (
        <div key={i}>
          <div className={`${styles.monthHeader} skeleton`} style={{ height: '20px', marginBottom: '12px' }} />
          {[...Array(3)].map((_, j) => (
            <div key={j} className={`${styles.singleBlock} skeleton`} style={{ height: '100px', marginBottom: '8px' }} />
          ))}
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">📅</div>
      <div className="empty-state-title">Нет расписания</div>
      <div className="empty-state-description">Добавьте ученика и урок, чтобы начать</div>
    </div>
  );
}
