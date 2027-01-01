// Acceptance Test
// Traces to: L2-041, L2-042
// Description: a recorded run races again exactly as it was run
import { ghostRunner } from './ghost';
import { standings } from './standings';
import { RunTrack } from '../run/run-track';

const points = [
  { ms: 0, metres: 0 },
  { ms: 10_000, metres: 40 },
  { ms: 20_000, metres: 60 },
];

it('is where it was at each moment, and reaches each place when it did', () => {
  const ghost = ghostRunner('a', 'Earlier', points, 60);
  expect(ghost.plan.distanceAt(5)).toBe(20);
  expect(ghost.plan.distanceAt(15)).toBe(50);
  expect(ghost.plan.distanceAt(99)).toBe(60);
  expect(ghost.plan.timeAt(50)).toBe(15);
  expect(ghost.plan.speedAt(15)).toBe(2);
});

it('stands in the race as a ghost', () => {
  const order = standings(5, new RunTrack(7.2), [ghostRunner('a', 'Earlier', points, 60)], 60);
  expect(order[0]).toMatchObject({ kind: 'ghost', name: 'Earlier', gapMetres: 10 });
});
