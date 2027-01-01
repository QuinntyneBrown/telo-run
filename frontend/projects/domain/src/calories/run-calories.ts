import type { PointRow } from '../data/records';
import { acsmRate } from './acsm';

/** The ACSM estimate for a recorded run, for a weight that was entered after it (L2-074). */
export function runCalories(rows: readonly PointRow[], kg: number): number {
  let kcal = 0;
  for (let at = 1; at < rows.length; at++) {
    const [began, , speed, incline] = rows[at - 1] as PointRow;
    const ended = (rows[at] as PointRow)[0];
    kcal += (acsmRate(speed / 100, incline / 2, kg) * (ended - began)) / 60_000;
  }
  return kcal;
}
