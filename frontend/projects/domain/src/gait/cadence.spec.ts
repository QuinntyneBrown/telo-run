// Acceptance Test
// Traces to: L2-024
// Description: steps a minute by speed and height
import { cadenceFor } from './cadence';

describe('cadenceFor', () => {
  it('reads the table, with straight lines between', () => {
    expect([3, 5, 6.5, 8, 10, 16, 25].map((kmh) => cadenceFor(kmh))).toEqual([
      95, 112, 126, 150, 162, 182, 205,
    ]);
    expect(cadenceFor(9)).toBeCloseTo(156, 9);
    expect(cadenceFor(1)).toBe(95);
    expect(cadenceFor(0)).toBe(0);
  });

  it('is higher for a shorter runner, and stays between 90 and 210', () => {
    expect(cadenceFor(10, 155)).toBeCloseTo(162 * Math.sqrt(175 / 155), 9);
    expect(cadenceFor(25, 140)).toBe(210);
    expect(cadenceFor(3, 210)).toBe(90);
  });
});
