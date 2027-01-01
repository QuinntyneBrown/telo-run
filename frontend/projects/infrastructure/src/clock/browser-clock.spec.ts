// Acceptance Test
// Traces to: L2-094
// Description: time comes from a clock that a change of the device's clock does not move
import { BrowserClock } from './browser-clock';

describe('BrowserClock', () => {
  beforeEach(() =>
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance', 'Date'] }),
  );
  afterEach(() => vi.useRealTimers());

  it('does not follow the device’s clock (AC1)', () => {
    const clock = new BrowserClock();
    const before = clock.now();
    vi.advanceTimersByTime(1000);
    vi.setSystemTime(new Date('2001-01-01'));
    expect(clock.now() - before).toBeCloseTo(1000, 6);
  });

  it('ticks until it is released', () => {
    const tick = vi.fn();
    const release = new BrowserClock().every(500, tick);
    vi.advanceTimersByTime(1600);
    expect(tick).toHaveBeenCalledTimes(3);
    release();
    vi.advanceTimersByTime(5000);
    expect(tick).toHaveBeenCalledTimes(3);
  });
});
