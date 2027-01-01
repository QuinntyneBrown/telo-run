import { scaleTime } from './levels';

interface PastRun {
  startedAt: string;
  distanceM: number;
  runningMs: number;
}

const RECENT_MS = 90 * 24 * 60 * 60 * 1000;

/** The runner's own 5 km time, which sets the middle of an "around my pace" field (L2-037). Null: no run yet. */
export function myFiveKSeconds(runs: readonly PastRun[], today: Date): number | null {
  const long = runs
    .filter((run) => run.distanceM >= 1000 && run.runningMs > 0)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const time = (run: PastRun) => scaleTime(run.runningMs / 1000, run.distanceM, 5000);
  const recent = long.filter((run) => today.getTime() - Date.parse(run.startedAt) <= RECENT_MS);
  if (recent.length) return Math.min(...recent.map(time));
  return long[0] ? time(long[0]) : null;
}
