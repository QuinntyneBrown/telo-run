import type { StoredRun } from '../data/records';

/** The run with the console's distance. What was recorded is kept, so that it can come back (L2-012). */
export function correctRun(run: StoredRun, shownM: number): StoredRun {
  const recordedM = run.recordedM ?? run.distanceM;
  return { ...run, distanceM: shownM, recordedM, correction: shownM / recordedM };
}

export function undoCorrection(run: StoredRun): StoredRun {
  const restored = { ...run, distanceM: run.recordedM ?? run.distanceM };
  delete restored.recordedM;
  delete restored.correction;
  return restored;
}
