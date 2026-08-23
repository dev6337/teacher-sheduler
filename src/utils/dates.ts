/**
 * Format week range in Russian locale.
 * Example: "23 – 29 августа 2025"
 */
export function formatWeekRange(weekStartMs: number): string {
  const start = new Date(weekStartMs);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);

  const monthNames = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
  ];

  const startDay = start.getDate();
  const endDay = end.getDate();
  const endMonth = monthNames[end.getMonth()];
  const endYear = end.getFullYear();

  return `${startDay} – ${endDay} ${endMonth} ${endYear}`;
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
