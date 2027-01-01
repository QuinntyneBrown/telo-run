import type { Locator, Page } from '@playwright/test';

/** The flat view of the race: one line with everyone on it. */
export class CourseLine {
  readonly everyone: Locator;
  readonly you: Locator;

  constructor(page: Page) {
    const list = page.getByRole('list', { name: 'Everyone on the course' });
    this.everyone = list.getByRole('listitem');
    this.you = this.everyone.filter({ hasText: /^You/ });
  }
}
