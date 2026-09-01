"use client";

import styles from './Header.module.css';
import { useCalendar } from '@/store/CalendarContext';
import ManagementTabBar from './ManagementTabBar';

export default function Header() {
  const { state, dispatch } = useCalendar();

  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brandRow}>
            <div className={styles.brand}>
              <div className={styles.brandMark}>∑</div>
              <div>
                <div className={styles.brandName}>MathSchedule</div>
                <div className={styles.brandMarkSymbol}>репетитор · математика</div>
              </div>
            </div>
          </div>
          <nav className={styles.tabs}>
            <button
              className={`${styles.tab} ${state.activeView === 'schedule' ? styles.active : ''}`}
              onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'schedule' })}
            >
              Расписание
            </button>
            <button
              className={`${styles.tab} ${state.activeView === 'students' ? styles.active : ''}`}
              onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'students' })}
            >
              Ученики
            </button>
          </nav>
        </div>
      </header>
      <ManagementTabBar />
    </>
  );
}
