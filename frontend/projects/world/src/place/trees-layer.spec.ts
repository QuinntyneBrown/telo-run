import { describe, expect, it } from 'vitest';
import { inTheWay, levelShares } from './trees-layer';

const camera = { x: 0, y: 8, z: 0 };
const you = { x: 0, y: 1, z: -13 };

describe('a tree before the lens', () => {
  it('is left out when its crown covers the line from the camera to you', () => {
    expect(inTheWay(camera, you, [0.5, 0, -6, 12], 0)).toBe(1);
    expect(inTheWay(camera, you, [1, 0, 1, 12], 0)).toBe(1);
  });
  it('stays when it stands clear to the side, or beyond you', () => {
    expect(inTheWay(camera, you, [9, 0, -6, 12], 0)).toBe(0);
    expect(inTheWay(camera, you, [0, 0, -20, 12], 0)).toBe(0);
  });
  it('stays when the line passes over it', () => {
    expect(inTheWay(camera, you, [0, 0, -2, 3], 0)).toBe(0);
  });
  it('goes gradually as it comes near the line', () => {
    const some = inTheWay(camera, you, [3.9, 0, -6, 12], 0);
    expect(some).toBeGreaterThan(0);
    expect(some).toBeLessThan(1);
  });
});

describe('a tree further and further away', () => {
  it('is always drawn whole by one level at least', () => {
    for (let away = 1; away < 400; away += 0.5)
      expect(Math.max(...levelShares(away, 40, 190)), `${away} m`).toBe(1);
  });
  it('changes level a little at a time', () => {
    for (let away = 1; away < 400; away += 0.1) {
      const now = levelShares(away, 40, 190);
      const next = levelShares(away + 0.1, 40, 190);
      now.forEach((v, n) => expect(Math.abs(v - next[n]!)).toBeLessThan(0.05));
    }
  });
  it('is drawn once, except while it changes', () => {
    expect(levelShares(20, 40, 190)).toEqual([1, 0, 0]);
    expect(levelShares(100, 40, 190)).toEqual([0, 1, 0]);
    expect(levelShares(300, 40, 190)).toEqual([0, 0, 1]);
  });
});
