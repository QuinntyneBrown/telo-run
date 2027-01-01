import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  clockText,
  distanceText,
  finishText,
  placeSuffix,
  type ResultRow,
  type RunSnapshot,
} from '@telo-run/domain';
import { UnitsChoice } from '../session/units-choice';

/** The end of a run, below the line: a place and a time, or the distance of a race that was not finished. */
@Component({
  // The band is the design's own element, and its rules reach only its direct children.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'section[trFinishPanel]',
  imports: [RouterLink],
  templateUrl: './finish-panel.html',
  styleUrl: './finish-panel.scss',
  host: { class: 'band band--race band--done', 'aria-label': 'Your result' },
})
export class FinishPanel {
  readonly run = input.required<RunSnapshot>();
  /** Empty when the race was not finished. */
  readonly result = input.required<readonly ResultRow[]>();
  readonly distanceM = input.required<number | null>();
  readonly bests = input<readonly { name: string; ms: number; beforeMs: number }[]>([]);
  readonly showsDetails = input(false);
  readonly details = output();
  /** Empty until the run is stored. */
  readonly keptId = input('');
  readonly raced = output<string>();

  private readonly units = inject(UnitsChoice).units;
  protected readonly you = computed(() => {
    const row = this.result().find(({ kind }) => kind === 'you');
    return (
      row && { place: row.place, suffix: placeSuffix(row.place), time: finishText(row.seconds) }
    );
  });

  /** The result in words. It says only what the result itself says. */
  protected readonly words = computed(() => {
    const rows = this.result();
    const at = rows.findIndex(({ kind }) => kind === 'you');
    const [ahead, you, behind] = [rows[at - 1], rows[at], rows[at + 1]];
    if (!you)
      return {
        title: `You ran ${this.ran().join(' ')}${this.distanceM() === null ? '' : ` of ${this.goal()}`}`,
        more: '',
      };
    const apart = (one: ResultRow, two: ResultRow) =>
      `${Math.abs(two.seconds - one.seconds).toFixed(1)} seconds`;
    const [best] = this.bests();
    const faster = best && Math.round((best.beforeMs - best.ms) / 1000) * 1000;
    const record = best && faster && `Your fastest ${best.name}, by ${clockText(faster)}`;
    if (behind)
      return { title: `You beat ${behind.name}`, more: record || `By ${apart(you, behind)}` };
    if (ahead)
      return {
        title: 'You made it',
        more: record || `${ahead.name} was ${apart(ahead, you)} ahead`,
      };
    return { title: `${this.goal()} on your own`, more: record || '' };
  });

  private goal(): string {
    const [value, unit] = distanceText(this.distanceM() ?? 0, this.units()).split(' ');
    return `${Number(value)} ${unit}`;
  }

  /** How far, and in what. A finished race is its own distance, without the last stride beyond the line. */
  protected readonly ran = computed(() => {
    const goal = this.distanceM();
    const metres = this.run().distanceM;
    return distanceText(goal === null ? metres : Math.min(metres, goal), this.units()).split(' ');
  });
}
