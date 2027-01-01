// Acceptance Test
// Traces to: L2-079
// Description: totals are sums, pace is total time over total distance, and gaps are never zeroes
import { bucketOf, progressSeries, rangeStart, type RunTotals } from './progress-series';

const run = (
  date: string,
  km: number,
  minutes: number,
  extra: Partial<RunTotals> = {},
): RunTotals => ({
  date,
  distanceM: km * 1000,
  runningMs: minutes * 60_000,
  kcal: 300,
  heartRate: null,
  ...extra,
});

describe('progress series', () => {
  const runs = [run('2026-12-07', 5, 30), run('2026-12-09', 10, 50)];

  it('sums a week and works pace from the totals', () => {
    const value = (metric: 'distance' | 'time' | 'pace') =>
      progressSeries(runs, '3months', metric, '2026-12-31').points.find(
        (p) => p.bucket === '2026-12-07',
      )?.value;
    expect(value('distance')).toBe(15_000);
    expect(value('time')).toBe(80 * 60_000);
    expect(value('pace')).toBeCloseTo(320, 6);
  });

  it('leaves a gap where a value is missing', () => {
    const series = progressSeries(
      [run('2026-12-07', 5, 30, { kcal: null })],
      '4weeks',
      'calories',
      '2026-12-31',
    );
    expect(series.points).toHaveLength(28);
    expect(series.points.every((point) => point.value === null)).toBe(true);
  });

  it('leaves simulated heart rate out when real values exist', () => {
    const mixed = [
      run('2026-12-07', 5, 30, { heartRate: { bpm: 140, ms: 1_800_000, simulated: false } }),
      run('2026-12-07', 5, 30, { heartRate: { bpm: 100, ms: 1_800_000, simulated: true } }),
    ];
    const at = (include: boolean) =>
      progressSeries(mixed, '4weeks', 'heartRate', '2026-12-31', include).points.find(
        (p) => p.bucket === '2026-12-07',
      );
    expect(at(false)).toMatchObject({ value: 140, simulated: false });
    expect(at(true)).toMatchObject({ value: 120, simulated: true });
    const only = progressSeries([mixed[1]!], '4weeks', 'heartRate', '2026-12-31');
    expect(only.points.find((p) => p.bucket === '2026-12-07')).toMatchObject({
      value: 100,
      simulated: true,
    });
  });

  it('buckets days, weeks from Monday and months', () => {
    expect(bucketOf('2026-12-09', 'day', 1)).toBe('2026-12-09');
    expect(bucketOf('2026-12-09', 'week', 1)).toBe('2026-12-07');
    expect(bucketOf('2026-12-09', 'week', 0)).toBe('2026-12-06');
    expect(bucketOf('2026-12-09', 'month', 1)).toBe('2026-12-01');
    expect(rangeStart('4weeks', '2026-12-31', [])).toBe('2026-12-04');
    expect(rangeStart('all', '2026-12-31', runs)).toBe('2026-12-07');
  });
});
