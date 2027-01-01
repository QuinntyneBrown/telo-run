// Acceptance Test
// Traces to: L2-029, L2-030
// Description: the total of a run adds each stretch and never falls
import type { HeartRateView } from '../heart-rate/heart-rate-view';
import { CalorieCounter } from './calorie-counter';

const body = { kg: 70, birthYear: 1986, sex: 'male' } as const;
const none: HeartRateView = { kind: 'none', reason: 'notConnected' };
const real: HeartRateView = { kind: 'live', bpm: 150, source: 'measured', device: 'Band' };
const MINUTE = 60_000;

describe('CalorieCounter', () => {
  it('uses the hand-set incline (L2-029 AC6)', () => {
    const counter = new CalorieCounter(body, 2026);
    counter.add({ speedKmh: 10, inclinePercent: 1, heartRate: none }, MINUTE);
    expect(Math.abs((counter.kcal ?? 0) - 13.42)).toBeLessThan(0.01);
  });

  it('adds nothing at speed 0 (L2-029 AC4)', () => {
    const counter = new CalorieCounter(body, 2026);
    counter.add({ speedKmh: 0, inclinePercent: 0, heartRate: real }, MINUTE);
    expect(counter.kcal).toBe(0);
  });

  it('is unknown without a weight, and uses no default (L2-029 AC5)', () => {
    const counter = new CalorieCounter(null, 2026);
    counter.add({ speedKmh: 10, inclinePercent: 0, heartRate: real }, MINUTE);
    expect(counter.kcal).toBeNull();
  });

  it('keeps what it counted when the method changes (L2-030 AC4)', () => {
    const counter = new CalorieCounter(body, 2026);
    const totals = [none, real, none, real].map((heartRate) => {
      counter.add({ speedKmh: 10, inclinePercent: 0, heartRate }, MINUTE);
      return counter.kcal ?? 0;
    });
    expect(totals).toEqual([...totals].sort((a, b) => a - b));
    expect(totals[3]).toBeCloseTo(2 * 12.891_67 + 2 * 14.704_13, 3);
  });
});
