// Acceptance Test
// Traces to: L2-010, L2-013, L2-026
// Description: steps and limits of the hand-set speed and incline, and pace from speed
import { limitSpeed, paceSeconds, stepIncline, stepSpeed } from './speed-rules';

describe('the hand-set speed', () => {
  it('is limited to 0 and 0.5 to 25.0 km/h and never wraps (L2-010 AC5)', () => {
    expect(stepSpeed(0.5, -0.1)).toBe(0);
    expect(stepSpeed(0, 0.1)).toBe(0.5);
    expect(stepSpeed(0, -0.5)).toBe(0);
    expect(stepSpeed(24.9, 0.1)).toBe(25);
    expect(stepSpeed(25, 0.5)).toBe(25);
    expect(limitSpeed(99)).toBe(25);
    expect(limitSpeed(-3)).toBe(0);
    expect(limitSpeed(Number.NaN)).toBe(0);
  });

  it('adds steps without drift', () => {
    let speed = 5;
    for (let step = 0; step < 50; step++) speed = stepSpeed(speed, 0.1);
    expect(speed).toBe(10);
  });

  it('gives the pace, and none at 0 (L2-026 AC4)', () => {
    expect(paceSeconds(10)).toBe(360);
    expect(paceSeconds(0)).toBeNull();
  });
});

describe('the hand-set incline', () => {
  it('goes from 0 to 15 % in steps of 0.5 (L2-013 AC1)', () => {
    let incline = 0;
    for (let step = 0; step < 31; step++) incline = stepIncline(incline, 0.5);
    expect(incline).toBe(15);
    expect(stepIncline(incline, -0.5)).toBe(14.5);
    expect(stepIncline(0, -0.5)).toBe(0);
  });
});
