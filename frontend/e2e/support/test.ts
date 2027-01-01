import { test as base, expect } from '@playwright/test';
import { BandPage } from '../pages/band.page';
import { DataPage } from '../pages/data.page';
import { HomePage } from '../pages/home.page';
import { InformationPage } from '../pages/information.page';
import { MusicPage } from '../pages/music.page';
import { NotFoundPage } from '../pages/not-found.page';
import { ProgressPage } from '../pages/progress.page';
import { RaceSetupPage } from '../pages/race-setup.page';
import { RunPage } from '../pages/run.page';
import { RunsPage } from '../pages/runs.page';
import { SettingsPage } from '../pages/settings.page';
import { WeightPage } from '../pages/weight.page';
import { TestBand, TestClock, TestLegs } from './test-hooks';

export interface App {
  home: HomePage;
  run: RunPage;
  band: BandPage;
  data: DataPage;
  raceSetup: RaceSetupPage;
  settings: SettingsPage;
  progress: ProgressPage;
  runs: RunsPage;
  music: MusicPage;
  information: InformationPage;
  weight: WeightPage;
  notFound: NotFoundPage;
}

interface Fixtures {
  /** `manual`: the run's time passes only when the test says so. `real`: the browser's own clock. */
  clockMode: 'manual' | 'real';
  /** What moves the runner: the speed a test sets, or the steps of the simulated band. */
  motion: 'set' | 'band';
  app: App;
  /** Moves the run's time. */
  clock: TestClock;
  /** Makes the simulated band fail as a real one does. */
  band: TestBand;
  legs: TestLegs;
  /** Console errors that a test causes on purpose. */
  expectedErrors: RegExp[];
}

/**
 * Every spec uses this. It fails a test on a page error, a console error or a request that leaves the app's own files,
 * so a test can never reach a backend.
 */
export const test = base.extend<Fixtures>({
  clockMode: ['manual', { option: true }],
  motion: ['set', { option: true }],
  // Playwright needs the empty pattern to read which fixtures this one uses.
  // eslint-disable-next-line no-empty-pattern
  expectedErrors: async ({}, use) => use([]),
  app: async ({ page, baseURL, clockMode, motion, expectedErrors }, use) => {
    const faults: string[] = [];
    const add = (fault: string) => {
      if (!expectedErrors.some((expected) => expected.test(fault))) faults.push(fault);
    };
    page.on('pageerror', (error) => add(`page error: ${error.message}`));
    page.on('console', (message) => {
      if (message.type() === 'error') add(`console error: ${message.text()}`);
    });
    await page.route(
      (url) => url.origin !== new URL(baseURL ?? '').origin,
      async (route) => {
        add(`unexpected request: ${route.request().url()}`);
        await route.abort();
      },
    );
    await page.addInitScript(
      (choices) => {
        Object.assign(window, { teloRunTest: { seed: 42, ...choices } });
      },
      { clock: clockMode, motion },
    );
    await use({
      home: new HomePage(page),
      run: new RunPage(page),
      band: new BandPage(page),
      data: new DataPage(page),
      raceSetup: new RaceSetupPage(page),
      settings: new SettingsPage(page),
      progress: new ProgressPage(page),
      runs: new RunsPage(page),
      music: new MusicPage(page),
      information: new InformationPage(page),
      weight: new WeightPage(page),
      notFound: new NotFoundPage(page),
    });
    expect(faults).toEqual([]);
  },
  clock: async ({ page }, use) => use(new TestClock(page)),
  band: async ({ page }, use) => use(new TestBand(page)),
  legs: async ({ page }, use) => use(new TestLegs(page)),
});

export { expect };
