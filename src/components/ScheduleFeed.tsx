"use client";

import { useRef, useEffect, useCallback } from 'react';

import styles from './ScheduleFeed.module.css';
import { useCalendar } from '@/store/CalendarContext';
import { COLORS } from '@/store/calendar-store';
import { formatDate, formatMonthHeader, getWeekdayName, parseDate, groupDaysByMonth } from '@/utils/dates';
import type { DayGroup, Lesson, Student } from '@/types/calendar';

const todayStr = formatDate(new Date());

export default function ScheduleFeed() {
  const { state, isLoaded } = useCalendar();
  const todayRef = useRef<HTMLDivElement>(null);

  // Scroll to today on mount using IntersectionObserver
  const scrollToToday = useCallback(() => {
    if (todayRef.current) {
      todayRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    const feedEnd = new Date(parseDate(state.feedStart).getTime() + state.feedDays * 86400000);
    const todayDate = parseDate(todayStr);
    const feedStart = parseDate(state.feedStart);

    if (todayDate >= feedStart && todayDate < feedEnd && todayRef.current) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              todayRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              observer.disconnect();
              return;
            }
          }
        },
        { root: null, rootMargin: '0px', threshold: 0.3 }
      );
      observer.observe(todayRef.current);
      return () => observer.disconnect();
    }
  }, [isLoaded, state.feedStart, state.feedDays]);

  // Show skeleton only when no data exists
  if (!isLoaded && state.lessons.length === 0) {
    return <ScheduleSkeleton />;
  }

  const lessonsByDate = new Map<string, Lesson[]>();
  for (const lesson of state.lessons) {
    const arr = lessonsByDate.get(lesson.date) ?? [];
    arr.push(lesson);
    lessonsByDate.set(lesson.date, arr);
  }

  const grouped = groupDaysByMonth(state.lessons, state.feedStart, state.feedDays);
  let totalLessons = 0;
  for (const lesson of state.lessons) {
    const d = parseDate(lesson.date);
    const feedStart = parseDate(state.feedStart);
    const feedEnd = new Date(feedStart.getTime() + state.feedDays * 86400000);
    if (d >= feedStart && d < feedEnd) {
      totalLessons++;
    }
  }

  if (grouped.length === 0) {
    return <EmptyState />;
  }

  return (
    <div>
      <div className={styles.feedIntro}>
        <div className={styles.feedTitle}>лента на год</div>
        <div className={styles.feedCount}>{totalLessons} уроков</div>
      </div>

      {grouped.map((month) => (
        <MonthBlock
          key={`${month.month}-${month.year}`}
          month={month}
          students={state.students}
          lessonsByDate={lessonsByDate}
          todayStr={todayStr}
          todayRef={todayRef}
        />
      ))}
    </div>
  );
}

function MonthBlock({
  month,
  students,
  lessonsByDate,
  todayStr,
  todayRef,
}: {
  month: { month: string; year: number; groups: DayGroup[] };
  students: Student[];
  lessonsByDate: Map<string, Lesson[]>;
  todayStr: string;
  todayRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div>
      <div className={styles.monthHeader}>
        {month.month} {month.year}
      </div>

      {month.groups.map((group) => {
        const isToday = group.dateStr === todayStr;
        const isPast = group.dateStr < todayStr;

        return (
          <DayGroupBlock
            key={group.dateStr}
            group={group}
            students={students}
            lessonsByDate={lessonsByDate}
            isPast={isPast}
            isToday={isToday}
            ref={isToday ? todayRef : undefined}
          />
        );
      })}
    </div>
  );
}

