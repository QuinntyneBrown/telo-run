import { signal } from '@angular/core';
import type {
  Band,
  Battery,
  ConnectResult,
  EffortSource,
  MonotonicClock,
  Release,
} from '@telo-run/api';
import {
  HeartRateModel,
  StepModel,
  type BandTotals,
  type ConnectionState,
  type Reading,
} from '@telo-run/domain';
import { Subject } from 'rxjs';

const SECOND = 1000;
const FIRST_PERCENT = 80;
const SECONDS_A_PERCENT = 600;

/** A band that exists only in the app. It connects, streams and fails like a real one, and marks every value. */
export class SimulatedBand implements Band {
  readonly name = 'Simulated band';
  readonly state = signal<ConnectionState>('notConnected');
  readonly battery = signal<Battery>({ kind: 'notReported' });
  readonly heartRate = new Subject<Reading<number>>();
  readonly totals = new Subject<Reading<BandTotals>>();

  /** For tests only: the ways in which a real band fails. The published app never calls them. */
  readonly controls = {
    dropOut: () => this.state.set('reconnecting'),
    reconnect: () => this.state.set('connected'),
    loseContact: () => void (this.contact = false),
    regainContact: () => void (this.contact = true),
    battery: (percent: number) => this.charge(percent),
  };

  private heart = new HeartRateModel();
  private counter = new StepModel();
  private contact = true;
  private percent = FIRST_PERCENT;
  private release: Release = () => undefined;
  private finish: (result: ConnectResult) => void = () => undefined;

  constructor(
    private readonly clock: MonotonicClock,
    private readonly source: EffortSource,
  ) {}

  connect(): Promise<ConnectResult> {
    this.disconnect();
    this.state.set('connecting');
    this.release = this.clock.every(SECOND, () => this.second());
    return new Promise((done) => (this.finish = done));
  }

  disconnect(): void {
    this.release();
    this.finish({ kind: 'cancelled' });
    this.state.set('notConnected');
    this.battery.set({ kind: 'notReported' });
    this.heart = new HeartRateModel();
    this.counter = new StepModel();
    this.contact = true;
  }

  private second(): void {
    if (this.state() === 'connecting') {
      this.state.set('connected');
      this.charge(FIRST_PERCENT);
      this.finish({ kind: 'connected' });
      return;
    }
    const { speedKmh, inclinePercent } = this.source.effort();
    this.heart.advance(1, speedKmh, inclinePercent);
    this.counter.advance(1, speedKmh, inclinePercent);
    this.percent = Math.max(this.percent - 1 / SECONDS_A_PERCENT, 0);
    if (this.state() !== 'connected') return;
    this.charge(this.percent);
    if (!this.contact) return;
    this.heartRate.next(this.reading(Math.round(this.heart.bpm)));
    this.totals.next(this.reading(this.counter.totals));
  }

  private charge(percent: number): void {
    this.percent = percent;
    // The small part absorbs the rounding of many small falls.
    this.battery.set({ kind: 'level', percent: Math.ceil(percent - 1e-6) });
  }

  private reading<T>(value: T): Reading<T> {
    return { value, at: this.clock.now(), device: this.name, simulated: true };
  }
}
