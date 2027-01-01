// Acceptance Test
// Traces to: L2-048
// Description: the time of each full kilometre or mile, and of what is left over
import { splits } from './splits';

it('times each full unit and the rest', () => {
  const points = [
    { ms: 0, metres: 0 },
    { ms: 300_000, metres: 1000 },
    { ms: 660_000, metres: 2000 },
    { ms: 810_000, metres: 2500 },
  ];
  expect(splits(points, 1000)).toEqual([
    { metres: 1000, ms: 300_000 },
    { metres: 1000, ms: 360_000 },
    { metres: 500, ms: 150_000 },
  ]);
  expect(splits([{ ms: 0, metres: 0 }], 1000)).toEqual([]);
});
