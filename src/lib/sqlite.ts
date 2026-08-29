import initSqlJs from 'sql.js';

let SQL: any = null;
let dbInstance: any = null;

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    grade TEXT NOT NULL,
    subject TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT 'indigo'
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    studentId INTEGER NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    durationMinutes INTEGER NOT NULL,
    topic TEXT,
    format TEXT NOT NULL DEFAULT 'online',
    FOREIGN KEY (studentId) REFERENCES students(id)
  );

  CREATE TABLE IF NOT EXISTS metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`;

const DB_STORE_NAME = 'sqljs-database';

export async function initDB(savedData?: Uint8Array): Promise<any> {
  if (dbInstance) return dbInstance;

  if (!SQL) {
    SQL = await initSqlJs({ locateFile: () => 'https://sql.js.org/dist/sql-wasm.wasm' });
  }

  if (savedData && savedData.length > 0) {
    // Восстанавливаем БД из сохранённых данных
    dbInstance = new SQL.Database(savedData);
    // Миграция: добавляем отсутствующие колонки
    try {
      dbInstance.exec('ALTER TABLE students ADD COLUMN color TEXT NOT NULL DEFAULT \'indigo\'');
    } catch {
      // колонка уже существует — игнорируем
    }
    // Пересоздаём lessons, если есть старая схема с dayIndex вместо date/time
    try {
      const info = dbInstance.exec('PRAGMA table_info(lessons)');
      const columns = info[0]?.values.flat() as number[] | undefined;
      const hasDayIndex = columns?.includes(1) && info[0].values.some((row: unknown[]) => row[1] === 'dayIndex');
      if (hasDayIndex) {
        dbInstance.exec(`
          DROP TABLE lessons;
          CREATE TABLE lessons (
            id TEXT PRIMARY KEY,
            studentId INTEGER NOT NULL,
            date TEXT NOT NULL,
            time TEXT NOT NULL,
            durationMinutes INTEGER NOT NULL,
            topic TEXT,
            format TEXT NOT NULL DEFAULT 'online',
            FOREIGN KEY (studentId) REFERENCES students(id)
          );
        `);
      }
    } catch { /* таблица не найдена — игнорируем */ }
  } else {
    // Создаём новую БД
    dbInstance = new SQL.Database();
    dbInstance.exec(SCHEMA);
  }

  return dbInstance;
}

export function getDB(): any {
  return dbInstance;
}

export function exportDB(): Uint8Array | null {
  if (!dbInstance) return null;
  return dbInstance.export();
}

export function closeDB(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
  SQL = null;
}

// ─── Students ───────────────────────────────────────────────

export async function saveStudents(db: any, students: { id: number; name: string; grade: string; subject: string; color: string }[]): Promise<void> {
  db.run('DELETE FROM students');
  const stmt = db.prepare('INSERT INTO students (id, name, grade, subject, color) VALUES (?, ?, ?, ?, ?)');
  for (const s of students) {
    stmt.run([s.id, s.name, s.grade, s.subject, s.color]);
  }
  stmt.free();
}

export async function loadStudents(db: any): Promise<{ id: number; name: string; grade: string; subject: string; color: string }[]> {
  const result = db.exec('SELECT id, name, grade, subject, color FROM students ORDER BY id');
  if (result.length === 0) return [];

  const rows = result[0].values;
  return rows.map((r: unknown[]) => ({
    id: r[0] as number,
    name: r[1] as unknown as string,
    grade: r[2] as unknown as string,
    subject: r[3] as unknown as string,
    color: r[4] as unknown as string,
  }));
}

// ─── Lessons ────────────────────────────────────────────────

export async function saveLessons(db: any, lessons: { id: string; studentId: number; date: string; time: string; durationMinutes: number; topic?: string; format: string }[]): Promise<void> {
  db.run('DELETE FROM lessons');
  const stmt = db.prepare('INSERT INTO lessons (id, studentId, date, time, durationMinutes, topic, format) VALUES (?, ?, ?, ?, ?, ?, ?)');
  for (const l of lessons) {
    stmt.run([l.id, l.studentId, l.date, l.time, l.durationMinutes, l.topic || null, l.format]);
  }
  stmt.free();
}

export async function loadLessons(db: any): Promise<{ id: string; studentId: number; date: string; time: string; durationMinutes: number; topic: string | null; format: string }[]> {
  const result = db.exec('SELECT id, studentId, date, time, durationMinutes, topic, format FROM lessons');
  if (result.length === 0) return [];

  const rows = result[0].values;
  return rows.map((r: unknown[]) => ({
    id: r[0] as unknown as string,
    studentId: r[1] as number,
    date: r[2] as unknown as string,
    time: r[3] as unknown as string,
    durationMinutes: r[4] as number,
    topic: r[5] as unknown as string | null,
    format: r[6] as unknown as string,
  }));
}

// ─── Metadata ───────────────────────────────────────────────

export async function saveMetadata(db: any, weekStart: string): Promise<void> {
  db.run('INSERT OR REPLACE INTO metadata (key, value) VALUES (?, ?)', ['weekStart', weekStart]);
}

export async function loadMetadata(db: any): Promise<{ weekStart: string }> {
  const result = db.exec("SELECT key, value FROM metadata WHERE key = 'weekStart'");
  if (result.length === 0) return { weekStart: '' };

  const value = result[0].values[0][1] as string;
  return { weekStart: value };
}
