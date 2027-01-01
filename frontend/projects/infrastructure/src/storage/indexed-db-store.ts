import type { LocalStore, SaveResult, StoreArea, StoreWriter } from '@telo-run/api';
import { STORE_AREAS } from '@telo-run/api';
import { MemoryStore } from './memory-store';

const NAME = 'telo-run';
const VERSION = 1;

const request = <T>(source: IDBRequest<T>): Promise<T> =>
  new Promise((done, fail) => {
    source.onsuccess = () => done(source.result);
    source.onerror = () => fail(source.error);
  });

const open = (factory: IDBFactory, name: string): Promise<IDBDatabase> =>
  new Promise((done, fail) => {
    const opening = factory.open(name, VERSION);
    opening.onupgradeneeded = () => {
      for (const area of STORE_AREAS)
        if (!opening.result.objectStoreNames.contains(area)) opening.result.createObjectStore(area);
    };
    opening.onsuccess = () => {
      // Let a newer version of the app upgrade: close when it asks.
      opening.result.onversionchange = () => opening.result.close();
      done(opening.result);
    };
    opening.onerror = () => fail(opening.error);
    opening.onblocked = () => fail(new Error('blocked'));
  });

class IndexedDbStore implements LocalStore {
  readonly status = { mode: 'device', trouble: 'none' } as const;

  constructor(private readonly database: IDBDatabase) {}

  async read<T>(area: StoreArea, key: string): Promise<T | undefined> {
    const store = this.database.transaction(area).objectStore(area);
    return (await request(store.get(key))) as T | undefined;
  }

  async list<T>(area: StoreArea): Promise<readonly T[]> {
    const store = this.database.transaction(area).objectStore(area);
    return (await request(store.getAll())) as T[];
  }

  transact(areas: readonly StoreArea[], work: (writer: StoreWriter) => void): Promise<SaveResult> {
    return new Promise((done) => {
      const failure = (error: unknown): SaveResult =>
        (error as DOMException | null)?.name === 'QuotaExceededError'
          ? { kind: 'full' }
          : { kind: 'failed', reason: String(error) };
      let transaction: IDBTransaction;
      try {
        transaction = this.database.transaction([...areas], 'readwrite');
      } catch (error) {
        done(failure(error));
        return;
      }
      transaction.oncomplete = () => done({ kind: 'saved' });
      transaction.onabort = () => done(failure(transaction.error));
      try {
        work({
          put: (area, key, value) => void transaction.objectStore(area).put(value, key),
          remove: (area, key) => void transaction.objectStore(area).delete(key),
          clear: (area) => void transaction.objectStore(area).clear(),
        });
      } catch (error) {
        transaction.onabort = () => done(failure(error));
        transaction.abort();
      }
    });
  }
}

/** The device's database, or a store for the session with the reason (L2-082). */
export async function openStore(
  factory: IDBFactory | undefined = globalThis.indexedDB,
  name = NAME,
): Promise<LocalStore> {
  try {
    if (!factory) throw new Error('No storage.');
    return new IndexedDbStore(await open(factory, name));
  } catch (error) {
    const newer = (error as DOMException | null)?.name === 'VersionError';
    return new MemoryStore({ mode: 'memory', trouble: newer ? 'newerData' : 'blocked' });
  }
}
