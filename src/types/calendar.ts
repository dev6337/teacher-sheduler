export interface Student {
  id: number;
  name: string;
  grade: string;
  subject: string;
}

export type Schedule = Record<string, number>;

export interface Lesson {
  id: string;           // уникальный UUID
  studentId: number;
  dayIndex: number;     // 0–4
  startSlot: number;    // 0 = 09:00, 1 = 10:00, ...
  duration: number;     // кол-во слотов (1 = 1 час)
}

export type CalendarError =
  | { type: 'CONFLICT'; message: string }
  | { type: 'UNSCHEDULE_NOT_FOUND'; lessonId: string };

export interface CalendarState {
  students: Student[];
  schedule: Schedule;
  lessons: Lesson[];
  weekStart: number; // timestamp of Monday
  showAddModal: boolean;
  error: CalendarError | null;
}

export type CalendarAction =
  | { type: 'ADD_STUDENT'; payload: Student }
  | { type: 'REMOVE_STUDENT'; payload: number }
  | { type: 'SCHEDULE_LESSON'; payload: { studentId: number; dayIndex: number; startSlot: number } }
  | { type: 'UNSCHEDULE_LESSON'; payload: { lessonId: string } }
  | { type: 'MOVE_LESSON'; payload: { lessonId: string; newDayIndex: number; newStartSlot: number } }
  | { type: 'RESIZE_LESSON'; payload: { lessonId: string; newDuration: number } }
  | { type: 'DISMISS_ERROR' }
  | { type: 'NEXT_WEEK' }
  | { type: 'PREV_WEEK' }
  | { type: 'SET_WEEK'; payload: number }
  | { type: 'TOGGLE_ADD_MODAL' }
  | { type: 'CLOSE_ADD_MODAL' }
  | { type: 'RESTORE_STUDENTS'; payload: Student[] }
  | { type: 'RESTORE_LESSONS'; payload: Lesson[] };
