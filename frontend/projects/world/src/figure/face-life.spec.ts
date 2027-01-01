import { lifeAt } from './face-life';

const follow = (name: string, strides = 200): ReturnType<typeof lifeAt>[] =>
  Array.from({ length: strides * 40 }, (_, i) => lifeAt(i / 40, name));
/** The strides at which the eyes begin to shut. */
const blinks = (name: string): number[] => {
  const life = follow(name);
  return life.flatMap((l, i) =>
    i > 0 && l.blink > 0.5 && life[i - 1]!.blink <= 0.5 ? [i / 40] : [],
  );
};

describe('a face that lives (L2-060 AC12)', () => {
  it('blinks 3 to 14 strides apart, and opens the eyes again', () => {
    const at = blinks('mateo');
    expect(at.length).toBeGreaterThan(14);
    at.slice(1).forEach((t, i) => {
      expect(t - at[i]!).toBeGreaterThanOrEqual(3);
      expect(t - at[i]!).toBeLessThanOrEqual(14);
    });
    const shut = follow('mateo').filter((l) => l.blink > 0.25).length;
    expect(shut / (200 * 40)).toBeLessThan(0.1);
  });

  it('breathes once in two strides', () => {
    const life = follow('you', 20);
    const mouths = life.filter(
      (l, i) => i > 0 && l.breathe > 0.5 && life[i - 1]!.breathe <= 0.5,
    ).length;
    expect(mouths).toBe(10);
  });

  it('looks about, mostly at the path ahead', () => {
    const life = follow('ingrid');
    const ahead = life.filter((l) => Math.abs(l.yaw) < 0.12).length / life.length;
    expect(ahead).toBeGreaterThan(0.5);
    expect(Math.max(...life.map((l) => Math.abs(l.yaw)))).toBeGreaterThan(0.15);
    expect(Math.max(...life.map((l) => Math.abs(l.yaw)))).toBeLessThan(0.45);
  });

  it('gives each runner times of their own, and the same moment the same face', () => {
    expect(blinks('mateo')).not.toEqual(blinks('you'));
    expect(lifeAt(37.25, 'omar')).toEqual(lifeAt(37.25, 'omar'));
  });

  it('never jumps from one picture to the next', () => {
    const life = follow('kenji');
    life.slice(1).forEach((l, i) => {
      for (const part of ['blink', 'breathe', 'effort'] as const)
        expect(Math.abs(l[part] - life[i]![part])).toBeLessThan(0.55);
    });
  });
});
