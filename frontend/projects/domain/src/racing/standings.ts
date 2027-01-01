import type { RunTrack } from '../run/run-track';
import type { PacePlan } from './pace-plan';

/** Somebody the runner races. */
export interface Rival {
  id: string;
  name: string;
  plan: PacePlan;
  ghost?: boolean;
}

export interface Standing {
  place: number;
  id: string;
  name: string;
  kind: 'you' | 'simulated' | 'ghost';
  /**
   * For a runner ahead: how long ago they passed the place where you are. For one behind: how long ago you passed the
   * place where they are. Null for you, and in the first second.
   */
  gapSeconds: number | null;
  /** Above 0 for a runner ahead. */
  gapMetres: number;
  /** Race time at the finish, once it is reached. */
  finishedAt: number | null;
}

/** Everyone in order: first those who finished, by time, then the rest by distance. */
export function standings(
  seconds: number,
  you: RunTrack,
  rivals: readonly Rival[],
  goal: number | null,
): readonly Standing[] {
  const finish = (time: number | null) => (time !== null && time <= seconds ? time : null);
  const within = (metres: number) => (goal === null ? metres : Math.min(metres, goal));
  const yourMs = goal === null ? null : you.timeAt(goal);
  const yourMetres = within(you.distanceAt(seconds * 1000));

  const rows = rivals.map(({ id, name, plan, ghost }) => {
    const metres = within(plan.distanceAt(seconds));
    const passedMs = metres < yourMetres ? you.timeAt(metres) : plan.timeAt(yourMetres) * 1000;
    return {
      id,
      name,
      kind: (ghost ? 'ghost' : 'simulated') as Standing['kind'],
      gapSeconds: seconds < 1 || passedMs === null ? null : seconds - passedMs / 1000,
      gapMetres: metres - yourMetres,
      finishedAt: goal === null ? null : finish(plan.timeAt(goal)),
    };
  });
  // First, so that you lead a tie.
  rows.unshift({
    id: 'you',
    name: 'You',
    kind: 'you',
    gapSeconds: null,
    gapMetres: 0,
    finishedAt: finish(yourMs === null ? null : yourMs / 1000),
  });

  return rows
    .sort(
      (a, b) =>
        (a.finishedAt ?? Number.MAX_VALUE) - (b.finishedAt ?? Number.MAX_VALUE) ||
        b.gapMetres - a.gapMetres,
    )
    .map((row, index) => ({ place: index + 1, ...row }));
}
