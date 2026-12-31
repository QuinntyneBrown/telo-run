import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { IssuesViewerPage } from './pages/issues-viewer.page.mjs';
import { VIEWER_FILE, expect, test } from './support/mock-viewer.mjs';
import { completed, countdown, epic, ghost, readme, results, sampleIssues } from './support/sample-issues.mjs';

test.describe('AC2 Empty state', () => {
  test('explains how to add the first issue when only the README exists', async ({ api, viewer }) => {
    api.issues = [readme];
    await viewer.goto();
    await expect(viewer.list).toContainText('No issues yet');
    await expect(viewer.list).toContainText('TEMPLATE.md');
    await expect(viewer.heading('Sample issues')).toBeVisible();
    await expect(viewer.totals).toContainText('0 / 0 (0%)');

    await viewer.filterBy('Open');
    await expect(viewer.list).toContainText('No issues yet');
  });

  test('says so when the folder has no files, then lists the first issue once it is saved', async ({ api, viewer }) => {
    api.issues = [];
    await viewer.goto();
    await expect(viewer.list).toContainText('No issues yet');
    await expect(viewer.document).toContainText('No issues found');

    api.publish([countdown]);
    await expect(viewer.row('Countdown').button).toBeVisible();
    await expect(viewer.heading('002 — Countdown')).toBeVisible();
  });
});

test.describe('AC3 Detail', () => {
  test('shows Telo Run and the chosen issue', async ({ page, viewer }) => {
    await viewer.goto();
    await expect(page.getByRole('banner')).toContainText('Telo Run');
    await viewer.row('Countdown').open();
    await expect(page).toHaveTitle('Countdown · Telo Run Issues');
    await expect(viewer.path).toHaveText('docs/issues/002-countdown.md');
    await expect(viewer.heading('002 — Countdown')).toBeVisible();
    await expect(viewer.document.locator('strong', { hasText: 'visible' })).toBeVisible();
    await expect(viewer.row('Countdown').button).toHaveAttribute('aria-current', 'true');

    await viewer.showRaw();
    await expect(viewer.document).toContainText('Show a **visible** countdown.');
  });

  test('opens a linked document in place and goes back', async ({ viewer }) => {
    await viewer.goto('#/issue/002-countdown.md');
    await viewer.link('pace notes').click();
    await expect(viewer.path).toHaveText('docs/specs/pace.md');
    await expect(viewer.heading('Warm up')).toBeInViewport();

    await viewer.backButton.click();
    await expect(viewer.heading('002 — Countdown')).toBeVisible();
  });

  test('shows markup in an issue as text and never runs it', async ({ page, api, viewer }) => {
    let dialogs = 0;
    page.on('dialog', (dialog) => { dialogs += 1; return dialog.dismiss(); });
    api.issues = [{ ...countdown, content: '# 002 — Countdown\n\n<img src=x onerror=alert(1)> [bad](javascript:alert(1))\n' }];
    await viewer.goto();
    await expect(viewer.document).toContainText('<img src=x onerror=alert(1)>');
    await expect(viewer.document.locator('img')).toHaveCount(0);
    await expect(viewer.link('bad')).toHaveCount(0);
    expect(dialogs).toBe(0);
  });

  test('still shows an issue that has a heading with no text yet', async ({ api, viewer }) => {
    api.issues = [{ ...countdown, content: '# 002 — Countdown\n\n## \n\nStill readable.\n' }];
    await viewer.goto();
    await expect(viewer.document).toContainText('Still readable.');
  });
});

