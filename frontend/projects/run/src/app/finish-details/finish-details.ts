import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RunnerTable } from '@telo-run/components';
import {
  clockText,
  finishText,
  distanceText,
  splits,
  type RunPoint,
  paceInUnits,
  type ResultRow,
  type RunSnapshot,
} from '@telo-run/domain';
import { MetricSources } from '../metric-sources/metric-sources';
import { UnitsChoice } from '../session/units-choice';

/** Everything about the run just ended, behind one press on the run screen. */
@Component({
  selector: 'tr-finish-details',
  imports: [MetricSources, RouterLink, RunnerTable],
  templateUrl: './finish-details.html',
  styleUrl: './finish-details.scss',
})
export class FinishDetails {
  readonly run = input.required<RunSnapshot>();
  /** Empty when the race was not finished. */
  readonly result = input.required<readonly ResultRow[]>();
  readonly again = output();
  readonly points = input<readonly RunPoint[]>([]);
  readonly bests = input<readonly { name: string; ms: number; beforeMs: number }[]>([]);
  readonly beats = input<readonly { bpm: number; source: string }[]>([]);
  readonly note = input<string | null>(null);
  /** What gave the heart rate, or `none` or `simulated`. */
  readonly device = input('none');

  private readonly units = inject(UnitsChoice).units;
  protected readonly records = computed(() =>
    this.bests().map(({ name, ms, beforeMs }) => {
      // To a tenth first, so that a whole second is not cut to the one before.
      const whole = (value: number) => Math.round(value / 100) * 100;
      return `New best ${name}: ${clockText(whole(ms))}, ${clockText(whole(beforeMs - ms))} faster`;
    }),
  );
  protected readonly heart = computed(() => {
    const beats = this.beats();
    if (!beats.length) return 'Heart rate: none';
    const average = Math.round(beats.reduce((sum, beat) => sum + beat.bpm, 0) / beats.length);
    const highest = Math.max(...beats.map((beat) => beat.bpm));
    const sources = [...new Set(beats.map((beat) => beat.source))].join(' and ');
    return `Heart rate: average ${average} bpm, highest ${highest} bpm, ${sources}`;
  });
  protected readonly splits = computed(() => {
    const units = this.units();
    return splits(this.points(), units === 'metric' ? 1000 : 1609.344).map(({ metres, ms }) => ({
      distance: distanceText(metres, units),
      time: clockText(ms),
    }));
  });
  protected readonly facts = computed(() => {
    const { runningMs, pausedMs, averagePaceSeconds, kcal } = this.run();
    return [
      { name: 'Running time', value: clockText(runningMs) },
      { name: 'Paused', value: clockText(pausedMs) },
      { name: 'Average pace', value: paceInUnits(averagePaceSeconds, this.units()) },
      { name: 'Calories', value: kcal === null ? '—' : `${Math.round(kcal)} kcal, estimated` },
    ];
  });
  protected readonly rows = computed(() =>
    this.result().map(({ seconds, projected, ...row }) => ({
      ...row,
      value: finishText(seconds) + (projected ? ', projected' : ''),
    })),
  );
}
