import type { CalendarState, CalendarAction, StudentColor } from '@/types/calendar';
import { getTodayStr } from '@/utils/dates';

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

export const INITIAL_STATE: CalendarState = {
  students: [],
  series: [],
  occurrences: [],
  feedStart: getTodayStr(),
  feedDays: 365,
  showAddLessonModal: false,
  showAddStudentModal: false,
  showAddSeriesModal: false,
  showSeriesListModal: false,
  showExportModal: false,
  showImportModal: false,
  activeView: 'schedule',
  studentSearch: '',
};

export function calendarReducer(state: CalendarState, action: CalendarAction): CalendarState {
  switch (action.type) {
    case 'ADD_STUDENT':
      return { ...state, students: [...state.students, action.payload] };

    case 'UPDATE_STUDENT':
      return { ...state, students: state.students.map(s => s.id === action.payload.id ? action.payload : s) };

    case 'REMOVE_STUDENT': {
      const studentId = action.payload;
      return {
        ...state,
        students: state.students.filter(s => s.id !== studentId),
        series: state.series.filter(ser => ser.studentId !== studentId),
        occurrences: state.occurrences.filter(occ => occ.studentId !== studentId),
      };
    }

    case 'ADD_SERIES':
      return { ...state, series: [...state.series, action.payload] };

    case 'UPDATE_SERIES':
      return { ...state, series: state.series.map(s => s.id === action.payload.id ? action.payload : s) };

    case 'REMOVE_SERIES': {
      const seriesId = action.payload;
      return {
        ...state,
        series: state.series.filter(s => s.id !== seriesId),
        occurrences: state.occurrences.filter(occ => occ.seriesId !== seriesId),
      };
    }

    case 'ADD_OCCURRENCE':
      return { ...state, occurrences: [...state.occurrences, action.payload] };

    case 'UPDATE_OCCURRENCE':
      return {
        ...state,
        occurrences: state.occurrences.map(o => o.id === action.payload.id ? action.payload : o),
      };

    case 'REMOVE_OCCURRENCE':
      return { ...state, occurrences: state.occurrences.filter(o => o.id !== action.payload) };

    case 'TOGGLE_LESSON_MODAL':
      return { ...state, showAddLessonModal: !state.showAddLessonModal };

    case 'TOGGLE_STUDENT_MODAL':
      return { ...state, showAddStudentModal: !state.showAddStudentModal };

    case 'TOGGLE_SERIES_MODAL':
      return { ...state, showAddSeriesModal: !state.showAddSeriesModal };

    case 'TOGGLE_SERIES_LIST_MODAL':
      return { ...state, showSeriesListModal: !state.showSeriesListModal };

    case 'TOGGLE_EXPORT_MODAL':
      return { ...state, showExportModal: !state.showExportModal };

    case 'TOGGLE_IMPORT_MODAL':
      return { ...state, showImportModal: !state.showImportModal };

    case 'SET_ACTIVE_VIEW':
      return { ...state, activeView: action.payload };

    case 'SET_STUDENT_SEARCH':
      return { ...state, studentSearch: action.payload };

    case 'SET_FEED_START':
      return { ...state, feedStart: action.payload };

    case 'SET_FEED_DAYS':
      return { ...state, feedDays: action.payload };

    case 'RESTORE_STATE':
      return {
        ...state,
        students: action.payload.students,
        series: action.payload.series,
        occurrences: action.payload.occurrences,
      };

    default:
      return state;
  }
}
