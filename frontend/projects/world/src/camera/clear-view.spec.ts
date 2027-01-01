import { clearWish } from './clear-view';
import type { CameraWish } from './shots';

const wish: CameraWish = { position: [0, 1.2, 4], target: [0, 1, -4], fieldOfView: 40 };
const you = { x: 0, z: 0 };

describe('a camera that someone stands in front of', () => {
  it('stays where it is when the view is open', () => {
    expect(clearWish(wish, you, [{ x: 3, z: 1 }])).toEqual(wish);
  });

  it('steps aside from a runner between it and you', () => {
    const now = clearWish(wish, you, [{ x: 0.1, z: 2 }]);
    expect(now.position[0]).toBeLessThan(-0.5);
    expect(now.position[2]).toBeCloseTo(4, 0);
    expect(now.target).toEqual(wish.target);
  });

  it('steps away from a runner who would fill the picture', () => {
    const now = clearWish(wish, you, [{ x: -0.5, z: 3.6 }]);
    expect(Math.hypot(now.position[0] + 0.5, now.position[2] - 3.6)).toBeGreaterThan(1.2);
  });

  it('moves smoothly as the runner comes past', () => {
    let before = clearWish(wish, you, [{ x: 0.3, z: 7 }]).position[0];
    for (let z = 6.98; z > -2; z -= 0.02) {
      const now = clearWish(wish, you, [{ x: 0.3, z }]).position[0];
      expect(Math.abs(now - before)).toBeLessThan(0.06);
      before = now;
    }
  });

  it('does not mind runners beyond you', () => {
    expect(clearWish(wish, you, [{ x: 0, z: -3 }])).toEqual(wish);
  });
});
