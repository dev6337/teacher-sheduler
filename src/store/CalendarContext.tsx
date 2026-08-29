"use client";

import type {
  CalendarState,
  CalendarAction,
  Student,
  CalendarError,
} from '@/types/calendar';
import { calendarReducer, INITIAL_STATE, getMonday } from '@/store/calendar-store';
import { createContext, useContext, useReducer, useCallback, useEffect, useRef, type ReactNode } from 'react';

export interface CalendarContextType {
  state: CalendarState;
  error: CalendarError | null;
  dispatch: React.Dispatch<CalendarAction>;
  dismissError: () => void;
}

const CalendarContext = createContext<CalendarContextType | null>(null);

export function CalendarProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(calendarReducer, INITIAL_STATE);
  const errorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissError = useCallback(() => {
    dispatch({ type: 'DISMISS_ERROR' });
  }, []);

  // Auto-dismiss error after 3 seconds
  useEffect(() => {
    if (state.error) {
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
      errorTimeoutRef.current = setTimeout(() => {
        dispatch({ type: 'DISMISS_ERROR' });
      }, 3000);
    }
    return () => {
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
    };
  }, [state.error]);

  // Auto-update weekStart when the current day changes
  useEffect(() => {
    const interval = setInterval(() => {
      const today = new Date();
      const currentMonday = getMonday(today);
      if (state.weekStart !== currentMonday.getTime()) {
        dispatch({ type: 'SET_WEEK', payload: currentMonday.getTime() });
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [state.weekStart]);

  return (
    <CalendarContext.Provider value={{ state, error: state.error, dispatch, dismissError }}>
      {children}
    </CalendarContext.Provider>
  );
}

export function useCalendar() {
  const ctx = useContext(CalendarContext);
  if (!ctx) throw new Error('useCalendar must be used within CalendarProvider');
  return ctx;
}

export function useLessonId() {
  return useCallback(() => {
    return `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }, []);
}

let nextStudentId = 100;

export function useStudentId() {
  return useCallback(() => {
    return nextStudentId++;
  }, []);
}
