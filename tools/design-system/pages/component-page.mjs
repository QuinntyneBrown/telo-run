import { DesignSystemPage } from './design-system-page.mjs';

/** The page of one component. */
export class ComponentPage extends DesignSystemPage {
  constructor(page) {
    super(page);
    this.do = page.locator('#do-dont .ds-do');
    this.dont = page.locator('#do-dont .ds-dont');
    this.day = page.locator('#theming [data-theme="light"] .telo');
    this.night = page.locator('#theming [data-theme="dark"] .telo');
    this.states = page.locator('#states');
    this.stateNames = page.locator('#states [data-state-name]');
    this.keys = page.locator('#accessibility .ds-keys kbd');
    this.sections = page.locator('.ds-section');
    this.markers = page.locator('.ds-callout:visible');
  }

  /** The states with an example, and those that have no look of their own with the reason. */
  async shownStates() {
    const names = await this.stateNames.evaluateAll((all) =>
      all.map((one) => ({ name: one.dataset.stateName, reason: one.matches('[data-state-none]') ? one.closest('li').textContent : '' })),
    );
    return { drawn: names.filter((one) => !one.reason).map((one) => one.name), reasons: names.filter((one) => one.reason) };
  }

  /** Sections that hold no more than a sentence but do not say that they do not apply. */
  bareSections() {
    return this.sections.evaluateAll((all) =>
      all
        .filter((section) => ['variants', 'sizes', 'states'].includes(section.id) && !section.dataset.na)
        .filter((section) => /^(There is one|One size|It has none|It has no|A layout has no|It is a state)/.test(section.querySelector('h2 + *').textContent.trim()))
        .map((section) => section.id),
    );
  }

  /** Examples of a mistake that nobody can see: no picture, or one without any size. */
  emptyExamples() {
    return this.page.locator('#do-dont :is(.ds-do, .ds-dont)').evaluateAll((all) =>
      all
        .filter((figure) => {
          const shown = figure.querySelector('.telo')?.getBoundingClientRect();
          return !shown || shown.width < 8 || shown.height < 8;
        })
        .map((figure) => figure.textContent.trim()),
    );
  }

  /** Markers of the anatomy that lie on the picture or on each other. */
  markersInTheWay() {
    return this.page.locator('.ds-anatomy__figure:visible').evaluateAll((figures) =>
      figures.flatMap((figure) => {
        const box = (element) => element.getBoundingClientRect();
        const meet = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        const names = [...figure.closest('.ds-anatomy').querySelectorAll('[data-part]')].map((part) => part.dataset.part);
        const parts = [figure.querySelector('.telo'), ...names.map((name) => figure.querySelector(name)).filter(Boolean)].map(box);
        const markers = [...figure.querySelectorAll('.ds-callout')].filter((marker) => marker.checkVisibility());
        return markers.flatMap((marker, index) => [
          ...(parts.some((part) => meet(box(marker), part)) ? [`${marker.textContent} covers the picture`] : []),
          ...markers.slice(index + 1).filter((other) => meet(box(marker), box(other))).map((other) => `${marker.textContent} covers ${other.textContent}`),
        ]);
      }),
    );
  }
}
