import { inject, Injectable } from '@angular/core';
import { LOCAL_STORE } from '@telo-run/api';
import type { RunRecorder } from '@telo-run/domain';
import { RunRepositoryOnStore } from '@telo-run/infrastructure';

/** Stores a run when it is over. Without a store, as in a unit test of the run, nothing is kept. */
@Injectable({ providedIn: 'root' })
export class RunHistory {
  private readonly store = inject(LOCAL_STORE, { optional: true });

  async keep(recorder: RunRecorder, startedAt: string): Promise<void> {
    if (!this.store || !recorder.moved) return;
    const { run, rows } = recorder.run(crypto.randomUUID(), startedAt);
    await new RunRepositoryOnStore(this.store).save(run, rows);
  }
}
