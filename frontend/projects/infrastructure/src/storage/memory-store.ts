import type { LocalStore, SaveResult, StoreArea, StoreStatus, StoreWriter } from '@telo-run/api';
import { STORE_AREAS } from '@telo-run/api';

type Change = (areas: Map<StoreArea, Map<string, unknown>>) => void;

/** Nothing is kept after the page closes. It serves blocked storage and every unit test. */
export class MemoryStore implements LocalStore {
  private readonly areas = new Map(STORE_AREAS.map((area) => [area, new Map<string, unknown>()]));

  constructor(readonly status: StoreStatus = { mode: 'memory', trouble: 'none' }) {}

  async read<T>(area: StoreArea, key: string): Promise<T | undefined> {
    return structuredClone(this.areas.get(area)?.get(key)) as T | undefined;
  }

  async list<T>(area: StoreArea): Promise<readonly T[]> {
    const entries = [...(this.areas.get(area) ?? [])].sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0,
    );
    return entries.map(([, value]) => structuredClone(value) as T);
  }

  async transact(
    areas: readonly StoreArea[],
    work: (writer: StoreWriter) => void,
  ): Promise<SaveResult> {
    const changes: Change[] = [];
    const named = (area: StoreArea) => {
      if (!areas.includes(area)) throw new Error(`The transaction did not ask for ${area}.`);
    };
    try {
      work({
        put: (area, key, value) => {
          named(area);
          const copy = structuredClone(value);
          changes.push((all) => all.get(area)?.set(key, copy));
        },
        remove: (area, key) => {
          named(area);
          changes.push((all) => all.get(area)?.delete(key));
        },
        clear: (area) => {
          named(area);
          changes.push((all) => all.get(area)?.clear());
        },
      });
    } catch (error) {
      return { kind: 'failed', reason: String(error) };
    }
    for (const change of changes) change(this.areas);
    return { kind: 'saved' };
  }
}
