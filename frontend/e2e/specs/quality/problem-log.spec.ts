// Acceptance Test
// Traces to: L2-091, L2-106
// Description: a failure is kept on the device by its kind only, and can be read and cleared
import { expect, test } from '../../support/test';

test('a failure is listed without its message, and can be cleared', async ({
  app,
  page,
  expectedErrors,
}) => {
  expectedErrors.push(/weight 72\.5/);
  await app.information.openHelp();
  await expect(app.information.log).toContainText('Nothing has gone wrong.');
  await page.evaluate('window.teloRunTest.fail("weight 72.5 kg")');
  await app.information.reload();
  await expect(app.information.log).toContainText('app · TypeError');
  await expect(app.information.log).not.toContainText('72.5');
  await app.information.clearLog();
  await expect(app.information.log).toContainText('Nothing has gone wrong.');
});
