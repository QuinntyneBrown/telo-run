import { ProgressNav } from '../progress-nav/progress-nav';
import type { OnDestroy, OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE, MONOTONIC_CLOCK, type Release, type RemovedRun } from '@telo-run/api';
import { Button } from '@telo-run/components';
import {
  bestStretch,
  EFFORT_DISTANCES,
  clockText,
  type StoredRun,
  distanceText,
  correctionNeedsConfirming,
  correctRun,
  parseDecimal,
  undoCorrection,
  paceInUnits,
  placeSuffix,
  type Units,
} from '@telo-run/domain';
import { RunRepositoryOnStore, SettingsRepository } from '@telo-run/infrastructure';
import { LastRace } from '../session/last-race';

const UNDO_MS = 8000;

const day = (instant: string): string =>
  new Date(instant).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

/** "5.00 km race, 2nd of 8", or "Free run". Nothing for a run kept before this was stored. */
const raced = ({ race }: StoredRun, units: Units): string => {
  if (!race) return '';
  if (race.distanceM === null) return 'Free run';
  const name = `${distanceText(race.distanceM, units)} race`;
  return race.place ? `${name}, ${race.place}${placeSuffix(race.place)} of ${race.size}` : name;
};

const listed = (run: StoredRun, units: Units) => ({
  raced: raced(run, units),
  corrected: run.correction !== undefined,
  id: run.id,
  date: day(run.startedAt),
  distance: distanceText(run.distanceM, units),
  time: clockText(run.runningMs),
  pace: paceInUnits(run.distanceM > 0 ? run.runningMs / run.distanceM : null, units),
});

/** Past runs and best efforts (L2-080). */
@Component({
  selector: 'tr-runs-page',
  imports: [ProgressNav, Button, RouterLink],
  templateUrl: './runs-page.html',
  styleUrl: './runs-page.scss',
})
export class RunsPage implements OnInit, OnDestroy {
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly store = inject(LOCAL_STORE);
  private readonly repository = new RunRepositoryOnStore(this.store);
  private units: Units = 'metric';
  private readonly lastRace = inject(LastRace);

  /** The run whose distance is being typed, and a value that waits for a second yes. */
  protected readonly correcting = signal('');
  protected readonly doubt = signal<{ id: string; metres: number; from: string } | null>(null);
  protected readonly unitName = signal('km');

  protected ask(id: string): void {
    this.correcting.set(id);
    this.doubt.set(null);
    this.unitName.set(this.units === 'metric' ? 'km' : 'miles');
  }

  protected async correct(id: string, typed: string): Promise<void> {
    const value = parseDecimal(typed);
    const run = (await this.repository.summaries()).find((item) => item.id === id);
    if (!run || value === undefined || value <= 0) return;
    const metres = value * (this.units === 'metric' ? 1000 : 1609.344);
    const recorded = run.recordedM ?? run.distanceM;
    if (correctionNeedsConfirming(recorded, metres))
      this.doubt.set({ id, metres, from: distanceText(recorded, this.units) });
    else await this.use(id, metres);
  }

  protected async use(id: string, metres: number | null): Promise<void> {
    const run = (await this.repository.summaries()).find((item) => item.id === id);
    if (!run) return;
    await this.repository.update(metres === null ? undoCorrection(run) : correctRun(run, metres));
    this.correcting.set('');
    this.doubt.set(null);
    await this.read();
  }

  /** Counts down at once, against this run, over its distance (L2-041). */
  protected async race(id: string): Promise<void> {
    await this.lastRace.ghost(id);
  }
  private release: Release = () => undefined;

  protected readonly loaded = signal(false);
  protected readonly runs = signal<readonly ReturnType<typeof listed>[]>([]);
  protected readonly bests = signal<readonly { name: string; value: string }[]>([]);
  protected readonly removed = signal<RemovedRun | null>(null);

  async ngOnInit(): Promise<void> {
    this.units = (await new SettingsRepository(this.store).read()).units;
    await this.read();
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
    this.runs.set(runs.map((run) => listed(run, this.units)));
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
      for (const { name, metres } of EFFORT_DISTANCES) {
        const found = bestStretch(points, metres);
        if (found && found.ms < (best.get(name)?.ms ?? Number.POSITIVE_INFINITY))
          best.set(name, { ms: found.ms, date: day(run.startedAt) });
      }
    }
    const efforts = EFFORT_DISTANCES.flatMap(({ name }): { name: string; value: string }[] => {
      const found = best.get(name);
      // To a tenth first, so that a whole second is not cut to the one before.
      const ms = Math.round((found?.ms ?? 0) / 100) * 100;
      return found ? [{ name, value: `${clockText(ms)} on ${found.date}` }] : [];
    });
    const longest = [...runs].sort((a, b) => b.distanceM - a.distanceM)[0];
    if (longest)
      efforts.push({
        name: 'Longest run',
        value: `${distanceText(longest.distanceM, this.units)} on ${day(longest.startedAt)}`,
      });
    return efforts;
  }
}
