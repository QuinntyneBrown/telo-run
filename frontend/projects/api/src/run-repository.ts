import { InjectionToken } from '@angular/core';
import type { PointRow, StoredRun } from '@telo-run/domain';
import type { SaveResult } from './local-store';

/** A removed run, kept by the caller for one undo. */
export interface RemovedRun {
  run: StoredRun;
  rows: PointRow[];
}

export interface RunRepository {
  save(run: StoredRun, rows: PointRow[]): Promise<SaveResult>;
  /** Newest first, without points. */
  summaries(): Promise<readonly StoredRun[]>;
  points(id: string): Promise<PointRow[]>;
  remove(id: string): Promise<RemovedRun | undefined>;
  restore(removed: RemovedRun): Promise<SaveResult>;
}

export const RUN_REPOSITORY = new InjectionToken<RunRepository>('RunRepository');
