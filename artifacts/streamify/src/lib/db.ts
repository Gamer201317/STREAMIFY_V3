import type { Library, ProgressRecord } from './types';

const DB_NAME = 'streamify-db';
const DB_VERSION = 2;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('progress')) {
        db.createObjectStore('progress', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('favorites')) {
        db.createObjectStore('favorites', { keyPath: 'id' });
      }
    };
  });
}

async function get<T>(store: string, key: string): Promise<T | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function put(store: string, value: unknown): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    const req = tx.objectStore(store).put(value);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function del(store: string, key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    const req = tx.objectStore(store).delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function getAll<T>(store: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLibrary(library: Library): Promise<void> {
  const serializable = {
    movies: library.movies.map(m => ({ ...m, file: undefined })),
    series: library.series.map(s => ({
      ...s,
      episodes: s.episodes.map(e => ({ ...e, file: undefined })),
    })),
    collections: library.collections.map(c => ({
      ...c,
      items: c.items.map(i => ({ ...i, file: undefined })),
    })),
  };
  await put('meta', { key: 'library', value: serializable });
}

export async function loadLibrary(): Promise<Library | null> {
  const record = await get<{ key: string; value: Library }>('meta', 'library');
  return record?.value ?? null;
}

export async function clearLibrary(): Promise<void> {
  await del('meta', 'library');
}

export async function saveProgress(record: ProgressRecord): Promise<void> {
  await put('progress', record);
}

export async function loadProgress(): Promise<ProgressRecord[]> {
  return getAll<ProgressRecord>('progress');
}

export async function deleteProgress(id: string): Promise<void> {
  await del('progress', id);
}

export async function saveFavorite(id: string, value: boolean): Promise<void> {
  if (value) {
    await put('favorites', { id });
  } else {
    await del('favorites', id);
  }
}

export async function loadFavorites(): Promise<Set<string>> {
  const all = await getAll<{ id: string }>('favorites');
  return new Set(all.map(r => r.id));
}
