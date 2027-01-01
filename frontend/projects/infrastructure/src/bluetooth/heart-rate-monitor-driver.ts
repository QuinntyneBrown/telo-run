import { signal } from '@angular/core';
import type { Battery, ConnectResult, HeartRateMonitor, MonotonicClock } from '@telo-run/api';
import {
  cleanDeviceName,
  decodeHeartRate,
  type ConnectionState,
  type Reading,
} from '@telo-run/domain';
import { Subject } from 'rxjs';
import { Reconnector, within } from './reconnector';

/** One chosen monitor. There is no write path at all (L2-017). */
export interface MonitorLink {
  readonly name: string | undefined;
  connect(
    onData: (data: Uint8Array) => void,
    onLost: () => void,
  ): Promise<{ battery: number | undefined }>;
  close(): void;
}

const NO_ANSWER_MS = 15_000;

export class HeartRateMonitorDriver implements HeartRateMonitor {
  readonly state = signal<ConnectionState>('notConnected');
  readonly battery = signal<Battery>({ kind: 'notReported' });
  readonly skinContact = signal(true);
  readonly heartRate = new Subject<Reading<number>>();

  private link: MonitorLink | null = null;
  private session = 0;
  private readonly reconnector: Reconnector;

  constructor(
    private readonly clock: MonotonicClock,
    private readonly choose: () => Promise<MonitorLink | null>,
    inARun: () => boolean = () => false,
  ) {
    this.reconnector = new Reconnector(clock, inARun);
  }

  get name(): string {
    return cleanDeviceName(this.link?.name);
  }

  async connect(): Promise<ConnectResult> {
    this.disconnect();
    const session = this.session;
    this.state.set('connecting');
    const link = await this.choose().catch(() => null);
    if (session !== this.session) return { kind: 'cancelled' };
    if (!link) {
      this.state.set('notConnected');
      return { kind: 'cancelled' };
    }
    this.link = link;
    const ready = await this.open(session);
    if (session !== this.session) return { kind: 'cancelled' };
    if (ready) return { kind: 'connected' };
    link.close();
    this.state.set('failed');
    return { kind: 'noAnswer' };
  }

  disconnect(): void {
    this.session++;
    this.reconnector.stop();
    this.link?.close();
    this.state.set('notConnected');
    this.battery.set({ kind: 'notReported' });
    this.skinContact.set(true);
  }

  private open(session: number): Promise<boolean> {
    const link = this.link;
    if (!link) return Promise.resolve(false);
    let expired = false;
    return within(this.clock, NO_ANSWER_MS, async () => {
      const { battery } = await link.connect(
        (data) => this.received(data),
        () => this.lost(session),
      );
      if (expired || session !== this.session) throw new Error('Too late.');
      this.state.set('connected');
      this.battery.set(
        battery === undefined ? { kind: 'notReported' } : { kind: 'level', percent: battery },
      );
    }).then((ready) => {
      expired = !ready;
      return ready;
    });
  }

  private received(data: Uint8Array): void {
    const measurement = decodeHeartRate(data);
    if (!measurement) return;
    this.skinContact.set(!measurement.noSkinContact);
    if (!measurement.noSkinContact)
      this.heartRate.next({
        value: measurement.bpm,
        at: this.clock.now(),
        device: this.name,
        simulated: false,
      });
  }

  private lost(session: number): void {
    if (session !== this.session) return;
    this.state.set('reconnecting');
    this.battery.set({ kind: 'notReported' });
    this.reconnector.start(
      async () => {
        const ready = await this.open(session);
        if (!ready) this.link?.close();
        return ready;
      },
      () => this.state.set('failed'),
    );
  }
}
