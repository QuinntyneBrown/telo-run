import type { OnDestroy } from '@angular/core';
import { computed, inject, Injectable, signal } from '@angular/core';
import { MONOTONIC_CLOCK, type Release } from '@telo-run/api';
import { createField, raceResult, RunEngine, RunRecorder, stepSpeed } from '@telo-run/domain';
import { BandMonitor } from './band-monitor';
import { RunEffort } from './run-effort';
import { RunHistory } from './run-history';
import { RunStarter } from './run-starter';

const TICK_MS = 500;

/** Owns the engine of one run screen. It gives each command the time, and publishes what the engine answers. */
@Injectable()
export class RunSession implements OnDestroy {
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly monitor = inject(BandMonitor);
  private readonly effort = inject(RunEffort);
  private readonly starter = inject(RunStarter);
  private readonly plan = this.requiredPlan();
  private readonly field = createField(this.plan.distanceM, this.plan, this.plan.seed);
  private readonly history = inject(RunHistory);
  private engine = this.newEngine();
  private recorder = new RunRecorder();
  private startedAt = '';
  private kept = false;
  private release: Release = () => undefined;

  private readonly view = signal(this.read());
  readonly snapshot = computed(() => this.view().snapshot);
  readonly frame = computed(() => this.view().frame);
  readonly result = computed(() => raceResult(this.snapshot(), this.field, this.plan.distanceM));
  readonly heartRate = this.monitor.heartRate;
  readonly distanceM = this.plan.distanceM;

  constructor() {
    this.begin();
  }

  pause(): void {
    this.engine.pause(this.clock.now());
    this.publish();
  }

  resume(): void {
    this.engine.resume(this.clock.now());
    this.tick();
  }

  end(): void {
    this.engine.end(this.clock.now());
    this.publish();
  }

  step(kmh: number): void {
    const { speedKmh } = this.engine.snapshot(this.clock.now());
    this.setSpeed(stepSpeed(speedKmh, kmh));
  }

  setSpeed(speedKmh: number): void {
    this.engine.setSpeed(this.clock.now(), speedKmh);
    this.publish();
  }

  /** The same race from the start, at the speed it began with. */
  again(): void {
    this.engine = this.newEngine();
    this.begin();
  }

  ngOnDestroy(): void {
    this.release();
    this.effort.rest();
    this.starter.clear();
  }

  private begin(): void {
    this.recorder = new RunRecorder();
    this.startedAt = new Date().toISOString();
    this.kept = false;
    this.engine.start(this.clock.now());
    this.tick();
  }

  /** Ticks from now on, so that each digit of a countdown changes on time. */
  private tick(): void {
    this.release();
    this.release = this.clock.every(TICK_MS, () => this.publish());
    this.publish();
  }

  private publish(): void {
    this.engine.setHeartRate(this.clock.now(), this.monitor.heartRate());
    const view = this.read();
    this.view.set(view);
    const { state, speedKmh, inclinePercent } = view.snapshot;
    if (state === 'running') this.effort.set(speedKmh, inclinePercent);
    else this.effort.rest();
    if (state !== 'countdown') this.recorder.note(view.snapshot, this.monitor.heartRate());
    if (state === 'finished' || state === 'ended') {
      this.release();
      if (!this.kept) void this.history.keep(this.recorder, this.startedAt);
      this.kept = true;
    }
  }

  private read() {
    const now = this.clock.now();
    return { snapshot: this.engine.snapshot(now), frame: this.engine.frame(now) };
  }

  private newEngine(): RunEngine {
    const { distanceM, speedKmh } = this.plan;
    // No weight is known yet, so the run shows no calories.
    const year = new Date().getFullYear();
    return new RunEngine({ distanceM, speedKmh, field: this.field, body: null, year });
  }

  private requiredPlan() {
    const { plan } = this.starter;
    if (!plan) throw new Error('A run needs a plan. Only RunStarter opens the run screen.');
    return plan;
  }
}
