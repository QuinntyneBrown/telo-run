// Acceptance Test
// Traces to: L2-079, L2-081
// Description: stored runs show as charts with a sentence and a table, totals added and pace not averaged twice
import { expect, test } from '../../support/test';

const run = (id: string, distanceM: number, runningMs: number) => ({
  id,
  startedAt: new Date().toISOString(),
  distanceM,
  runningMs,
  sources: { speed: ['entered'], heartRate: [] },
  points: { rows: [] },
});

const file = JSON.stringify({
  format: 'telo-run',
  version: 1,
  exportedAt: '2026-12-31T10:00:00.000Z',
  exportId: 'e',
  part: 1,
  parts: 1,
  profile: null,
  weights: [],
  playlist: [],
  settings: {},
  runs: [run('a', 5000, 1_800_000), run('b', 10_000, 3_000_000)],
});

test('without runs it says what will appear', async ({ app }) => {
  await app.progress.open();
  await expect(app.progress.heading).toBeVisible();
  await expect(app.progress.empty).toBeVisible();
});

test('two runs of one day are summed, and pace is time over distance', async ({ app }) => {
  await app.data.open();
  await app.data.choose(file);
  await app.data.replaceEverything();
  await expect(app.data.status).toHaveText('Imported.');
  await app.progress.open();
  await expect(app.progress.section('Distance')).toContainText('one value, 15.00 km');
  await expect(app.progress.section('Time')).toContainText('one value, 1:20:00');
  await expect(app.progress.section('Average pace')).toContainText('one value, 5:20 /km');
  await expect(app.progress.section('Average pace')).toContainText('Faster is higher');
  await expect(app.progress.section('Average heart rate')).toContainText('nothing in this range');
  await app.progress.showTable('Distance');
  await expect(app.progress.rows('Distance').filter({ hasText: '15.00 km' })).toHaveCount(1);
  await app.progress.choose('Year');
  await expect(app.progress.section('Distance')).toContainText('one value, 15.00 km');
});
