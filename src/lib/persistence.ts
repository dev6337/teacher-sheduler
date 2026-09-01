import type { Student, RecurrenceSeries, LessonOccurrence, CalendarState } from '@/types/calendar';
import { CapacitorSQLite, SQLiteConnection, type SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Capacitor } from '@capacitor/core';

let db: SQLiteDBConnection | null = null;
let dbPromise: Promise<SQLiteDBConnection> | null = null;
let sqliteConnection: SQLiteConnection | null = null;
let webStoreReady = false;
const dbName = 'mathschedule';

async function initializeWebPlatform(): Promise<void> {
  if (webStoreReady) return;
  try {
    // Register jeep-sqlite custom element
    const { defineCustomElements } = await import('jeep-sqlite/loader');
    defineCustomElements(window);

    // Wait for custom element to be defined
    await customElements.whenDefined('jeep-sqlite');

    // Create and append jeep-sqlite element to DOM if not present
    if (!document.querySelector('jeep-sqlite')) {
      const jeepEl = document.createElement('jeep-sqlite');
      document.body.appendChild(jeepEl);
    }

    // jeep-sqlite locates sql-wasm.wasm itself at /assets/sql-wasm.wasm
    sqliteConnection = sqliteConnection ?? new SQLiteConnection(CapacitorSQLite);
    await sqliteConnection.initWebStore();

    webStoreReady = true;
  } catch (e) {
    console.error('Failed to initialize web platform:', e);
    throw e; // не даём getDB продолжить с "полуготовым" состоянием
  }
}

async function getDB(): Promise<SQLiteDBConnection> {
  if (db) return db;

  dbPromise ??= openDatabase().catch((e) => {
    dbPromise = null;
    console.error('Failed to initialize database:', e);
    throw e;
  });
  return dbPromise;
}

async function openDatabase(): Promise<SQLiteDBConnection> {
  await initializeWebPlatform();
  sqliteConnection = sqliteConnection ?? new SQLiteConnection(CapacitorSQLite);
  const connectionExists = await sqliteConnection.isConnection(dbName, false);
  const connection = connectionExists.result
    ? await sqliteConnection.retrieveConnection(dbName, false)
    : await sqliteConnection.createConnection(dbName, false, 'no-encryption', 1, false);

  await connection.open();
  await migrateToV1(connection);
  db = connection;
  return connection;
}

async function migrateToV1(connection: SQLiteDBConnection): Promise<void> {
  const versionRes = await connection.query('PRAGMA user_version');
  let currentVersion = versionRes.values?.[0]?.user_version ?? 0;

  if (currentVersion < 1) {
    await connection.execute(`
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

    await connection.execute(`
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

    await connection.execute(`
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

    await connection.execute(`CREATE INDEX IF NOT EXISTS idx_occurrences_date ON lesson_occurrences(date)`);
    await connection.execute(`CREATE INDEX IF NOT EXISTS idx_occurrences_student ON lesson_occurrences(studentId)`);
    await connection.execute(`CREATE INDEX IF NOT EXISTS idx_series_student ON recurrence_series(studentId)`);

    await connection.execute('PRAGMA user_version = 1');
    currentVersion = 1;
  }

  if (currentVersion < 2) {
    await connection.execute(`ALTER TABLE recurrence_series ADD COLUMN status TEXT NOT NULL DEFAULT 'active'`);
    await connection.execute('PRAGMA user_version = 2');
  }
}

export async function init(): Promise<void> {
  await getDB();
}

export async function saveState(state: CalendarState): Promise<void> {
  const d = await getDB();
  const platform = Capacitor.getPlatform();

  try {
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
        'INSERT INTO recurrence_series (id, studentId, dayOfWeek, startDate, endDate, time, durationMinutes, topic, format, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [series.id, series.studentId, series.dayOfWeek, series.startDate, series.endDate, series.time, series.durationMinutes, series.topic || null, series.format, series.status, series.createdAt]
      );
    }

    await d.run('DELETE FROM lesson_occurrences');
    for (const occ of state.occurrences) {
      await d.run(
        'INSERT INTO lesson_occurrences (id, seriesId, studentId, date, time, durationMinutes, topic, format, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [occ.id, occ.seriesId || null, occ.studentId, occ.date, occ.time, occ.durationMinutes, occ.topic || null, occ.format, occ.status, occ.createdAt]
      );
    }

    if (platform === 'web' && sqliteConnection) {
      await sqliteConnection.saveToStore(dbName);
    }
  } catch (e) {
    console.error('persistence.saveState failed:', e);
  }
}

export async function loadState(): Promise<CalendarState | null> {
  const d = await getDB();
  try {
    const sRes = await d.query('SELECT id, name, grade, subject, color, contacts, createdAt FROM students ORDER BY createdAt');
    const students: Student[] = (sRes.values || []).map((r: Record<string, any>) => ({
      id: r.id,
      name: r.name,
      grade: r.grade,
      subject: r.subject,
      color: r.color,
      contacts: r.contacts ? JSON.parse(r.contacts) : [],
      createdAt: r.createdAt,
    }));

    const serRes = await d.query('SELECT id, studentId, dayOfWeek, startDate, endDate, time, durationMinutes, topic, format, status, createdAt FROM recurrence_series');
    const series: RecurrenceSeries[] = (serRes.values || []).map((r: Record<string, any>) => ({
      id: r.id,
      studentId: r.studentId,
      dayOfWeek: r.dayOfWeek,
      startDate: r.startDate,
      endDate: r.endDate,
      time: r.time,
      durationMinutes: r.durationMinutes,
      topic: r.topic,
      format: r.format,
      status: r.status,
      createdAt: r.createdAt,
    }));

    const occRes = await d.query('SELECT id, seriesId, studentId, date, time, durationMinutes, topic, format, status, createdAt FROM lesson_occurrences');
    const occurrences: LessonOccurrence[] = (occRes.values || []).map((r: Record<string, any>) => ({
      id: r.id,
      seriesId: r.seriesId,
      studentId: r.studentId,
      date: r.date,
      time: r.time,
      durationMinutes: r.durationMinutes,
      topic: r.topic,
      format: r.format,
      status: r.status,
      createdAt: r.createdAt,
    }));

    if (students.length === 0 && series.length === 0 && occurrences.length === 0) return null;
    return { students, series, occurrences, feedStart: '', feedDays: 365, showAddLessonModal: false, showAddStudentModal: false, showAddSeriesModal: false, showSeriesListModal: false, showExportModal: false, showImportModal: false, activeView: 'schedule', studentSearch: '' };
  } catch (e) {
    console.error('persistence.loadState failed:', e);
    return null;
  }
}

export const persistence = { init, saveState, loadState };
