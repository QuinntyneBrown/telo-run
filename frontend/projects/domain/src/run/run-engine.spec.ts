// Acceptance Test
// Traces to: L2-011, L2-013, L2-026, L2-032, L2-033, L2-034, L2-047
// Description: one engine, fed by time-stamped commands, gives the same run at any tick rate
import { createField } from '../racing/create-field';
import { RunEngine } from './run-engine';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const body = { kg: 70, birthYear: null, sex: null };

/** An engine whose run began at 0: the countdown took the five seconds before it. */
function running(speedKmh: number, distanceM: number | null = null): RunEngine {
  const engine = new RunEngine({ distanceM, speedKmh, field: [], body, year: 2026 });
  engine.start(-5 * SECOND);
  engine.advance(0);
  return engine;
}

describe('distance and time', () => {
  it('adds 10 km/h for 3 minutes and 12 km/h for 2 to 900 m (L2-011 AC1)', () => {
    const engine = running(10);
    engine.setSpeed(3 * MINUTE, 12);
    expect(engine.snapshot(5 * MINUTE).distanceM).toBeCloseTo(900, 6);
  });

  it('gives the same distance at every tick rate (L2-011 AC2)', () => {
    const totals = [SECOND, MINUTE].map((tick) => {
      const engine = running(10);
      for (let at = tick; at < 90_400; at += tick) engine.advance(at);
      engine.setSpeed(90_400, 12);
      for (let at = 2 * MINUTE; at <= 5 * MINUTE; at += tick) engine.advance(at);
      return engine.snapshot(5 * MINUTE).distanceM;
    });
    const exact = (90.4 * 10 + 209.6 * 12) / 3.6;
    for (const total of totals) expect(total).toBeCloseTo(exact, 9);
  });

  it('holds the distance while the belt stands still, and time goes on (L2-011 AC3)', () => {
    const engine = running(10);
    const before = engine.snapshot(MINUTE).distanceM;
    engine.setSpeed(MINUTE, 0);
    const after = engine.snapshot(90 * SECOND);
    expect(after.runningMs).toBe(90 * SECOND);
    expect(after.distanceM).toBe(before);
    expect(after.paceSeconds).toBeNull();
  });

  it('never lowers the distance, whatever the commands (L2-011 AC4)', () => {
    let chance = 42;
    const next = () => (chance = (chance * 48_271) % 2_147_483_647) / 2_147_483_647;
    for (let run = 0; run < 1000; run++) {
      const engine = running(10);
      let at = 0;
      let last = 0;
      for (let step = 0; step < 20; step++) {
        at += next() * 20 * SECOND - 2 * SECOND;
        const command = Math.floor(next() * 4);
        if (command === 0) engine.setSpeed(at, next() * 25);
        if (command === 1) engine.pause(at);
        if (command === 2) engine.resume(at);
        const { distanceM } = engine.snapshot(at);
        expect(distanceM).toBeGreaterThanOrEqual(last);
        last = distanceM;
      }
    }
  });

  it('gives 1.00 km after 6 minutes at 10 km/h (L2-026 AC5)', () => {
    expect(running(10).snapshot(6 * MINUTE).distanceM).toBeCloseTo(1000, 6);
  });
});

describe('calories', () => {
  it('uses a new incline from its own moment on (L2-013 AC2)', () => {
    const engine = running(10);
    expect(Math.abs((engine.snapshot(5 * MINUTE).kcal ?? 0) - 64.4)).toBeLessThan(0.1);
    engine.setIncline(5 * MINUTE, 1);
    expect(Math.abs((engine.snapshot(10 * MINUTE).kcal ?? 0) - 131.5)).toBeLessThan(0.1);
  });

  it('uses a real heart rate from the moment it arrives', () => {
    const engine = new RunEngine({
      distanceM: null,
      speedKmh: 10,
      field: [],
      body: { kg: 70, birthYear: 1986, sex: 'male' },
      year: 2026,
    });
    engine.start(0);
    engine.setHeartRate(6 * SECOND + 54 * SECOND + 5 * SECOND, {
      kind: 'live',
      bpm: 150,
      source: 'measured',
      device: 'Band',
    });
    expect(engine.snapshot(2 * MINUTE + 5 * SECOND).kcal).toBeCloseTo(12.8917 + 14.7039, 2);
  });
});

