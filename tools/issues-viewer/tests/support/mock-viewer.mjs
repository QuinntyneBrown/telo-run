import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { test as base } from '@playwright/test';
import { IssuesViewerPage } from '../pages/issues-viewer.page.mjs';
import { paceNotes, sampleIssues } from './sample-issues.mjs';

export const VIEWER_FILE = fileURLToPath(new URL('../../index.html', import.meta.url));
const ORIGIN = 'http://issues.test';

/** Stands in for the server: serves the page file and mocks every API call with page.route. */
export class MockApi {
  issues = sampleIssues;
  docs = [paceNotes];
  failing = false;
  unexpected = [];
  #publish;
  #published = new Promise((resolve) => (this.#publish = resolve));

  async install(page) {
    await page.route(`${ORIGIN}/**`, (route) => {
      this.unexpected.push(route.request().url());
      return route.abort();
    });
    await page.route(`${ORIGIN}/`, async (route) => {
      const body = await readFile(VIEWER_FILE, 'utf8').catch(() => null);
      return body === null
        ? route.fulfill({ status: 404, body: 'Not Found' })
        : route.fulfill({ contentType: 'text/html; charset=utf-8', body });
    });
    await page.route(`${ORIGIN}/favicon.ico`, (route) => route.fulfill({ status: 204 }));
    await page.route(`${ORIGIN}/api/issues`, (route) =>
      this.failing
        ? route.fulfill({ status: 500, json: { error: 'Internal Server Error' } })
        : route.fulfill({ json: { issuesDir: 'docs/issues', deployedAt: null, issues: this.issues } }),
    );
    await page.route(`${ORIGIN}/api/doc?*`, (route) => {
      const path = new URL(route.request().url()).searchParams.get('path');
      const issue = this.issues.find((x) => `docs/issues/${x.filename}` === path);
      const doc = issue ? { path, content: issue.content } : this.docs.find((x) => x.path === path);
      return doc
        ? route.fulfill({ json: doc })
        : route.fulfill({ status: 400, json: { error: 'Bad Request' } });
    });
    let connected = false;
    await page.route(`${ORIGIN}/api/events`, async (route) => {
      if (connected) return route.abort();
      connected = true;
      await this.#published;
      return route.fulfill({
        contentType: 'text/event-stream',
        body: 'retry: 600000\nevent: change\ndata: 1\n\n',
      });
    });
  }

  /** Replace the issues and tell the open page that files changed. */
  publish(issues) {
    this.issues = issues;
    this.#publish();
  }
}

export const test = base.extend({
  api: async ({ page }, use) => {
    const api = new MockApi();
    await api.install(page);
    await use(api);
    base.expect(api.unexpected, 'requests the viewer should not make').toEqual([]);
  },
  viewer: async ({ page, api }, use) => {
    await use(new IssuesViewerPage(page, `${ORIGIN}/`));
  },
});

export { expect } from '@playwright/test';
