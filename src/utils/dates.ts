const MONTH_SHORT = [
  'янв.', 'фев.', 'мар.', 'апр.', 'мая', 'июня',
  'июля', 'авг.', 'сен.', 'окт.', 'ноя.', 'дек.',
];

/**
 * Format week range (Mon–Fri) in Russian.
 * Examples:
 *   "23 – 27 января"          — same month
 *   "29 дек. – 4 янв. 2025"   — different months, same year
 *   "29 дек. 2024 – 4 янв. 2025" — different years
 */
export function formatWeekRange(weekStartMs: number): string {
  const start = new Date(weekStartMs);
  const end = new Date(start);
  end.setDate(end.getDate() + 6); // Sunday

  const sMonth = MONTH_SHORT[start.getMonth()];
  const eMonth = MONTH_SHORT[end.getMonth()];
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = start.getMonth() === end.getMonth() && sameYear;

  if (sameMonth) {
    return `${start.getDate()} – ${end.getDate()} ${sMonth}`;
  }
  if (sameYear) {
    return `${start.getDate()} ${sMonth} – ${end.getDate()} ${eMonth}`;
  }
  return `${start.getDate()} ${sMonth} ${start.getFullYear()} – ${end.getDate()} ${eMonth} ${end.getFullYear()}`;
}

/**
 * Format a single day: "29 дек."
 */
export function formatDayDate(date: Date): string {
  return `${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`;
}

/**
 * Get the Monday of the week containing the given date.
 */
export function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}
