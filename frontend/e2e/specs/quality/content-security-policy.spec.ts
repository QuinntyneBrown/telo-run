// Acceptance Test
// Traces to: L2-089
// Description: the headers are sent, and the browser blocks what the policy leaves out
import { expect, test } from '../../support/test';

test('the headers are sent, and another origin is blocked', async ({
  app,
  page,
  expectedErrors,
}) => {
  expectedErrors.push(/Content Security Policy/);
  const answer = await page.goto('/');
  const headers = answer?.headers() ?? {};
  expect(headers['content-security-policy']).toContain("default-src 'self'");
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['permissions-policy']).toContain('bluetooth=(self)');
  await expect(app.home.quickStart('Run 10')).toBeVisible();
  const blocked = await page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        document.addEventListener('securitypolicyviolation', (event) =>
          resolve(event.effectiveDirective),
        );
        new Image().src = 'https://example.test/picture.png';
      }),
  );
  expect(blocked).toBe('img-src');
});
