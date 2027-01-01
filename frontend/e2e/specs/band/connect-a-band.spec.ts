// Acceptance Test
// Traces to: L2-005, L2-006, L2-021
// Description: the runner connects a band from one press, and is told why when that is not possible
import { fakeBluetooth } from '../../support/fake-bluetooth';
import { expect, test } from '../../support/test';

test('a chosen band connects and shows its heart rate with its name', async ({ app, page }) => {
  await fakeBluetooth(page, 'band');
  await app.band.open();
  await app.band.connectBand.click();
  await expect(app.band.state).toHaveText('Band 5 connected');
  await expect(app.band.heartRate).toHaveText(/^71 bpm\s*Band 5$/);
  await app.band.disconnect();
  await expect(app.band.state).toHaveText('Band not connected');
});

test('closing the chooser is not an error, and offers a wider search', async ({ app, page }) => {
  await fakeBluetooth(page, 'nothing');
  await app.band.open();
  await app.band.connectBand.click();
  await expect(app.band.notice).toContainText('No device was chosen.');
  await expect(app.band.searchAll).toBeVisible();
  await expect(app.band.state).toHaveText('Band not connected');
});

test('a browser without Bluetooth is explained, and the simulated band stays', async ({
  app,
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'bluetooth', { value: undefined }),
  );
  await app.band.open();
  await expect(app.band.notice).toContainText('cannot connect to Bluetooth devices');
  await expect(app.band.notice).toContainText('Chrome or Edge');
  await expect(app.band.connectBand).toBeHidden();
  await expect(app.band.trying).toBeVisible();
});

// Traces to: L2-009
test('recording is off until chosen, and saves the band bytes with a note', async ({
  app,
  page,
}) => {
  await fakeBluetooth(page, 'band');
  await app.band.open();
  await expect(app.band.recording).not.toBeChecked();
  await app.band.recording.check();
  await app.band.connectBand.click();
  await expect(app.band.heartRate).toBeVisible();
  await app.band.addNote('the band shows 72');
  const file = await app.band.saveRecording();
  expect(file).toContain('cd 00 11 15 01 0e');
  expect(file).toContain('heartRate 71 bpm');
  expect(file).toContain('note\tthe band shows 72');
});

// Traces to: L2-007
test('a connected band is offered again by name, and can be forgotten', async ({ app, page }) => {
  await fakeBluetooth(page, 'band');
  await app.band.open();
  await app.band.connectBand.click();
  await expect(app.band.state).toHaveText('Band 5 connected');
  await app.band.open();
  await page.getByRole('button', { name: 'Reconnect Band 5' }).click();
  await expect(app.band.state).toHaveText('Band 5 connected');
  await app.band.disconnect();
  await page.getByRole('button', { name: 'Forget Band 5' }).click();
  await app.band.open();
  await expect(app.band.connectBand).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reconnect Band 5' })).toBeHidden();
});
