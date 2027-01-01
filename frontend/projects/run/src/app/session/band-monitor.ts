import { computed, inject, Injectable, signal } from '@angular/core';
import { MONOTONIC_CLOCK, SIMULATED_BAND, type Release } from '@telo-run/api';
import { currentHeartRate, isHeartRate, type Reading } from '@telo-run/domain';

const SECOND = 1000;

/** Keeps the band's last valid heart rate, and lets it grow stale. */
@Injectable({ providedIn: 'root' })
export class BandMonitor {
  private readonly band = inject(SIMULATED_BAND);
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly last = signal<Reading<number> | null>(null);
  private readonly now = signal(0);
  private release: Release = () => undefined;

  readonly state = this.band.state;
  readonly heartRate = computed(() => currentHeartRate(this.state(), this.last(), this.now()));

  constructor() {
    // The band and this service both live as long as the app.
    this.band.heartRate.subscribe((reading) => {
      if (isHeartRate(reading.value)) this.last.set(reading);
    });
  }

  async connect(): Promise<void> {
    this.release();
    this.now.set(this.clock.now());
    this.release = this.clock.every(SECOND, () => this.now.set(this.clock.now()));
    await this.band.connect();
  }

  disconnect(): void {
    this.release();
    this.band.disconnect();
    this.last.set(null);
  }
}
