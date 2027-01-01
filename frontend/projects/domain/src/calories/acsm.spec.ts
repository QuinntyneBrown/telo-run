// Acceptance Test
// Traces to: L2-029
// Description: calories a minute from speed, incline and weight. docs/calories.md shows the same examples.
import { acsmRate, oxygenCost } from './acsm';

describe('ACSM equations', () => {
  it.each([
    { speedKmh: 5, incline: 0, kcal: 4.14 },
    { speedKmh: 7, incline: 0, kcal: 7.35 },
    { speedKmh: 10, incline: 0, kcal: 12.89 },
    { speedKmh: 5, incline: 5, kcal: 6.77 },
    { speedKmh: 10, incline: 1, kcal: 13.42 },
  ])('gives $kcal kcal a minute at $speedKmh km/h and $incline % (AC1, AC2)', (example) => {
    expect(Math.abs(acsmRate(example.speedKmh, example.incline, 70) - example.kcal)).toBeLessThan(
      0.01,
    );
  });

  it('walks up to 6 km/h, runs from 8, and blends in a straight line between (AC3)', () => {
    expect(oxygenCost(5.9, 0)).toBeCloseTo(0.1 * (5900 / 60) + 3.5, 9);
    expect(oxygenCost(6, 0)).toBeCloseTo(13.5, 9);
    expect(oxygenCost(8, 0)).toBeCloseTo(0.2 * (8000 / 60) + 3.5, 9);
    expect(oxygenCost(8.1, 0)).toBeCloseTo(0.2 * (8100 / 60) + 3.5, 9);
    const walk = 0.1 * (7500 / 60) + 3.5;
    const run = 0.2 * (7500 / 60) + 3.5;
    expect(oxygenCost(7.5, 0)).toBeCloseTo(walk * 0.25 + run * 0.75, 9);
  });

  it('uses nothing while the belt stands still (AC4)', () => {
    expect(acsmRate(0, 5, 70)).toBe(0);
  });
});
