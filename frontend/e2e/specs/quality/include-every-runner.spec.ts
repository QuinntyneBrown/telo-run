// Acceptance Test
// Traces to: L2-101
// Description: no automatic accessibility check finds a fault on any screen of this slice
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../../support/test';

for (const size of [
  { width: 390, height: 844 },
  { width: 1194, height: 834 },
])
  test(`every screen passes at ${size.width} by ${size.height}`, async ({ app, clock, page }) => {
    await page.setViewportSize(size);
    const check = async (screen: string) => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations, screen).toEqual([]);
    };
    await app.band.open();
    await expect(app.band.heading).toBeVisible();
    await check('band');
    await app.home.open();
    await expect(app.home.heading).toBeVisible();
    await check('home');
    await app.home.quickStart('Run 10').click();
    await expect(app.run.countdown).toBeVisible();
    await check('countdown');
    await clock.run({ minutes: 2 });
    await app.run.openField();
    await expect(app.run.standings).toHaveCount(9);
    await check('race with the full field');
    await app.run.closeField();
    await app.run.speed.openAll();
    await expect(app.run.speed.allSpeeds).toBeVisible();
    await check('race with all speeds');
    await app.run.pause();
    await app.run.endButton.click();
    await expect(app.run.question).toBeVisible();
    await check('pause with the question');
    await app.run.question.getByRole('button', { name: 'No, go back' }).click();
    await app.run.resume();
    await clock.run({ minutes: 40 });
    await app.run.openDetails();
    await expect(app.run.details).toBeVisible();
    await check('finish with details');
  });
