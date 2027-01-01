import { placeOnStretch } from './stretch';

const length = 1100;

describe('a race on the stretch of course that is built', () => {
  it('starts with room behind for the runners who follow', () => {
    expect(placeOnStretch(0, 0, length).metres).toBeGreaterThanOrEqual(40);
  });

  it('keeps the gaps of the race', () => {
    const you = placeOnStretch(2345, 2345, length);
    const rival = placeOnStretch(2345, 2357, length);
    expect(rival.metres - you.metres).toBeCloseTo(12);
    expect(rival.round).toBe(you.round);
  });

  it('runs the stretch again when it ends, and says that it did', () => {
    const last = placeOnStretch(0, 0, length);
    let before = last.metres;
    let rounds = 0;
    for (let metres = 1; metres < 5000; metres++) {
      const now = placeOnStretch(metres, metres, length);
      expect(now.metres).toBeGreaterThanOrEqual(40);
      expect(now.metres).toBeLessThanOrEqual(length - 40);
      if (now.round === last.round + rounds) expect(now.metres - before).toBeCloseTo(1);
      else rounds++;
      before = now.metres;
    }
    expect(rounds).toBe(4);
  });

  it('hides someone who is beyond either end', () => {
    expect(placeOnStretch(0, 2000, length).shown).toBe(false);
    expect(placeOnStretch(0, -200, length).shown).toBe(false);
    expect(placeOnStretch(0, 100, length).shown).toBe(true);
  });
});
