"use client";

import styles from './ManagementTabBar.module.css';
import { useCalendar } from '@/store/CalendarContext';

export default function ManagementTabBar() {
  const { state, dispatch } = useCalendar();

  if (state.activeView !== 'schedule') return null;

  const actions = [
    {
      id: 'series-list',
      label: 'Мои серии',
      icon: '◈',
      action: () => dispatch({ type: 'TOGGLE_SERIES_LIST_MODAL' }),
    },
    {
      id: 'add-series',
      label: 'Новая серия',
      icon: '✚',
      action: () => dispatch({ type: 'TOGGLE_SERIES_MODAL' }),
    },
    {
      id: 'export',
      label: 'Экспорт',
      icon: '⬇',
      action: () => dispatch({ type: 'TOGGLE_EXPORT_MODAL' }),
    },
    {
      id: 'import',
      label: 'Импорт',
      icon: '⬆',
      action: () => dispatch({ type: 'TOGGLE_IMPORT_MODAL' }),
    },
  ];

  return (
    <div className={styles.tabBar}>
      <div className={styles.tabBarInner}>
        {actions.map((action) => (
          <button
            key={action.id}
            className={styles.actionTab}
            onClick={action.action}
            title={action.label}
          >
            <span className={styles.icon}>{action.icon}</span>
            <span className={styles.label}>{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
