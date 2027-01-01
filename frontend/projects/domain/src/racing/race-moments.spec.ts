// Acceptance Test
// Traces to: L2-045
// Description: passes, a close rival, the final stretch and splits, one calm message at a time
import { RaceMoments, type MomentInput } from './race-moments';
import type { Standing } from './standings';

const runner = (name: string, gapSeconds: number | null, kind: Standing['kind'] = 'simulated') =>
  ({ id: name, name, kind, gapSeconds, gapMetres: 0, finishedAt: null, place: 0 }) as Standing;
const you = runner('You', null, 'you');
const at = (seconds: number, standings: Standing[], more: Partial<MomentInput> = {}) => ({
  state: 'running',
  runningMs: seconds * 1000,
  distanceM: seconds * 3,
  raceM: 5000,
  everyM: 1000,
  standings,
  ...more,
});
const ana = runner('Ana', 8);
const bo = runner('Bo', 9);

describe('RaceMoments', () => {
  it('names whoever you pass, and whoever passes you, for 3 seconds', () => {
    const moments = new RaceMoments();
    expect(moments.next(at(20, [ana, you, bo])).message).toBeNull();
    expect(moments.next(at(21, [you, ana, bo])).message).toBe('You passed Ana');
    expect(moments.next(at(23.5, [you, ana, bo])).message).toBe('You passed Ana');
    expect(moments.next(at(24, [you, ana, bo])).message).toBeNull();
    expect(moments.next(at(30, [ana, you, bo])).message).toBe('Ana passed you');
  });

  it('names an earlier run by its date', () => {
    const moments = new RaceMoments();
    const ghost = runner('You, 31 Dec', 8, 'ghost');
    moments.next(at(20, [ghost, you]));
    expect(moments.next(at(21, [you, ghost])).message).toBe('You passed your run of 31 Dec');
    moments.next(at(26, [you, ghost]));
    expect(moments.next(at(30, [ghost, you])).message).toBe('Your run of 31 Dec passed you');
  });

  it('leaves 5 seconds between messages, and drops a pass that is no longer news', () => {
    const moments = new RaceMoments();
    moments.next(at(20, [ana, bo, you]));
    expect(moments.next(at(21, [ana, you, bo])).message).toBe('You passed Bo');
    expect(moments.next(at(22, [you, ana, bo])).message).toBe('You passed Bo');
    expect(moments.next(at(24, [you, ana, bo])).message).toBeNull();
    expect(moments.next(at(29, [you, ana, bo])).message).toBeNull();
  });

  it('takes back a pass that was undone before it was said', () => {
    const moments = new RaceMoments();
    moments.next(at(20, [ana, bo, you]));
    moments.next(at(21, [ana, you, bo]));
    moments.next(at(26, [you, ana, bo]));
    moments.next(at(27, [ana, you, bo]));
    expect(moments.next(at(29, [ana, you, bo])).message).toBe('Ana passed you');
  });

  it('marks the last 400 metres of a race of 1 km or more', () => {
    const moments = new RaceMoments();
    moments.next(at(100, [you, ana], { distanceM: 4590 }));
    expect(moments.next(at(101, [you, ana], { distanceM: 4601 })).message).toBe('Final stretch');
    expect(moments.next(at(106, [you, ana], { distanceM: 4620 })).message).toBeNull();
    const short = new RaceMoments();
    short.next(at(100, [you, ana], { distanceM: 390, raceM: 800 }));
    expect(short.next(at(101, [you, ana], { distanceM: 401, raceM: 800 })).message).toBeNull();
  });

  it('marks a rival who stays within 3 seconds for 10 seconds', () => {
    const moments = new RaceMoments();
    const near = [runner('Ana', 2), you, bo];
    expect(moments.next(at(20, near)).close).toBe(false);
    expect(moments.next(at(29, near)).close).toBe(false);
    expect(moments.next(at(30, near)).close).toBe(true);
    expect(moments.next(at(31, [runner('Ana', 3.4), you, bo])).close).toBe(false);
  });

  it('gives each split for 5 seconds, with its difference', () => {
    const moments = new RaceMoments();
    moments.next(at(0, [you], { distanceM: 0 }));
    moments.next(at(359, [you], { distanceM: 998 }));
    expect(moments.next(at(361, [you], { distanceM: 1002 })).split).toEqual({
      time: '6:00',
      text: 'Km 1',
    });
    expect(moments.next(at(366, [you], { distanceM: 1018 })).split).toBeNull();
    moments.next(at(659, [you], { distanceM: 1996 }));
    expect(moments.next(at(661, [you], { distanceM: 2004 })).split).toEqual({
      time: '5:00',
      text: 'Km 2, 60 s faster',
    });
  });

  it('says miles in miles, and nothing outside a run', () => {
    const moments = new RaceMoments();
    const miles = { everyM: 1609.344 };
    moments.next(at(0, [you], { distanceM: 0, ...miles }));
    expect(moments.next(at(600, [you], { distanceM: 1610, ...miles })).split?.text).toBe('Mile 1');
    expect(moments.next(at(600, [you, ana], { state: 'paused' }))).toEqual({
      message: null,
      split: null,
      close: false,
    });
  });
});
