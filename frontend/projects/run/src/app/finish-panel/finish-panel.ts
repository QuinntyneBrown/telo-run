import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, RunnerTable } from '@telo-run/components';
import {
  clockText,
  finishText,
  distanceText,
  splits,
  type RunPoint,
  paceInUnits,
  placeSuffix,
  type ResultRow,
  type RunSnapshot,
} from '@telo-run/domain';
import { ConsoleDistance } from '../console-distance/console-distance';
import { UnitsChoice } from '../session/units-choice';

/** The end of a run on the run screen: a place and a time, or the distance of a race that was not finished. */
@Component({
  selector: 'tr-finish-panel',
  imports: [Button, ConsoleDistance, RouterLink, RunnerTable],
  templateUrl: './finish-panel.html',
  styleUrl: './finish-panel.scss',
})
export class FinishPanel {
  readonly run = input.required<RunSnapshot>();
  /** Empty when the race was not finished. */
  readonly result = input.required<readonly ResultRow[]>();
  readonly distanceM = input.required<number | null>();
  readonly again = output();
  readonly points = input<readonly RunPoint[]>([]);
  readonly bests = input<readonly { name: string; ms: number; beforeMs: number }[]>([]);
  readonly beats = input<readonly { bpm: number; source: string }[]>([]);
  readonly note = input<string | null>(null);
  /** Empty until the run is stored. */
  readonly keptId = input('');
  readonly raced = output<string>();

  private readonly units = inject(UnitsChoice).units;
  protected readonly showsDetails = signal(false);
  protected readonly you = computed(() => {
    const row = this.result().find(({ kind }) => kind === 'you');
    return (
      row && { place: row.place, suffix: placeSuffix(row.place), time: finishText(row.seconds) }
    );
  });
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
  protected readonly ran = computed(() => {
    const units = this.units();
    const [value, unit] = distanceText(this.run().distanceM, units).split(' ');
    const goal = this.distanceM();
    if (goal === null) return `${value} ${unit}`;
    return `${value} ${unit} of ${Number(distanceText(goal, units).split(' ')[0])} ${unit}`;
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
