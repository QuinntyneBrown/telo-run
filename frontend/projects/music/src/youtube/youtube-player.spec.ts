// Acceptance Test
// Traces to: L2-072, L2-073
// Description: one privacy-friendly player that reports what happens and never stops the app
import type { MonotonicClock, PlayerEvent, Release } from '@telo-run/api';
import { YouTubePlayer, type YouTubeApi } from './youtube-player';

/** Time passes only when a test says so. */
class StubClock implements MonotonicClock {
  private time = 0;
  readonly timers = new Set<{ due: number; tick: () => void }>();
  now() {
    return this.time;
  }
  every(ms: number, tick: () => void): Release {
    const timer = { due: this.time + ms, tick };
    this.timers.add(timer);
    return () => this.timers.delete(timer);
  }
  pass(ms: number) {
    this.time += ms;
    for (const timer of [...this.timers]) if (timer.due <= this.time) timer.tick();
  }
}

class StubPlayer {
  static all: StubPlayer[] = [];
  readonly calls: string[] = [];
  destroyed = false;
  constructor(
    readonly host: unknown,
    readonly options: Record<string, unknown> & {
      events: Record<string, (event: { data: number }) => void>;
    },
  ) {
    StubPlayer.all.push(this);
  }
  loadVideoById(id: string) {
    this.calls.push(`load ${id}`);
  }
  playVideo() {
    this.calls.push('play');
  }
  pauseVideo() {
    this.calls.push('pause');
  }
  setVolume(percent: number) {
    this.calls.push(`volume ${percent}`);
  }
  destroy() {
    this.destroyed = true;
  }
  emit(name: string, data: number) {
    this.options.events[name]?.({ data });
  }
}

const entry = (id: string) => ({ id, videoId: 'xfgZRgPkoME', name: id, unavailable: false });
const flush = async () => {
  for (let index = 0; index < 20; index++) await Promise.resolve();
};

function setup(load?: () => Promise<YouTubeApi>) {
  StubPlayer.all = [];
  const clock = new StubClock();
  const events: PlayerEvent[] = [];
  const api = { Player: StubPlayer } as unknown as YouTubeApi;
  const player = new YouTubePlayer(clock, load ?? (async () => api), () => ({}) as HTMLElement);
  player.events.subscribe((event) => events.push(event));
  const ready = async (id = 'a') => {
    const done = player.play(entry(id));
    await flush();
    StubPlayer.all[0]?.emit('onReady', 0);
    await done;
    return StubPlayer.all[0]!;
  };
  return { clock, player, events, ready };
}

describe('YouTubePlayer', () => {
  it('creates one player on the privacy host and reuses it', async () => {
    const { player, ready } = setup();
    const stub = await ready('a');
    expect(stub.options['host']).toBe('https://www.youtube-nocookie.com');
    expect(stub.calls).toContain('load xfgZRgPkoME');
    await player.play(entry('b'));
    expect(StubPlayer.all).toHaveLength(1);
    player.close();
    expect(stub.destroyed).toBe(true);
    expect(player.state()).toBe('idle');
  });

  it('reports playing, ended and errors for the entry', async () => {
    const { player, events, ready } = setup();
    const stub = await ready();
    stub.emit('onStateChange', 1);
    expect(player.state()).toBe('playing');
    stub.emit('onStateChange', 0);
    stub.emit('onError', 101);
    stub.emit('onError', 153);
    expect(events).toEqual([
      { entry: 'a', kind: 'playing' },
      { entry: 'a', kind: 'ended' },
      { entry: 'a', kind: 'unavailable' },
      { entry: 'a', kind: 'cannotPlay' },
    ]);
  });

  it('says unreachable after 10 seconds without playback', async () => {
    const { clock, events, ready } = setup();
    await ready();
    clock.pass(10_000);
    expect(events).toEqual([{ entry: 'a', kind: 'unreachable' }]);
    expect(clock.timers.size).toBe(0);
  });

  it('asks for a press when the browser blocks the start', async () => {
    const { clock, events, ready } = setup();
    const stub = await ready();
    stub.emit('onStateChange', 5);
    clock.pass(3000);
    expect(events).toEqual([{ entry: 'a', kind: 'needsPress' }]);
  });

  it('says unreachable when the script cannot load, and tries again next time', async () => {
    let attempts = 0;
    const { player, events } = setup(async () => {
      attempts++;
      throw new Error('blocked');
    });
    await player.play(entry('a'));
    await player.play(entry('a'));
    expect(events).toEqual([
      { entry: 'a', kind: 'unreachable' },
      { entry: 'a', kind: 'unreachable' },
    ]);
    expect(attempts).toBe(2);
  });
});
