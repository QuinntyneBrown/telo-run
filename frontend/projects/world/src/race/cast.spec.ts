import { personFor } from './cast';

const look = { body: 0, skin: 0, hair: 0, kit: 1 } as const;

describe('who runs as whom', () => {
  it('gives the pink kit to you alone', () => {
    expect(personFor({ ...look, kit: 0 }, 0)).toBe('you');
    for (let i = 0; i < 20; i++) expect(personFor({ ...look, kit: 3 }, i)).not.toBe('you');
  });

  it('gives a field of seven seven different people', () => {
    const kits = [1, 2, 3, 4, 5, 6, 7] as const;
    expect(new Set(kits.map((kit, i) => personFor({ ...look, kit }, i))).size).toBe(7);
    expect(new Set(kits.map((_, i) => personFor({ ...look, kit: 1 }, i))).size).toBe(7);
  });

  it('gives the same people every time', () => {
    expect(personFor(look, 2)).toBe(personFor(look, 2));
  });
});
