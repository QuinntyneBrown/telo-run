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
import { UnitsChoice } from '../session/units-choice';

/** The end of a run on the run screen: a place and a time, or the distance of a race that was not finished. */
@Component({
  selector: 'tr-finish-panel',
  imports: [Button, RouterLink, RunnerTable],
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
