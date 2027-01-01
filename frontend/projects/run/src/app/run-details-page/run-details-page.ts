import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LOCAL_STORE } from '@telo-run/api';
import { Button, LineChart, type ChartPoint } from '@telo-run/components';
import {
  clockText,
  distanceText,
  paceInUnits,
  placeSuffix,
  splits,
  type PointRow,
  type StoredRun,
  type Units,
} from '@telo-run/domain';
import { RunRepositoryOnStore, SettingsRepository } from '@telo-run/infrastructure';
import { LastRace } from '../session/last-race';

const MILE_M = 1609.344;
/** Enough to show the shape of a run without drawing thousands of dots. */
const CHART_POINTS = 60;

const thinned = (points: readonly ChartPoint[]): readonly ChartPoint[] => {
  const step = Math.ceil(points.length / CHART_POINTS) || 1;
  return points.filter((_, index) => index % step === 0);
};

const heartLine = (rows: readonly PointRow[]): string => {
  const beats = rows.flatMap((row) => (row[4] === null ? [] : [row[4]]));
  if (!beats.length) return 'Heart rate: none';
  const average = Math.round(beats.reduce((sum, bpm) => sum + bpm, 0) / beats.length);
  const sources = [...new Set(rows.filter((row) => row[4] !== null).map((row) => row[5]))];
  return `Heart rate: average ${average} bpm, highest ${Math.max(...beats)} bpm, ${sources.join(' and ')}`;
};

const view = (run: StoredRun, rows: readonly PointRow[], units: Units) => {
  const factor = run.correction ?? 1;
  const perUnit = units === 'metric' ? 1 : 1000 / MILE_M;
  const speedUnit = units === 'metric' ? 'km/h' : 'mph';
  const date = new Date(run.startedAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const race = run.race;
  const raced =
    race && race.distanceM !== null ? `${distanceText(race.distanceM, units)} race` : 'Run';
  const speed = thinned(
    rows.map((row) => ({ x: row[0] / 60_000, y: (row[2] / 100) * factor * perUnit })),
  );
  const heart = thinned(
    rows.flatMap((row) => (row[4] === null ? [] : [{ x: row[0] / 60_000, y: row[4] }])),
  );
  const points = rows.map((row) => ({ ms: row[0], metres: (row[1] / 1000) * factor }));
  return {
    title: `${raced}, ${date}`,
    facts: [
      ...(race?.place
        ? [{ name: 'Place', value: `${race.place}${placeSuffix(race.place)} of ${race.size}` }]
        : []),
      { name: 'Distance', value: distanceText(run.distanceM, units) },
      { name: 'Running time', value: clockText(run.runningMs) },
      {
        name: 'Average pace',
        value: paceInUnits(run.distanceM > 0 ? run.runningMs / run.distanceM : null, units),
      },
      {
        name: 'Calories',
        value: run.kcal == null ? '—' : `${Math.round(run.kcal)} kcal, estimated`,
      },
    ],
    speed,
    speedLabel: `Speed over the run, in ${speedUnit}, by minute`,
    heart,
    heartText: heartLine(rows),
    corrected: run.correction !== undefined,
    splits: splits(points, units === 'metric' ? 1000 : MILE_M).map(({ metres, ms }) => ({
      distance: distanceText(metres, units),
      time: clockText(ms),
    })),
  };
};

/** One past run in full (L2-078). */
@Component({
  selector: 'tr-run-details-page',
  imports: [Button, LineChart, RouterLink],
  templateUrl: './run-details-page.html',
  styleUrl: './run-details-page.scss',
})
export class RunDetailsPage implements OnInit {
  private readonly store = inject(LOCAL_STORE);
  private readonly repository = new RunRepositoryOnStore(this.store);
  private readonly lastRace = inject(LastRace);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  protected readonly missing = signal(false);
  protected readonly run = signal<ReturnType<typeof view> | null>(null);

  async ngOnInit(): Promise<void> {
    const { units } = await new SettingsRepository(this.store).read();
    const run = (await this.repository.summaries()).find((item) => item.id === this.id);
    if (!run) this.missing.set(true);
    else this.run.set(view(run, await this.repository.rows(run.id), units));
  }

  protected async race(): Promise<void> {
    await this.lastRace.ghost(this.id);
  }
}
