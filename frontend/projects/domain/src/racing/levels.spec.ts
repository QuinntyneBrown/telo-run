// Acceptance Test
// Traces to: L2-037
// Description: levels, and the target times of a field
import { fieldTargets, levels, scaleTime } from './levels';

describe('levels of the field', () => {
  it('has six levels by their 5 km time (AC1)', () => {
    expect(levels).toEqual({
      walk: 3600,
      easy: 2700,
      steady: 2100,
      brisk: 1680,
      fast: 1320,
      elite: 960,
    });
  });

  it('scales a time to another distance (AC3)', () => {
    expect(scaleTime(2100, 5000, 5000)).toBe(2100);
    expect(scaleTime(2100, 5000, 10_000)).toBeCloseTo(2100 * 2 ** 1.06, 6);
  });

  it('spreads the field from 12 % faster to 12 % slower in even steps (AC4)', () => {
    const targets = fieldTargets('steady', 7, 5000);
    expect(targets).toHaveLength(7);
    expect(targets[0]).toBeCloseTo(2100 * 0.88, 6);
    expect(targets[3]).toBeCloseTo(2100, 6);
    expect(targets[6]).toBeCloseTo(2100 * 1.12, 6);
    expect((targets[2] ?? 0) - (targets[1] ?? 0)).toBeCloseTo(84, 6);
  });
});
