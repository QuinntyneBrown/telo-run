import { inject, Injectable, signal } from '@angular/core';
import { LOCAL_STORE } from '@telo-run/api';
import type { SpeedChange } from '@telo-run/domain';
import type { RunPlan } from './run-starter';

/** A run in progress, as far as it was last saved. */
export interface SavedRun {
  plan: RunPlan;
  startedAt: string;
  runningMs: number;
  changes: SpeedChange[];
}

const key = 'unfinished-run';

/** Keeps the one run in progress on the device, so that a reload or a crash does not lose it (L2-035). */
@Injectable({ providedIn: 'root' })
export class UnfinishedRun {
  private readonly store = inject(LOCAL_STORE, { optional: true });

  async read(): Promise<SavedRun | null> {
    const saved = await this.store?.read<SavedRun>('settings', key);
    const whole =
      saved &&
      Number.isFinite(saved.runningMs) &&
      Number.isFinite(saved.plan?.distanceM) &&
      Array.isArray(saved.changes);
    return whole ? saved : null;
  }

  /** The last save did not work, so a reload now would lose the run (L2-086). */
  readonly failing = signal<'full' | 'failed' | null>(null);
  private latest: SavedRun | null = null;
  private writing: Promise<void> | null = null;

  /**
   * Writes one at a time, and only the newest of those waiting. A failed write costs only the recovery, and the run
   * goes on.
   */
  save(run: SavedRun): Promise<void> {
    this.latest = run;
    this.writing ??= this.drain();
    return this.writing;
  }

  private async drain(): Promise<void> {
    while (this.latest) {
      const run = this.latest;
      this.latest = null;
      await this.store
        ?.transact(['settings'], (writer) => writer.put('settings', key, run))
        .then(
          (result) => this.failing.set(result.kind === 'saved' ? null : result.kind),
          () => this.failing.set('failed'),
        );
    }
    this.writing = null;
  }

  async clear(): Promise<void> {
    this.latest = null;
    await this.store
      ?.transact(['settings'], (writer) => writer.remove('settings', key))
      .catch(() => undefined);
  }
}
