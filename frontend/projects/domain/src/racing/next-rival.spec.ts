// Acceptance Test
// Traces to: L2-043
// Description: the gap names the next runner ahead, or the one behind a leader (AC2)
import { nextRival } from './next-rival';
import type { Standing } from './standings';

const order = (...ids: string[]): Standing[] =>
  ids.map((id, index) => ({
    place: index + 1,
    id,
    name: id,
    kind: id === 'you' ? 'you' : 'simulated',
    gapSeconds: 1,
    gapMetres: 1,
    finishedAt: null,
  }));

describe('nextRival', () => {
  it('is the next runner ahead', () =>
    expect(nextRival(order('a', 'b', 'you', 'c'))?.name).toBe('b'));
  it('is the runner behind when you lead', () =>
    expect(nextRival(order('you', 'b', 'c'))?.name).toBe('b'));
  it('is nobody when you run alone', () => expect(nextRival(order('you'))).toBeNull());
});
