import type { CalendarState, Student, Lesson } from '@/types/calendar';
import {
  initDB,
  saveStudents,
  loadStudents,
  saveLessons,
  loadLessons,
  saveMetadata,
  loadMetadata,
  getDB,
  exportDB,
} from '@/lib/sqlite';

const DB_STORE_NAME = 'sqljs-database';

let initialized = false;
let initPromise: Promise<void> | null = null;

// ─── IndexedDB helpers ──────────────────────────────────────

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('MathScheduleDB', 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DB_STORE_NAME)) {
        db.createObjectStore(DB_STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveToIndexedDB(key: string, data: Uint8Array): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE_NAME, 'readwrite');
    const store = tx.objectStore(DB_STORE_NAME);
    store.put(data, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function loadFromIndexedDB(key: string): Promise<Uint8Array | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE_NAME, 'readonly');
    const store = tx.objectStore(DB_STORE_NAME);
    const request = store.get(key);

    request.onsuccess = () => {
      const result: Uint8Array | undefined = request.result;
      resolve(result || null);
    };
    request.onerror = () => reject(request.error);
  });
}

// ─── Persistence API ────────────────────────────────────────

async function init(): Promise<void> {
  if (initialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // Пытаемся загрузить сохранённую БД из IndexedDB
    const savedData = await loadFromIndexedDB('database').catch(() => null);
    await initDB(savedData || undefined);
    initialized = true;
  })();

  return initPromise;
}

async function saveState(state: CalendarState): Promise<void> {
  if (!initialized) return;
  const db = getDB();
  if (!db) return;

  try {
    // Сохраняем данные в БД
    await saveStudents(db, state.students);
    await saveLessons(db, state.lessons);
    await saveMetadata(db, String(state.weekStart));

    // Экспортируем БД и сохраняем в IndexedDB
    const exported = exportDB();
    if (exported) {
      await saveToIndexedDB('database', exported);
    }
  } catch (e) {
    console.error('persistence.saveState failed:', e);
  }
}

async function loadState(): Promise<{
  students: Student[];
  lessons: Lesson[];
  weekStart: number;
} | null> {
  if (!initialized) return null;
  const db = getDB();
  if (!db) return null;

  try {
    const students = await loadStudents(db);
    const lessons = await loadLessons(db);
    const meta = await loadMetadata(db);

    if (students.length === 0 && lessons.length === 0 && !meta.weekStart) {
      return null;
    }

    return {
      students,
      lessons,
      weekStart: meta.weekStart ? parseInt(meta.weekStart, 10) : 0,
    };
  } catch (e) {
    console.error('persistence.loadState failed:', e);
    return null;
  }
}

export const persistence = {
  init,
  saveState,
  loadState,
};
