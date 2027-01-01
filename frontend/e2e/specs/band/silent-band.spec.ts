// Acceptance Test
// Traces to: L2-021, L2-023
// Description: the band screen shows the battery, and helps when a connected band sends no heart rate
import { expect, test } from '../../support/test';

test('a silent band gets advice after a minute, with another try and a recording', async ({
  app,
  clock,
  page,
}) => {
  await app.band.open();
  await app.band.useSimulatedBand();
  await page.evaluate(() =>
    (
      window as unknown as { teloRunTest: { band: { loseContact: () => void } } }
    ).teloRunTest.band.loseContact(),
  );
  await clock.run({ seconds: 2 });
  await expect(page.getByText('Battery 80 %')).toBeVisible();
  const help = page.getByRole('region', { name: 'No heart rate yet' });
  await clock.run({ seconds: 50 });
  await expect(help).toBeHidden();
  await clock.run({ seconds: 10 });
  await expect(help).toContainText('FitPro2 phone app');
  await help.getByRole('button', { name: 'Record what the band sends' }).click();
  await expect(app.band.recording).toBeChecked();
  await help.getByRole('button', { name: 'Try again' }).click();
  await expect(help).toBeHidden();
  await clock.run({ seconds: 5 });
  await expect(app.band.heartRate).toContainText('bpm');
});

// Traces to: L2-020
test('the band screen shows the steps and calories the band counts', async ({
  app,
  clock,
  page,
}) => {
  await app.band.open();
  await app.band.useSimulatedBand();
  await clock.run({ seconds: 30 });
  await expect(page.getByTestId('totals')).toContainText(
    /\d+ steps today, counted by the simulated band/,
  );
});
