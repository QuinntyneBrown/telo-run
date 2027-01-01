// Acceptance Test
// Traces to: L2-103
// Description: the start, each kilometre, place changes and the finish are spoken, and numbers are not
import { Announcer } from './announcer';

const at = (runningMs: number, distanceM: number, place: number, state = 'running') => ({
  state,
  runningMs,
  distanceM,
  place,
  size: 8,
});

describe('Announcer', () => {
  it('says the start, each kilometre, and a place change at most once in 10 seconds', () => {
    const say = new Announcer(1000, 'kilometre');
    expect(say.next(at(0, 0, 4, 'countdown'))).toBeNull();
    expect(say.next(at(0, 0, 4))).toBe('Go.');
    expect(say.next(at(1000, 3, 4))).toBeNull();
    expect(say.next(at(2000, 6, 3))).toBeNull();
    expect(say.next(at(11_000, 30, 3))).toBe('3rd of 8.');
    expect(say.next(at(12_000, 33, 2))).toBeNull();
    expect(say.next(at(360_000, 1001, 2))).toBe('1 kilometre. 2nd of 8.');
    expect(say.next(at(1_800_000, 5000, 1, 'finished'))).toBe('Finished, 1st of 8.');
    expect(say.next(at(1_800_000, 5000, 1, 'finished'))).toBeNull();
  });
});
