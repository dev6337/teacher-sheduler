import type { LessonOccurrence } from '@/types/calendar';
import type { DayGroup } from '@/types/calendar';

export function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const MONTHS_FULL = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

const MONTHS_NOM = [
  'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
  'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь',
];

const WEEKDAYS = [
  'воскресенье', 'понедельник', 'вторник', 'среда',
  'четверг', 'пятница', 'суббота',
];

export const WEEKDAYS_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

export function parseRangeLabel(label: string): { start: string; end: string; month: string } {
  const match = label.match(/^(\d+)[^\d]*(\d+)[^\d]*(.+)$/);
  return { start: match?.[1] || '', end: match?.[2] || '', month: match?.[3] || '' };
}

/**
 * Get occurrences for a specific month (year, month 0-11).
 * Returns only non-cancelled occurrences, grouped by date.
 */
export function getOccurrencesForMonth(
  occurrences: LessonOccurrence[],
  year: number,
  month: number
): Map<string, LessonOccurrence[]> {
  const result = new Map<string, LessonOccurrence[]>();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  for (const occ of occurrences) {
    if (occ.status === 'cancelled') continue;
    const occDate = parseDate(occ.date);
    if (occDate >= firstDay && occDate <= lastDay) {
      const key = formatDate(occDate);
      if (!result.has(key)) result.set(key, []);
      result.get(key)!.push(occ);
    }
  }
  
  return result;
}

/**
 * Format date string YYYY-MM-DD to Date object.
 */
export function parseDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Format Date to YYYY-MM-DD string.
 */
export function formatDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Format a single day: "29 декабря".
 */
export function formatDayDate(date: Date): string {
  return `${date.getDate()} ${MONTHS_FULL[date.getMonth()]}`;
}

/**
 * Format month header: "декабрь 2024".
 */
export function formatMonthHeader(date: Date): string {
  return `${MONTHS_NOM[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Get weekday name in Russian.
 */
export function getWeekdayName(date: Date): string {
  return WEEKDAYS[date.getDay()];
}

/**
 * Group days for the feed.
 * - Months with lessons: show all days from first to last lesson.
 * - Months without lessons: show 4 groups (first day of each ~7-day period).
 */
export function groupDaysByMonth(
  occurrences: LessonOccurrence[],
  feedStart: string,
  feedDays: number
): { month: string; year: number; groups: DayGroup[] }[] {
  const start = parseDate(feedStart);
  const todayStr = formatDate(new Date());

  // Collect lesson dates per month (filter out cancelled)
  const lessonDatesByMonth = new Map<number, Set<string>>();
  for (const occ of occurrences) {
    if (occ.status === 'cancelled') continue;
    const d = parseDate(occ.date);
    const monthKey = d.getMonth();
    if (!lessonDatesByMonth.has(monthKey)) {
      lessonDatesByMonth.set(monthKey, new Set());
    }
    lessonDatesByMonth.get(monthKey)!.add(occ.date);
  }

  const result: { month: string; year: number; groups: DayGroup[] }[] = [];
  let currentMonth = -1;
  let currentYear = 0;

  for (let i = 0; i < feedDays; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const dateStr = formatDate(d);
    const month = d.getMonth();
    const year = d.getFullYear();

    // New month
    if (month !== currentMonth) {
      currentMonth = month;
      currentYear = year;

      const lessonDates = lessonDatesByMonth.get(month);
      const groups: DayGroup[] = [];

      if (lessonDates && lessonDates.size > 0) {
        // Month has lessons — group free days into ranges, single days for lessons
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        // Build sorted array of all days, marking which have lessons
        type DayEntry = { day: number; dateStr: string; hasLesson: boolean };
        const allDays: DayEntry[] = [];
        for (let d = 1; d <= daysInMonth; d++) {
          const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          allDays.push({ day: d, dateStr: ds, hasLesson: lessonDates.has(ds) });
        }

        // Walk through and group consecutive free days
        let i = 0;
        while (i < allDays.length) {
          const entry = allDays[i];
          if (entry.hasLesson) {
            // Single day with lesson
            groups.push({
              type: 'single',
              dateStr: entry.dateStr,
              label: formatDayDate(new Date(year, month, entry.day)),
              days: [entry.dateStr],
              isFree: false,
            });
            i++;
          } else {
            // Start of a free range — find how many consecutive free days
            const rangeStart = entry.day;
            let j = i;
            while (j < allDays.length && !allDays[j].hasLesson) {
              j++;
            }
            const rangeEnd = allDays[j - 1].day;
            groups.push({
              type: 'grouped',
              dateStr: allDays[i].dateStr,
              label: `${rangeStart}–${rangeEnd} ${MONTHS_FULL[month].slice(0, 3)}.`,
              days: allDays.slice(i, j).map(d => d.dateStr),
              isFree: true,
            });
            i = j;
          }
        }
      } else {
        // Free month — 4 groups of ~7 days
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const groupSize = Math.ceil(daysInMonth / 4);
        let day = 1;
        for (let g = 0; g < 4 && day <= daysInMonth; g++) {
          const groupEnd = Math.min(day + groupSize - 1, daysInMonth);
          const d2 = new Date(year, month, day);
          groups.push({
            type: 'free-month',
            dateStr: formatDate(d2),
            label: `${day}–${groupEnd} ${MONTHS_FULL[month].slice(0, 3)}.`,
            days: [formatDate(d2)],
            isFree: true,
          });
          day = groupEnd + 1;
        }
      }

      result.push({
        month: MONTHS_NOM[month],
        year,
        groups,
      });
    }
  }

  return result;
}
