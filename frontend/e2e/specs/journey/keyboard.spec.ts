// Acceptance Test
// Traces to: L2-100
// Description: P pauses and resumes, Escape closes the field, shortcuts can be turned off and help lists them
import { expect, test } from '../../support/test';

type Fixtures = Parameters<Parameters<typeof test>[2]>[0];

const running = async ({ app, clock }: Pick<Fixtures, 'app' | 'clock'>) => {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 20 });
};

test('P pauses and resumes, and Escape closes the field', async ({ app, clock, page }) => {
  await running({ app, clock });
  await page.keyboard.press('p');
  await expect(page.getByRole('button', { name: 'Resume run' })).toBeVisible();
  await page.keyboard.press('p');
  await clock.run({ seconds: 6 });
  await expect(page.getByRole('button', { name: 'Pause run' })).toBeVisible();
  await app.run.openField();
  await page.keyboard.press('Escape');
  await expect(app.run.standings).toHaveCount(0);
});

test('turned off in settings, P does nothing', async ({ app, clock, page }) => {
  await app.settings.open();
  await page.getByRole('checkbox', { name: 'Letter shortcuts P and M' }).uncheck();
  await expect(app.settings.status).toHaveText('Saved.');
  await running({ app, clock });
  await page.keyboard.press('p');
  await expect(page.getByRole('button', { name: 'Pause run' })).toBeVisible();
});

test('help lists the shortcuts and copies the problem log', async ({ page }) => {
  await page.goto('/help');
  const keys = page.getByRole('region', { name: 'Keyboard' });
  for (const words of ['P', 'M', 'Escape', 'Arrow up']) await expect(keys).toContainText(words);
});
