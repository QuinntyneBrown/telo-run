import { inject, Injectable, InjectionToken } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';
import type { FieldRequest } from '@telo-run/domain';

/** Everything that is chosen before a run. */
export interface RunPlan extends FieldRequest {
  distanceM: number;
  speedKmh: number;
  /** Decides the field, so that the same seed gives the same runners and pacing. */
  seed: number;
}

/** Gives the seed of a new race. */
export const RACE_SEED = new InjectionToken<() => number>('RaceSeed', {
  providedIn: 'root',
  factory: () => () => crypto.getRandomValues(new Uint32Array(1))[0] ?? 0,
});

/** The only way into a run. */
@Injectable({ providedIn: 'root' })
export class RunStarter {
  private readonly router = inject(Router);
  private readonly seed = inject(RACE_SEED);
  private chosen: RunPlan | null = null;

  get plan(): RunPlan | null {
    return this.chosen;
  }

  /** Opens the ready race at this speed. Answers false when the run screen did not open. */
  async start(speedKmh: number): Promise<boolean> {
    this.chosen = { distanceM: 5000, size: 7, level: 'steady', speedKmh, seed: this.seed() };
    try {
      return await this.router.navigateByUrl('/run');
    } catch {
      this.clear();
      return false;
    }
  }

  clear(): void {
    this.chosen = null;
  }
}

/** A run that nobody started cannot be opened by its address. */
export const needsPlan: CanActivateFn = () =>
  inject(RunStarter).plan !== null || inject(Router).parseUrl('/');
