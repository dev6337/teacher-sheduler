export type StudentColor = 'indigo' | 'mint' | 'coral' | 'amber' | 'plum';
export type LessonFormat = 'online' | 'offline';
export type LessonStatus = 'scheduled' | 'completed' | 'cancelled';
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // Sunday = 0

/** UUID v4 string */
export type UUID = string & { readonly __uuid: true };

export function createUUID(): UUID {
  return `${Math.random().toString(16).slice(2)}${Date.now().toString(16)}${Math.random().toString(16).slice(2)}` as UUID;
}

export interface Contact {
  type: 'phone' | 'email' | 'telegram';
  value: string;
}

export interface Student {
  id: UUID;
  name: string;
  grade: string;              // "9 класс", "8 класс", etc
  subject: string;            // Основной предмет
  color: StudentColor;
  contacts: Contact[];        // Phone, email, Telegram
  createdAt: string;          // ISO timestamp
}

export interface RecurrenceSeries {
  id: UUID;
  studentId: UUID;
  dayOfWeek: DayOfWeek;       // 0-6, Sunday=0
  startDate: string;          // YYYY-MM-DD
  endDate: string;            // YYYY-MM-DD or null for ongoing
  time: string;               // HH:MM
  durationMinutes: number;    // 45, 60, 90, 120
  topic?: string;
  format: LessonFormat;
  status: 'active' | 'archived';  // Can pause series without deleting
  createdAt: string;
}

export interface LessonOccurrence {
  id: UUID;
  seriesId?: UUID;            // null for one-off lessons
  studentId: UUID;
  date: string;               // YYYY-MM-DD
  time: string;               // HH:MM
  durationMinutes: number;
  topic?: string;
  format: LessonFormat;
  status: LessonStatus;       // scheduled, completed, cancelled
  createdAt: string;
}

export interface CalendarState {
  students: Student[];
  series: RecurrenceSeries[];
  occurrences: LessonOccurrence[];
  feedStart: string;          // YYYY-MM-DD
  feedDays: number;
  showAddLessonModal: boolean;
  showAddStudentModal: boolean;
  showAddSeriesModal: boolean;
  showSeriesListModal: boolean;
  showExportModal: boolean;
  showImportModal: boolean;
  activeView: 'schedule' | 'students';
  studentSearch: string;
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
  | { type: 'UPDATE_STUDENT'; payload: Student }
  | { type: 'REMOVE_STUDENT'; payload: UUID }
  | { type: 'ADD_SERIES'; payload: RecurrenceSeries }
  | { type: 'UPDATE_SERIES'; payload: RecurrenceSeries }
  | { type: 'REMOVE_SERIES'; payload: UUID }
  | { type: 'ADD_OCCURRENCE'; payload: LessonOccurrence }
  | { type: 'UPDATE_OCCURRENCE'; payload: LessonOccurrence }
  | { type: 'REMOVE_OCCURRENCE'; payload: UUID }
  | { type: 'TOGGLE_LESSON_MODAL' }
  | { type: 'TOGGLE_STUDENT_MODAL' }
  | { type: 'TOGGLE_SERIES_MODAL' }
  | { type: 'TOGGLE_SERIES_LIST_MODAL' }
  | { type: 'TOGGLE_EXPORT_MODAL' }
  | { type: 'TOGGLE_IMPORT_MODAL' }
  | { type: 'SET_ACTIVE_VIEW'; payload: 'schedule' | 'students' }
  | { type: 'SET_STUDENT_SEARCH'; payload: string }
  | { type: 'SET_FEED_START'; payload: string }
  | { type: 'SET_FEED_DAYS'; payload: number }
  | { type: 'RESTORE_STATE'; payload: { students: Student[]; series: RecurrenceSeries[]; occurrences: LessonOccurrence[] } };
