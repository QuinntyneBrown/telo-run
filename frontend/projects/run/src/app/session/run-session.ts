import type { OnDestroy } from '@angular/core';
import { computed, inject, Injectable, signal } from '@angular/core';
import { MONOTONIC_CLOCK, SCREEN_AWAKE, type Release } from '@telo-run/api';
import {
  heartNote,
  RaceMoments,
  raceResult,
  replayRun,
  RunEngine,
  RunRecorder,
  type BandTotals,
  type Moments,
  type RunPoint,
  type SpeedChange,
} from '@telo-run/domain';
import { BandMonitor } from './band-monitor';
import { planField, runPoints } from './ghosts';
import { Motion } from './motion';
import { RunEffort } from './run-effort';
import { RunHistory } from './run-history';
import { RunLock } from './run-lock';
import { RunStarter } from './run-starter';
import { UnitsChoice } from './units-choice';
import { UnfinishedRun, type SavedRun } from './unfinished-run';

const TICK_MS = 500;
const SAVE_MS = 5000;
/** Distance still owed by the runner's steps is caught up over this long, and never in a jump. */
const CATCH_UP_S = 30;
const MOST_CATCH_UP = 0.25;
/** A pause this long lets the screen sleep (L2-095). */
const SLEEP_AFTER_MS = 10 * 60_000;

/** Owns the engine of one run screen. It gives each command the time, and publishes what the engine answers. */
@Injectable()
export class RunSession implements OnDestroy {
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly monitor = inject(BandMonitor);
  private readonly motion = inject(Motion);
  private readonly effort = inject(RunEffort);
  private readonly starter = inject(RunStarter);
  private readonly plan = this.requiredPlan();
  private readonly field = planField(this.plan);
  private readonly history = inject(RunHistory);
  private readonly unfinished = inject(UnfinishedRun);
  private readonly lock = inject(RunLock);
  private readonly awake = inject(SCREEN_AWAKE, { optional: true });
  private changes: SpeedChange[] = [];
  private savedMs = 0;
  private engine = this.newEngine();
  private recorder = new RunRecorder();
  private startedAt = '';
  private kept = false;
  private release: Release = () => undefined;
  private pausedAt: number | null = null;

  private readonly view = signal(this.read());
  readonly snapshot = computed(() => this.view().snapshot);
  readonly frame = computed(() => this.view().frame);
  /** The race at this instant, for a picture that is drawn more often than the numbers change. */
  readonly frameNow = () => this.engine.frame(this.clock.now());
  readonly result = computed(() => raceResult(this.snapshot(), this.field, this.plan.distanceM));
  readonly heartRate = this.monitor.heartRate;
  /** Null: a free run. */
  readonly distanceM = this.plan.free ? null : this.plan.distanceM;

  private readonly units = inject(UnitsChoice, { optional: true });
  private moments = new RaceMoments();
  /** What the race has to say right now. */
  readonly moment = signal<Moments>({ message: null, split: null, close: false });

  /** What the band counted while this run was running, or null where it counted nothing. */
  readonly counted = signal<BandTotals | null>(null);
  private totals: BandTotals | null = null;

  /** Adds what the band counted since the last look. Its day starts again at midnight, which takes nothing away. */
  private count(running: boolean): void {
    const now = this.monitor.totals();
    const before = this.totals;
    this.totals = now;
    if (!running || !now || !before || now === before) return;
    const more = (key: keyof BandTotals) => Math.max(now[key] - before[key], 0);
    const so = this.counted() ?? { steps: 0, calories: 0 };
    this.counted.set({
      steps: so.steps + more('steps'),
      calories: so.calories + more('calories'),
    });
  }

  constructor() {
    void this.motion.useStride();
    this.lock.hold();
    const { recovered } = this.plan;
    if (recovered) this.restore(recovered);
    else this.begin();
  }

  /** This device cannot be kept from turning its screen off. */
  readonly maySleep = computed(() => this.awake?.state() === 'unavailable');

  private keepAwake(state: string): void {
    const now = this.clock.now();
    this.pausedAt = state === 'paused' ? (this.pausedAt ?? now) : null;
    const over = state === 'finished' || state === 'ended';
    const longPause = this.pausedAt !== null && now - this.pausedAt >= SLEEP_AFTER_MS;
    // Both are safe to repeat: a lock that is held or let go stays so.
    void (over || longPause ? this.awake?.release() : this.awake?.hold());
  }

  pause(): void {
    this.engine.pause(this.clock.now());
    this.publish();
    this.save();
  }

  resume(): void {
    this.engine.resume(this.clock.now());
    this.tick();
  }

  end(): void {
    this.engine.end(this.clock.now());
    this.publish();
  }

  /** The pace of the runner's steps as last followed, and the distance those steps had made. */
  private followed: { speedKmh: number; metres: number | null } | null = null;
  /** What the steps had made when this running began, less the distance run by then. */
  private steppedOff: number | null = null;

  /** Moves the runner as their steps do. Steps taken before the start or in a pause count for nothing. */
  private follow(): void {
    const now = this.clock.now();
    const { state, distanceM, runningMs, speedKmh: before } = this.engine.snapshot(now);
    if (state === 'finished' || state === 'ended') return;
    const steps = { speedKmh: this.motion.speedKmh(), metres: this.motion.metres() };
    if (state !== 'running') this.steppedOff = null;
    else if (steps.metres !== null) this.steppedOff ??= steps.metres - distanceM;
    const { followed } = this;
    if (followed?.speedKmh === steps.speedKmh && followed.metres === steps.metres) return;
    this.followed = steps;
    let speedKmh = steps.speedKmh;
    if (steps.metres !== null && this.steppedOff !== null) {
      const owed = ((steps.metres - this.steppedOff - distanceM) / CATCH_UP_S) * 3.6;
      const most = speedKmh * MOST_CATCH_UP;
      speedKmh += Math.min(Math.max(owed, -most), most);
    }
    this.engine.setSpeed(now, speedKmh);
    const { speedKmh: after, inclinePercent } = this.engine.snapshot(now);
    if (after !== before) this.changes.push({ atMs: runningMs, speedKmh: after, inclinePercent });
  }

