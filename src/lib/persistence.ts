import type { Student, RecurrenceSeries, LessonOccurrence, CalendarState } from '@/types/calendar';
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';

let db: any = null;

async function getDB(): Promise<any> {
  if (db) return db;

  const sqliteConnection = new SQLiteConnection(CapacitorSQLite);
  db = await sqliteConnection.createConnection('mathschedule.db', false, 'no-encryption', 1, false);
  await db.open();

  // Run migrations
  await migrateToV1();

  return db;
}

async function migrateToV1(): Promise<void> {
  // Check current schema version (PRAGMA user_version defaults to 0)
  const versionRes = await db.query('PRAGMA user_version');
  const currentVersion = versionRes.values?.[0]?.[0] ?? 0;

  if (currentVersion >= 1) return; // Already migrated

  // Create students table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      grade TEXT NOT NULL,
      subject TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT 'indigo',
      contacts TEXT NOT NULL DEFAULT '[]',
      createdAt TEXT NOT NULL
    )
  `);

  // Create recurrence_series table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS recurrence_series (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      dayOfWeek INTEGER NOT NULL,
      startDate TEXT NOT NULL,
      endDate TEXT,
      time TEXT NOT NULL,
      durationMinutes INTEGER NOT NULL,
      topic TEXT,
      format TEXT NOT NULL DEFAULT 'online',
      createdAt TEXT NOT NULL,
      FOREIGN KEY (studentId) REFERENCES students(id) ON DELETE CASCADE
    )
  `);

  // Create lesson_occurrences table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS lesson_occurrences (
      id TEXT PRIMARY KEY,
      seriesId TEXT,
      studentId TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      durationMinutes INTEGER NOT NULL,
      topic TEXT,
      format TEXT NOT NULL DEFAULT 'online',
      status TEXT NOT NULL DEFAULT 'scheduled',
      createdAt TEXT NOT NULL,
      FOREIGN KEY (seriesId) REFERENCES recurrence_series(id) ON DELETE SET NULL,
      FOREIGN KEY (studentId) REFERENCES students(id) ON DELETE CASCADE
    )
  `);

  // Create indices for fast queries
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_occurrences_date ON lesson_occurrences(date)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_occurrences_student ON lesson_occurrences(studentId)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_series_student ON recurrence_series(studentId)`);

  // Mark migration complete
  await db.execute('PRAGMA user_version = 1');
}

export async function init(): Promise<void> {
  await getDB();
}

export async function saveState(state: CalendarState): Promise<void> {
  const d = await getDB();
  try {
    // Delete all and re-insert (simple approach for MVP)
    await d.run('DELETE FROM students');
    for (const s of state.students) {
      await d.run(
        'INSERT INTO students (id, name, grade, subject, color, contacts, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [s.id, s.name, s.grade, s.subject, s.color, JSON.stringify(s.contacts), s.createdAt]
      );
    }

    await d.run('DELETE FROM recurrence_series');
    for (const series of state.series) {
      await d.run(
        'INSERT INTO recurrence_series (id, studentId, dayOfWeek, startDate, endDate, time, durationMinutes, topic, format, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [series.id, series.studentId, series.dayOfWeek, series.startDate, series.endDate, series.time, series.durationMinutes, series.topic || null, series.format, series.createdAt]
      );
    }

    await d.run('DELETE FROM lesson_occurrences');
    for (const occ of state.occurrences) {
      await d.run(
        'INSERT INTO lesson_occurrences (id, seriesId, studentId, date, time, durationMinutes, topic, format, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [occ.id, occ.seriesId || null, occ.studentId, occ.date, occ.time, occ.durationMinutes, occ.topic || null, occ.format, occ.status, occ.createdAt]
      );
    }
  } catch (e) {
    console.error('persistence.saveState failed:', e);
  }
}

export async function loadState(): Promise<CalendarState | null> {
  const d = await getDB();
  try {
    const sRes = await d.query('SELECT id, name, grade, subject, color, contacts, createdAt FROM students ORDER BY createdAt');
    const students: Student[] = (sRes.values || []).map((r: any) => ({
      id: r[0],
      name: r[1],
      grade: r[2],
      subject: r[3],
      color: r[4],
      contacts: r[5] ? JSON.parse(r[5]) : [],
      createdAt: r[6],
    }));

    const serRes = await d.query('SELECT id, studentId, dayOfWeek, startDate, endDate, time, durationMinutes, topic, format, createdAt FROM recurrence_series');
    const series: RecurrenceSeries[] = (serRes.values || []).map((r: any) => ({
      id: r[0],
      studentId: r[1],
      dayOfWeek: r[2],
      startDate: r[3],
      endDate: r[4],
      time: r[5],
      durationMinutes: r[6],
      topic: r[7],
      format: r[8],
      createdAt: r[9],
    }));

    const occRes = await d.query('SELECT id, seriesId, studentId, date, time, durationMinutes, topic, format, status, createdAt FROM lesson_occurrences');
    const occurrences: LessonOccurrence[] = (occRes.values || []).map((r: any) => ({
      id: r[0],
      seriesId: r[1],
      studentId: r[2],
      date: r[3],
      time: r[4],
      durationMinutes: r[5],
      topic: r[6],
      format: r[7],
      status: r[8],
      createdAt: r[9],
    }));

    if (students.length === 0 && series.length === 0 && occurrences.length === 0) return null;
    return { students, series, occurrences, feedStart: '', feedDays: 365, showAddLessonModal: false, showAddStudentModal: false, showAddSeriesModal: false, showSeriesListModal: false, showExportModal: false, showImportModal: false, activeView: 'schedule', studentSearch: '' };
  } catch (e) {
    console.error('persistence.loadState failed:', e);
    return null;
  }
}

export const persistence = { init, saveState, loadState };
