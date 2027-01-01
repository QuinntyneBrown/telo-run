import type { Locator, Page } from '@playwright/test';

/** The page that shows runners on their own. */
export class FiguresPage {
  readonly picture: Locator;
  constructor(private readonly page: Page) {
    this.picture = page.locator('canvas');
  }
  async open(query: string): Promise<void> {
    await this.page.goto(`/figures.html?${query}`);
    await this.page.waitForFunction(() => document.title === 'ready');
  }
  /** Sets one shape of every face, from 0 to 1, whatever the stride says. */
  async face(shape: 'blink' | 'breathe' | 'effort', amount: number): Promise<void> {
    await this.page.evaluate(
      async ([name, value]) => {
        (window as unknown as { figurePage: { face(n: string, v: number): void } }).figurePage.face(
          name as string,
          value as number,
        );
        // The browser shows what was drawn with its next picture.
        for (let i = 0; i < 2; i++) await new Promise((r) => requestAnimationFrame(r));
      },
      [shape, amount] as const,
    );
  }
  capture(): Promise<Buffer> {
    return this.picture.screenshot();
  }
}
