// Acceptance Test
// Traces to: L2-024
// Description: totals never fall
import { StepModel } from './step-model';

describe('StepModel', () => {
  it('adds 140 to 200 steps in each minute of running, and never falls (AC6)', () => {
    const model = new StepModel();
    let last = { steps: 0, calories: 0 };
    for (let minute = 0; minute < 10; minute++) {
      const before = model.totals.steps;
      for (let second = 0; second < 60; second++) {
        model.advance(1, 8 + (minute * 8) / 9, 0);
        expect(model.totals.steps).toBeGreaterThanOrEqual(last.steps);
        expect(model.totals.calories).toBeGreaterThanOrEqual(last.calories);
        last = model.totals;
      }
      expect(model.totals.steps - before).toBeGreaterThanOrEqual(140);
      expect(model.totals.steps - before).toBeLessThanOrEqual(200);
    }
    expect(Number.isInteger(last.steps) && Number.isInteger(last.calories)).toBe(true);
  });

  it('adds no step while the belt stands still', () => {
    const model = new StepModel();
    model.advance(60, 0, 0);
    expect(model.totals).toEqual({ steps: 0, calories: 0 });
  });
});
