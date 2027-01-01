// Acceptance Test
// Traces to: L2-014, L2-022, L2-024, L2-025
// Description: the simulated band connects, streams, drops out and comes back, and is always labelled
import { expect, test } from '../../support/test';

test('a run without a band has no heart rate', async ({ app, clock }) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1 });
  await expect(app.run.heartRate).toHaveText(/^—\s*Not connected$/);
});

test('the runner chooses the simulated band, and every value says so', async ({ app, clock }) => {
  await app.home.open();
  await app.home.goToBand();
  await expect(app.band.heading).toBeVisible();
  await expect(app.band.state).toHaveText('Band not connected');
  await expect(app.band.trying).toBeVisible();
  await app.band.useSimulatedBand();
  await expect(app.band.state).toHaveText('Connecting');
  await clock.run({ seconds: 1 });
  await expect(app.band.state).toHaveText('Simulated band connected');
  await clock.run({ seconds: 1 });
  await expect(app.band.heartRate).toHaveText(/^62 bpm\s*Simulated$/);
  await app.band.goHome();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 3, seconds: 5 });
  await expect(app.run.heartRate).toHaveText(/^1[2-6]\d\s*Simulated$/);
});

test('a dropped band leaves the run alone, and comes back', async ({ app, clock, band }) => {
  await app.band.open();
  await app.band.useSimulatedBand();
  await clock.run({ seconds: 2 });
  await app.band.goHome();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 1, seconds: 5 });
  await band.dropOut();
  await clock.run({ minutes: 1 });
  await expect(app.run.heartRate).toHaveText(/^—\s*Signal lost$/);
  await expect(app.run.distanceLeft).toHaveText('4.67');
  await band.reconnect();
  await clock.run({ seconds: 1 });
  await expect(app.run.heartRate).toHaveText(/^\d+\s*Simulated$/);
});

test('disconnecting ends the values', async ({ app, clock }) => {
  await app.band.open();
  await app.band.useSimulatedBand();
  await clock.run({ seconds: 3 });
  await expect(app.band.heartRate).toBeVisible();
  await app.band.disconnect();
  await expect(app.band.state).toHaveText('Band not connected');
  await expect(app.band.heartRate).toBeHidden();
});
