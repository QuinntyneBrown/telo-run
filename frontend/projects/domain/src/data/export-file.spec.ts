// Acceptance Test
// Traces to: L2-083, L2-084
// Description: an export reads back to the same data, and a bad file is refused with its reason
import { exportTexts, planImport, readExport, type ExportData } from './export-file';

const run = (id: string) => ({
  id,
  startedAt: '2026-12-30T09:00:00.000Z',
  distanceM: 5000,
  runningMs: 1_800_000,
  sources: { speed: ['entered'], heartRate: ['simulated'] },
  rows: [
    [0, 0, 1000, 0, null, 'none'],
    [1000, 2778, 1000, 0, 142, 'simulated'],
  ] as ExportData['runs'][number]['rows'],
});

const data: ExportData = {
  profile: { heightCm: 175, birthYear: null, sex: null, goalKg: 68 },
  weights: [{ date: '2026-12-01', kg: 70.3 }],
  runs: [run('a'), run('b'), run('c')],
  playlist: [{ id: 'p', videoId: 'xfgZRgPkoME', name: '<b>mix</b>', unavailable: false }],
  settings: {
    units: 'imperial',
    music: 'audio',
    repeat: 'one',
    youtubeAccepted: '2026-12-01',
    motion: 'device',
    courseView: 'live',
    stride: { walkCm: 78, runCm: 110 },
    quality: 'medium',
    theme: 'dark',
    shortcuts: false,
    hideWeight: true,
  },
};

const stamp = { exportedAt: '2026-12-31T10:00:00.000Z', exportId: 'e1' };
const ok = (texts: string[]) => {
  const result = readExport(texts);
  if (result.kind !== 'ok') throw new Error(result.detail);
  return result;
};

describe('export file', () => {
  it('is one dated file with the format, version and units in the names', () => {
    const [file, ...rest] = exportTexts(data, stamp);
    expect(rest).toEqual([]);
    expect(file?.name).toBe('telo-run-2026-12-31.json');
    const json = JSON.parse(file!.text);
    expect(json).toMatchObject({ format: 'telo-run', version: 1, part: 1, parts: 1 });
    expect(json.runs[0].points.fields).toContain('distanceMm');
    expect(file!.text).not.toMatch(/devices|diagnostic/);
  });

  it('reads back to the same data, with markup kept as plain text', () => {
    const result = ok(exportTexts(data, stamp).map((file) => file.text));
    expect(result.data).toEqual(data);
    expect(result.counts).toEqual({ runs: 3, weights: 1 });
  });

  it('splits into numbered parts that are accepted only together', () => {
    const files = exportTexts(data, stamp, 400);
    expect(files.length).toBeGreaterThan(1);
    expect(files[0]?.name).toBe(`telo-run-2026-12-31-1-of-${files.length}.json`);
    expect(ok(files.map((file) => file.text).reverse()).data.runs).toHaveLength(3);
    expect(readExport([files[0]!.text])).toMatchObject({ kind: 'refused', reason: 'partMissing' });
  });

  it.each([
    ['nonsense', 'damaged'],
    ['{"format":"other","version":1}', 'notTeloRun'],
    ['{"format":"telo-run","version":2}', 'tooNew'],
    ['{"format":"telo-run","version":1}', 'damaged'],
  ])('refuses %s', (text, reason) => {
    expect(readExport([text])).toMatchObject({ kind: 'refused', reason });
  });

  it('names the place of a value out of range', () => {
    const bad = { ...data, runs: [run('a'), { ...run('b'), distanceM: -1 }] };
    expect(readExport([exportTexts(bad, stamp)[0]!.text])).toEqual({
      kind: 'refused',
      reason: 'outOfRange',
      detail: 'Run 2 is not a run this app can read.',
    });
  });

  it('plans a merge without duplicates and lists the weights to choose', () => {
    const plan = planImport(
      { runIds: ['a'], weights: [{ date: '2026-12-01', kg: 71 }], playlist: data.playlist },
      data,
    );
    expect(plan.newRuns.map((item) => item.id)).toEqual(['b', 'c']);
    expect(plan.clashingDates).toEqual(['2026-12-01']);
    expect(plan.newEntries).toEqual([]);
  });
});
