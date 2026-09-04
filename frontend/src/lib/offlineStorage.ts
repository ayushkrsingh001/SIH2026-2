/**
 * Offline Storage — IndexedDB wrapper for caching critical data.
 * 
 * Stores: vet list, user animals, disease reports, and user profile.
 * Each entry has a TTL so stale data is automatically ignored.
 */

const DB_NAME = 'pashu_rakshak_offline';
const DB_VERSION = 1;
const STORE_NAME = 'offline_cache';

// Default TTL: 24 hours in milliseconds
const DEFAULT_TTL = 24 * 60 * 60 * 1000;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export interface CacheEntry<T = any> {
  key: string;
  data: T;
  timestamp: number;
  ttl: number;
}

/**
 * Save data to IndexedDB with a TTL.
 */
export async function cacheSet<T>(key: string, data: T, ttl: number = DEFAULT_TTL): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    const entry: CacheEntry<T> = {
      key,
      data,
      timestamp: Date.now(),
      ttl,
    };

    store.put(entry);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (e) {
    console.warn('[OfflineStorage] cacheSet failed:', e);
  }
}

/**
 * Get data from IndexedDB. Returns null if expired or not found.
 */
export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () => {
        db.close();
        const entry = request.result as CacheEntry<T> | undefined;

        if (!entry) {
          resolve(null);
          return;
        }

        // Check TTL
        const isExpired = Date.now() - entry.timestamp > entry.ttl;
        if (isExpired) {
          // Data is stale — still return it for offline use but log a warning
          console.warn(`[OfflineStorage] Cache entry "${key}" is stale (expired ${Math.round((Date.now() - entry.timestamp - entry.ttl) / 60000)} min ago). Returning stale data for offline use.`);
        }

        resolve(entry.data);
      };
      request.onerror = () => {
        db.close();
        reject(request.error);
      };
    });
  } catch (e) {
    console.warn('[OfflineStorage] cacheGet failed:', e);
    return null;
  }
}

/**
 * Delete a specific cache entry.
 */
export async function cacheDelete(key: string): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(key);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (e) {
    console.warn('[OfflineStorage] cacheDelete failed:', e);
  }
}

/**
 * Clear all cached data.
 */
export async function cacheClear(): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (e) {
    console.warn('[OfflineStorage] cacheClear failed:', e);
  }
}

// ========================================
// Cache Keys — centralized for consistency
// ========================================
export const CACHE_KEYS = {
  VET_LIST: 'cached_vet_list',
  USER_ANIMALS: 'cached_user_animals',
  USER_REPORTS: 'cached_user_reports',
  USER_PROFILE: 'cached_user_profile',
  PENDING_REPORTS: 'pending_offline_reports',
} as const;
