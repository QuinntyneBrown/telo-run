import { inject, Injectable } from '@angular/core';
import { MONOTONIC_CLOCK } from '@telo-run/api';
import { replayRun, RunEngine, RunRecorder } from '@telo-run/domain';
import { planField } from './ghosts';
import { RunHistory } from './run-history';
import { UnfinishedRun, type SavedRun } from './unfinished-run';

/** Keeps a saved run as it stands, without running the rest of it (L2-035). */
@Injectable({ providedIn: 'root' })
export class Recovery {
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly history = inject(RunHistory);
  private readonly unfinished = inject(UnfinishedRun);

  async keep({ plan, startedAt, runningMs, changes }: SavedRun): Promise<void> {
    const { distanceM, speedKmh, body } = plan;
    const field = planField(plan);
    const year = new Date(startedAt).getFullYear();
    const engine = new RunEngine({
      distanceM: plan.free ? null : distanceM,
      speedKmh,
      field,
      body,
      year,
    });
    const recorder = new RunRecorder();
    const now = this.clock.now();
    const none = { kind: 'none', reason: 'notConnected' } as const;
    replayRun(engine, changes, runningMs, now, (at) => recorder.note(engine.snapshot(at), none));
    engine.end(now);
    recorder.note(engine.snapshot(now), none);
    // A run that could not be stored stays as the unfinished one.
    if (
      (await this.history.keep(recorder, startedAt, {
        distanceM: plan.free ? null : distanceM,
      })) !== null
    )
      await this.unfinished.clear();
  }
}