describe('start, pause and end', () => {
  it('counts down from 5 before anything starts (L2-032)', () => {
    const engine = new RunEngine({ distanceM: 5000, speedKmh: 10, field: [], body, year: 2026 });
    expect(engine.snapshot(0)).toMatchObject({ state: 'ready', countdown: null });
    engine.start(0);
    const shown = [0, 999, 1000, 4000, 4999].map((at) => engine.snapshot(at).countdown);
    expect(shown).toEqual([5, 5, 4, 1, 1]);
    expect(engine.snapshot(4999)).toMatchObject({ runningMs: 0, distanceM: 0, kcal: 0 });
    expect(engine.snapshot(5000)).toMatchObject({ state: 'running', countdown: null });
    expect(engine.snapshot(6000).distanceM).toBeCloseTo(10 / 3.6, 6);
  });

  it('takes a new speed during the countdown, and can be cancelled (L2-032)', () => {
    const engine = new RunEngine({ distanceM: null, speedKmh: 10, field: [], body, year: 2026 });
    engine.start(0);
    engine.setSpeed(2000, 12);
    expect(engine.snapshot(6000).distanceM).toBeCloseTo(12 / 3.6, 6);

    const cancelled = new RunEngine({ distanceM: null, speedKmh: 10, field: [], body, year: 2026 });
    cancelled.start(0);
    expect(cancelled.cancel(2000)).toBe(true);
    expect(cancelled.snapshot(MINUTE)).toMatchObject({ state: 'ready', distanceM: 0 });
  });

  it('starts at zero for a runner who stands still, who then stays on the line (L2-115)', () => {
    const engine = new RunEngine({ distanceM: null, speedKmh: 0, field: [], body, year: 2026 });
    expect(engine.start(0)).toBe(true);
    expect(engine.snapshot(MINUTE)).toMatchObject({ state: 'running', distanceM: 0 });
  });

  it('holds time, distance and calories in a pause (L2-033 AC1, L2-029 AC4)', () => {
    const engine = running(10);
    engine.pause(MINUTE);
    const held = engine.snapshot(MINUTE);
    expect(engine.snapshot(2 * MINUTE)).toEqual({ ...held, pausedMs: MINUTE });
    expect(held.state).toBe('paused');
  });

  it('counts down again, and goes on from where it held (L2-033 AC3, AC4)', () => {
    const engine = running(10);
    engine.pause(MINUTE);
    engine.resume(MINUTE + 115 * SECOND);
    expect(engine.snapshot(MINUTE + 115 * SECOND)).toMatchObject({
      state: 'resuming',
      countdown: 5,
    });
    const later = engine.snapshot(MINUTE + 120 * SECOND + 10 * SECOND);
    expect(later).toMatchObject({
      state: 'running',
      runningMs: 70 * SECOND,
      pausedMs: 120 * SECOND,
    });
    expect(later.distanceM).toBeCloseTo((10 / 3.6) * 70, 6);
    expect(later.averagePaceSeconds).toBeCloseTo(360, 6);
  });

  it('returns to the hold when paused during that countdown (L2-033 AC3)', () => {
    const engine = running(10);
    engine.pause(MINUTE);
    engine.resume(2 * MINUTE);
    expect(engine.pause(2 * MINUTE + 3 * SECOND)).toBe(true);
    expect(engine.snapshot(10 * MINUTE)).toMatchObject({ state: 'paused', runningMs: MINUTE });
  });

  it('never ends a paused run by itself (L2-033 AC5)', () => {
    const engine = running(10);
    engine.pause(MINUTE);
    expect(engine.snapshot(120 * MINUTE).state).toBe('paused');
  });

  it('ends an unfinished race where it is, without a place (L2-034 AC2)', () => {
    const engine = running(10, 5000);
    engine.end(12 * MINUTE);
    const ended = engine.snapshot(60 * MINUTE);
    expect(ended).toMatchObject({ state: 'ended', runningMs: 12 * MINUTE });
    expect(ended.distanceM).toBeCloseTo(2000, 6);
  });

  it('ignores a command that its state does not accept', () => {
    const engine = new RunEngine({ distanceM: 5000, speedKmh: 10, field: [], body, year: 2026 });
    expect([engine.pause(0), engine.resume(0), engine.end(0), engine.cancel(0)]).toEqual([
      false,
      false,
      false,
      false,
    ]);
    engine.start(0);
    engine.advance(MINUTE);
    engine.end(MINUTE);
    expect([
      engine.start(MINUTE),
      engine.setSpeed(MINUTE, 12),
      engine.setIncline(MINUTE, 2),
    ]).toEqual([false, false, false]);
  });
});

