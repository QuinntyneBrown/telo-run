import type { Body } from '../calories/body';
import { CalorieCounter } from '../calories/calorie-counter';
import type { HeartRateView } from '../heart-rate/heart-rate-view';
import type { FieldRunner } from '../racing/create-field';
import type { FigureState, RaceFrame } from '../racing/race-frame';
import { defaultLook } from '../racing/runner-look';
import { SettledOrder } from '../racing/settled-order';
import { standings, type Standing } from '../racing/standings';
import { RunTrack } from './run-track';
import { limitSpeed, paceSeconds, stepIncline } from './speed-rules';

export type RunState =
  'ready' | 'countdown' | 'running' | 'paused' | 'resuming' | 'finished' | 'ended';

export interface RunSetup {
  /** The race distance. Null is a free run. */
  distanceM: number | null;
  speedKmh: number;
  /** Empty for a run alone. */
  field: readonly FieldRunner[];
  /** Null: no weight is known, so calories are not either. */
  body: Body | null;
  /** The year of the run, for the age in the calorie estimate. */
  year: number;
}

/** The run at one moment. Every value is metric, and a value that is not known is null. */
export interface RunSnapshot {
  state: RunState;
  /** Whole seconds left before the start or before going on, from 5 to 1. */
  countdown: number | null;
  runningMs: number;
  pausedMs: number;
  speedKmh: number;
  inclinePercent: number;
  distanceM: number;
  distanceLeftM: number | null;
  paceSeconds: number | null;
  averagePaceSeconds: number | null;
  kcal: number | null;
  /** Everyone in order, worked out again once a second. */
  standings: readonly Standing[];
}

const COUNTDOWN_MS = 5000;

/**
 * The one owner of a run. It holds no timer: each command carries the time of a clock that never goes back, and the
 * engine moves to that time first. So the tick rate changes nothing, and a throttled tab gives the same run.
 * A command answers false when the state does not accept it.
 */
export class RunEngine {
  private state: RunState = 'ready';
  private at = Number.NEGATIVE_INFINITY;
  /** When the countdown reaches zero. */
  private zeroAt = 0;
  private runningMs = 0;
  private pausedMs = 0;
  private speedKmh: number;
  private inclinePercent = 0;
  private heartRate: HeartRateView = { kind: 'none', reason: 'notConnected' };
  private readonly track: RunTrack;
  private readonly calories: CalorieCounter;
  private readonly order = new SettledOrder();
  private shown: { key: string; standings: readonly Standing[] } = { key: '', standings: [] };

  constructor(private readonly setup: RunSetup) {
    this.speedKmh = limitSpeed(setup.speedKmh);
    this.track = new RunTrack(this.speedKmh);
    this.calories = new CalorieCounter(setup.body, setup.year);
  }

  start(at: number): boolean {
    return this.countDown(at, 'ready', 'countdown', this.speedKmh > 0);
  }

  cancel(at: number): boolean {
    return this.change(at, ['countdown'], 'ready');
  }

  pause(at: number): boolean {
    return this.change(at, ['running', 'resuming'], 'paused');
  }

  resume(at: number): boolean {
    return this.countDown(at, 'paused', 'resuming');
  }

  end(at: number): boolean {
    return this.change(at, ['running', 'paused', 'resuming'], 'ended');
  }

  setSpeed(at: number, speedKmh: number): boolean {
    this.advance(at);
    if (this.over()) return false;
    this.speedKmh = limitSpeed(speedKmh);
    this.track.setSpeed(this.runningMs, this.speedKmh);
    return true;
  }

  setIncline(at: number, percent: number): boolean {
    this.advance(at);
    if (this.over()) return false;
    this.inclinePercent = stepIncline(percent, 0);
    return true;
  }

  /** The caller passes only a value that is valid now, and says when it is lost. */
  setHeartRate(at: number, heartRate: HeartRateView): void {
    this.advance(at);
    this.heartRate = heartRate;
  }

  /** Moves the run to this time. An earlier time changes nothing. */
  advance(at: number): void {
    if (at <= this.at) return;
    const from = this.at;
    this.at = at;
    switch (this.state) {
      case 'countdown':
      case 'resuming': {
        const until = Math.min(at, this.zeroAt);
        if (this.state === 'resuming') this.pausedMs += until - from;
        if (at < this.zeroAt) return;
        this.state = 'running';
        this.run(at - until);
        return;
      }
      case 'running':
        this.run(at - from);
        return;
      case 'paused':
        this.pausedMs += at - from;
    }
  }

