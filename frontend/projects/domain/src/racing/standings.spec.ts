// Acceptance Test
// Traces to: L2-043, L2-047
// Description: places and gaps, read from the times at which each runner passed a place
import { RunTrack } from '../run/run-track';
import type { PacePlan } from './pace-plan';
import { standings, type Rival } from './standings';

const steady = (kmh: number): PacePlan => ({
  style: 'even',
  redraws: 0,
  fellBack: false,
  distanceAt: (seconds) => (seconds * kmh) / 3.6,
  speedAt: () => kmh / 3.6,
  timeAt: (metres) => (metres * 3.6) / kmh,
});
const rival = (name: string, kmh: number): Rival => ({ id: name, name, plan: steady(kmh) });
const field = [rival('Behind', 9), rival('Ahead', 12)];

describe('standings', () => {
  it('sorts by distance and gives both kinds of gap in time (L2-043 AC3)', () => {
    const list = standings(60, new RunTrack(10), field, 5000);
    expect(list.map(({ place, name }) => `${place} ${name}`)).toEqual([
      '1 Ahead',
      '2 You',
      '3 Behind',
    ]);
    expect(list[0]?.gapSeconds).toBeCloseTo(10, 6);
    expect(list[1]?.gapSeconds).toBeNull();
    expect(list[2]?.gapSeconds).toBeCloseTo(6, 1);
    expect(list[0]?.gapMetres).toBeCloseTo((2 * 60) / 3.6, 6);
    expect(list[2]?.gapMetres).toBeCloseTo((-1 * 60) / 3.6, 6);
  });

  it('makes no jump when the runner changes speed (L2-043 AC3)', () => {
    const track = new RunTrack(10);
    track.setSpeed(60_000, 20);
    expect(standings(60, track, field, 5000)[0]?.gapSeconds).toBeCloseTo(10, 6);
    expect(standings(60.1, track, field, 5000)[0]?.gapSeconds).toBeCloseTo(10, 0);
  });

  it('has no gap in the first second', () => {
    const list = standings(0.5, new RunTrack(10), field, 5000);
    expect(list.map(({ gapSeconds }) => gapSeconds)).toEqual([null, null, null]);
  });

  it('sorts runners who finished by their time, and keeps those times', () => {
    const list = standings(1000, new RunTrack(20), [rival('Second', 19), rival('First', 21)], 5000);
    expect(list.map(({ name }) => name)).toEqual(['First', 'You', 'Second']);
    expect(list.map(({ finishedAt }) => Math.round(finishedAt ?? 0))).toEqual([857, 900, 947]);
  });

  it('has no gap behind a belt that never moved', () => {
    expect(standings(60, new RunTrack(0), field, null)[0]?.gapSeconds).toBeCloseTo(60, 6);
  });
});