test.describe('AC4 Dependencies', () => {
  test('shows the status of each linked issue', async ({ viewer }) => {
    await viewer.goto('#/issue/004-results.md');
    await expect(viewer.linkedIssue('002 — Countdown')).toContainText('Completed');
    await expect(viewer.linkedIssue('003 — Ghost runner')).toContainText('Open');
    await expect(viewer.linkedIssue('009 — Never written')).toContainText('Missing');

    await viewer.row('Racing').open();
    await expect(viewer.linkedIssue('002 — Countdown')).toContainText('Completed');
  });

  test('shows what blocks an open issue until the dependency is completed', async ({ api, viewer }) => {
    api.issues = [epic, countdown, ghost, { ...results, content: results.content.replace(/- \[009.*\n/, '') }];
    await viewer.goto();
    await expect(viewer.row('Results').blocked).toHaveText('Blocked by #003');
    await expect(viewer.row('Ghost runner').blocked).toHaveCount(0);
    await expect(viewer.row('Countdown').blocked).toHaveCount(0);
    await expect(viewer.row('Racing').blocked).toHaveCount(0);

    api.publish(api.issues.map((x) => (x === ghost ? completed(ghost) : x)));
    await expect(viewer.row('Ghost runner').status).toHaveText('Completed');
    await expect(viewer.row('Results').blocked).toHaveCount(0);
  });

  test('treats a dependency that does not exist as blocking', async ({ viewer }) => {
    await viewer.goto();
    await expect(viewer.row('Results').blocked).toHaveText('Blocked by #003, #009');
  });

  test('opens a dependency and goes back', async ({ viewer }) => {
    await viewer.goto('#/issue/003-ghost-runner.md');
    await viewer.link('002 — Countdown').click();
    await expect(viewer.heading('002 — Countdown')).toBeVisible();
    await viewer.backButton.click();
    await expect(viewer.heading('003 — Ghost runner')).toBeVisible();
  });
});

test.describe('AC5 Status', () => {
  test('shows each status and filters by it', async ({ viewer }) => {
    await viewer.goto();
    await expect(viewer.rows).toHaveCount(5);
    await expect(viewer.row('Countdown').status).toHaveText('Completed');
    await expect(viewer.row('Ghost runner').status).toHaveText('Open');

    await viewer.filterBy('Completed');
    await expect(viewer.rows).toHaveCount(1);
    await expect(viewer.row('Countdown').button).toBeVisible();

    await viewer.filterBy('Open');
    await viewer.hideEpics.check();
    await expect(viewer.rows).toHaveCount(2);
    await expect(viewer.row('Racing').button).toHaveCount(0);
  });

  test('searches the text and says when nothing matches', async ({ viewer }) => {
    await viewer.goto();
    await viewer.search.fill('visible');
    await expect(viewer.rows).toHaveCount(1);
    await viewer.search.fill('no such words');
    await expect(viewer.list).toContainText('No issues match the filters.');
    await viewer.search.clear();
    await expect(viewer.rows).toHaveCount(5);
  });
});

test.describe('AC6 Completion', () => {
  test('counts checklists and totals slices without epics', async ({ api, viewer }) => {
    await viewer.goto();
    await expect(viewer.row('Racing').checklist).toHaveText('☑ 1/3');
    await expect(viewer.row('Countdown').checklist).toHaveText('☑ 2/2');
    await expect(viewer.totals).toContainText('1 / 3 (33%)');
    await expect(viewer.totals).toContainText('1 / 5 days');
    await expect(viewer.totals).toContainText('3 / 6');
    await expect(viewer.completion).toHaveAttribute('aria-valuenow', '33');

    api.publish([epic, countdown, completed(ghost), completed(results)]);
    await expect(viewer.totals).toContainText('3 / 3 (100%)');
    await expect(viewer.completion).toHaveAttribute('aria-valuenow', '100');
  });
});

test.describe('AC7 Live and resilient', () => {
  test('explains a failed API and recovers on reload', async ({ api, viewer }) => {
    api.failing = true;
    await viewer.goto();
    await expect(viewer.document).toContainText('The issues API is not reachable');

    api.failing = false;
    await viewer.reload();
    await expect(viewer.rows).toHaveCount(5);
  });

  test('explains a missing document and goes back', async ({ viewer }) => {
    await viewer.goto('#/issue/004-results.md');
    await viewer.link('009 — Never written').click();
    await expect(viewer.document).toContainText('Could not open docs/issues/009-never-written.md');
    await viewer.backButton.click();
    await expect(viewer.heading('004 — Results')).toBeVisible();
  });

  test('reads a chosen folder when opened from disk', async ({ page }, testInfo) => {
    const issuesDir = testInfo.outputPath('repo/docs/issues');
    await mkdir(issuesDir, { recursive: true });
    await Promise.all(sampleIssues.map((x) => writeFile(path.join(issuesDir, x.filename), x.content)));

    const viewer = new IssuesViewerPage(page, pathToFileURL(VIEWER_FILE).href);
    await viewer.goto();
    await viewer.chooseFolder(testInfo.outputPath('repo'));
    await expect(viewer.rows).toHaveCount(5);
    await expect(viewer.row('Results').blocked).toHaveText('Blocked by #003, #009');
    await expect(viewer.totals).toContainText('1 / 3 (33%)');
  });

  test('remembers the chosen theme', async ({ page, viewer }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await viewer.goto();
    const background = () => page.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor);
    const dark = await background();
    await viewer.themeToggle.click();
    await expect.poll(background).not.toBe(dark);
    const light = await background();
    await viewer.reload();
    expect(await background()).toBe(light);
  });

  test('fits a phone without scrolling sideways', async ({ page, viewer }) => {
    await page.setViewportSize({ width: 375, height: 740 });
    await viewer.goto('#/issue/004-results.md');
    await expect(viewer.heading('004 — Results')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
