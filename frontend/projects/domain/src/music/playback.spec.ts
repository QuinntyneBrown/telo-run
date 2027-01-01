// Acceptance Test
// Traces to: L2-072, L2-071
// Description: player errors, repeat order and stopping after one failed round
import { firstEntries } from './playlist';
import { FailureRound, nextEntry, playerFailure } from './playback';

describe('playback rules', () => {
  it('sorts player errors into kinds', () => {
    for (const code of [100, 101, 150]) expect(playerFailure(code)).toBe('unavailable');
    for (const code of [2, 5, 153]) expect(playerFailure(code)).toBe('cannotPlay');
  });

  it('follows the repeat setting and skips unavailable entries', () => {
    const [a, b] = firstEntries() as [
      ReturnType<typeof firstEntries>[number],
      ReturnType<typeof firstEntries>[number],
    ];
    const list = [a, b];
    expect(nextEntry(list, a.id, 'all')?.id).toBe(b.id);
    expect(nextEntry(list, b.id, 'all')?.id).toBe(a.id);
    expect(nextEntry(list, b.id, 'off')).toBeUndefined();
    expect(nextEntry(list, b.id, 'one')?.id).toBe(b.id);
    expect(nextEntry([a, { ...b, unavailable: true }], a.id, 'all')?.id).toBe(a.id);
    expect(
      nextEntry(
        [
          { ...a, unavailable: true },
          { ...b, unavailable: true },
        ],
        a.id,
        'all',
      ),
    ).toBeUndefined();
  });

  it('stops once every entry has failed since the last that played', () => {
    const round = new FailureRound();
    expect(round.failed('a', 2)).toBe(false);
    expect(round.failed('a', 2)).toBe(false);
    expect(round.failed('b', 2)).toBe(true);
    round.played();
    expect(round.failed('b', 2)).toBe(false);
  });
});
