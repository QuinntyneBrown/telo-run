import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Locator, Page } from '@playwright/test';

const docs = resolve(import.meta.dirname, '../../../docs');
const kinds: Record<string, string> = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  jpg: 'image/jpeg',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
};

/** A mock from docs/mocks, in a second page of the same browser, to put beside the app's own screen. */
export class DesignPage {
  readonly band: Locator;

  private constructor(private readonly page: Page) {
    this.band = page.locator('section.band');
  }

  static async open(beside: Page, mock: string): Promise<DesignPage> {
    const page = await beside.context().newPage();
    await page.setViewportSize(beside.viewportSize()!);
    await page.route('**/docs/**', (route) => {
      const path = decodeURIComponent(new URL(route.request().url()).pathname);
      const type = kinds[path.split('.').pop()!] ?? 'application/octet-stream';
      return route.fulfill({
        body: readFileSync(resolve(docs, `.${path.slice('/docs'.length)}`)),
        contentType: type,
      });
    });
    await page.goto(`/docs/mocks/${mock}.html?chrome=0&theme=light`);
    await page.evaluate(() => document.fonts.ready);
    return new DesignPage(page);
  }

  /** Puts the app's own words and numbers in the mock, in order. The mock's look and elements stay as they are. */
  async say(words: readonly string[]): Promise<void> {
    await this.band.evaluate((band, texts) => {
      const nodes = visibleText(band);
      if (nodes.length !== texts.length)
        throw new Error(
          `The mock says ${JSON.stringify(nodes.map((node) => node.data.trim()))} and the app ${JSON.stringify(texts)}`,
        );
      nodes.forEach((node, index) => (node.data = node.data.replace(/\S(.*\S)?/s, texts[index]!)));

      function visibleText(root: Element): Text[] {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const found: Text[] = [];
        while (walker.nextNode()) {
          const node = walker.currentNode as Text;
          if (node.data.trim() && !node.parentElement!.closest('.sr, [data-spoken]'))
            found.push(node);
        }
        return found;
      }
    }, words);
  }

  /** Puts the app's own runners where the app has them. They are data, as the numbers are. */
  async place(dots: readonly { you: boolean; style: string }[]): Promise<void> {
    await this.band.evaluate((band, places) => {
      const line = band.querySelector('.line')!;
      line.querySelectorAll('.line__other, .line__you').forEach((dot) => dot.remove());
      for (const { you, style } of places) {
        const dot = line.appendChild(document.createElement('span'));
        dot.className = you ? 'line__you' : 'line__other';
        dot.style.cssText = style;
      }
    }, dots);
  }

  async close(): Promise<void> {
    await this.page.close();
  }
}

/** The words that a band of the app shows, in order. */
export function wordsOf(band: Locator): Promise<string[]> {
  return band.evaluate((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found: string[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      if (node.data.trim() && !node.parentElement!.closest('.sr, [data-spoken]'))
        found.push(node.data.trim());
    }
    return found;
  });
}

/** Where the app has each runner on the line, in the order it draws them. */
export function dotsOf(band: Locator): Promise<{ you: boolean; style: string }[]> {
  return band.evaluate((root) =>
    [...root.querySelectorAll<HTMLElement>('.line__other, .line__you')].map((dot) => ({
      you: dot.classList.contains('line__you'),
      style: dot.style.cssText,
    })),
  );
}
