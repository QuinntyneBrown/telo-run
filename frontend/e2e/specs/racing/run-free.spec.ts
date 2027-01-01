// Acceptance Test
// Traces to: L2-036
// Description: a free run has no finish line, counts distance up and ends when the runner says
import { expect, test } from '../../support/test';

test('a free run counts up and ends by choice, with no race place', async ({
  app,
  clock,
  page,
}) => {
  await app.raceSetup.open();
  await app.raceSetup.choose('Free run');
  await app.raceSetup.startAt('12');
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ minutes: 6 });
  await expect(page.getByRole('heading', { name: 'Free run' })).toBeVisible();
  await expect(page.getByText('Km run')).toBeVisible();
  await expect(page.getByTestId('distance-left')).toHaveText(/^1\.\d\d$/);
  await app.run.pause();
  await app.run.endButton.click();
  await app.run.question.getByRole('button', { name: 'Yes, end run' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^You ran 1\.\d\d km$/);
});
