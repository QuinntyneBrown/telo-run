// Acceptance Test
// Traces to: L2-042, L2-080, L2-012
// Description: ghosts, best efforts and corrected distance are read from recorded points
import {
  bestStretch,
  correctPoints,
  correctionNeedsConfirming,
  ghostAt,
  type RunPoint,
} from './recorded-run';

/** Points every second: `[km/h, seconds]` stretches one after another. */
const run = (...stretches: [number, number][]): RunPoint[] => {
  const points: RunPoint[] = [{ ms: 0, metres: 0 }];
  let ms = 0;
  let metres = 0;
  for (const [speed, seconds] of stretches)
    for (let second = 0; second < seconds; second++) {
      ms += 1000;
      metres += speed / 3.6;
      points.push({ ms, metres });
    }
  return points;
};

describe('ghost replay', () => {
  const points = run([10, 60], [14, 60]);

  it('reads the recorded distance between points by straight line', () => {
    expect(ghostAt(points, 500).metres).toBeCloseTo(10 / 7.2, 3);
    expect(ghostAt(points, 60_000).metres).toBeCloseTo(10 * (60 / 3.6), 1);
    expect(ghostAt(points, 90_000).metres).toBeCloseTo(10 * (60 / 3.6) + 14 * (30 / 3.6), 1);
  });

  it('ends at the end of its recording and stays there', () => {
    expect(ghostAt(points, 60_000).ended).toBe(false);
    const after = ghostAt(points, 500_000);
    expect(after.ended).toBe(true);
    expect(after.metres).toBeCloseTo(points.at(-1)!.metres, 6);
    expect(ghostAt([], 1000)).toEqual({ metres: 0, ended: true });
  });
});

describe('best efforts', () => {
  it('finds the fastest continuous stretch anywhere in the run', () => {
    const points = run([8, 450], [16, 225], [8, 450]);
    const best = bestStretch(points, 1000);
    expect(best?.ms).toBeCloseTo(225_000, -3);
    expect(best?.fromMs).toBeCloseTo(450_000, -3);
    expect(bestStretch(points, 10_000)).toBeNull();
  });

  it('reads the time between points to within a second', () => {
    const points = run([12, 3600]);
    expect(Math.abs(bestStretch(points, 5000)!.ms - 1_500_000)).toBeLessThan(1000);
  });
});

describe('distance correction', () => {
  it('scales every distance and leaves times', () => {
    const points = run([12, 1500]);
    const corrected = correctPoints(points, 5200 / points.at(-1)!.metres);
    expect(corrected.at(-1)!.metres).toBeCloseTo(5200, 6);
    expect(corrected.at(-1)!.ms).toBe(points.at(-1)!.ms);
    expect(points.at(-1)!.metres).toBeCloseTo(5000, 6);
  });

  it('asks before using a distance more than 25 % away', () => {
    expect(correctionNeedsConfirming(5000, 6250)).toBe(false);
    expect(correctionNeedsConfirming(5000, 6251)).toBe(true);
    expect(correctionNeedsConfirming(5000, 3750)).toBe(false);
    expect(correctionNeedsConfirming(5000, 3749)).toBe(true);
  });
});
