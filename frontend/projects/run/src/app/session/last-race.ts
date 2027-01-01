import { inject, Injectable } from '@angular/core';
import { LOCAL_STORE } from '@telo-run/api';
import { RunRepositoryOnStore } from '@telo-run/infrastructure';
import { ghostChoice, runPoints } from './ghosts';
import { RunStarter, type RunPlan } from './run-starter';

/** What was chosen for the last race, without its seed, weight or ghosts. */
export type RaceChoice = Pick<
  RunPlan,
  'distanceM' | 'speedKmh' | 'size' | 'level' | 'own5kSeconds' | 'alone' | 'free'
>;

/** Starting the same again, from Home (L2-002). */
@Injectable({ providedIn: 'root' })
export class LastRace {
  private readonly store = inject(LOCAL_STORE, { optional: true });
  private readonly starter = inject(RunStarter);

  async read(): Promise<RaceChoice | null> {
    const kept = await this.store?.read<RaceChoice>('settings', 'last-race');
    return kept && Number.isFinite(kept.distanceM) && Number.isFinite(kept.speedKmh) ? kept : null;
  }

  repeat({ speedKmh, ...race }: RaceChoice): Promise<boolean> {
    return this.starter.start(speedKmh, race);
  }

  /** Counts down against a kept run, over its distance and at its average speed (L2-041). */
  async ghost(id?: string): Promise<boolean> {
    if (!this.store) return false;
    const runs = new RunRepositoryOnStore(this.store);
    const all = await runs.summaries();
    const run = id ? all.find((item) => item.id === id) : all[0];
    if (!run || run.runningMs <= 0) return false;
    const ghost = ghostChoice(run, runPoints(await runs.points(run.id)));
    const speedKmh = Math.round((run.distanceM / run.runningMs) * 36_000) / 10;
    return this.starter.start(speedKmh, {
      distanceM: run.distanceM,
      level: 'steady',
      size: 7,
      alone: true,
      ghosts: [ghost],
    });
  }
}
