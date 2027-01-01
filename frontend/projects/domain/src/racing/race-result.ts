import type { RunSnapshot } from '../run/run-engine';
import type { FieldRunner } from './create-field';
import type { Standing } from './standings';

export interface ResultRow {
  place: number;
  id: string;
  name: string;
  kind: Standing['kind'];
  seconds: number;
  /** True for a runner still on the course. Their time is read from their pace plan. */
  projected: boolean;
}

/** Everyone's time in a finished race, in order. A race that was not finished has no result. */
export function raceResult(
  finish: RunSnapshot,
  field: readonly FieldRunner[],
  distanceM: number,
): readonly ResultRow[] {
  if (finish.state !== 'finished') return [];
  return finish.standings
    .map(({ id, name, kind, finishedAt }) => ({
      id,
      name,
      kind,
      seconds:
        finishedAt ?? field.find((runner) => runner.id === id)?.plan.timeAt(distanceM) ?? Infinity,
      projected: finishedAt === null,
    }))
    .sort((a, b) => a.seconds - b.seconds)
    .map((row, index) => ({ place: index + 1, ...row }));
}
