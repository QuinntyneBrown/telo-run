/** One point of a recording: running time, with pauses left out, and distance. */
export interface RunPoint {
  ms: number;
  metres: number;
}

type Points = readonly RunPoint[];

/** The index of the last point at or before a running time. */
function indexAt(points: Points, ms: number): number {
  let low = 0;
  let high = points.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if ((points[middle] as RunPoint).ms <= ms) low = middle;
    else high = middle - 1;
  }
  return low;
}

const between = (from: number, to: number, share: number): number => from + (to - from) * share;

/** Where a ghost is: its recorded distance, read between points by straight line (L2-042). */
export function ghostAt(points: Points, ms: number): { metres: number; ended: boolean } {
  const last = points.at(-1);
  if (!last) return { metres: 0, ended: true };
  if (ms >= last.ms) return { metres: last.metres, ended: ms > last.ms };
  const index = indexAt(points, ms);
  const from = points[index] as RunPoint;
  const to = points[index + 1] as RunPoint;
  const share = to.ms === from.ms ? 0 : (ms - from.ms) / (to.ms - from.ms);
  return { metres: between(from.metres, to.metres, Math.max(0, share)), ended: false };
}

/** The fastest continuous stretch of a distance, in running time, or null when the run is shorter (L2-080). */
export function bestStretch(
  points: Points,
  distanceM: number,
): { ms: number; fromMs: number } | null {
  let best: { ms: number; fromMs: number } | null = null;
  let start = 0;
  for (let end = 1; end < points.length; end++) {
    const to = points[end] as RunPoint;
    const wanted = to.metres - distanceM;
    if (wanted < 0) continue;
    while ((points[start + 1] as RunPoint).metres <= wanted) start++;
    const from = points[start] as RunPoint;
    const next = points[start + 1] as RunPoint;
    const gained = next.metres - from.metres;
    const fromMs = between(from.ms, next.ms, gained > 0 ? (wanted - from.metres) / gained : 0);
    const ms = to.ms - fromMs;
    if (!best || ms < best.ms) best = { ms, fromMs };
  }
  return best;
}

/** The points with every distance multiplied by the runner's correction. The raw points are untouched (L2-012). */
export const correctPoints = (points: Points, factor: number): RunPoint[] =>
  points.map(({ ms, metres }) => ({ ms, metres: metres * factor }));

export const correctionNeedsConfirming = (recordedM: number, typedM: number): boolean =>
  Math.abs(typedM - recordedM) > recordedM * 0.25;
