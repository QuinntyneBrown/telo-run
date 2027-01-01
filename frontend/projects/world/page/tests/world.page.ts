import type { Locator, Page } from '@playwright/test';
import type { Shot } from '../../src/camera/shots';

interface Facts {
  readonly calls: number;
  readonly triangles: number;
  readonly backend: string;
}
interface WorldHooks {
  freeze(at: number, shot?: Shot): void;
  settled(): Promise<void>;
  shot(): Shot;
  seconds(): number;
  facts(): Facts;
  finish(): number | null;
  figures(): number;
}
declare const world: WorldHooks;

/** The standalone page and the hooks it offers to tests. */
export class WorldPage {
  readonly picture: Locator;
  readonly message: Locator;
  readonly again: Locator;

  constructor(private readonly page: Page) {
    this.picture = page.locator('#world canvas');
    this.message = page.getByRole('alert');
    this.again = page.getByRole('button', { name: 'Try again' });
  }

  async open(query: string): Promise<void> {
    await this.page.goto(`/?${query}`);
  }

  async ready(): Promise<void> {
    await this.page.waitForFunction(() => document.title === 'ready');
  }

  /** Every file of one folder is missing. */
  async lose(folder: string): Promise<void> {
    await this.page.route(`**/assets/${folder}/**`, (route) => route.fulfill({ status: 404 }));
  }

  async find(folder: string): Promise<void> {
    await this.page.unroute(`**/assets/${folder}/**`);
  }

  async capture(): Promise<Buffer> {
    return this.picture.screenshot();
  }

  async freeze(at: number, shot: Shot): Promise<void> {
    await this.page.evaluate(
      async ([at, shot]) => {
        world.freeze(at, shot);
        await world.settled();
        world.freeze(at, shot);
        await world.settled();
      },
      [at, shot] as const,
    );
  }

  shot(): Promise<Shot> {
    return this.page.evaluate(() => world.shot());
  }

  seconds(): Promise<number> {
    return this.page.evaluate(() => world.seconds());
  }

  /** One runner's file is missing. */
  async loseRunner(name: string): Promise<void> {
    await this.page.route(`**/assets/runners/${name}.glb`, (route) =>
      route.fulfill({ status: 404 }),
    );
  }

  /** How many runners are drawn. */
  figures(): Promise<number> {
    return this.page.evaluate(() => world.figures());
  }

  /** Metres along the path of the finish that is drawn, or null. */
  finish(): Promise<number | null> {
    return this.page.evaluate(() => world.finish());
  }

  facts(): Promise<Facts> {
    return this.page.evaluate(() => world.facts());
  }
}
