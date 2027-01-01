// Acceptance Test
// Traces to: L2-030
// Description: which equation applies at one moment
import type { HeartRateView } from '../heart-rate/heart-rate-view';
import { calorieMethod } from './calorie-method';

const body = { kg: 70, birthYear: 1986, sex: 'male' } as const;
const live = (bpm: number, source: 'measured' | 'simulated' = 'measured'): HeartRateView => ({
  kind: 'live',
  bpm,
  source,
  device: 'Band',
});

describe('calorieMethod', () => {
  it('uses a real heart rate from 90 bpm (AC3)', () => {
    expect(calorieMethod(body, live(90))).toBe('heartRate');
    expect(calorieMethod(body, live(89))).toBe('acsm');
  });

  it('never uses a simulated or a lost heart rate (AC3)', () => {
    expect(calorieMethod(body, live(150, 'simulated'))).toBe('acsm');
    expect(calorieMethod(body, { kind: 'none', reason: 'signalLost' })).toBe('acsm');
  });

  it('needs the birth year and the sex (AC2)', () => {
    expect(calorieMethod({ ...body, birthYear: null }, live(150))).toBe('acsm');
    expect(calorieMethod({ ...body, sex: null }, live(150))).toBe('acsm');
  });
});
