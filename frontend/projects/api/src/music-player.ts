import { InjectionToken, type Signal } from '@angular/core';
import type { PlayerFailure, PlaylistEntry } from '@telo-run/domain';
import type { Observable } from 'rxjs';

export type PlayerState = 'idle' | 'loading' | 'playing' | 'paused';

export interface PlayerEvent {
  entry: string;
  kind: 'playing' | 'ended' | PlayerFailure;
}

/** One music player at most. It never calls into the run (L2-072). */
export interface MusicPlayer {
  readonly state: Signal<PlayerState>;
  readonly events: Observable<PlayerEvent>;
  play(entry: PlaylistEntry): Promise<void>;
  pause(): void;
  resume(): void;
  setVolume(percent: number): void;
  close(): void;
}

export const MUSIC_PLAYER = new InjectionToken<MusicPlayer>('MusicPlayer');
