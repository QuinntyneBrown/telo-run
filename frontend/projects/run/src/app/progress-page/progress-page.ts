import { ProgressNav } from '../progress-nav/progress-nav';
import type { OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE } from '@telo-run/api';
import { Button, LineChart } from '@telo-run/components';
import {
  chartSentence,
  clockText,
  progressSeries,
  type Metric,
  type Range,
  type RunTotals,
  distanceText,
  paceInUnits,
  type Units,
} from '@telo-run/domain';
import { RunRepositoryOnStore, SettingsRepository } from '@telo-run/infrastructure';

const metricsIn = (
  units: Units,
): readonly { metric: Metric; name: string; show: (value: number) => string }[] => [
  { metric: 'distance', name: 'Distance', show: (value) => distanceText(value, units) },
  { metric: 'time', name: 'Time', show: (value) => clockText(value) },
  // The series gives seconds per kilometre.
  { metric: 'pace', name: 'Average pace', show: (value) => paceInUnits(value, units) },
  { metric: 'calories', name: 'Calories', show: (value) => `${Math.round(value)} kcal, estimated` },
  { metric: 'heartRate', name: 'Average heart rate', show: (value) => `${Math.round(value)} bpm` },
];

const localDate = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;

const shortDate = (date: string): string =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

/** Performance over time, from the stored runs (L2-079, L2-081). */
@Component({
  selector: 'tr-progress-page',
  imports: [ProgressNav, Button, LineChart, RouterLink],
  templateUrl: './progress-page.html',
  styleUrl: './progress-page.scss',
})
export class ProgressPage implements OnInit {
  private readonly store = inject(LOCAL_STORE);
  private readonly repository = new RunRepositoryOnStore(this.store);
  private readonly units = signal<Units>('metric');

  protected readonly ranges: readonly { range: Range; name: string }[] = [
    { range: '4weeks', name: '4 weeks' },
    { range: '3months', name: '3 months' },
    { range: 'year', name: 'Year' },
    { range: 'all', name: 'All time' },
  ];
  protected readonly range = signal<Range>('4weeks');
  protected readonly loaded = signal(false);
  protected readonly runs = signal<readonly RunTotals[]>([]);

  protected readonly charts = computed(() =>
    metricsIn(this.units()).map(({ metric, name, show }) => {
      const series = progressSeries(this.runs(), this.range(), metric, localDate(new Date()));
      const known = series.points.flatMap(({ bucket, value }) =>
        value === null ? [] : [{ bucket, value }],
      );
      const each = { day: '', week: 'Week of ', month: 'Month from ' }[series.size];
      const rows = known.map(({ bucket, value }) => ({
        when: `${each}${shortDate(bucket)}`,
        value: show(value),
      }));
      return {
        metric,
        name,
        show,
        rows,
        sentence: chartSentence(
          name,
          known.map((point) => point.value),
          show,
        ),
        points: known.map(({ bucket, value }) => ({ x: Date.parse(bucket), y: value })),
        names: rows.map((row) => `${row.when}: ${row.value}`),
      };
    }),
  );

  async ngOnInit(): Promise<void> {
    this.units.set((await new SettingsRepository(this.store).read()).units);
    const runs: RunTotals[] = [];
    for (const run of await this.repository.summaries()) {
      const beats = (await this.repository.points(run.id)).filter((row) => row[4] !== null);
      runs.push({
        date: localDate(new Date(run.startedAt)),
        distanceM: run.distanceM,
        runningMs: run.runningMs,
        kcal: run.kcal ?? null,
        heartRate: beats.length
          ? {
              bpm: beats.reduce((sum, row) => sum + (row[4] ?? 0), 0) / beats.length,
              ms: beats.length * 1000,
              simulated: beats.some((row) => row[5] === 'simulated'),
            }
          : null,
      });
    }
    this.runs.set(runs);
    this.loaded.set(true);
  }
}
