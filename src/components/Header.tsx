"use client";

import styles from './Header.module.css';
import { useCalendar } from '@/store/CalendarContext';

export default function Header() {
  const { state, dispatch } = useCalendar();

  return (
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
        {state.activeView === 'schedule' && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className="btn btn-secondary"
              onClick={() => dispatch({ type: 'TOGGLE_SERIES_LIST_MODAL' })}
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              Мои серии
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => dispatch({ type: 'TOGGLE_SERIES_MODAL' })}
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              + Серия
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => dispatch({ type: 'TOGGLE_EXPORT_MODAL' })}
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              ⬇ Экспорт
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => dispatch({ type: 'TOGGLE_IMPORT_MODAL' })}
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              ⬆ Импорт
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
