// Acceptance Test
// Traces to: L2-115
// Description: the steps a band counts move the runner: how fast, how far, and standing still
import { StepTracker } from './step-tracker';

const stride = { walkCm: 75, runCm: 105 };

/** A band that reports its count every few seconds, as the owner's does. */
function walk(tracker: StepTracker, from: number, seconds: number, aMinute: number, start = 1000) {
  const gaps = [4, 2, 7, 3, 5];
  let at = from;
  let steps = start;
  for (let index = 0; at < from + seconds; index++) {
    at += gaps[index % gaps.length] ?? 4;
    steps = start + Math.floor(((at - from) * aMinute) / 60);
    tracker.add(at * 1000, steps);
  }
  return { at, steps };
}

describe('StepTracker', () => {
  it('has no speed before the runner takes a step', () => {
    const tracker = new StepTracker(stride);
    tracker.add(0, 1000);
    tracker.add(4000, 1000);
    expect(tracker.speedKmh(4000)).toBe(0);
    expect(tracker.metres).toBe(0);
  });

  it('gives the speed of a steady walk, and the distance of every step', () => {
    const tracker = new StepTracker(stride);
    tracker.add(0, 1000);
    const { at, steps } = walk(tracker, 0, 120, 120);
    // 120 steps of 0.75 m a minute are 5.4 km/h.
    expect(tracker.speedKmh(at * 1000)).toBeGreaterThan(5.1);
    expect(tracker.speedKmh(at * 1000)).toBeLessThan(5.7);
    expect(tracker.metres).toBeCloseTo((steps - 1000) * 0.75, 5);
  });

  it('uses the longer stride when running', () => {
    const tracker = new StepTracker(stride);
    tracker.add(0, 1000);
    const { at } = walk(tracker, 0, 120, 165);
    // 165 steps of 1.05 m a minute are 10.4 km/h.
    expect(tracker.speedKmh(at * 1000)).toBeGreaterThan(9.9);
    expect(tracker.speedKmh(at * 1000)).toBeLessThan(10.9);
  });

  it('moves off with the first steps after standing', () => {
    const tracker = new StepTracker(stride);
    tracker.add(0, 1000);
    tracker.add(60_000, 1000);
    tracker.add(64_000, 1007);
    expect(tracker.speedKmh(64_000)).toBeGreaterThan(4);
  });

  it('slows when the steps slow', () => {
    const tracker = new StepTracker(stride);
    tracker.add(0, 1000);
    const fast = walk(tracker, 0, 60, 130);
    const before = tracker.speedKmh(fast.at * 1000);
    const slow = walk(tracker, fast.at, 30, 90, fast.steps);
    expect(tracker.speedKmh(slow.at * 1000)).toBeLessThan(before * 0.8);
  });

  it('stands still 12 seconds after the last step', () => {
    const tracker = new StepTracker(stride);
    tracker.add(0, 1000);
    const { at, steps } = walk(tracker, 0, 60, 120);
    expect(tracker.speedKmh(at * 1000 + 11_000)).toBeGreaterThan(4);
    tracker.add(at * 1000 + 8000, steps);
    expect(tracker.speedKmh(at * 1000 + 12_000)).toBe(0);
  });

  it('counts on when the band starts again from nothing at midnight', () => {
    const tracker = new StepTracker(stride);
    tracker.add(0, 9000);
    tracker.add(4000, 9008);
    tracker.add(8000, 2);
    tracker.add(12_000, 10);
    expect(tracker.metres).toBeCloseTo(16 * 0.75, 5);
  });

  it('never believes more steps than legs can take', () => {
    const tracker = new StepTracker(stride);
    tracker.add(0, 1000);
    tracker.add(4000, 9000);
    expect(tracker.metres).toBe(0);
  });
});
