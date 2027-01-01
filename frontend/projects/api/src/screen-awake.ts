import type { Signal } from '@angular/core';
import { InjectionToken } from '@angular/core';

export type AwakeState = 'held' | 'released' | 'unavailable';

/** Keeps the screen lit during a run. A refusal is a state, never an error. */
export interface ScreenAwake {
  readonly state: Signal<AwakeState>;
  hold(): Promise<void>;
  release(): Promise<void>;
}

export const SCREEN_AWAKE = new InjectionToken<ScreenAwake>('ScreenAwake');
