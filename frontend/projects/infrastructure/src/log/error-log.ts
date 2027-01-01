import type { LocalStore } from '@telo-run/api';

/** One failure: when, which part and what kind. Never a value, a message or a device (L2-091). */
export interface LogEntry {
  at: string;
  part: string;
  event: string;
}

const KEPT = 200;

interface Stored extends LogEntry {
  number: number;
}

/** The last 200 errors, on this device only. Logging never fails the caller. */
export class ErrorLog {
  private queue: Promise<void> = Promise.resolve();

  constructor(
    private readonly store: LocalStore,
    private readonly now: () => string = () => new Date().toISOString(),
  ) {}

  /** Keeps only the error's class, because its message may hold a value. */
  failure(part: string, error: unknown): Promise<void> {
    return this.write(part, error instanceof Error ? error.name : 'Unknown error');
  }

  write(part: string, event: string): Promise<void> {
    this.queue = this.queue
      .then(async () => {
        const kept = await this.store.list<Stored>('log');
        const number = (kept.at(-1)?.number ?? 0) + 1;
        await this.store.transact(['log'], (writer) => {
          writer.put('log', key(number), { number, at: this.now(), part, event });
          for (const old of kept.slice(0, Math.max(0, kept.length + 1 - KEPT)))
            writer.remove('log', key(old.number));
        });
      })
      .catch(() => undefined);
    return this.queue;
  }

  async read(): Promise<LogEntry[]> {
    await this.queue;
    const kept = await this.store.list<Stored>('log').catch(() => [] as Stored[]);
    return kept.map(({ at, part, event }) => ({ at, part, event }));
  }

  async clear(): Promise<void> {
    await this.queue;
    await this.store.transact(['log'], (writer) => writer.clear('log')).catch(() => undefined);
  }
}

/** Padded, so that the order of keys is the order of writing. */
const key = (number: number): string => String(number).padStart(12, '0');
