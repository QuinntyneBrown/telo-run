/** The 5 km time of each level, in seconds. */
export const levels = {
  walk: 3600,
  easy: 2700,
  steady: 2100,
  brisk: 1680,
  fast: 1320,
  elite: 960,
} as const;
export type Level = keyof typeof levels;
export type FieldSize = 3 | 5 | 7 | 11;

const SPREAD = 0.12;

/** A time over one distance, turned into a time over another by Riegel's formula. */
export function scaleTime(seconds: number, fromM: number, toM: number): number {
  return seconds * (toM / fromM) ** 1.06;
}

/** Target times in even steps, from 12 % faster to 12 % slower than the level. The middle runner holds it exactly. */
export function fieldTargets(
  level: Level,
  size: FieldSize,
  distanceM: number,
  /** Takes the level's place, for "around my pace". */
  own5kSeconds?: number,
): number[] {
  const middle = scaleTime(own5kSeconds ?? levels[level], 5000, distanceM);
  return Array.from(
    { length: size },
    (_, index) => middle * (1 - SPREAD + (2 * SPREAD * index) / (size - 1)),
  );
}
