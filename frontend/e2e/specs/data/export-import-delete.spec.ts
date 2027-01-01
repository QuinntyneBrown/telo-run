// Acceptance Test
// Traces to: L2-083, L2-084, L2-085
// Description: the runner exports a file, imports one after seeing what it holds, and deletes everything
import { expect, test } from '../../support/test';

const file = JSON.stringify({
  format: 'telo-run',
  version: 1,
  exportedAt: '2026-12-31T10:00:00.000Z',
  exportId: 'e',
  part: 1,
  parts: 1,
  profile: null,
  weights: [{ date: '2026-12-01', kg: 70.3 }],
  playlist: [],
  settings: {},
  runs: [],
});

test('export warns, and gives one dated JSON file', async ({ app }) => {
  await app.data.open();
  await expect(app.data.heading).toBeVisible();
  await expect(app.data.warning).toBeVisible();
  const exported = await app.data.export();
  expect(exported.name).toMatch(/^telo-run-\d{4}-\d{2}-\d{2}\.json$/);
  expect(JSON.parse(exported.text)).toMatchObject({ format: 'telo-run', version: 1 });
});

test('an import shows what the file holds before anything changes', async ({ app }) => {
  await app.data.open();
  await app.data.choose(file);
  await expect(app.data.found).toContainText('0 runs and 1 weight');
  expect(JSON.parse((await app.data.export()).text).weights).toEqual([]);
  await app.data.addToWhatIsHere();
  await expect(app.data.status).toHaveText('Imported.');
  expect(JSON.parse((await app.data.export()).text).weights).toHaveLength(1);
});

test('a file that is not an export changes nothing', async ({ app }) => {
  await app.data.open();
  await app.data.choose('{"format":"other"}');
  await expect(app.data.problem).toHaveText('This is not a Telo Run export. Nothing was changed.');
});

test('deleting needs a second, deliberate step and leaves nothing', async ({ app }) => {
  await app.data.open();
  await app.data.choose(file);
  await app.data.replaceEverything();
  await expect(app.data.status).toHaveText('Imported.');
  await app.data.startDelete();
  await expect(app.data.deleteAll).toBeDisabled();
  await app.data.confirmUnderstood();
  await app.data.deleteAll.click();
  await expect(app.home.heading).toBeVisible();
  await app.data.open();
  expect(JSON.parse((await app.data.export()).text).weights).toEqual([]);
});
