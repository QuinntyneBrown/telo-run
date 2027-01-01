import type { LocalStore, RemovedRun, RunRepository, SaveResult } from '@telo-run/api';
import { checkRows, checkRun, type PointRow, type StoredRun } from '@telo-run/domain';

/** Runs and their points are kept apart, so that a list of runs stays quick with long histories. */
export class RunRepositoryOnStore implements RunRepository {
  constructor(private readonly store: LocalStore) {}

  save(run: StoredRun, rows: PointRow[]): Promise<SaveResult> {
    return this.store.transact(['runs', 'runPoints'], (writer) => {
      writer.put('runs', run.id, run);
      writer.put('runPoints', run.id, rows);
    });
  }

  async summaries(): Promise<readonly StoredRun[]> {
    return (await this.store.list('runs'))
      .map(checkRun)
      .filter((run) => run !== undefined)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  }

  async points(id: string): Promise<PointRow[]> {
    return checkRows(await this.store.read('runPoints', id)) ?? [];
  }

  async remove(id: string): Promise<RemovedRun | undefined> {
    const run = checkRun(await this.store.read('runs', id));
    if (!run) return undefined;
    const removed = { run, rows: await this.points(id) };
    const result = await this.store.transact(['runs', 'runPoints'], (writer) => {
      writer.remove('runs', id);
      writer.remove('runPoints', id);
    });
    return result.kind === 'saved' ? removed : undefined;
  }

  restore({ run, rows }: RemovedRun): Promise<SaveResult> {
    return this.save(run, rows);
  }
}
