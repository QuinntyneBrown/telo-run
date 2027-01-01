import type { RunPoint } from './recorded-run';

/** The running time of each stretch of `everyM`, and of a last shorter one of at least 10 m (L2-048). */
export function splits(
  points: readonly RunPoint[],
  everyM: number,
): readonly { metres: number; ms: number }[] {
  const found: { metres: number; ms: number }[] = [];
  let from = { ms: 0, metres: 0 };
  let startedMs = 0;
  for (const to of points) {
    // Half a metre allows for the rounding of a recorded distance.
    while (to.metres >= (found.length + 1) * everyM - 0.5) {
      const mark = (found.length + 1) * everyM;
      const share = Math.min((mark - from.metres) / (to.metres - from.metres || 1), 1);
      const ms = from.ms + (to.ms - from.ms) * share;
      found.push({ metres: everyM, ms: Math.round(ms - startedMs) });
      startedMs = ms;
    }
    from = to;
  }
  const rest = from.metres - found.length * everyM;
  if (rest >= 10) found.push({ metres: rest, ms: Math.round(from.ms - startedMs) });
  return found;
}
