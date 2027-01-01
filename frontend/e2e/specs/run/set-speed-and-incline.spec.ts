// Acceptance Test
// Traces to: L2-010, L2-011, L2-015, L2-027, L2-099
// Description: large buttons change the hand-set speed at once
import type { App } from '../../support/test';
import { expect, test } from '../../support/test';
import type { TestClock } from '../../support/test-hooks';

async function runAtTen(app: App, clock: TestClock): Promise<void> {
  await app.home.open();
  await app.home.quickStart('Run 10').click();
  await expect(app.run.countdown).toBeVisible();
  await clock.run({ seconds: 5 });
  await expect(app.run.pauseButton).toBeVisible();
}

test('four large steps stand beside the speed', async ({ app, clock }) => {
  await runAtTen(app, clock);
  await expect(app.run.speed.value).toContainText('10.0');
  for (const step of ['−0.5', '−0.1', '+0.1', '+0.5'] as const) {
    const box = await app.run.speed.button(step).boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(64);
    expect(box?.height).toBeGreaterThanOrEqual(64);
  }
});

test('a press counts at once, and holding repeats it 5 times a second', async ({ app, clock }) => {
  await runAtTen(app, clock);
  await app.run.speed.step('+0.1');
  await expect(app.run.speed.value).toContainText('10.1');
  await expect(app.run.pace).toHaveText('5:56');
  await app.run.speed.hold('+0.1');
  await expect(app.run.speed.value).toContainText('10.2');
  await clock.run({ seconds: 1 });
  await expect(app.run.speed.value).toContainText('10.7');
  await app.run.speed.letGo();
  await clock.run({ seconds: 1 });
  await expect(app.run.speed.value).toContainText('10.7');
});

test('any whole speed takes two presses', async ({ app, clock }) => {
  await runAtTen(app, clock);
  for (let kmh = 4; kmh <= 16; kmh++) {
    await app.run.speed.openAll();
    await expect(app.run.speed.allSpeeds).toContainText(
      'Control the treadmill from its console. The safety key and the console always win.',
    );
    await app.run.speed.choose(kmh);
    await expect(app.run.speed.value).toContainText(`${kmh}.0`);
    await expect(app.run.speed.allSpeeds).toBeHidden();
  }
});

test('the arrow keys step by 0.1', async ({ app, clock }) => {
  await runAtTen(app, clock);
  await app.run.press('ArrowUp');
  await app.run.press('ArrowUp');
  await app.run.press('ArrowDown');
  await expect(app.run.speed.value).toContainText('10.1');
});

test('a belt that stands still keeps the distance, and has no pace', async ({ app, clock }) => {
  await runAtTen(app, clock);
  await clock.run({ minutes: 1 });
  await app.run.speed.openAll();
  await app.run.speed.choose(4);
  for (let press = 0; press < 8; press++) await app.run.speed.step('−0.5');
  await expect(app.run.speed.value).toContainText('0.0');
  await clock.run({ seconds: 30 });
  await expect(app.run.distanceLeft).toHaveText('4.83');
  await expect(app.run.pace).toHaveText('—');
  await app.run.speed.step('+0.5');
  await expect(app.run.pace).toHaveText('120:00');
});
