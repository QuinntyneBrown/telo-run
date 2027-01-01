import { bestStretch, type RunPoint } from './recorded-run';

/** The distances that have a best effort (L2-080). */
export const EFFORT_DISTANCES = [
  { name: '1 km', metres: 1000 },
  { name: '1 mile', metres: 1609.344 },
  { name: '5 km', metres: 5000 },
  { name: '10 km', metres: 10_000 },
  { name: 'Half marathon', metres: 21_097.5 },
] as const;

/** The distances this run did faster than every earlier run, each with the time it beat (L2-048). */
export function newBests(
  run: readonly RunPoint[],
  earlier: readonly (readonly RunPoint[])[],
): readonly { name: string; ms: number; beforeMs: number }[] {
  return EFFORT_DISTANCES.flatMap(({ name, metres }) => {
    const mine = bestStretch(run, metres)?.ms;
    const before = Math.min(
      ...earlier.map((points) => bestStretch(points, metres)?.ms ?? Number.POSITIVE_INFINITY),
    );
    return mine !== undefined && before !== Number.POSITIVE_INFINITY && mine < before - 100
      ? [{ name, ms: mine, beforeMs: before }]
      : [];
  });
}
