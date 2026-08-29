import type { CalendarState, CalendarAction, Lesson, Student, StudentColor } from '@/types/calendar';
import { parseDate } from '@/utils/dates';

export const COLORS: { name: StudentColor; value: string; soft: string }[] = [
  { name: 'indigo', value: '#4A55A2', soft: '#EEF0F8' },
  { name: 'mint', value: '#7FB8A8', soft: '#EDF6F3' },
  { name: 'coral', value: '#FF8C78', soft: '#FFF1EE' },
  { name: 'amber', value: '#E8A85C', soft: '#FBF3E7' },
  { name: 'plum', value: '#9B7EB8', soft: '#F3EFF8' },
];

export const DURATIONS = [
  { value: 45, label: '45 мин' },
  { value: 60, label: '60 мин' },
  { value: 90, label: '90 мин' },
  { value: 120, label: '120 мин' },
];

export const TIMES = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30',
];

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const INITIAL_STATE: CalendarState = {
  students: [
    { id: 1, name: 'Анна Петрова', grade: '9 класс', subject: 'Алгебра', color: 'indigo' },
    { id: 2, name: 'Дмитрий Иванов', grade: '8 класс', subject: 'Геометрия', color: 'mint' },
    { id: 3, name: 'Мария Сидорова', grade: '11 класс · ЕГЭ', subject: 'Подготовка к ЕГЭ', color: 'coral' },
    { id: 4, name: 'Алексей Козлов', grade: '10 класс', subject: 'Тригонометрия', color: 'amber' },
    { id: 5, name: 'Екатерина Новикова', grade: '7 класс', subject: 'Алгебра', color: 'plum' },
  ],
  schedule: {},
  lessons: [],
  feedStart: getTodayStr(),
  feedDays: 365,
  showAddLessonModal: false,
  showAddStudentModal: false,
  activeView: 'schedule',
  studentSearch: '',
  error: null,
};

export function calendarReducer(state: CalendarState, action: CalendarAction): CalendarState {
  switch (action.type) {
    case 'ADD_STUDENT': {
      const newId = Math.max(0, ...state.students.map(s => s.id)) + 1;
      const student: Student = {
        ...action.payload,
        id: newId,
        color: action.payload.color || 'indigo',
      };
      return { ...state, students: [...state.students, student] };
    }

    case 'REMOVE_STUDENT': {
      const studentId = action.payload;
      return {
        ...state,
        students: state.students.filter(s => s.id !== studentId),
        lessons: state.lessons.filter(l => l.studentId !== studentId),
      };
    }

    case 'ADD_LESSON': {
      return { ...state, lessons: [...state.lessons, action.payload] };
    }

    case 'REMOVE_LESSON': {
      return { ...state, lessons: state.lessons.filter(l => l.id !== action.payload.lessonId) };
    }

    case 'DISMISS_ERROR':
      return { ...state, error: null };

    case 'TOGGLE_ADD_LESSON_MODAL': {
      const newVal = !state.showAddLessonModal;
      console.log('[Reducer] TOGGLE_ADD_LESSON_MODAL:', state.showAddLessonModal, '→', newVal);
      return { ...state, showAddLessonModal: newVal };
    }

    case 'CLOSE_ADD_LESSON_MODAL':
      return { ...state, showAddLessonModal: false };

    case 'TOGGLE_ADD_STUDENT_MODAL': {
      const newVal = !state.showAddStudentModal;
      console.log('[Reducer] TOGGLE_ADD_STUDENT_MODAL:', state.showAddStudentModal, '→', newVal);
      return { ...state, showAddStudentModal: newVal };
    }

    case 'CLOSE_ADD_STUDENT_MODAL':
      return { ...state, showAddStudentModal: false };

    case 'SET_ACTIVE_VIEW':
      return { ...state, activeView: action.payload };

    case 'SET_STUDENT_SEARCH':
      return { ...state, studentSearch: action.payload };

    case 'SET_FEED_START':
      return { ...state, feedStart: action.payload };

    case 'SET_FEED_DAYS':
      return { ...state, feedDays: action.payload };

    case 'RESTORE_STUDENTS': {
      const restored = action.payload.map((s, i) => ({
        ...s,
        color: (s.color as StudentColor) || COLORS[i % COLORS.length].name,
      }));
      return { ...state, students: restored };
    }

    case 'RESTORE_LESSONS':
      return { ...state, lessons: action.payload };

    default:
      return state;
  }
}
