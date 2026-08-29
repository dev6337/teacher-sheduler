import type { CalendarState, CalendarAction, Lesson, CalendarError, Schedule } from '@/types/calendar';
import { getMonday } from '@/utils/dates';

export const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'] as const;

export const TIMES = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'] as const;

export const INITIAL_STATE: CalendarState = {
  students: [
    { id: 1, name: 'Анна Петрова', grade: '9 класс', subject: 'Алгебра' },
    { id: 2, name: 'Максим Иванов', grade: '11 класс', subject: 'Подготовка к ЕГЭ' },
    { id: 3, name: 'София Козлова', grade: '7 класс', subject: 'Геометрия' },
    { id: 4, name: 'Дмитрий Смирнов', grade: '10 класс', subject: 'Тригонометрия' },
  ],
  schedule: {},
  lessons: [],
  weekStart: getMonday(new Date()).getTime(),
  showAddModal: false,
  error: null,
};

/**
 * Миграция legacy модели schedule (Record<string, number>) → Lesson[]
 * Каждый entry "dayIndex-time" → урок с duration: 1
 */
export function migrateLegacySchedule(legacySchedule: CalendarState['schedule']): Lesson[] {
  const lessons: Lesson[] = [];
  let counter = 0;

  for (const [slot, studentId] of Object.entries(legacySchedule)) {
    const [dayIndexStr, time] = slot.split('-');
    if (dayIndexStr === undefined || !time) continue;

    const dayIndex = parseInt(dayIndexStr, 10);
    if (isNaN(dayIndex) || dayIndex < 0 || dayIndex > 4) continue;

    const timeIndex = TIMES.indexOf(time as (typeof TIMES)[number]);
    if (timeIndex === -1) continue;

    lessons.push({
      id: `legacy-${counter++}`,
      studentId,
      dayIndex,
      startSlot: timeIndex,
      duration: 1,
    });
  }

  return lessons;
}

/**
 * Проверка конфликтов расписания
 * Возвращает true, если новый урок пересекается с существующим
 */
export function hasConflict(
  lessons: Lesson[],
  dayIndex: number,
  startSlot: number,
  duration: number,
  excludeId?: string
): boolean {
  return lessons.some((l) => {
    if (excludeId && l.id === excludeId) return false;
    if (l.dayIndex !== dayIndex) return false;
    const lEnd = l.startSlot + l.duration;
    const newEnd = startSlot + duration;
    return startSlot < lEnd && newEnd > l.startSlot;
  });
}

const MAX_DURATION = 12;

export function calendarReducer(
  state: CalendarState,
  action: CalendarAction
): CalendarState {
  switch (action.type) {
    case 'ADD_STUDENT':
      return { ...state, students: [...state.students, action.payload] };

    case 'REMOVE_STUDENT': {
      const studentId = action.payload;
      // Remove lessons for this student
      const filteredLessons = state.lessons.filter((l) => l.studentId !== studentId);
      // Also remove from legacy schedule
      const newSchedule = { ...state.schedule };
      Object.keys(newSchedule).forEach((key) => {
        if (newSchedule[key] === studentId) delete newSchedule[key];
      });
      return {
        ...state,
        students: state.students.filter((s) => s.id !== studentId),
        schedule: newSchedule,
        lessons: filteredLessons,
      };
    }

    case 'SCHEDULE_LESSON': {
      const { studentId, dayIndex, startSlot } = action.payload;
      
      // Check conflict
      if (hasConflict(state.lessons, dayIndex, startSlot, 1)) {
        return {
          ...state,
          error: {
            type: 'CONFLICT',
            message: 'Невозможно добавить: на этом времени уже есть урок',
          },
        };
      }

      const lesson: Lesson = {
        id: `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        studentId,
        dayIndex,
        startSlot,
        duration: 1,
      };

      return {
        ...state,
        lessons: [...state.lessons, lesson],
      };
    }

    case 'UNSCHEDULE_LESSON': {
      const { lessonId } = action.payload;
      const lessonIndex = state.lessons.findIndex((l) => l.id === lessonId);
      if (lessonIndex === -1) {
        return {
          ...state,
          error: {
            type: 'UNSCHEDULE_NOT_FOUND',
            lessonId,
          },
        };
      }
      return {
        ...state,
        lessons: state.lessons.filter((l) => l.id !== lessonId),
      };
    }

    case 'MOVE_LESSON': {
      const { lessonId, newDayIndex, newStartSlot } = action.payload;
      const lessonIndex = state.lessons.findIndex((l) => l.id === lessonId);
      if (lessonIndex === -1) {
        return {
          ...state,
          error: {
            type: 'UNSCHEDULE_NOT_FOUND',
            lessonId,
          },
        };
      }

      const lesson = state.lessons[lessonIndex];

      // Check conflict (exclude the lesson itself)
      if (hasConflict(state.lessons, newDayIndex, newStartSlot, lesson.duration, lessonId)) {
        return {
          ...state,
          error: {
            type: 'CONFLICT',
            message: 'Невозможно переместить: на этом времени уже есть урок',
          },
        };
      }

      const updatedLessons = [...state.lessons];
      updatedLessons[lessonIndex] = {
        ...lesson,
        dayIndex: newDayIndex,
        startSlot: newStartSlot,
      };

      return {
        ...state,
        lessons: updatedLessons,
      };
    }

    case 'RESIZE_LESSON': {
      const { lessonId, newDuration } = action.payload;
      const clampedDuration = Math.max(1, Math.min(MAX_DURATION, newDuration));
      const lessonIndex = state.lessons.findIndex((l) => l.id === lessonId);
      if (lessonIndex === -1) {
        return {
          ...state,
          error: {
            type: 'UNSCHEDULE_NOT_FOUND',
            lessonId,
          },
        };
      }

      const lesson = state.lessons[lessonIndex];

      // Check conflict (exclude the lesson itself)
      if (hasConflict(state.lessons, lesson.dayIndex, lesson.startSlot, clampedDuration, lessonId)) {
        return {
          ...state,
          error: {
            type: 'CONFLICT',
            message: 'Невозможно растянуть: на этом времени уже есть урок',
          },
        };
      }

      const updatedLessons = [...state.lessons];
      updatedLessons[lessonIndex] = {
        ...lesson,
        duration: clampedDuration,
      };

      return {
        ...state,
        lessons: updatedLessons,
      };
    }

    case 'DISMISS_ERROR':
      return { ...state, error: null };

    case 'NEXT_WEEK': {
      const next = new Date(state.weekStart);
      next.setDate(next.getDate() + 7);
      return { ...state, weekStart: next.getTime() };
    }

    case 'PREV_WEEK': {
      const prev = new Date(state.weekStart);
      prev.setDate(prev.getDate() - 7);
      return { ...state, weekStart: prev.getTime() };
    }

    case 'SET_WEEK':
      return { ...state, weekStart: action.payload };

    case 'TOGGLE_ADD_MODAL':
      return { ...state, showAddModal: true };

    case 'CLOSE_ADD_MODAL':
      return { ...state, showAddModal: false };

    case 'RESTORE_STUDENTS':
      return { ...state, students: action.payload };

    case 'RESTORE_LESSONS': {
      const restoredLessons = action.payload;
      const newSchedule: Schedule = {};
      for (const l of restoredLessons) {
        const slotKey = `${l.dayIndex}-${TIMES[l.startSlot]}`;
        newSchedule[slotKey] = l.studentId;
      }
      return { ...state, lessons: restoredLessons, schedule: newSchedule };
    }

    default:
      return state;
  }
}
