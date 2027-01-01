import { computed, inject, Injectable, signal } from '@angular/core';
import {
  FITPRO_BAND,
  HEART_RATE_MONITOR,
  MONOTONIC_CLOCK,
  SIMULATED_BAND,
  type ConnectResult,
  type Release,
} from '@telo-run/api';
import { Subject } from 'rxjs';
import { currentHeartRate, isHeartRate, type BandTotals, type Reading } from '@telo-run/domain';

const SECOND = 1000;
/** A connected band that has given nothing for this long needs help (L2-021). */
const SILENT_AFTER_MS = 60_000;

export type SourceKind = 'simulated' | 'band' | 'monitor';

/** Keeps the last valid heart rate of the chosen source, and lets it grow stale. One source at a time. */
@Injectable({ providedIn: 'root' })
export class BandMonitor {
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly sources = {
    simulated: inject(SIMULATED_BAND),
    band: inject(FITPRO_BAND, { optional: true }),
    monitor: inject(HEART_RATE_MONITOR, { optional: true }),
  };
  private readonly last = signal<Reading<number> | null>(null);
  private readonly now = signal(0);
  /** Today's steps and calories as the band counts them, or null before it says. */
  readonly totals = signal<BandTotals | null>(null);
  /** Each count of the chosen band, as it arrives. */
  readonly counted = new Subject<Reading<BandTotals>>();
  /** Moves on once a second while a band is in use. */
  readonly tick = this.now.asReadonly();
  private release: Release = () => undefined;
  private connectedAt = 0;

  readonly kind = signal<SourceKind>('simulated');
  private readonly source = computed(() => this.sources[this.kind()] ?? this.sources.simulated);
  readonly state = computed(() => this.source().state());
  readonly deviceName = computed(() => (this.state() === 'connected' ? this.source().name : ''));
  readonly heartRate = computed(() => currentHeartRate(this.state(), this.last(), this.now()));

  readonly battery = computed(() => this.source().battery());
  readonly silent = computed(
    () =>
      this.state() === 'connected' &&
      this.last() === null &&
      this.now() - this.connectedAt >= SILENT_AFTER_MS,
  );

  constructor() {
    // The sources and this service all live as long as the app.
    for (const [kind, source] of Object.entries(this.sources))
      source?.heartRate.subscribe((reading) => {
        if (kind === this.kind() && isHeartRate(reading.value)) this.last.set(reading);
      });
    for (const kind of ['simulated', 'band'] as const)
      this.sources[kind]?.totals.subscribe((reading) => {
        if (kind !== this.kind()) return;
        this.totals.set(reading.value);
        this.counted.next(reading);
      });
  }

  async connect(kind: SourceKind = 'simulated'): Promise<ConnectResult> {
    if (kind !== this.kind()) this.disconnect();
    this.kind.set(kind);
    this.release();
    this.connectedAt = this.clock.now();
    this.now.set(this.connectedAt);
    this.release = this.clock.every(SECOND, () => this.now.set(this.clock.now()));
    // Called at once, so that the browser still counts the runner's press.
    return this.source().connect();
  }

  disconnect(): void {
    this.release();
    this.source().disconnect();
    this.last.set(null);
    this.totals.set(null);
  }
}
