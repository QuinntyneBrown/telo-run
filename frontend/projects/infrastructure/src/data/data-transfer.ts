import {
  STORE_AREAS,
  type LocalStore,
  type SaveResult,
  type StoreArea,
  type StoreWriter,
} from '@telo-run/api';
import { planImport, type ExportData } from '@telo-run/domain';
import {
  PlaylistRepository,
  ProfileRepository,
  SettingsRepository,
  WeightRepository,
} from '../repositories/repositories';
import { RunRepositoryOnStore } from '../repositories/run-repository';

/** What an export holds and an import replaces. Devices, recordings and the log are left alone. */
const AREAS: StoreArea[] = ['profile', 'weights', 'runs', 'runPoints', 'playlist', 'settings'];

const putRuns = (writer: StoreWriter, runs: ExportData['runs']): void => {
  for (const { rows, ...run } of runs) {
    writer.put('runs', run.id, run);
    writer.put('runPoints', run.id, rows);
  }
};

export class DataTransfer {
  constructor(private readonly store: LocalStore) {}

  async gather(): Promise<ExportData> {
    const runs = new RunRepositoryOnStore(this.store);
    const full: ExportData['runs'] = [];
    for (const run of await runs.summaries())
      full.push({ ...run, rows: await runs.points(run.id) });
    return {
      profile: (await new ProfileRepository(this.store).read()) ?? null,
      weights: (await new WeightRepository(this.store).all()).items,
      runs: full,
      playlist: await new PlaylistRepository(this.store).read(),
      settings: await new SettingsRepository(this.store).read(),
    };
  }

  /** The file's data in place of everything, in one transaction. */
  replace(data: ExportData): Promise<SaveResult> {
    return this.store.transact(AREAS, (writer) => {
      for (const area of AREAS) writer.clear(area);
      if (data.profile) writer.put('profile', 'me', data.profile);
      for (const weight of data.weights) writer.put('weights', weight.date, weight);
      putRuns(writer, data.runs);
      writer.put('playlist', 'entries', data.playlist);
      writer.put('settings', 'app', data.settings);
    });
  }

  /** Adds what is new. The profile and settings stay, and new playlist entries join the end. */
  async merge(data: ExportData, clashes: 'mine' | 'file'): Promise<SaveResult> {
    const kept = await this.gather();
    const plan = planImport({ ...kept, runIds: kept.runs.map((run) => run.id) }, data);
    const chosen =
      clashes === 'file'
        ? data.weights.filter((weight) => plan.clashingDates.includes(weight.date))
        : [];
    return this.store.transact(AREAS, (writer) => {
      for (const weight of [...plan.newWeights, ...chosen])
        writer.put('weights', weight.date, weight);
      putRuns(writer, plan.newRuns);
      writer.put('playlist', 'entries', [...kept.playlist, ...plan.newEntries]);
    });
  }
}

export type EraseResult = { kind: 'done' } | { kind: 'partly'; left: readonly StoreArea[] };

export class DataEraser {
  constructor(private readonly store: LocalStore) {}

  /** Empties every area in one transaction, and says what is left if that fails. */
  async erase(): Promise<EraseResult> {
    const result = await this.store.transact(STORE_AREAS, (writer) => {
      for (const area of STORE_AREAS) writer.clear(area);
    });
    if (result.kind === 'saved') return { kind: 'done' };
    const left: StoreArea[] = [];
    for (const area of STORE_AREAS)
      if ((await this.store.list(area).catch(() => [area])).length > 0) left.push(area);
    return { kind: 'partly', left };
  }
}
