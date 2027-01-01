// Acceptance Test
// Traces to: L2-095
// Description: a gap of more than 5 seconds between heartbeats means the device slept
import { sleptAt } from './sleep-detector';

describe('sleep detector', () => {
  it('names the last heartbeat before a long gap', () => {
    expect(sleptAt({ number: 1, at: 1000 }, { number: 2, at: 2000 })).toBeNull();
    expect(sleptAt({ number: 1, at: 1000 }, { number: 2, at: 6000 })).toBeNull();
    expect(sleptAt({ number: 1, at: 1000 }, { number: 2, at: 6001 })).toBe(1000);
    expect(sleptAt(null, { number: 1, at: 9000 })).toBeNull();
  });
});
