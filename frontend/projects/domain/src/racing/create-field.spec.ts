// Acceptance Test
// Traces to: L2-037, L2-038, L2-039
// Description: a field is decided by its seed, with three styles and a name and look for each runner
import { createField } from './create-field';
import { fieldNames } from './field-names';

const ask = { size: 7, level: 'steady' } as const;

describe('createField', () => {
  it('always has the three pacing styles (L2-038 AC2)', () => {
    for (let seed = 1; seed <= 200; seed++)
      for (const size of [3, 5, 7, 11] as const) {
        const field = createField(1000, { ...ask, size }, seed);
        expect(field).toHaveLength(size);
        expect(new Set(field.map(({ style }) => style)).size).toBe(3);
      }
  });

  it('is decided by the seed alone (L2-038 AC5)', () => {
    const [one, same, other] = [42, 42, 43].map((seed) =>
      createField(5000, ask, seed).map(({ name, look, plan }) => ({
        name,
        look,
        metres: Array.from({ length: 2400 }, (_, second) => plan.distanceAt(second)),
      })),
    );
    expect(same).toEqual(one);
    expect(other?.map(({ metres }) => metres)).not.toEqual(one?.map(({ metres }) => metres));
  });

  it('gives each runner another name and look, and never the runner’s own kit (L2-039 AC1)', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const field = createField(1000, { ...ask, size: 11 }, seed);
      expect(new Set(field.map(({ id }) => id)).size).toBe(11);
      expect(new Set(field.map(({ name }) => name)).size).toBe(11);
      expect(new Set(field.map(({ look }) => JSON.stringify(look))).size).toBe(11);
      expect(field.every(({ look }) => look.kit >= 1 && look.kit <= 7)).toBe(true);
      const firstKits = field.slice(0, 7).map(({ look }) => look.kit);
      expect(new Set(firstKits).size).toBe(7);
    }
  });
});

describe('field names', () => {
  it('has 60 names of at least 8 cultures, without famous athletes (L2-039 AC3)', () => {
    const names = Object.values(fieldNames).flat();
    expect(new Set(names).size).toBe(60);
    expect(Object.keys(fieldNames).length).toBeGreaterThanOrEqual(8);
    const famous =
      /^(Usain|Eliud|Haile|Kenenisa|Mo|Paula|Zola|Sifan|Faith|Jakob|Emil|Paavo|Sebastian|Hicham|Allyson|Florence|Jesse|Tirunesh|Kipchoge|Bolt)$/;
    expect(names.filter((name) => famous.test(name))).toEqual([]);
  });
});
