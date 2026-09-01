"use client";

import type {
  CalendarState,
  CalendarAction,
} from '@/types/calendar';
import { calendarReducer, INITIAL_STATE } from '@/store/calendar-store';
import { persistence } from '@/lib/persistence';
import { createContext, useContext, useReducer, useCallback, useEffect, useState, type ReactNode } from 'react';
import { App } from '@capacitor/app';

export interface CalendarContextType {
  state: CalendarState;
  dispatch: React.Dispatch<CalendarAction>;
  isLoaded: boolean;
}

const CalendarContext = createContext<CalendarContextType | null>(null);

export function CalendarProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(calendarReducer, INITIAL_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load persisted state on mount
  useEffect(() => {
    let cancelled = false;

    void persistence.init()
      .then(() => persistence.loadState())
      .then((saved) => {
        if (cancelled) return;
        if (saved) {
          dispatch({ type: 'RESTORE_STATE', payload: saved });
        }
      })
      .catch((e) => console.error('Failed to load persisted state:', e))
      .finally(() => {
        if (cancelled) return;
        setIsLoaded(true);
      });

    return () => { cancelled = true; };
  }, []);

  // Debounced save on state change
  useEffect(() => {
    if (!isLoaded) return;
    const timer = setTimeout(() => persistence.saveState(state), 300);
    return () => clearTimeout(timer);
  }, [state, isLoaded]);

  // Android back button: close modals first, then exit
  useEffect(() => {
    App.addListener('backButton', () => {
      if (state.showAddLessonModal) {
        dispatch({ type: 'TOGGLE_LESSON_MODAL' });
      } else if (state.showAddStudentModal) {
        dispatch({ type: 'TOGGLE_STUDENT_MODAL' });
      } else if (state.showAddSeriesModal) {
        dispatch({ type: 'TOGGLE_SERIES_MODAL' });
      } else if (state.showSeriesListModal) {
        dispatch({ type: 'TOGGLE_SERIES_LIST_MODAL' });
      } else if (state.showExportModal) {
        dispatch({ type: 'TOGGLE_EXPORT_MODAL' });
      } else if (state.showImportModal) {
        dispatch({ type: 'TOGGLE_IMPORT_MODAL' });
      }
    });

    return () => { App.removeAllListeners(); };
  }, [state.showAddLessonModal, state.showAddStudentModal, state.showAddSeriesModal, state.showSeriesListModal, state.showExportModal, state.showImportModal, dispatch]);

  return (
    <CalendarContext.Provider value={{ state, dispatch, isLoaded }}>
      {children}
    </CalendarContext.Provider>
  );
}

export function useCalendar() {
  const ctx = useContext(CalendarContext);
  if (!ctx) throw new Error('useCalendar must be used within CalendarProvider');
  return ctx;
}
