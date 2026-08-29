"use client";

import type {
  CalendarState,
  CalendarAction,
  Student,
  CalendarError,
} from '@/types/calendar';
import { calendarReducer, INITIAL_STATE } from '@/store/calendar-store';
import { getMonday } from '@/utils/dates';
import { persistence } from '@/lib/persistence';
import { createContext, useContext, useReducer, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

export interface CalendarContextType {
  state: CalendarState;
  error: CalendarError | null;
  dispatch: React.Dispatch<CalendarAction>;
  dismissError: () => void;
  isLoaded: boolean;
}

const CalendarContext = createContext<CalendarContextType | null>(null);

export function CalendarProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(calendarReducer, INITIAL_STATE);
  const [isLoaded, setIsLoaded] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevStateRef = useRef<CalendarState>(INITIAL_STATE);

  const dismissError = useCallback(() => {
    dispatch({ type: 'DISMISS_ERROR' });
  }, []);

  // Load persisted state on mount
  useEffect(() => {
    let cancelled = false;

    persistence.init().then(() => {
      if (cancelled) return;
      persistence.loadState().then((saved) => {
        if (cancelled) return;
        if (saved) {
          if (saved.students?.length) {
            dispatch({ type: 'RESTORE_STUDENTS', payload: saved.students });
          }
          if (saved.lessons?.length) {
            dispatch({ type: 'RESTORE_LESSONS', payload: saved.lessons });
          }
          if (saved.weekStart) {
            dispatch({ type: 'SET_WEEK', payload: saved.weekStart });
          }
        }
        setIsLoaded(true);
      });
    });

    return () => { cancelled = true; };
  }, []);

  // Debounced save on state change
  useEffect(() => {
    if (!isLoaded) return;

    // Skip if state hasn't actually changed
    const prev = prevStateRef.current;
    const current = state;
    const studentsEqual = prev.students.length === current.students.length &&
      prev.students.every((s, i) => s.id === current.students[i].id && s.name === current.students[i].name);
    const lessonsEqual = prev.lessons.length === current.lessons.length &&
      prev.lessons.every((l, i) => l.id === current.lessons[i].id);
    const scheduleEqual = JSON.stringify(prev.schedule) === JSON.stringify(current.schedule);
    const weekStartEqual = prev.weekStart === current.weekStart;

    if (studentsEqual && lessonsEqual && scheduleEqual && weekStartEqual) return;

    prevStateRef.current = current;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      persistence.saveState(current);
    }, 300);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state, isLoaded]);

  // Auto-update weekStart when the current day changes
  useEffect(() => {
    const interval = setInterval(() => {
      const today = new Date();
      const currentMonday = getMonday(today);
      if (state.weekStart !== currentMonday.getTime()) {
        dispatch({ type: 'SET_WEEK', payload: currentMonday.getTime() });
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [state.weekStart]);

  return (
    <CalendarContext.Provider value={{ state, error: state.error, dispatch, dismissError, isLoaded }}>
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
