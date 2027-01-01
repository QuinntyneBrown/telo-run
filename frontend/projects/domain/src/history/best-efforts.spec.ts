// Acceptance Test
// Traces to: L2-048, L2-080
// Description: a new best is named with the one it beats, and a first effort is not called a new one
import { newBests } from './best-efforts';

const steady = (metres: number, ms: number) => [
  { ms: 0, metres: 0 },
  { ms, metres },
];

it('names each distance done faster than ever before', () => {
  const earlier = [steady(2000, 800_000), steady(1000, 390_000)];
  expect(newBests(steady(2000, 720_000), earlier)).toEqual([
    { name: '1 km', ms: 360_000, beforeMs: 390_000 },
    { name: '1 mile', ms: expect.closeTo(579_363.84, 1), beforeMs: expect.closeTo(643_737.6, 1) },
  ]);
  expect(newBests(steady(2000, 720_000), [])).toEqual([]);
  expect(newBests(steady(1000, 500_000), earlier)).toEqual([]);
});
