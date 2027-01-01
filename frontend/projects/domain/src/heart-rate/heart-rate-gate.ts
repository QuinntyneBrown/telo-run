import type { HeartRateView } from './heart-rate-view';

export interface HeartRateSource {
  source: 'band' | 'monitor';
  device: string;
  simulated: boolean;
}

interface Held extends HeartRateSource {
  bpm: number | null;
  at: number;
  contact: boolean;
}

const staleAfterMs = { band: 30_000, monitor: 10_000 };
const lowest = 30;
const highest = 240;

/**
 * Owns what counts as live heart rate: the range, how old a reading may be, and which source wins. A standard monitor
 * is used before the band when both are live (L2-022). The caller gives the time.
 */
export class HeartRateGate {
  private readonly held = new Map<HeartRateSource['source'], Held>();

  connected(source: HeartRateSource, at: number): void {
    this.held.set(source.source, { ...source, bpm: null, at, contact: true });
  }

  disconnected({ source }: HeartRateSource): void {
    this.held.delete(source);
  }

  /** The link dropped: nothing read before stays live. */
  dropped({ source }: HeartRateSource): void {
    const held = this.held.get(source);
    if (held) this.held.set(source, { ...held, bpm: null, at: Number.NEGATIVE_INFINITY });
  }

  noSkinContact(source: HeartRateSource): void {
    const held = this.held.get(source.source);
    this.held.set(source.source, { ...source, bpm: null, at: held?.at ?? 0, contact: false });
  }

  reading(source: HeartRateSource, bpm: number, at: number): void {
    if (bpm < lowest || bpm > highest) return;
    this.held.set(source.source, { ...source, bpm, at, contact: true });
  }

  view(at: number): HeartRateView {
    const sources = [this.held.get('monitor'), this.held.get('band')].filter((held) => !!held);
    const live = sources.find(
      (held) => held.bpm !== null && at - held.at <= staleAfterMs[held.source],
    );
    if (live && live.bpm !== null)
      return {
        kind: 'live',
        bpm: live.bpm,
        source: live.simulated ? 'simulated' : 'measured',
        device: live.device,
      };
    const preferred = sources[0];
    if (!preferred) return { kind: 'none', reason: 'notConnected' };
    if (!preferred.contact) return { kind: 'none', reason: 'noSkinContact' };
    const waiting = preferred.bpm === null && at - preferred.at <= staleAfterMs[preferred.source];
    return { kind: 'none', reason: waiting ? 'waiting' : 'signalLost' };
  }
}
