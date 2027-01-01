import type { PointRow, StoredRun } from '../data/records';
import type { HeartRateView } from '../heart-rate/heart-rate-view';

/** What is recorded of one moment of a run. */
export interface Moment {
  runningMs: number;
  distanceM: number;
  speedKmh: number;
  inclinePercent: number;
  /** Left out or null when no weight is known. */
  kcal?: number | null;
}

const SECOND = 1000;

const row = (moment: Moment, heartRate: HeartRateView): PointRow => [
  Math.round(moment.runningMs),
  Math.round(moment.distanceM * 1000),
  Math.round(moment.speedKmh * 100),
  Math.round(moment.inclinePercent * 2),
  heartRate.kind === 'live' ? heartRate.bpm : null,
  heartRate.kind === 'live' ? heartRate.source : 'none',
];

/** The recording of one run: a point for each second of running, and the latest moment. */
export class RunRecorder {
  private readonly rows: PointRow[] = [];
  private latest: PointRow | null = null;
  private kcal: number | null = null;

  get moved(): boolean {
    return (this.latest?.[1] ?? 0) >= SECOND;
  }

  note(moment: Moment, heartRate: HeartRateView): void {
    this.latest = row(moment, heartRate);
    this.kcal = moment.kcal ?? null;
    const last = this.rows.at(-1);
    if (!last || this.latest[0] - last[0] >= SECOND) this.rows.push(this.latest);
  }

  run(id: string, startedAt: string): { run: StoredRun; rows: PointRow[] } {
    const rows = [...this.rows];
    const latest = this.latest;
    if (latest && rows.at(-1) !== latest) rows.push(latest);
    const heartRate = [
      ...new Set(rows.map((item) => item[5]).filter((source) => source !== 'none')),
    ];
    return {
      run: {
        id,
        startedAt,
        distanceM: (latest?.[1] ?? 0) / 1000,
        runningMs: latest?.[0] ?? 0,
        ...(this.kcal !== null && { kcal: this.kcal }),
        sources: { speed: ['estimated'], heartRate },
      },
      rows,
    };
  }
}
