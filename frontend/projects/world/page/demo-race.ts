// Eight runners at their own steady speeds. The seed sets who is where, so a race can be shown again.
import type { RunnerNow } from '../src/view/course-view';
import { seeded } from '../src/place/seeded';

export const PEOPLE = ['you', 'mateo', 'ingrid', 'kenji', 'amara', 'rosa', 'omar', 'finn'];
const SPEEDS = [3.2, 3.02, 3.34, 2.9, 3.1, 2.95, 3.28, 3.45];
/** Metres ahead of you and right of the path's middle when the clock shows nothing. */
const STARTS: readonly (readonly [number, number])[] = [
  [0, 0.3],
  [3.9, -0.5],
  [-8.5, -0.5],
  [30, 0.4],
  [12, 0.45],
  [18, -0.35],
  [-5, 0.6],
  [-15, 0.2],
];

export function demoRace(
  seed: number,
  start: number,
  length: number,
): (seconds: number) => RunnerNow[] {
  const next = seeded(seed);
  const runners = PEOPLE.map((person, i) => ({
    person,
    speed: SPEEDS[i]! * (seed === 1 ? 1 : 0.94 + next() * 0.12),
    ahead: STARTS[i]![0],
    lateral: STARTS[i]![1],
    beat: next() * 6.28,
  }));
  return (seconds) => {
    const now = runners.map((r) => ({
      id: r.person,
      person: r.person,
      // Nobody runs like a clock: a slow ebb of a few decimetres.
      metres: Math.min(
        start + r.ahead + r.speed * seconds + Math.sin(seconds * 0.35 + r.beat) * 0.35,
        length - 1,
      ),
      lateral: r.lateral + Math.sin(seconds * 0.21 + r.beat) * 0.06,
    }));
    // Whoever comes past makes room, always on the same side.
    for (let round = 0; round < 3; round++)
      for (let a = 0; a < now.length; a++)
        for (let b = a + 1; b < now.length; b++) {
          const close = Math.max(1 - Math.abs(now[a]!.metres - now[b]!.metres) / 3, 0);
          const side = STARTS[a]![1] >= STARTS[b]![1] ? 1 : -1;
          const gap = (now[a]!.lateral - now[b]!.lateral) * side;
          const push = (Math.max(0.68 - gap, 0) * Math.min(close * 1.6, 1) * side) / 2;
          now[a]!.lateral = Math.min(Math.max(now[a]!.lateral + push, -0.78), 0.78);
          now[b]!.lateral = Math.min(Math.max(now[b]!.lateral - push, -0.78), 0.78);
        }
    return now;
  };
}