function DayGroupBlock({
  group,
  students,
  lessonsByDate,
  isPast,
  isToday,
  ref,
}: {
  group: DayGroup;
  students: Student[];
  lessonsByDate: Map<string, Lesson[]>;
  isPast: boolean;
  isToday: boolean;
  ref?: React.RefObject<HTMLDivElement | null>;
}) {
  if (group.type === 'free-month') {
    // Parse range label like "1–30 авг."
    const rangeMatch = group.label.match(/^(\d+)[^\d]*(\d+)[^\d]*(.+)$/);
    const rangeStart = rangeMatch ? rangeMatch[1] : '';
    const rangeEnd = rangeMatch ? rangeMatch[2] : '';
    const rangeMonth = rangeMatch ? rangeMatch[3] : '';

    return (
      <div
        ref={ref}
        className={`${styles.groupedBlock} ${isPast ? styles.isPast : ''}`}
      >
        <div className={styles.groupedHeader}>
          <div className={styles.groupedRange}>
            <span className={styles.groupedRangeStart}>{rangeStart}</span>
            <span className={styles.groupedRangeSep}>–</span>
            <span className={styles.groupedRangeEnd}>{rangeEnd}</span>
            <span className={styles.groupedRangeMonth}>{rangeMonth}</span>
          </div>
        </div>
        <div className={styles.groupedLabel}>нет уроков</div>
      </div>
    );
  }

  // Single day or grouped days between lessons
  const dayLessons = lessonsByDate.get(group.dateStr) ?? [];
  const hasLesson = dayLessons.length > 0;

  // Free range — show as a block with range label
  if (group.isFree) {
    const rangeMatch = group.label.match(/^(\d+)[^\d]*(\d+)[^\d]*(.+)$/);
    const rangeStart = rangeMatch ? rangeMatch[1] : '';
    const rangeEnd = rangeMatch ? rangeMatch[2] : '';
    const rangeMonth = rangeMatch ? rangeMatch[3] : '';

    return (
      <div
        ref={ref}
        className={`${styles.groupedBlock} ${isPast ? styles.isPast : ''}`}
      >
        <div className={styles.groupedHeader}>
          <div className={styles.groupedRange}>
            <span className={styles.groupedRangeStart}>{rangeStart}</span>
            <span className={styles.groupedRangeSep}>–</span>
            <span className={styles.groupedRangeEnd}>{rangeEnd}</span>
            <span className={styles.groupedRangeMonth}>{rangeMonth}</span>
          </div>
        </div>
        <div className={styles.groupedLabel}>нет уроков</div>
      </div>
    );
  }

  // Single day with lesson
  if (hasLesson) {
    return (
      <div
        ref={ref}
        className={`${styles.dayBlock} ${isToday ? styles.isToday : ''} ${isPast ? styles.isPast : ''}`}
      >
        <div className={styles.dayHeader}>
          <div className={styles.dayDate}>{parseDate(group.dateStr).getDate()}</div>
          <div className={styles.dayMeta}>
            <div className={styles.dayWeekday}>{getWeekdayName(parseDate(group.dateStr))}</div>
            <div className={styles.dayMonth}>{parseDate(group.dateStr).toLocaleString('ru', { month: 'long' })}</div>
          </div>
        </div>

        <div className={styles.lessons}>
          {dayLessons.sort((a, b) => a.time.localeCompare(b.time)).map((lesson) => {
            const student = students.find((s) => s.id === lesson.studentId);
            if (!student) return null;
            const color = COLORS.find((c) => c.name === student.color);
            const colorValue = color?.value ?? COLORS[0].value;
            const colorSoft = color?.soft ?? COLORS[0].soft;

            return (
              <div
                key={lesson.id}
                className={styles.lesson}
                style={{
                  ['--lesson-color' as string]: colorValue,
                  ['--lesson-bg' as string]: colorSoft,
                }}
              >
                <div className={styles.lessonTime}>
                  <div className={`${styles.lessonStart} mono`}>{lesson.time}</div>
                  <div className={`${styles.lessonDuration} mono`}>{lesson.durationMinutes} мин</div>
                </div>
                <div className={styles.lessonBody}>
                  <div className={styles.lessonStudent}>{student.name}</div>
                  <div className={styles.lessonTopic}>
                    {lesson.topic ?? 'Тема не указана'} · {lesson.format === 'online' ? 'онлайн' : 'очно'}
                  </div>
                </div>
                <div className={styles.lessonFormat}>
                  {lesson.format === 'online' ? '◉' : '◎'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Single day without lesson (shouldn't happen with new grouping, fallback)
  return (
    <div
      ref={ref}
      className={`${styles.dayBlock} ${isPast ? styles.isPast : ''} ${styles.groupedDay}`}
    >
      <div className={styles.dayHeader}>
        <div className={styles.dayDate}>{parseDate(group.dateStr).getDate()}</div>
        <div className={styles.dayMeta}>
          <div className={styles.dayWeekday}>{getWeekdayName(parseDate(group.dateStr))}</div>
          <div className={styles.dayMonth}>{parseDate(group.dateStr).toLocaleString('ru', { month: 'long' })}</div>
        </div>
      </div>
      <div className={styles.dayEmpty}>нет уроков</div>
    </div>
  );
}

function ScheduleSkeleton() {
  return (
    <div>
      <div className={styles.feedIntro}>
        <div className={styles.feedTitle}>лента на год</div>
        <div className={`${styles.feedCount} skeleton`} style={{ width: '80px' }} />
      </div>
      {[...Array(5)].map((_, i) => (
        <div key={i} className={styles.skeletonBlock}>
          <div className={`${styles.skeletonText} skeleton`} style={{ width: '60px', height: '28px', marginBottom: '12px' }} />
          <div className={`${styles.skeletonText} skeleton`} />
          <div className={`${styles.skeletonText} skeleton`} style={{ width: '70%' }} />
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">📅</div>
      <div className="empty-state-title">Пока нет уроков</div>
      <div className="empty-state-description">
        Нажмите + чтобы добавить первый урок в расписание
      </div>
    </div>
  );
}
