import initSqlJs from 'sql.js';

let SQL: any = null;
let dbInstance: any = null;

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    grade TEXT NOT NULL,
    subject TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    studentId INTEGER NOT NULL,
    dayIndex INTEGER NOT NULL,
    startSlot INTEGER NOT NULL,
    duration INTEGER NOT NULL,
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

export async function saveStudents(db: any, students: { id: number; name: string; grade: string; subject: string }[]): Promise<void> {
  db.run('DELETE FROM students');
  const stmt = db.prepare('INSERT INTO students (id, name, grade, subject) VALUES (?, ?, ?, ?)');
  for (const s of students) {
    stmt.run([s.id, s.name, s.grade, s.subject]);
  }
  stmt.free();
}

export async function loadStudents(db: any): Promise<{ id: number; name: string; grade: string; subject: string }[]> {
  const result = db.exec('SELECT id, name, grade, subject FROM students ORDER BY id');
  if (result.length === 0) return [];

  const rows = result[0].values;
  return rows.map((r: unknown[]) => ({
    id: r[0] as number,
    name: r[1] as unknown as string,
    grade: r[2] as unknown as string,
    subject: r[3] as unknown as string,
  }));
}

// ─── Lessons ────────────────────────────────────────────────

export async function saveLessons(db: any, lessons: { id: string; studentId: number; dayIndex: number; startSlot: number; duration: number }[]): Promise<void> {
  db.run('DELETE FROM lessons');
  const stmt = db.prepare('INSERT INTO lessons (id, studentId, dayIndex, startSlot, duration) VALUES (?, ?, ?, ?, ?)');
  for (const l of lessons) {
    stmt.run([l.id, l.studentId, l.dayIndex, l.startSlot, l.duration]);
  }
  stmt.free();
}

export async function loadLessons(db: any): Promise<{ id: string; studentId: number; dayIndex: number; startSlot: number; duration: number }[]> {
  const result = db.exec('SELECT id, studentId, dayIndex, startSlot, duration FROM lessons');
  if (result.length === 0) return [];

  const rows = result[0].values;
  return rows.map((r: unknown[]) => ({
    id: r[0] as unknown as string,
    studentId: r[1] as number,
    dayIndex: r[2] as number,
    startSlot: r[3] as number,
    duration: r[4] as number,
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
