import { expect, test } from '@playwright/test';
import { SHOTS } from '../../src/camera/shots';
import { WorldPage } from './world.page';

test.describe('the world on its own page', () => {
  test('gives the same picture for the same seed, place, time and shot', async ({ page }) => {
    const world = new WorldPage(page);
    const pictures: Buffer[] = [];
    for (let i = 0; i < 2; i++) {
      await world.open('frozen&seed=3&at=375&time=7&shot=side&tier=medium');
      await world.ready();
      pictures.push(await world.capture());
    }
    expect(pictures[0]!.equals(pictures[1]!)).toBe(true);
  });

  test('draws every shot, each a picture of its own', async ({ page }) => {
    const world = new WorldPage(page);
    await world.open('frozen&at=375&tier=low');
    await world.ready();
    const seen = new Set<string>();
    for (const shot of SHOTS) {
      await world.freeze(10, shot);
      expect(await world.shot()).toBe(shot);
      const picture = await world.capture();
      // A blank picture packs into a few kilobytes.
      expect(picture.length).toBeGreaterThan(150_000);
      seen.add(picture.toString('base64'));
    }
    expect(seen.size).toBe(SHOTS.length);
  });

  test('cuts to a frozen shot, whatever was shown before', async ({ page }) => {
    const world = new WorldPage(page);
    await world.open('frozen&at=375&time=10&tier=low&shot=front');
    await world.ready();
    await world.freeze(10, 'front');
    const first = await world.capture();
    await world.freeze(10, 'sky');
    await world.freeze(10, 'front');
    expect((await world.capture()).equals(first)).toBe(true);
  });

  test('draws the finish where the race ends, and none in a run without an end', async ({
    page,
  }) => {
    const world = new WorldPage(page);
    await world.open('frozen&at=375&tier=low&shot=finish&finish=402');
    await world.ready();
    await world.freeze(10, 'finish');
    expect(await world.finish()).toBe(402);
    const raced = await world.capture();
    await world.open('frozen&at=375&tier=low&shot=finish&finish=none');
    await world.ready();
    await world.freeze(10, 'finish');
    expect(await world.finish()).toBeNull();
    expect((await world.capture()).equals(raced)).toBe(false);
  });

  test('moves by itself when it is not frozen', async ({ page }) => {
    const world = new WorldPage(page);
    await world.open('at=375&tier=low');
    await world.ready();
    const before = await world.seconds();
    await expect.poll(() => world.seconds()).toBeGreaterThan(before + 0.5);
  });

  test('keeps one steady shot for a runner who asked for less motion', async ({ page }) => {
    const world = new WorldPage(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await world.open('frozen&at=375&tier=low');
    await world.ready();
    for (const at of [10, 30, 50]) {
      await world.freeze(at, undefined as never);
      expect(await world.shot()).toBe('chase');
    }
  });

  test('stays inside the low tier’s budget', async ({ page }) => {
    const world = new WorldPage(page);
    for (const at of [120, 375, 690]) {
      await world.open(`frozen&at=${at}&tier=low`);
      await world.ready();
      for (const shot of SHOTS) {
        await world.freeze(10, shot);
        const { calls, triangles } = await world.facts();
        expect.soft(triangles, `${shot} at ${at}`).toBeLessThanOrEqual(250_000);
        expect.soft(calls, `${shot} at ${at}`).toBeLessThanOrEqual(150);
      }
    }
  });

  test('goes on without a runner whose file is missing', async ({ page }) => {
    const world = new WorldPage(page);
    await world.loseRunner('mateo');
    await world.open('frozen&at=375&tier=low');
    await world.ready();
    await expect(world.message).toBeHidden();
    expect(await world.figures()).toBe(7);
  });

  test('says so when the course cannot be loaded, and tries again', async ({ page }) => {
    const world = new WorldPage(page);
    await world.lose('place');
    await world.open('frozen&tier=low');
    await expect(world.message).toContainText('The course could not be drawn');
    await expect(world.picture).toHaveCount(0);
    await world.find('place');
    await world.again.click();
    await world.ready();
    await expect(world.message).toBeHidden();
    await expect(world.picture).toBeVisible();
  });
});
