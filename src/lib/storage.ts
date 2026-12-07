import { ClonedVoice, GenerationSettings, HistoryItem } from '../types';

const DB_NAME = 'voxstudio-db';
const DB_VERSION = 1;
const HISTORY_STORE = 'history';
const CLONED_STORE = 'clonedVoices';

const LS_COLAB_URL = 'voxstudio_colab_url';
const LS_THEME = 'voxstudio_theme';
const LS_SETTINGS = 'voxstudio_settings';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(HISTORY_STORE)) {
        const store = db.createObjectStore(HISTORY_STORE, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(CLONED_STORE)) {
        const store = db.createObjectStore(CLONED_STORE, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllHistory(): Promise<HistoryItem[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(HISTORY_STORE, 'readonly');
    const store = tx.objectStore(HISTORY_STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as HistoryItem[]).sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveHistoryItem(item: HistoryItem): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(HISTORY_STORE, 'readwrite');
    tx.objectStore(HISTORY_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteHistoryItem(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(HISTORY_STORE, 'readwrite');
    tx.objectStore(HISTORY_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllHistory(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(HISTORY_STORE, 'readwrite');
    tx.objectStore(HISTORY_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllClonedVoices(): Promise<ClonedVoice[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(CLONED_STORE, 'readonly');
    const req = tx.objectStore(CLONED_STORE).getAll();
    req.onsuccess = () => {
      const items = (req.result as ClonedVoice[]).sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveClonedVoice(voice: ClonedVoice): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(CLONED_STORE, 'readwrite');
    tx.objectStore(CLONED_STORE).put(voice);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteClonedVoice(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(CLONED_STORE, 'readwrite');
    tx.objectStore(CLONED_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function getSavedColabUrl(): string {
  return localStorage.getItem(LS_COLAB_URL) || '';
}

export function setSavedColabUrl(url: string): void {
  if (!url) {
    localStorage.removeItem(LS_COLAB_URL);
  } else {
    localStorage.setItem(LS_COLAB_URL, url);
  }
}

export function getSavedTheme(): 'light' | 'dark' {
  const val = localStorage.getItem(LS_THEME);
  return val === 'light' ? 'light' : 'dark';
}

export function setSavedTheme(theme: 'light' | 'dark'): void {
  localStorage.setItem(LS_THEME, theme);
}

export function getSavedSettings(): GenerationSettings {
  try {
    const raw = localStorage.getItem(LS_SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        language: parsed.language || 'English',
        modelSize: parsed.modelSize === '0.6B' ? '0.6B' : '1.7B',
        instruct: typeof parsed.instruct === 'string' ? parsed.instruct : '',
      };
    }
  } catch {
    // ignore malformed localStorage
  }
  return { language: 'English', modelSize: '1.7B', instruct: '' };
}

export function setSavedSettings(settings: GenerationSettings): void {
  localStorage.setItem(LS_SETTINGS, JSON.stringify(settings));
}

export function downloadAudioBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