  readonly notSaving = inject(UnfinishedRun).failing;

  /** Set once a finished or ended run is stored, so that it can be raced. */
  readonly keptId = signal('');
  /** The recording of a run that is over, for its splits. */
  readonly points = signal<readonly RunPoint[]>([]);
  readonly bests = signal<Awaited<ReturnType<RunHistory['bests']>>>([]);
  /** Every heart rate of the run, with where it came from. */
  /** Set when the run lost the band, or used more than one source. */
  readonly heartNote = signal<string | null>(null);
  readonly beats = signal<readonly { bpm: number; source: string }[]>([]);

  /** The run is over and could not be stored. It is still here, and can be tried again (L2-086). */
  readonly notStored = signal(false);

  /** The run that just ended is very short and waits to be kept or discarded. */
  readonly short = signal(false);

  async answerShort(keep: boolean): Promise<void> {
    this.short.set(false);
    if (keep) await this.keep();
    else await this.unfinished.clear();
  }

  async keep(): Promise<void> {
    const result = this.result();
    const you = result.find(({ kind }) => kind === 'you');
    const id = await this.history.keep(this.recorder, this.startedAt, {
      distanceM: this.distanceM,
      ...(you && result.length > 1 && { place: you.place, size: result.length }),
    });
    this.notStored.set(id === null);
    if (id === null) return;
    this.keptId.set(id ?? '');
    await this.unfinished.clear();
    // What the run beat is extra: a failed read costs only that line.
    if (id) this.bests.set(await this.history.bests(id).catch(() => []));
  }

  /** The same race from the start. */
  again(): void {
    this.engine = this.newEngine();
    this.keptId.set('');
    this.notStored.set(false);
    this.short.set(false);
    this.points.set([]);
    this.bests.set([]);
    this.beats.set([]);
    this.heartNote.set(null);
    this.changes = [];
    this.begin();
  }

  ngOnDestroy(): void {
    this.release();
    this.lock.release();
    void this.awake?.release();
    this.effort.rest();
    this.starter.clear();
  }

  private restore({ startedAt, runningMs, changes }: SavedRun): void {
    this.startedAt = startedAt;
    this.changes = [...changes];
    this.savedMs = runningMs;
    // The screen has already read the first engine, which moved its clock to now. A replay needs an unread one.
    this.engine = this.newEngine();
    replayRun(this.engine, changes, runningMs, this.clock.now(), (at) =>
      this.recorder.note(this.engine.snapshot(at), this.monitor.heartRate()),
    );
    this.publish();
  }

  private save(): void {
    const { state, runningMs } = this.view().snapshot;
    if (runningMs === 0 || state === 'finished' || state === 'ended') return;
    this.savedMs = runningMs;
    const plan = { ...this.plan, recovered: undefined };
    const { startedAt, changes } = this;
    void this.unfinished.save({ plan, startedAt, runningMs, changes: [...changes] });
  }

  private begin(): void {
    this.savedMs = 0;
    this.recorder = new RunRecorder();
    this.moments = new RaceMoments();
    this.counted.set(null);
    this.startedAt = new Date().toISOString();
    this.kept = false;
    this.followed = null;
    this.steppedOff = null;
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
    this.follow();
    this.engine.setHeartRate(this.clock.now(), this.monitor.heartRate());
    const view = this.read();
    this.view.set(view);
    const { state, speedKmh, inclinePercent } = view.snapshot;
    this.moment.set(
      this.moments.next({
        ...view.snapshot,
        raceM: this.distanceM,
        everyM: this.units?.units() === 'imperial' ? 1609.344 : 1000,
      }),
    );
    this.keepAwake(state);
    this.count(state === 'running');
    if (state === 'running') this.effort.set(speedKmh, inclinePercent);
    else this.effort.rest();
    if (state !== 'countdown') this.recorder.note(view.snapshot, this.monitor.heartRate());
    if (state === 'running' && view.snapshot.runningMs - this.savedMs >= SAVE_MS) this.save();
    if (state === 'finished' || state === 'ended') {
      this.release();
      if (!this.kept) {
        const { rows } = this.recorder.run('', this.startedAt);
        this.points.set(runPoints(rows));
        this.beats.set(
          rows.flatMap((row) => (row[4] === null ? [] : [{ bpm: row[4], source: row[5] }])),
        );
        this.heartNote.set(heartNote(rows.map((row) => ({ bpm: row[4], source: row[5] }))));
        // A run this short is likely a false start, so the runner says whether it counts (L2-034).
        const { runningMs, distanceM } = view.snapshot;
        if (state === 'ended' && (runningMs < 60_000 || distanceM < 100)) this.short.set(true);
        else void this.keep();
      }
      this.kept = true;
    }
  }

  private read() {
    const now = this.clock.now();
    return { snapshot: this.engine.snapshot(now), frame: this.engine.frame(now) };
  }

  private newEngine(): RunEngine {
    const { speedKmh, body, free } = this.plan;
    const distanceM = free ? null : this.plan.distanceM;
    const year = new Date().getFullYear();
    return new RunEngine({ distanceM, speedKmh, field: this.field, body, year });
  }

  private requiredPlan() {
    const { plan } = this.starter;
    if (!plan) throw new Error('A run needs a plan. Only RunStarter opens the run screen.');
    return plan;
  }
}
