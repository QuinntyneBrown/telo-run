import { inject, Injectable } from '@angular/core';
import { LOCAL_STORE } from '@telo-run/api';
import { newBests, type RunRecorder, type StoredRun } from '@telo-run/domain';
import { RunRepositoryOnStore } from '@telo-run/infrastructure';
import { runPoints } from './ghosts';

/** Stores a run when it is over. Without a store, as in a unit test of the run, nothing is kept. */
@Injectable({ providedIn: 'root' })
export class RunHistory {
  private readonly store = inject(LOCAL_STORE, { optional: true });

  /** The id of the stored run, nothing when there was none to store, or null when storing failed. */
  async keep(
    recorder: RunRecorder,
    startedAt: string,
    race?: StoredRun['race'],
  ): Promise<string | null | undefined> {
    if (!this.store || !recorder.moved) return undefined;
    const { run, rows } = recorder.run(crypto.randomUUID(), startedAt);
    const result = await new RunRepositoryOnStore(this.store).save(
      { ...run, ...(race && { race }) },
      rows,
    );
    return result.kind === 'saved' ? run.id : null;
  }

  /** The best efforts a stored run beat. */
  async bests(id: string): Promise<ReturnType<typeof newBests>> {
    if (!this.store) return [];
    const runs = new RunRepositoryOnStore(this.store);
    const all = await runs.summaries();
    const points = async (run: string) => runPoints(await runs.points(run));
    const earlier = await Promise.all(
      all.filter((run) => run.id !== id).map((run) => points(run.id)),
    );
    return newBests(await points(id), earlier);
  }
}
