import type { HeartRateView } from './heart-rate-view';

export type ConnectionState =
  'notConnected' | 'connecting' | 'connected' | 'reconnecting' | 'failed';

/** One value from a device, with the time it arrived and whether the simulated band made it. */
export interface Reading<T> {
  value: T;
  at: number;
  device: string;
  simulated: boolean;
}

const LOWEST_BPM = 30;
const HIGHEST_BPM = 240;
const STALE_MS = 30_000;

/** The heart rate to show now. A value that is old or impossible is never shown. */
export function currentHeartRate(
  state: ConnectionState,
  last: Reading<number> | null,
  now: number,
): HeartRateView {
  if (state === 'notConnected' || state === 'failed')
    return { kind: 'none', reason: 'notConnected' };
  if (state === 'reconnecting') return { kind: 'none', reason: 'signalLost' };
  if (state === 'connecting' || !last || !isHeartRate(last.value))
    return { kind: 'none', reason: 'waiting' };
  if (now - last.at > STALE_MS) return { kind: 'none', reason: 'signalLost' };
  return {
    kind: 'live',
    bpm: last.value,
    source: last.simulated ? 'simulated' : 'measured',
    device: last.device,
  };
}

/** Whoever keeps the last reading asks this first, so that an impossible value never replaces a valid one. */
export function isHeartRate(value: number): boolean {
  return value >= LOWEST_BPM && value <= HIGHEST_BPM;
}
