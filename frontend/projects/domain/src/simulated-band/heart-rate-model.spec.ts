// Acceptance Test
// Traces to: L2-024
// Description: harder effort reads higher
import { HeartRateModel } from './heart-rate-model';

const after = (speedKmh: number, incline: number, seconds = 180): number => {
  const model = new HeartRateModel();
  for (let second = 0; second < seconds; second++) model.advance(1, speedKmh, incline);
  return model.bpm;
};

describe('HeartRateModel', () => {
  it('has a higher heart rate for each harder effort, and none above 195 (AC4)', () => {
    const speeds = [5, 8, 10, 12, 16, 25];
    const inclines = [0, 5, 15];
    for (const incline of inclines) {
      const rates = speeds.map((speed) => after(speed, incline));
      for (const [index, rate] of rates.entries()) {
        expect(rate).toBeGreaterThan(rates[index - 1] ?? 0);
        expect(rate).toBeLessThan(195);
      }
    }
    for (const speed of speeds) expect(after(speed, 5)).toBeGreaterThan(after(speed, 0));
    for (const speed of speeds) expect(after(speed, 15)).toBeGreaterThan(after(speed, 5));
  });

  it('gives the same value whether time comes in one step or many, once it has settled', () => {
    const model = new HeartRateModel();
    model.advance(3600, 10, 0);
    expect(model.bpm).toBeCloseTo(after(10, 0, 3600), 6);
  });
});
