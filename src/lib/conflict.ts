import type { LessonOccurrence } from '@/types/calendar';

/**
 * Check if a new lesson conflicts with existing lessons for the same student on the same day.
 * Returns true if there's a conflict.
 */
export function checkTimeConflict(
  studentId: string,
  date: string,
  startTime: string, // HH:MM
  durationMinutes: number,
  occurrences: LessonOccurrence[]
): boolean {
  // Parse times
  const [startH, startM] = startTime.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = startMinutes + durationMinutes;

  for (const occ of occurrences) {
    if (occ.status === 'cancelled') continue;
    if (occ.studentId !== studentId) continue;
    if (occ.date !== date) continue;

    const [occH, occM] = occ.time.split(':').map(Number);
    const occStart = occH * 60 + occM;
    const occEnd = occStart + occ.durationMinutes;

    // Check for overlap: new[start,end) overlaps with existing[occStart,occEnd)
    if (startMinutes < occEnd && endMinutes > occStart) {
      return true; // Conflict detected
    }
  }

  return false;
}
