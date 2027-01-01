// Acceptance Test
// Traces to: L2-011, L2-043
// Description: distance is the exact sum of each speed held for its own time
import { RunTrack } from './run-track';

describe('RunTrack', () => {
  it('adds each speed for its own time (L2-011 AC1)', () => {
    const track = new RunTrack(10);
    track.setSpeed(180_000, 12);
    expect(track.distanceAt(300_000)).toBeCloseTo(900, 6);
  });

  it('uses the old speed before a change and the new one after it (L2-011 AC2)', () => {
    const track = new RunTrack(10);
    track.setSpeed(90_400, 12);
    expect(track.distanceAt(90_399)).toBeCloseTo((90.399 * 10) / 3.6, 6);
    expect(track.distanceAt(90_400)).toBeCloseTo((90.4 * 10) / 3.6, 6);
    expect(track.distanceAt(91_400)).toBeCloseTo((90.4 * 10) / 3.6 + 12 / 3.6, 6);
  });

  it('says when a distance was first reached, also after standing still', () => {
    const track = new RunTrack(9);
    track.setSpeed(60_000, 0);
    track.setSpeed(90_000, 18);
    expect(track.timeAt(0)).toBe(0);
    expect(track.timeAt(150)).toBeCloseTo(60_000, 6);
    expect(track.timeAt(160)).toBeCloseTo(92_000, 6);
  });

  it('never reaches a distance while the belt stands still', () => {
    const track = new RunTrack(9);
    track.setSpeed(60_000, 0);
    expect(track.timeAt(151)).toBeNull();
  });

  it('keeps one speed for one moment', () => {
    const track = new RunTrack(9);
    for (const speed of [10, 11, 12]) track.setSpeed(0, speed);
    expect(track.distanceAt(3_000)).toBeCloseTo(10, 6);
  });
});
