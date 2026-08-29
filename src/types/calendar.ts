export type LessonFormat = 'online' | 'offline';
export type StudentColor = 'indigo' | 'mint' | 'coral' | 'amber' | 'plum';

export interface Student {
  id: number;
  name: string;
  grade: string;
  subject: string;
  color: StudentColor;
}

export type Schedule = Record<string, number>;

export interface Lesson {
  id: string;
  studentId: number;
  date: string;               // YYYY-MM-DD
  time: string;               // HH:MM
  durationMinutes: number;    // 45, 60, 90, 120
  topic?: string;
  format: LessonFormat;
}

export type CalendarError =
  | { type: 'CONFLICT'; message: string }
  | { type: 'NOT_FOUND'; lessonId: string };

export interface CalendarState {
  students: Student[];
  schedule: Schedule;
  lessons: Lesson[];
  feedStart: string;          // YYYY-MM-DD, начальная дата ленты (−30 дней от сегодня)
  feedDays: number;           // кол-во дней в ленте (по умолч. 365)
  showAddLessonModal: boolean;
  showAddStudentModal: boolean;
  activeView: 'schedule' | 'students';
  studentSearch: string;
  error: CalendarError | null;
}

export interface DayGroup {
  type: 'single' | 'grouped' | 'free-month';
  dateStr: string;
  label: string;
  days?: string[];
  isFree?: boolean;
}

export type CalendarAction =
  | { type: 'ADD_STUDENT'; payload: Student }
  | { type: 'REMOVE_STUDENT'; payload: number }
  | { type: 'ADD_LESSON'; payload: Lesson }
  | { type: 'REMOVE_LESSON'; payload: { lessonId: string } }
  | { type: 'DISMISS_ERROR' }
  | { type: 'TOGGLE_ADD_LESSON_MODAL' }
  | { type: 'CLOSE_ADD_LESSON_MODAL' }
  | { type: 'TOGGLE_ADD_STUDENT_MODAL' }
  | { type: 'CLOSE_ADD_STUDENT_MODAL' }
  | { type: 'SET_ACTIVE_VIEW'; payload: 'schedule' | 'students' }
  | { type: 'SET_STUDENT_SEARCH'; payload: string }
  | { type: 'SET_FEED_START'; payload: string }
  | { type: 'SET_FEED_DAYS'; payload: number }
  | { type: 'RESTORE_STUDENTS'; payload: Student[] }
  | { type: 'RESTORE_LESSONS'; payload: Lesson[] };
