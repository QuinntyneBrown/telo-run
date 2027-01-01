// Acceptance Test
// Traces to: L2-034
// Description: a run ended within a minute is kept only when the runner says so
import { expect, test } from '../../support/test';

for (const [answer, kept] of [
  ['Keep it', 1],
  ['Do not keep it', 0],
] as const)
  test(`a very short run asks first: ${answer}`, async ({ app, clock, page }) => {
    await app.home.open();
    await app.home.race('Run', 10);
    await expect(app.run.countdown).toBeVisible();
    await clock.run({ seconds: 30 });
    await page.getByRole('button', { name: 'Pause run' }).click();
    await app.run.end('End run');
    const question = page.getByRole('dialog', { name: 'Keep this short run?' });
    await expect(question).toBeVisible();
    await expect(question).toContainText('It lasted 25 seconds.');
    await question.getByRole('button', { name: answer, exact: true }).click();
    await expect(question).toBeHidden();
    await app.runs.open();
    await expect(app.runs.runs).toHaveCount(kept);
  });
