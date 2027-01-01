// Acceptance Test
// Traces to: L2-038, racing/race-a-simulated-field F1, racing/race-a-simulated-field F2
// Description: a simulated runner meets its target with believable changes of speed
import { fieldTargets, levels, type Level } from './levels';
import { createPacePlan, type PacePlan, type PacingStyle } from './pace-plan';

const styles: PacingStyle[] = ['even', 'fading', 'strongFinish'];
const distances = [1609.344, 5000, 10_000, 21_097.5];

/** Every level, distance and style over many seeds, without checking all 12,000 combinations. */
const plans: { plan: PacePlan; target: number; distanceM: number }[] = [];
beforeAll(() => {
  for (let seed = 1; seed <= 200; seed++) {
    const distanceM = distances[seed % 4] ?? 5000;
    const level = (Object.keys(levels) as Level[])[seed % 5] ?? 'steady';
    const target = fieldTargets(level, 7, distanceM)[seed % 7] ?? 0;
    const style = styles[seed % 3] ?? 'even';
    plans.push({
      plan: createPacePlan({ distanceM, targetSeconds: target, style, seed }),
      target,
      distanceM,
    });
  }
});

describe('createPacePlan', () => {
  it('finishes within 2 % of the target (AC1)', () => {
    for (const { plan, target, distanceM } of plans)
      expect(Math.abs(plan.timeAt(distanceM) / target - 1)).toBeLessThan(0.02);
  });

  it('changes speed gently each second, within 15 % of the average (AC3)', () => {
    for (const { plan, distanceM } of plans) {
      const finish = plan.timeAt(distanceM);
      expect(finish).toBeGreaterThan(200);
      const average = distanceM / finish;
      for (let second = 1; second < finish - 1; second++) {
        const speed = plan.distanceAt(second + 1) - plan.distanceAt(second);
        const before = plan.distanceAt(second) - plan.distanceAt(second - 1);
        if (speed === before || Math.abs(speed - before) > 0.3) expect.fail(`second ${second}`);
        if (plan.distanceAt(second) < distanceM - 400)
          if (Math.abs(speed / average - 1) > 0.15) expect.fail(`second ${second}: ${speed}`);
      }
    }
  });

  it('crosses the line at race speed, because the start is moving (L2-046)', () => {
    for (const { plan, distanceM, target } of plans)
      expect(plan.speedAt(0) / (distanceM / target)).toBeGreaterThan(0.85);
  });

  it('slows a fading runner at the end of 21 km (AC4)', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const plan = createPacePlan({
        distanceM: 21_000,
        targetSeconds: 7200,
        style: 'fading',
        seed,
      });
      const first = plan.timeAt(5250);
      const last = plan.timeAt(21_000) - plan.timeAt(15_750);
      expect(last).toBeGreaterThan(first);
    }
  });

  it('reads time and distance as each other’s opposite, and runs on after the finish', () => {
    const plan = createPacePlan({ distanceM: 5000, targetSeconds: 2100, style: 'even', seed: 1 });
    expect(plan.distanceAt(0)).toBe(0);
    expect(plan.distanceAt(-3)).toBeLessThan(0);
    expect(plan.distanceAt(plan.timeAt(1234.5))).toBeCloseTo(1234.5, 6);
    expect(plan.distanceAt(plan.timeAt(5000) + 10)).toBeGreaterThan(5010);
  });

  const strong = { distanceM: 5000, targetSeconds: 2100, style: 'strongFinish', seed: 39 } as const;

  it('draws a plan over a limit again (F1)', () => {
    // The first two draws of this seed change speed faster than this. The third does not.
    const limits = { changePerSecond: 0.027, partOfAverage: 0.15 };
    const drawn = [1, 2].map(() => createPacePlan({ ...strong, limits }));
    for (const plan of drawn) {
      expect(plan).toMatchObject({ redraws: 2, fellBack: false, style: 'strongFinish' });
      expect(Math.abs(plan.timeAt(5000) / 2100 - 1)).toBeLessThan(0.02);
    }
    for (let second = 0; second < 2100; second++)
      expect(drawn[0]?.distanceAt(second)).toBe(drawn[1]?.distanceAt(second));
    expect(createPacePlan(strong)).toMatchObject({ redraws: 0, fellBack: false });
  });

  it('falls back to the even style when no draw meets the limits (F2)', () => {
    const impossible = { changePerSecond: 0, partOfAverage: 0 };
    const [one, two] = [1, 2].map(() => createPacePlan({ ...strong, limits: impossible }));
    expect(one).toMatchObject({ redraws: 20, fellBack: true, style: 'even' });
    expect(Math.abs((one?.timeAt(5000) ?? 0) / 2100 - 1)).toBeLessThan(0.02);
    for (let second = 0; second < 2100; second++)
      expect(one?.distanceAt(second)).toBe(two?.distanceAt(second));
  });
});
