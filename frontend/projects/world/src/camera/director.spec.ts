import { describe, expect, it } from 'vitest';
import type { DirectorView } from './director';
import { Director } from './director';

const steady: DirectorView = {
  gapAhead: 20,
  gapBehind: 20,
  gradient: 0,
  longView: false,
  remaining: 4000,
  surging: false,
};

/** Runs the director four times a second and lists each shot with how long it was held. */
function film(
  director: Director,
  seconds: number,
  view: (t: number) => DirectorView,
): { shot: string; held: number; at: number }[] {
  const shots: { shot: string; held: number; at: number }[] = [];
  for (let t = 0; t < seconds; t += 0.25) {
    const { shot } = director.choose(t, view(t));
    const last = shots.at(-1);
    if (last?.shot === shot) last.held += 0.25;
    else shots.push({ shot, held: 0.25, at: t });
  }
  return shots;
}

describe('L2-059 AC5 the director', () => {
  it('opens with Chase and spends at least half of a steady run there', () => {
    const shots = film(new Director(7), 1800, () => steady);
    expect(shots[0]!.shot).toBe('chase');
    const chase = shots.filter((s) => s.shot === 'chase').reduce((sum, s) => sum + s.held, 0);
    expect(chase / 1800).toBeGreaterThanOrEqual(0.5);
  });

  it('shares the rest between Side, Front and Ground, and holds each for 6 to 20 seconds', () => {
    const shots = film(new Director(7), 1800, () => steady).slice(0, -1);
    expect(new Set(shots.map((s) => s.shot))).toEqual(
      new Set(['chase', 'side', 'front', 'ground']),
    );
    for (const s of shots) {
      expect(s.held).toBeGreaterThanOrEqual(6);
      expect(s.held).toBeLessThanOrEqual(20);
    }
  });

  it('cuts to a Duel when a rival comes within 3 seconds, and does not stay there', () => {
    const shots = film(new Director(3), 240, (t) => ({ ...steady, gapAhead: t < 60 ? 9 : 2.4 }));
    const duel = shots.find((s) => s.shot === 'duel')!;
    expect(duel.at).toBeGreaterThanOrEqual(60);
    expect(duel.at).toBeLessThanOrEqual(66);
    expect(duel.held).toBeLessThanOrEqual(20);
  });

  it('shows Sky when a climb begins or a long view opens', () => {
    expect(
      film(new Director(1), 90, (t) => ({ ...steady, gradient: t > 40 ? 0.07 : 0 })).some(
        (s) => s.shot === 'sky' && s.at >= 40 && s.at <= 46,
      ),
    ).toBe(true);
    expect(
      film(new Director(1), 90, (t) => ({ ...steady, longView: t > 40 })).some(
        (s) => s.shot === 'sky' && s.at >= 40 && s.at <= 46,
      ),
    ).toBe(true);
  });

  it('shows the Finish in the last 400 m', () => {
    const shots = film(new Director(2), 60, (t) => ({ ...steady, remaining: 500 - t * 4 }));
    expect(shots.some((s) => s.shot === 'finish' && s.at >= 25 && s.at <= 31)).toBe(true);
  });

  it('keeps a shot the runner holds until they let go', () => {
    const director = new Director(4);
    director.hold('side');
    expect(
      new Set(
        film(director, 120, (t) => ({ ...steady, gapAhead: t > 20 ? 1 : 9 })).map((s) => s.shot),
      ),
    ).toEqual(new Set(['side']));
    director.hold(null);
    expect(film(director, 120, () => steady).length).toBeGreaterThan(1);
  });

  it('stays in one Chase without cuts under reduced motion (L2-104)', () => {
    const director = new Director(4, { still: true });
    expect(
      film(director, 300, (t) => ({
        ...steady,
        gapAhead: 1,
        gradient: 0.1,
        remaining: 600 - t * 4,
      })).map((s) => s.shot),
    ).toEqual(['chase']);
  });

  it('skips a shot that would be blocked', () => {
    const director = new Director(7);
    const blocked = { ...steady, blocked: ['side', 'ground'] as const };
    expect(new Set(film(director, 900, () => blocked).map((s) => s.shot))).toEqual(
      new Set(['chase', 'front']),
    );
  });
});
