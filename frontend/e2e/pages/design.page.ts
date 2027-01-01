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

interface Places {
  dots: readonly { you: boolean; style: string }[];
  done: string;
}

/** A mock from docs/mocks, in a second page of the same browser, to put beside the app's own screen. */
export class DesignPage {
  readonly band: Locator;
  readonly page: Page;

  private constructor(page: Page) {
    this.page = page;
    this.band = page.locator('section.band');
  }

  static async open(beside: Page, mock: string, theme: 'light' | 'dark'): Promise<DesignPage> {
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
    await page.goto(`/docs/mocks/${mock}.html?chrome=0&theme=${theme}`);
    await page.evaluate(() => document.fonts.ready);
    return new DesignPage(page);
  }

  /** Puts the app's own words and numbers in the mock, in order. The mock's look and elements stay as they are. */
  async say(words: readonly string[], part = this.band): Promise<void> {
    await part.evaluate((band, texts) => {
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
  async place({ dots, done }: Places): Promise<void> {
    await this.band.evaluate(
      (band, { places, clip }) => {
        const line = band.querySelector('.line')!;
        line.querySelectorAll('.line__other, .line__you').forEach((dot) => dot.remove());
        for (const { you, style } of places) {
          const dot = line.appendChild(document.createElement('span'));
          dot.className = you ? 'line__you' : 'line__other';
          dot.style.cssText = style;
        }
        const pink = band.querySelector<SVGElement>('.line__done')?.ownerSVGElement;
        if (pink && clip) pink.style.clipPath = clip;
      },
      { places: dots, clip: done },
    );
  }

  /** Puts your row, and each runner's colour, where the app has them in the list of the field. */
  async order(colours: readonly (string | null)[]): Promise<void> {
    await this.page.locator('.fieldlist').evaluate((list, fills) => {
      const you = list.querySelector('[data-you="true"]')!;
      you.remove();
      list.insertBefore(you, list.children[fills.indexOf(null)] ?? null);
      fills.forEach((fill, index) => {
        if (fill) list.children[index]!.querySelector('circle')!.setAttribute('fill', fill);
      });
    }, colours);
  }

  /** Takes away what the app does not have yet, so that the rest can be compared. */
  async without(names: readonly string[]): Promise<void> {
    for (const name of names)
      await this.page.getByRole('button', { name }).evaluate((button) => button.remove());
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

/** Where the app has each runner on the line, in the order it draws them, and how far the line is run. */
export function placesOf(band: Locator): Promise<Places> {
  return band.evaluate((root) => ({
    dots: [...root.querySelectorAll<HTMLElement>('.line__other, .line__you')].map((dot) => ({
      you: dot.classList.contains('line__you'),
      style: dot.style.cssText,
    })),
    done: root.querySelector<SVGElement>('.line__done')?.ownerSVGElement?.style.clipPath ?? '',
  }));
}

/** The colour of each runner in the app's list of the field, and null for you. */
export function coloursOf(list: Locator): Promise<(string | null)[]> {
  return list.evaluate((root) =>
    [...root.children].map((row) => row.querySelector('circle')?.getAttribute('fill') ?? null),
  );
}
