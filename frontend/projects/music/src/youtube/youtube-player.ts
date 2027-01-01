import { signal } from '@angular/core';
import type { MonotonicClock, MusicPlayer, PlayerEvent, PlayerState, Release } from '@telo-run/api';
import { playerFailure, type PlaylistEntry } from '@telo-run/domain';
import { Subject } from 'rxjs';

/** The part of YouTube's IFrame API that the app uses. */
export interface YouTubeApi {
  Player: new (host: HTMLElement, options: object) => YouTubeInstance;
}

export interface YouTubeInstance {
  loadVideoById(id: string): void;
  playVideo(): void;
  pauseVideo(): void;
  setVolume(percent: number): void;
  destroy(): void;
}

const HOST = 'https://www.youtube-nocookie.com';
const NO_PLAYBACK_MS = 10_000;
const BLOCKED_MS = 3_000;
/** YouTube's player states: ended, playing, paused, unstarted and cued. */
const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;
const HELD_BACK = [-1, 5];

/** The runner's consent is asked before this is built, because loading the player sends data to YouTube. */
export class YouTubePlayer implements MusicPlayer {
  readonly state = signal<PlayerState>('idle');
  readonly events = new Subject<PlayerEvent>();

  private player: YouTubeInstance | null = null;
  private entry: PlaylistEntry | null = null;
  private noPlayback: Release = () => undefined;
  private blocked: Release = () => undefined;
  private volume = 100;

  constructor(
    private readonly clock: MonotonicClock,
    private readonly load: () => Promise<YouTubeApi>,
    private readonly host: () => HTMLElement,
  ) {}

  async play(entry: PlaylistEntry): Promise<void> {
    this.entry = entry;
    this.state.set('loading');
    this.watch();
    try {
      this.player ??= await this.create();
    } catch {
      this.report('unreachable');
      return;
    }
    if (this.entry !== entry) return;
    this.player.loadVideoById(entry.videoId);
    this.player.playVideo();
  }

  pause(): void {
    this.player?.pauseVideo();
    this.state.set('paused');
  }

  resume(): void {
    this.player?.playVideo();
  }

  setVolume(percent: number): void {
    this.volume = Math.min(100, Math.max(0, percent));
    this.player?.setVolume(this.volume);
  }

  close(): void {
    this.stopWatching();
    this.player?.destroy();
    this.player = null;
    this.entry = null;
    this.state.set('idle');
  }

  private async create(): Promise<YouTubeInstance> {
    const api = await this.load();
    return new Promise((done) => {
      const player: YouTubeInstance = new api.Player(this.host(), {
        host: HOST,
        playerVars: { playsinline: 1, origin: globalThis.location?.origin },
        events: {
          onReady: () => {
            player.setVolume(this.volume);
            done(player);
          },
          onStateChange: ({ data }: { data: number }) => this.changed(data),
          onError: ({ data }: { data: number }) => this.report(playerFailure(data)),
        },
      });
    });
  }

  private changed(state: number): void {
    if (state === PLAYING) {
      this.stopWatching();
      this.state.set('playing');
      this.emit('playing');
    } else if (state === ENDED) this.emit('ended');
    else if (state === PAUSED) this.state.set('paused');
    else if (HELD_BACK.includes(state) && this.state() === 'loading') {
      this.blocked();
      this.blocked = this.clock.every(BLOCKED_MS, () => this.report('needsPress'));
    }
  }

  /** Nothing playing within 10 seconds means YouTube cannot be reached (L2-072). */
  private watch(): void {
    this.stopWatching();
    this.noPlayback = this.clock.every(NO_PLAYBACK_MS, () => this.report('unreachable'));
  }

  private stopWatching(): void {
    this.noPlayback();
    this.blocked();
  }

  private report(kind: PlayerEvent['kind']): void {
    this.stopWatching();
    this.state.set('paused');
    this.emit(kind);
  }

  private emit(kind: PlayerEvent['kind']): void {
    if (this.entry) this.events.next({ entry: this.entry.id, kind });
  }
}
