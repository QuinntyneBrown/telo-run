// Acceptance Test
// Traces to: L2-083, L2-084, L2-085
// Description: data goes out and comes back the same, a failed import changes nothing, delete leaves nothing
import { STORE_AREAS, type LocalStore } from '@telo-run/api';
import { exportTexts, readExport, type ExportData, type StoredRun } from '@telo-run/domain';
import {
  DeviceRepository,
  ProfileRepository,
  WeightRepository,
} from '../repositories/repositories';
import { RunRepositoryOnStore } from '../repositories/run-repository';
import { MemoryStore } from '../storage/memory-store';
import { DataEraser, DataTransfer } from './data-transfer';

const run = (id: string, startedAt: string): StoredRun => ({
  id,
  startedAt,
  distanceM: 100,
  runningMs: 36_000,
  sources: { speed: ['entered'], heartRate: [] },
});

async function filled(): Promise<LocalStore> {
  const store = new MemoryStore();
  await new ProfileRepository(store).save({
    heightCm: 170,
    birthYear: 1990,
    sex: null,
    goalKg: null,
  });
  await new WeightRepository(store).save({ date: '2026-12-01', kg: 70 });
  await new DeviceRepository(store).remember({ id: 'secret', name: 'Band', kind: 'band' });
  const runs = new RunRepositoryOnStore(store);
  await runs.save(run('old', '2026-12-01T08:00:00.000Z'), [[0, 0, 1000, 0, null, 'none']]);
  await runs.save(run('new', '2026-12-02T08:00:00.000Z'), []);
  return store;
}

const through = (data: ExportData) => {
  const files = exportTexts(data, { exportedAt: '2026-12-31T00:00:00.000Z', exportId: 'x' });
  const read = readExport(files.map((file) => file.text));
  if (read.kind !== 'ok') throw new Error(read.detail);
  return { files, data: read.data };
};

describe('run repository', () => {
  it('lists newest first, and removes a run with its points so that it can be restored', async () => {
    const runs = new RunRepositoryOnStore(await filled());
    expect((await runs.summaries()).map((item) => item.id)).toEqual(['new', 'old']);
    const removed = await runs.remove('old');
    expect(await runs.points('old')).toEqual([]);
    expect(await runs.summaries()).toHaveLength(1);
    await runs.restore(removed!);
    expect(await runs.points('old')).toHaveLength(1);
  });
});

describe('DataTransfer', () => {
  it('fills an empty app with the same data, without devices', async () => {
    const first = await new DataTransfer(await filled()).gather();
    const { files, data } = through(first);
    expect(files[0]?.text).not.toContain('secret');
    const empty = new MemoryStore();
    const transfer = new DataTransfer(empty);
    expect(await transfer.replace(data)).toEqual({ kind: 'saved' });
    expect(await transfer.gather()).toEqual(first);
  });

  it('merges without duplicates, keeping the chosen weight', async () => {
    const store = await filled();
    const transfer = new DataTransfer(store);
    const file = await transfer.gather();
    file.weights = [{ date: '2026-12-01', kg: 65 }];
    file.runs = [...file.runs, { ...run('third', '2026-12-03T08:00:00.000Z'), rows: [] }];
    await transfer.merge(file, 'mine');
    expect((await transfer.gather()).runs).toHaveLength(3);
    expect((await transfer.gather()).weights).toEqual([{ date: '2026-12-01', kg: 70 }]);
    await transfer.merge(file, 'file');
    expect((await transfer.gather()).weights).toEqual([{ date: '2026-12-01', kg: 65 }]);
  });

  it('leaves the data as it was when the write fails', async () => {
    const store = await filled();
    const before = await new DataTransfer(store).gather();
    const full: LocalStore = {
      status: store.status,
      read: store.read.bind(store),
      list: store.list.bind(store),
      transact: async () => ({ kind: 'full' }),
    };
    expect(await new DataTransfer(full).replace({ ...before, runs: [] })).toEqual({ kind: 'full' });
    expect(await new DataTransfer(store).gather()).toEqual(before);
  });
});

describe('DataEraser', () => {
  it('leaves nothing in any area', async () => {
    const store = await filled();
    expect(await new DataEraser(store).erase()).toEqual({ kind: 'done' });
    for (const area of STORE_AREAS) expect(await store.list(area)).toEqual([]);
  });

  it('says what is left when it fails', async () => {
    const store = await filled();
    const broken: LocalStore = {
      status: store.status,
      read: store.read.bind(store),
      list: store.list.bind(store),
      transact: async () => ({ kind: 'failed', reason: 'x' }),
    };
    const result = await new DataEraser(broken).erase();
    expect(result).toEqual({ kind: 'partly', left: expect.arrayContaining(['profile', 'runs']) });
  });
});
