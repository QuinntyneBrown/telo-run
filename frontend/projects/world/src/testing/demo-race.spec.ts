import { PEOPLE } from '../race/cast';
import { demoRace } from './demo-race';

describe('the race of the standalone page', () => {
  it('has eight different people at their own speeds', () => {
    const race = demoRace(1, 300, 1000);
    const early = race(0);
    const late = race(60);
    const speeds = early.map((r, i) => ((late[i]!.metres - r.metres) / 60).toFixed(2));
    expect(new Set(PEOPLE).size).toBe(8);
    expect(new Set(speeds).size).toBe(8);
  });

  it('gives the same race for the same seed, and another for another', () => {
    expect(demoRace(4, 300, 1000)(12.5)).toEqual(demoRace(4, 300, 1000)(12.5));
    expect(demoRace(4, 300, 1000)(12.5)).not.toEqual(demoRace(5, 300, 1000)(12.5));
  });

  it('keeps everyone on the path and apart from each other', () => {
    const race = demoRace(1, 300, 1000);
    for (let s = 0; s < 60; s += 0.5) {
      const now = race(s);
      for (const a of now) {
        expect(Math.abs(a.lateral)).toBeLessThan(0.8);
        for (const b of now)
          if (a.id < b.id)
            expect(Math.hypot(a.metres - b.metres, a.lateral - b.lateral)).toBeGreaterThan(0.45);
      }
    }
  });
});
