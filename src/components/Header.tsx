"use client";

import type { MouseEvent } from 'react';
import { useCalendar } from '@/store/CalendarContext';
import { formatWeekRange } from '@/utils/dates';

export default function Header() {
  const { state, dispatch } = useCalendar();

  const handlePrevWeek = (e: MouseEvent) => {
    e.preventDefault();
    dispatch({ type: 'PREV_WEEK' });
  };

  const handleNextWeek = (e: MouseEvent) => {
    e.preventDefault();
    dispatch({ type: 'NEXT_WEEK' });
  };

  return (
    <header className="header">
      <div className="brand">
        <h1 className="brand-name">MathSchedule</h1>
        <span className="brand-tagline">// планировщик</span>
      </div>
      <div className="week-nav">
        <button className="nav-btn" onClick={handlePrevWeek} aria-label="Предыдущая неделя">
          ← Назад
        </button>
        <div className="current-week" aria-live="polite">
          {formatWeekRange(state.weekStart)}
        </div>
        <button className="nav-btn" onClick={handleNextWeek} aria-label="Следующая неделя">
          Вперёд →
        </button>
      </div>
    </header>
  );
}
