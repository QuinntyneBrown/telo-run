import type { OnDestroy, OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE, MONOTONIC_CLOCK, type Release, type RemovedRun } from '@telo-run/api';
import { Button } from '@telo-run/components';
import { bestStretch, clockText, kilometresText, paceText, type StoredRun } from '@telo-run/domain';
import { RunRepositoryOnStore } from '@telo-run/infrastructure';

const UNDO_MS = 8000;
const DISTANCES = [
  { name: '1 km', metres: 1000 },
  { name: '1 mile', metres: 1609.344 },
  { name: '5 km', metres: 5000 },
  { name: '10 km', metres: 10_000 },
  { name: 'Half marathon', metres: 21_097.5 },
];

const day = (instant: string): string =>
  new Date(instant).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const listed = (run: StoredRun) => ({
  id: run.id,
  date: day(run.startedAt),
  distance: `${kilometresText(run.distanceM)} km`,
  time: clockText(run.runningMs),
  pace: `${paceText(run.distanceM > 0 ? run.runningMs / run.distanceM : null)} /km`,
});

/** Past runs and best efforts (L2-080). */
@Component({
  selector: 'tr-runs-page',
  imports: [Button, RouterLink],
  templateUrl: './runs-page.html',
  styleUrl: './runs-page.scss',
})
export class RunsPage implements OnInit, OnDestroy {
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly repository = new RunRepositoryOnStore(inject(LOCAL_STORE));
  private release: Release = () => undefined;

  protected readonly loaded = signal(false);
  protected readonly runs = signal<readonly ReturnType<typeof listed>[]>([]);
  protected readonly bests = signal<readonly { name: string; value: string }[]>([]);
  protected readonly removed = signal<RemovedRun | null>(null);

  ngOnInit(): Promise<void> {
    return this.read();
  }

  ngOnDestroy(): void {
    this.release();
  }

  protected async remove(id: string): Promise<void> {
    const removed = await this.repository.remove(id);
    if (!removed) return;
    this.removed.set(removed);
    this.release();
    this.release = this.clock.every(UNDO_MS, () => this.forget());
    await this.read();
  }

  protected async undo(): Promise<void> {
    const removed = this.removed();
    if (!removed) return;
    await this.repository.restore(removed);
    this.forget();
    await this.read();
  }

  private forget(): void {
    this.release();
    this.removed.set(null);
  }

  private async read(): Promise<void> {
    const runs = await this.repository.summaries();
    this.runs.set(runs.map(listed));
    this.bests.set(await this.bestEfforts(runs));
    this.loaded.set(true);
  }

  /** The fastest continuous stretch of each distance in any run, and the longest run. */
  private async bestEfforts(runs: readonly StoredRun[]) {
    const best = new Map<string, { ms: number; date: string }>();
    for (const run of runs) {
      const points = (await this.repository.points(run.id)).map(([ms, mm]) => ({
        ms,
        metres: mm / 1000,
      }));
      for (const { name, metres } of DISTANCES) {
        const found = bestStretch(points, metres);
        if (found && found.ms < (best.get(name)?.ms ?? Number.POSITIVE_INFINITY))
          best.set(name, { ms: found.ms, date: day(run.startedAt) });
      }
    }
    const efforts = DISTANCES.flatMap(({ name }) => {
      const found = best.get(name);
      // To a tenth first, so that a whole second is not cut to the one before.
      const ms = Math.round((found?.ms ?? 0) / 100) * 100;
      return found ? [{ name, value: `${clockText(ms)} on ${found.date}` }] : [];
    });
    const longest = [...runs].sort((a, b) => b.distanceM - a.distanceM)[0];
    if (longest)
      efforts.push({
        name: 'Longest run',
        value: `${kilometresText(longest.distanceM)} km on ${day(longest.startedAt)}`,
      });
    return efforts;
  }
}
