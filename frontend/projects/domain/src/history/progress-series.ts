import type { LocalDate } from '../progress/weight';

export type Range = '4weeks' | '3months' | 'year' | 'all';
export type Metric = 'distance' | 'time' | 'pace' | 'calories' | 'heartRate';
export type BucketSize = 'day' | 'week' | 'month';

/** What a stored run says for the charts. A value that is not known is null. */
export interface RunTotals {
  date: LocalDate;
  distanceM: number;
  runningMs: number;
  kcal: number | null;
  heartRate: { bpm: number; ms: number; simulated: boolean } | null;
}

export interface SeriesPoint {
  bucket: LocalDate;
  value: number | null;
  simulated: boolean;
}

export interface Series {
  size: BucketSize;
  points: SeriesPoint[];
}

const dayMs = 86_400_000;
const toTime = (date: LocalDate): number => Date.parse(`${date}T00:00:00Z`);
const toDate = (time: number): LocalDate => new Date(time).toISOString().slice(0, 10);

/** The first day of a bucket. `weekStart` is 0 for Sunday or 1 for Monday, as the locale says. */
export function bucketOf(date: LocalDate, size: BucketSize, weekStart: number): LocalDate {
  if (size === 'day') return date;
  if (size === 'month') return `${date.slice(0, 7)}-01`;
  const weekday = new Date(toTime(date)).getUTCDay();
  return toDate(toTime(date) - ((weekday - weekStart + 7) % 7) * dayMs);
}

export function rangeStart(range: Range, today: LocalDate, runs: readonly RunTotals[]): LocalDate {
  if (range === 'all')
    return runs.reduce((first, run) => (run.date < first ? run.date : first), today);
  const days = { '4weeks': 27, '3months': 90, year: 364 }[range];
  return toDate(toTime(today) - days * dayMs);
}

const sizeFor = (range: Range, start: LocalDate, today: LocalDate): BucketSize => {
  if (range === '4weeks') return 'day';
  if (range === 'all' && toTime(today) - toTime(start) > 365 * dayMs) return 'month';
  return 'week';
};

function buckets(
  start: LocalDate,
  today: LocalDate,
  size: BucketSize,
  weekStart: number,
): LocalDate[] {
  const found: LocalDate[] = [];
  const end = toTime(today);
  for (let time = toTime(start); time <= end; time += dayMs) {
    const bucket = bucketOf(toDate(time), size, weekStart);
    if (found.at(-1) !== bucket) found.push(bucket);
  }
  return found;
}

function valueOf(runs: readonly RunTotals[], metric: Metric): number | null {
  if (runs.length === 0) return null;
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  if (metric === 'distance') return sum(runs.map((run) => run.distanceM));
  if (metric === 'time') return sum(runs.map((run) => run.runningMs));
  if (metric === 'pace') {
    const metres = sum(runs.map((run) => run.distanceM));
    // Seconds per kilometre.
    return metres > 0 ? sum(runs.map((run) => run.runningMs)) / metres : null;
  }
  if (metric === 'calories') {
    const known = runs.filter((run) => run.kcal !== null);
    return known.length > 0 ? sum(known.map((run) => run.kcal ?? 0)) : null;
  }
  const beats = runs.map((run) => run.heartRate).filter((rate) => rate !== null);
  const time = sum(beats.map((rate) => rate.ms));
  return time > 0 ? sum(beats.map((rate) => rate.bpm * rate.ms)) / time : null;
}

/**
 * One value for each day, week or month of a range. Simulated heart rate is left out when real values exist in the
 * range, unless the runner includes it (L2-079).
 */
export function progressSeries(
  runs: readonly RunTotals[],
  range: Range,
  metric: Metric,
  today: LocalDate,
  includeSimulated = false,
  weekStart = 1,
): Series {
  const start = rangeStart(range, today, runs);
  const size = sizeFor(range, start, today);
  const shown = runs.filter((run) => run.date >= start && run.date <= today);
  const realExists = shown.some((run) => run.heartRate && !run.heartRate.simulated);
  const counted = (run: RunTotals) =>
    metric !== 'heartRate' || includeSimulated || !realExists || !run.heartRate?.simulated;
  return {
    size,
    points: buckets(start, today, size, weekStart).map((bucket) => {
      const inBucket = shown.filter(
        (run) => bucketOf(run.date, size, weekStart) === bucket && counted(run),
      );
      return {
        bucket,
        value: valueOf(inBucket, metric),
        simulated: metric === 'heartRate' && inBucket.some((run) => run.heartRate?.simulated),
      };
    }),
  };
}
