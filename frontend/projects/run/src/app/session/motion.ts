import { computed, inject, Injectable } from '@angular/core';
import { LOCAL_STORE, MONOTONIC_CLOCK, type ConnectResult } from '@telo-run/api';
import { strideFor, StepTracker } from '@telo-run/domain';
import { ProfileRepository, SettingsRepository } from '@telo-run/infrastructure';
import { BandMonitor } from './band-monitor';

/** How the runner moves, from the steps their band counts. Nothing else moves them in a race (L2-115). */
@Injectable({ providedIn: 'root' })
export class Motion {
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly monitor = inject(BandMonitor);
  private readonly store = inject(LOCAL_STORE, { optional: true });
  private readonly tracker = new StepTracker(strideFor(null));

  /** A band that counts steps is there. A heart rate monitor does not count them. */
  readonly connected = computed(
    () => this.monitor.kind() !== 'monitor' && this.monitor.state() === 'connected',
  );

  constructor() {
    // This service lives as long as the app.
    this.monitor.counted.subscribe(({ at, value }) => this.tracker.add(at, value.steps));
    void this.useStride();
  }

  /** Called within the runner's own press, because the browser asks them to choose the band. */
  async ready(): Promise<ConnectResult['kind']> {
    if (this.connected()) return 'connected';
    return (await this.monitor.connect('band')).kind;
  }

  speedKmh(): number {
    return this.tracker.speedKmh(this.clock.now());
  }

  /** Distance of every step so far, or null where no steps are counted. */
  metres(): number | null {
    return this.tracker.metres;
  }

  /** Takes the runner's stride, or one that fits their height. */
  async useStride(): Promise<void> {
    if (!this.store) return;
    const { stride } = await new SettingsRepository(this.store).read();
    const profile = stride ? null : await new ProfileRepository(this.store).read();
    this.tracker.stride = stride ?? strideFor(profile?.heightCm ?? null);
  }
}
