import { Component, computed, input } from '@angular/core';
import { axisTicks } from '@telo-run/domain';

export interface ChartPoint {
  x: number;
  y: number;
}

const WIDTH = 600;
const HEIGHT = 240;
const LEFT = 48;
const EDGE = 10;

/** Values as dots, their trend as a line and a goal as a dashed line. The words for it are the `label`. */
@Component({
  selector: 'tr-line-chart',
  templateUrl: './line-chart.html',
  styleUrl: './line-chart.scss',
})
export class LineChart {
  readonly label = input.required<string>();
  readonly values = input.required<readonly ChartPoint[]>();
  readonly trend = input<readonly ChartPoint[]>([]);
  readonly goal = input<number | null>(null);
  /** A name for each value. With names, each point can be reached by keyboard and is announced. */
  readonly names = input<readonly string[]>([]);
  /** Draws the smallest value at the top, as for pace, where less is faster. */
  readonly upsideDown = input(false);
  readonly tickText = input<(value: number) => string>(String);

  protected readonly box = `0 0 ${WIDTH} ${HEIGHT}`;
  protected readonly left = LEFT;
  protected readonly right = WIDTH - EDGE;

  private readonly ticks = computed(() => {
    const all = this.values().map((point) => point.y);
    const goal = this.goal();
    if (goal !== null) all.push(goal);
    return axisTicks(Math.min(...all), Math.max(...all), WIDTH);
  });

  private readonly x = computed(() => {
    const all = this.values().map((point) => point.x);
    const from = Math.min(...all);
    const span = Math.max(...all) - from || 1;
    return (x: number) => LEFT + EDGE + ((x - from) / span) * (WIDTH - LEFT - 3 * EDGE);
  });

  private readonly y = computed(() => {
    const ticks = this.ticks();
    const from = ticks[0] as number;
    const span = (ticks.at(-1) as number) - from;
    const share = (y: number) => (y - from) / span;
    return (y: number) =>
      EDGE + (this.upsideDown() ? share(y) : 1 - share(y)) * (HEIGHT - 2 * EDGE);
  });

  protected readonly lines = computed(() =>
    this.ticks().map((value) => ({ value, text: this.tickText()(value), at: this.y()(value) })),
  );
  protected readonly dots = computed(() =>
    this.values().map((point) => ({ x: this.x()(point.x), y: this.y()(point.y) })),
  );
  protected readonly path = computed(() =>
    this.trend()
      .map((point) => `${this.x()(point.x)},${this.y()(point.y)}`)
      .join(' '),
  );
  protected readonly goalAt = computed(() => {
    const goal = this.goal();
    return goal === null ? null : this.y()(goal);
  });
}