  snapshot(at: number): RunSnapshot {
    this.advance(at);
    const { distanceM: goal } = this.setup;
    const distanceM = this.distanceM();
    const counting = this.state === 'countdown' || this.state === 'resuming';
    return {
      state: this.state,
      countdown: counting ? Math.ceil((this.zeroAt - this.at) / 1000) : null,
      runningMs: this.runningMs,
      pausedMs: this.pausedMs,
      speedKmh: this.speedKmh,
      inclinePercent: this.inclinePercent,
      distanceM,
      distanceLeftM: goal === null ? null : goal - distanceM,
      paceSeconds: paceSeconds(this.speedKmh),
      averagePaceSeconds: distanceM > 0 ? this.runningMs / distanceM : null,
      kcal: this.calories.kcal,
      standings: this.places(),
    };
  }

  /** Where every figure is. During the countdown all run up to the line, and they cross it together at zero. */
  frame(at: number): RaceFrame {
    this.advance(at);
    const moving = this.state === 'countdown' || this.state === 'running';
    const runUp = this.state === 'countdown' ? (this.zeroAt - this.at) / 1000 : 0;
    const before = this.state === 'ready' ? COUNTDOWN_MS / 1000 : runUp;
    const seconds = this.runningMs / 1000;
    const figure = (
      speedKmh: number,
      metres: number,
    ): Pick<FigureState, 'metres' | 'speedKmh'> => ({
      metres: metres - (before * speedKmh) / 3.6,
      speedKmh: moving ? speedKmh : 0,
    });
    return {
      state: this.state,
      runningMs: this.runningMs,
      raceMetres: this.setup.distanceM,
      you: {
        ...figure(this.speedKmh, this.distanceM()),
        id: 'you',
        name: 'You',
        lane: 0,
        look: defaultLook,
        ghost: false,
      },
      others: this.setup.field.map(({ id, name, look, plan, ghost = false }, index) => ({
        ...figure(plan.speedAt(seconds) * 3.6, plan.distanceAt(seconds)),
        id,
        name,
        lane: index % 2 ? (index + 1) / 2 : -(index / 2 + 1),
        look,
        ghost,
      })),
    };
  }

  private places(): readonly Standing[] {
    const seconds = this.runningMs / 1000;
    const key = `${Math.floor(seconds)} ${this.over()}`;
    if (key !== this.shown.key) {
      const { field, distanceM } = this.setup;
      const order = standings(seconds, this.track, field, distanceM);
      this.shown = { key, standings: this.order.settle(seconds, order) };
    }
    return this.shown.standings;
  }

  private distanceM(): number {
    const { distanceM: goal } = this.setup;
    const ran = this.track.distanceAt(this.runningMs);
    return goal !== null && (this.state === 'finished' || ran > goal) ? goal : ran;
  }

  /** Adds running time, and finishes at the exact moment the distance is reached. */
  private run(ms: number): void {
    const { distanceM: goal } = this.setup;
    const finishMs = goal === null ? null : this.track.timeAt(goal);
    const finished = finishMs !== null && finishMs <= this.runningMs + ms;
    const added = finished ? finishMs - this.runningMs : ms;
    this.calories.add(
      {
        speedKmh: this.speedKmh,
        inclinePercent: this.inclinePercent,
        heartRate: this.heartRate,
      },
      added,
    );
    this.runningMs = finished ? finishMs : this.runningMs + ms;
    if (finished) this.state = 'finished';
  }

  private over(): boolean {
    return this.state === 'finished' || this.state === 'ended';
  }

  private change(at: number, from: readonly RunState[], to: RunState): boolean {
    this.advance(at);
    if (!from.includes(this.state)) return false;
    this.state = to;
    return true;
  }

  private countDown(at: number, from: RunState, to: RunState, allowed = true): boolean {
    this.advance(at);
    if (this.state !== from || !allowed) return false;
    this.state = to;
    this.zeroAt = this.at + COUNTDOWN_MS;
    return true;
  }
}
