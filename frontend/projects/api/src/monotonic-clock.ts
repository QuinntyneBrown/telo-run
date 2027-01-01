import { InjectionToken } from '@angular/core';

export type Release = () => void;

/** A clock that never goes back or jumps. A change of the device's clock does not affect it. */
export interface MonotonicClock {
  /** Milliseconds from an unnamed start. */
  now(): number;
  /** Calls `tick` again and again until it is released. */
  every(ms: number, tick: () => void): Release;
}

export const MONOTONIC_CLOCK = new InjectionToken<MonotonicClock>('MonotonicClock');
