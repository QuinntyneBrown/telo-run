import {
  createField,
  ghostRunner,
  type FieldRunner,
  type PointRow,
  type RunPoint,
  type StoredRun,
} from '@telo-run/domain';
import type { RunPlan } from './run-starter';

/** A run chosen to race, with its recording. */
export interface GhostChoice {
  id: string;
  name: string;
  points: RunPoint[];
}

export const runPoints = (rows: readonly PointRow[]): RunPoint[] =>
  rows.map(([ms, millimetres]) => ({ ms, metres: millimetres / 1000 }));

export const ghostChoice = (run: StoredRun, points: RunPoint[]): GhostChoice => ({
  id: run.id,
  name: `You, ${new Date(run.startedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`,
  points,
});

/** Everyone the plan puts on the course beside the runner. */
export const planField = (plan: RunPlan): FieldRunner[] => [
  ...(plan.alone ? [] : createField(plan.distanceM, plan, plan.seed)),
  ...(plan.ghosts ?? []).map(({ id, name, points }) =>
    ghostRunner(id, name, points, plan.distanceM),
  ),
];
