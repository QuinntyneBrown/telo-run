// Acceptance Test
// Traces to: L2-051
// Description: the credits name every source of the course and the runners, with its licence
import { expect, test } from '../../support/test';

test('credits are one press from Home and name each source and licence', async ({ app, page }) => {
  await app.home.open();
  await page.getByRole('link', { name: 'Credits' }).click();
  for (const words of [
    'OpenStreetMap contributors',
    'ODbL 1.0',
    'swisstopo',
    'Airbus Defence and Space',
    'Poly Haven',
    'MakeHuman',
    'mocap.cs.cmu.edu',
  ])
    await expect(page.getByRole('main')).toContainText(words);
});
