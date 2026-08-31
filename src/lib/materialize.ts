import type { RecurrenceSeries, LessonOccurrence, UUID } from '@/types/calendar';
import { createUUID } from '@/types/calendar';
import { formatDate } from '@/utils/dates';

/**
 * Expand a RecurrenceSeries into daily LessonOccurrence items.
 * Generates occurrences for each matching day of week within the date range.
 * dayOfWeek uses JS convention: 0=Sun, 1=Mon, ..., 6=Sat
 */
export function materializeSeriesOnce(series: RecurrenceSeries): LessonOccurrence[] {
  const occurrences: LessonOccurrence[] = [];
  const startDate = new Date(series.startDate);
  const endDate = new Date(series.endDate);

  let current = new Date(startDate);
  current.setHours(0, 0, 0, 0);
  endDate.setHours(23, 59, 59, 999);

  // Iterate through each day in range
  while (current <= endDate) {
    // Check if day of week matches (JS: 0=Sun, 1=Mon, ..., 6=Sat)
    if (current.getDay() === series.dayOfWeek) {
      occurrences.push({
        id: createUUID(),
        seriesId: series.id,
        studentId: series.studentId,
        date: formatDate(current),
        time: series.time,
        durationMinutes: series.durationMinutes,
        topic: series.topic,
        format: series.format,
        status: 'scheduled',
        createdAt: new Date().toISOString(),
      });
    }

    // Move to next day
    current.setDate(current.getDate() + 1);
  }

  return occurrences;
}

/**
 * Check if any new occurrences need to be generated for a series.
 * Returns occurrences that don't already exist in the provided list.
 */
export function getNewOccurrencesForSeries(
  series: RecurrenceSeries,
  existingOccurrences: LessonOccurrence[]
): LessonOccurrence[] {
  const generated = materializeSeriesOnce(series);
  const existingDates = new Set(
    existingOccurrences
      .filter(o => o.seriesId === series.id && o.status !== 'cancelled')
      .map(o => o.date)
  );

  return generated.filter(occ => !existingDates.has(occ.date));
}
