import { describe, expect, it } from 'vitest';
import { inTheWay } from './trees-layer';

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