describe('the finish', () => {
  it('finds the exact time inside a tick (L2-047 AC1)', () => {
    const engine = running(11, 5000);
    for (let at = 250; at < 30 * MINUTE; at += 250) engine.advance(at);
    const finish = engine.snapshot(30 * MINUTE);
    expect(finish.state).toBe('finished');
    expect(finish.runningMs / SECOND).toBeCloseTo(1636.3636, 3);
    expect(finish.distanceLeftM).toBe(0);
  });

  it('adds nothing after the finish (L2-047 AC3)', () => {
    const engine = running(11, 5000);
    const finish = engine.snapshot(30 * MINUTE);
    expect(engine.snapshot(31 * MINUTE)).toEqual(finish);
    expect(finish.distanceM).toBe(5000);
    expect(finish.kcal).toBeCloseTo((finish.runningMs / MINUTE) * 14.0584, 2);
  });
});

describe('a race', () => {
  const field = createField(5000, { size: 3, level: 'steady' }, 42);
  const race = () => new RunEngine({ distanceM: 5000, speedKmh: 9, field, body, year: 2026 });
  const everyone = (engine: RunEngine, at: number) => {
    const { you, others } = engine.frame(at);
    return [you, ...others];
  };

  it('has everyone running behind the line, and crossing it together at zero (L2-046 AC1, L2-032 AC3)', () => {
    const engine = race();
    engine.start(0);
    const atThree = everyone(engine, 2 * SECOND);
    expect(engine.snapshot(2 * SECOND)).toMatchObject({ countdown: 3, distanceM: 0, runningMs: 0 });
    for (const { metres, speedKmh } of atThree) {
      expect(metres).toBeCloseTo((-3 * speedKmh) / 3.6, 6);
      expect(speedKmh).toBeGreaterThan(5);
    }
    for (const { metres } of everyone(engine, 5 * SECOND))
      expect(Math.abs(metres)).toBeLessThan(0.1);
    for (const { metres } of everyone(engine, 6 * SECOND)) expect(metres).toBeGreaterThan(1);
  });

  it('keeps everyone on course for zero when the speed changes during the countdown', () => {
    const engine = race();
    engine.start(0);
    engine.setSpeed(3 * SECOND, 18);
    expect(engine.frame(3 * SECOND).you.metres).toBeCloseTo(-10, 6);
    expect(engine.frame(5 * SECOND).you.metres).toBeCloseTo(0, 6);
  });

  it('gives each figure a lane of its own, with the runner in the middle', () => {
    expect(everyone(race(), 0).map(({ lane }) => lane)).toEqual([0, -1, 1, -2]);
  });

  it('holds the whole field in a pause, and through the countdown after it (L2-033 AC1)', () => {
    const engine = race();
    engine.start(0);
    engine.pause(65 * SECOND);
    const held = everyone(engine, 65 * SECOND).map(({ metres }) => metres);
    const places = engine.snapshot(65 * SECOND).standings;
    engine.resume(5 * MINUTE);
    const still = everyone(engine, 5 * MINUTE + 4 * SECOND);
    expect(still.map(({ metres }) => metres)).toEqual(held);
    expect(still.every(({ speedKmh }) => speedKmh === 0)).toBe(true);
    expect(engine.snapshot(5 * MINUTE + 4 * SECOND).standings).toBe(places);
  });

  it('never adapts the field to the runner (L2-038 AC6)', () => {
    const steady = race();
    const restless = race();
    for (const engine of [steady, restless]) engine.start(0);
    restless.setSpeed(65 * SECOND, 14);
    restless.pause(2 * MINUTE + 5 * SECOND);
    restless.resume(3 * MINUTE);
    const hold = 55 * SECOND + 5 * SECOND;
    for (const second of [200, 400, 800]) {
      const at = (second + 5) * SECOND;
      const metres = (engine: RunEngine, when: number) =>
        engine.frame(when).others.map((other) => other.metres);
      const expected = metres(steady, at);
      expect(expected).toHaveLength(3);
      for (const [index, value] of metres(restless, at + hold).entries())
        expect(value).toBeCloseTo(expected[index] ?? 0, 6);
    }
  });

  it('gives a place, and the same one at every tick rate', () => {
    for (const tick of [500, 30 * MINUTE]) {
      const engine = race();
      engine.start(0);
      for (let at = tick; at <= 40 * MINUTE; at += tick) engine.advance(at);
      const { state, standings } = engine.snapshot(40 * MINUTE);
      expect(state).toBe('finished');
      // 5 km at 9 km/h takes 2,000 s. Of the targets 1,848, 2,100 and 2,352 s only the first is faster.
      expect(standings.find(({ kind }) => kind === 'you')).toMatchObject({
        place: 2,
        finishedAt: 2000,
      });
      expect(standings).toHaveLength(4);
    }
  });

  it('updates the places at most once a second (L2-043 AC4)', () => {
    const engine = race();
    engine.start(0);
    const first = engine.snapshot(65_000).standings;
    expect(engine.snapshot(65_900).standings).toBe(first);
    expect(engine.snapshot(66_000).standings).not.toBe(first);
  });
});
