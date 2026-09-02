"use client";

import FAB from '@/components/FAB';
import styles from './BottomNav.module.css';

type BottomNavProps = {
  activeView: 'schedule' | 'students';
  onChangeView: (view: 'schedule' | 'students') => void;
  onFabClick: (e: React.MouseEvent) => void;
};

export default function BottomNav({ activeView, onChangeView, onFabClick }: BottomNavProps) {
  return (
    <nav className={styles.bottomNav}>
      <button
        type="button"
        className={activeView === 'schedule' ? styles.active : styles.navItem}
        onClick={() => onChangeView('schedule')}
        aria-current={activeView === 'schedule' ? 'page' : undefined}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="22" height="22">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
        <span>Расписание</span>
      </button>

      <FAB onClick={onFabClick} />

      <button
        type="button"
        className={activeView === 'students' ? styles.active : styles.navItem}
        onClick={() => onChangeView('students')}
        aria-current={activeView === 'students' ? 'page' : undefined}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="22" height="22">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />
        </svg>
        <span>Ученики</span>
      </button>
    </nav>
  );
}