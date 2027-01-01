// Acceptance Test
// Traces to: L2-030
// Description: calories a minute from a real heart rate (Keytel and others, 2005)
import { heartRateRate } from './heart-rate-rate';

describe('Keytel equations', () => {
  it('gives 14.70 and 9.75 kcal a minute at 150 bpm, 70 kg and 40 years (AC1)', () => {
    expect(Math.abs(heartRateRate(150, 70, 40, 'male') - 14.7)).toBeLessThan(0.01);
    expect(Math.abs(heartRateRate(150, 70, 40, 'female') - 9.75)).toBeLessThan(0.01);
  });

  it('counts a result below 0 as 0 (AC5)', () => {
    expect((-20.4022 + 0.4472 * 90 - 0.1263 * 200 + 0.074 * 40) / 4.184).toBeCloseTo(-0.59, 2);
    expect(heartRateRate(90, 200, 40, 'female')).toBe(0);
  });
});
