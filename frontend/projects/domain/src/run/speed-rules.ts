const LOWEST_KMH = 0.5;
const HIGHEST_KMH = 25;
const HIGHEST_INCLINE = 15;

/** Speeds are kept to hundredths of a km/h, so that steps of 0.1 never drift. */
export function limitSpeed(speedKmh: number): number {
  const rounded = Math.round(speedKmh * 100) / 100;
  if (!(rounded >= LOWEST_KMH)) return 0;
  return Math.min(rounded, HIGHEST_KMH);
}

/** A step up from 0 goes to the lowest speed. A step below the lowest goes to 0. */
export function stepSpeed(speedKmh: number, step: number): number {
  return speedKmh === 0 && step > 0 ? LOWEST_KMH : limitSpeed(speedKmh + step);
}

export function stepIncline(percent: number, step: number): number {
  return Math.min(Math.max(Math.round((percent + step) * 2) / 2, 0), HIGHEST_INCLINE);
}

/** Seconds for a kilometre, or none when the belt stands still. */
export function paceSeconds(speedKmh: number): number | null {
  return speedKmh > 0 ? 3600 / speedKmh : null;
}
