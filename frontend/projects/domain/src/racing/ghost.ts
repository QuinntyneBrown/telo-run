import { ghostAt, type RunPoint } from '../history/recorded-run';
import type { FieldRunner } from './create-field';
import { defaultLook } from './runner-look';

/** The seconds at which a recording first reached a distance. Infinity: never. */
function secondsAt(points: readonly RunPoint[], metres: number): number {
  if (metres <= 0) return 0;
  const index = points.findIndex((point) => point.metres >= metres);
  const to = points[index];
  if (!to) return Number.POSITIVE_INFINITY;
  const from = points[index - 1] ?? { ms: 0, metres: 0 };
  const share = (metres - from.metres) / (to.metres - from.metres);
  return (from.ms + (to.ms - from.ms) * share) / 1000;
}

/** An earlier run of the runner's own, racing again exactly as it was run (L2-042). */
export function ghostRunner(
  id: string,
  name: string,
  points: readonly RunPoint[],
  goalM: number,
): FieldRunner {
  const distanceAt = (seconds: number) => ghostAt(points, Math.max(0, seconds) * 1000).metres;
  return {
    id,
    name,
    ghost: true,
    look: defaultLook,
    style: 'even',
    targetSeconds: secondsAt(points, goalM),
    plan: {
      style: 'even',
      redraws: 0,
      fellBack: false,
      distanceAt,
      // Over the second around this moment.
      speedAt: (seconds) => distanceAt(seconds + 0.5) - distanceAt(seconds - 0.5),
      timeAt: (metres) => secondsAt(points, metres),
    },
  };
}
