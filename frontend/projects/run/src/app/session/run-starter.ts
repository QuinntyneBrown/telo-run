import { inject, Injectable, InjectionToken, Injector, signal } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';
import { LOCAL_STORE } from '@telo-run/api';
import { weightOn, type Body, type FieldRequest } from '@telo-run/domain';
import { ProfileRepository, WeightRepository } from '@telo-run/infrastructure';
import type { GhostChoice } from './ghosts';
import { Motion } from './motion';
import { RunLock } from './run-lock';
import type { SavedRun } from './unfinished-run';

/** Everything that is chosen before a run. */
export interface RunPlan extends FieldRequest {
  distanceM: number;
  speedKmh: number;
  /** Decides the field, so that the same seed gives the same runners and pacing. */
  seed: number;
  /** Null: no weight is known, so the run shows no calories. */
  body: Body | null;
  /** Earlier runs to race (L2-041). */
  ghosts?: GhostChoice[];
  /** No finish line. The distance then only paces the simulated runners. */
  free?: boolean;
  /** Left out: simulated runners join. */
  alone?: boolean;
  /** Set when a saved run goes on. */
  recovered?: SavedRun;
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
  private readonly store = inject(LOCAL_STORE, { optional: true });
  private readonly lock = inject(RunLock);
  private readonly injector = inject(Injector);
  private chosen: RunPlan | null = null;
  /** Why the last start did not open a run, in words for the runner. */
  readonly problem = signal('');

  get plan(): RunPlan | null {
    return this.chosen;
  }

  /** Opens the ready race. Answers false when the run screen did not open. */
  async start(
    race: FieldRequest & Pick<RunPlan, 'distanceM' | 'ghosts' | 'alone' | 'free'> = {
      distanceM: 5000,
      size: 7,
      level: 'steady',
    },
  ): Promise<boolean> {
    if (!(await this.hasBand())) return false;
    const body = await this.body().catch(() => null);
    this.chosen = {
      ...race,
      // Everyone stands on the line. The runner moves once their band counts a step.
      speedKmh: 0,
      seed: this.seed(),
      body,
    };
    // Kept for "repeat last run". A failed write costs only that.
    const { distanceM, size, level, own5kSeconds, alone, free } = this.chosen;
    const last = { distanceM, size, level, own5kSeconds, alone, free };
    if (!race.ghosts?.length)
      await this.store
        ?.transact(['settings'], (writer) => writer.put('settings', 'last-race', last))
        .catch(() => undefined);
    return this.open();
  }

  /** Opens a saved run again, paused. */
  async recover(saved: SavedRun): Promise<boolean> {
    if (!(await this.hasBand())) return false;
    this.chosen = { ...saved.plan, recovered: saved };
    return this.open();
  }

  /** A race follows the runner's own steps, so it needs the band that counts them. */
  private async hasBand(): Promise<boolean> {
    this.problem.set('');
    const ready = await this.injector.get(Motion).ready();
    if (ready === 'connected') return true;
    this.problem.set(
      ready === 'noAnswer'
        ? 'Your band did not answer. Bring it closer to this device and press start again.'
        : 'Connect your band first. Its steps move you in the race. The list may call it BROOKSTONE or “Unknown or Unsupported Device”.',
    );
    return false;
  }

  private async open(): Promise<boolean> {
    this.problem.set('The run did not open. Press start again.');
    // One run at a time, whatever tab it is in (L2-003).
    if (await this.lock.elsewhere()) {
      this.clear();
      return false;
    }
    try {
      const opened = await this.router.navigateByUrl('/run');
      if (opened) this.problem.set('');
      return opened;
    } catch {
      this.clear();
      return false;
    }
  }

  /** The newest weight on or before today (L2-075). */
  private async body(): Promise<Body | null> {
    if (!this.store) return null;
    const now = new Date();
    const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map((part) => String(part).padStart(2, '0'))
      .join('-');
    const kg = weightOn((await new WeightRepository(this.store).all()).items, today);
    if (kg === null) return null;
    const profile = await new ProfileRepository(this.store).read();
    return { kg, birthYear: profile?.birthYear ?? null, sex: profile?.sex ?? null };
  }

  clear(): void {
    this.chosen = null;
  }
}

/** A run that nobody started cannot be opened by its address. */
export const needsPlan: CanActivateFn = () =>
  inject(RunStarter).plan !== null || inject(Router).parseUrl('/');
