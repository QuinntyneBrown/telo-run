import { readdirSync } from 'node:fs';
import { docs, expect, readDoc, test } from './fixtures.mjs';

// What the skill asks of every component page, beyond having the sections.
const names = readdirSync(new URL('design-system/components/', docs)).map((file) => file.replace('.html', ''));
const interaction = ['rest', 'pointer', 'pressed', 'focus', 'off'];

/** The column States of the README, by page. */
const listed = new Map(
  [...(await readDoc('design-system/README.md')).matchAll(/^\| \[[^\]]+\]\(components\/([\w-]+)\.html\) \| [^|]+ \| [^|]+ \| ([^|]+) \| +\d+ \|$/gm)].map((row) => [
    row[1],
    row[2].trim(),
  ]),
);

test('the README lists the states of every component', () => {
  expect([...listed.keys()].sort()).toEqual(names.toSorted());
});

for (const name of names) {
  test(`${name} has two pairs of do and don't, each with an example`, async ({ component, page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await component.open(`components/${name}.html`);
    expect(await component.do.count()).toBeGreaterThanOrEqual(2);
    await expect(component.dont).toHaveCount(await component.do.count());
    expect(await component.emptyExamples()).toEqual([]);
  });

  test(`${name} is shown by day and at night side by side`, async ({ component }) => {
    await component.open(`components/${name}.html`);
    await expect(component.day).toHaveCount(1);
    await expect(component.night).toHaveCount(1);
    for (const example of [component.day, component.night]) {
      await example.scrollIntoViewIfNeeded();
      const box = await example.boundingBox();
      expect(box.width).toBeGreaterThan(8);
      expect(box.height).toBeGreaterThan(8);
    }
    const [day, night] = [await component.day.boundingBox(), await component.night.boundingBox()];
    expect(Math.abs(day.y - night.y)).toBeLessThan(2);
  });

  test(`${name} shows the states that the README names, or says why one has no look`, async ({ component }) => {
    await component.open(`components/${name}.html`);
    const { drawn, reasons } = await component.shownStates();
    const promised = listed.get(name) ?? '';
    if (await component.keys.count()) {
      for (const state of interaction) expect.soft([...drawn, ...reasons.map((one) => one.name)], state).toContain(state);
      for (const { reason } of reasons) expect.soft(reason.length, reason).toBeGreaterThan(20);
    }
    if (/^None/.test(promised)) await expect(component.states).toHaveAttribute('data-na', /\w/);
    else expect(promised.toLowerCase().split(', ').toSorted()).toEqual([...new Set(drawn)].toSorted());
    expect(await component.bareSections()).toEqual([]);
  });

  for (const width of [360, 1280])
    test(`${name} keeps the markers of its anatomy off the picture at ${width} px`, async ({ component, page }) => {
      await page.setViewportSize({ width, height: 800 });
      await component.open(`components/${name}.html`);
      await expect(component.markers.first()).toBeVisible();
      // The logo runs in first
      await expect.poll(() => component.markersInTheWay()).toEqual([]);
    });
}
