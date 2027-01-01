/** What the app knows about heart rate at one moment. A stale or doubtful value is never live. */
export type HeartRateView =
  | { kind: 'live'; bpm: number; source: 'measured' | 'simulated'; device: string }
  | { kind: 'none'; reason: 'notConnected' | 'signalLost' | 'noSkinContact' | 'waiting' };
