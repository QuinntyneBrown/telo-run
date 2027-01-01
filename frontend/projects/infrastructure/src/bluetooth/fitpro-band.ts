import { signal } from '@angular/core';
import type { Band, Battery, ConnectResult, MonotonicClock, Release } from '@telo-run/api';
import {
  acknowledgement,
  cleanDeviceName,
  decode,
  FITPRO_FACTS,
  FitProAssembler,
  gate,
  heartRateCommand,
  pieces,
  startUpCommands,
  stepsCommand,
  type BandTotals,
  type ConnectionState,
  type Reading,
} from '@telo-run/domain';
import { Subject } from 'rxjs';
import { Reconnector, within } from './reconnector';

/** One chosen device. The browser's GATT objects stay behind it. */
export interface FitProLink {
  readonly name: string | undefined;
  /** Opens the service and subscribes. `onLost` reports a drop that the app did not ask for. */
  connect(
    onData: (data: Uint8Array) => void,
    onLost: () => void,
  ): Promise<{ battery: number | undefined }>;
  /** Writes one piece of at most 20 bytes to the write characteristic. */
  write(data: Uint8Array): Promise<void>;
  close(): void;
}

const SECOND = 1000;
const NO_ANSWER_MS = 15_000;
/** The owner's band can be found only part of the time, so the first connection keeps trying this long. */
const KEEP_TRYING_MS = 45_000;
const SILENCE_MS = 30_000;
/** Steps move the runner, so they are asked for whenever the band has not told them for this long. */
const STEPS_MS = 4000;

/** The FitPro band over Web Bluetooth. Every write passes the command gate (L2-017). */
export class FitProBand implements Band {
  readonly state = signal<ConnectionState>('notConnected');
  readonly battery = signal<Battery>({ kind: 'notReported' });
  readonly heartRate = new Subject<Reading<number>>();
  readonly totals = new Subject<Reading<BandTotals>>();

  private link: FitProLink | null = null;
  private assembler = new FitProAssembler();
  private writing: Promise<void> = Promise.resolve();
  private release: Release = () => undefined;
  private readonly reconnector: Reconnector;
  private heardAt = 0;
  private askedAt = 0;
  private countedAt = 0;
  private startUpSent = false;
  /** This connection has given data, so a drop is the band's own habit and not a fault. */
  private sending = false;
  /** Changes on each connect or disconnect, so a late answer from an old attempt is ignored. */
  private session = 0;

  constructor(
    private readonly clock: MonotonicClock,
    private readonly choose: () => Promise<FitProLink | null>,
    inARun: () => boolean = () => false,
  ) {
    this.reconnector = new Reconnector(clock, inARun);
  }

  get name(): string {
    return cleanDeviceName(this.link?.name);
  }

  async connect(): Promise<ConnectResult> {
    this.disconnect();
    const session = ++this.session;
    this.state.set('connecting');
    const link = await this.choose().catch(() => null);
    if (session !== this.session) return { kind: 'cancelled' };
    if (!link) {
      this.state.set('notConnected');
      return { kind: 'cancelled' };
    }
    this.link = link;
    const startedAt = this.clock.now();
    while (this.clock.now() - startedAt < KEEP_TRYING_MS) {
      const opened = await this.open(session);
      if (session !== this.session) return { kind: 'cancelled' };
      if (opened) return { kind: 'connected' };
      link.close();
      await this.pause();
      if (session !== this.session) return { kind: 'cancelled' };
    }
    this.state.set('failed');
    return { kind: 'noAnswer' };
  }

  disconnect(): void {
    this.session++;
    this.release();
    this.reconnector.stop();
    const link = this.link;
    if (link && this.state() === 'connected') {
      // A failed "off" does not stop the disconnection.
      void this.send(heartRateCommand(false)).finally(() => link.close());
    } else link?.close();
    this.state.set('notConnected');
    this.battery.set({ kind: 'notReported' });
  }

  private pause(): Promise<void> {
    return new Promise((done) => {
      const release = this.clock.every(SECOND, () => {
        release();
        done();
      });
    });
  }

  /** One attempt, limited to 15 seconds. True when the band is ready. */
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
      this.ready(battery);
    }).then((ready) => {
      expired = !ready;
      return ready;
    });
  }

  private ready(battery: number | undefined): void {
    this.assembler = new FitProAssembler();
    this.startUpSent = false;
    this.sending = false;
    this.heardAt = this.askedAt = this.countedAt = this.clock.now();
    this.state.set('connected');
    this.battery.set(
      battery === undefined ? { kind: 'notReported' } : { kind: 'level', percent: battery },
    );
    this.release();
    this.release = this.clock.every(SECOND, () => this.second());
    void this.send(heartRateCommand(true));
    void this.send(stepsCommand());
  }

  private second(): void {
    const now = this.clock.now();
    if (now - this.countedAt >= STEPS_MS) {
      this.countedAt = now;
      void this.send(stepsCommand());
    }
    if (now - this.heardAt < SILENCE_MS || now - this.askedAt < SILENCE_MS) return;
    this.askedAt = now;
    if (!this.startUpSent) {
      this.startUpSent = true;
      for (const request of startUpCommands()) void this.send(request);
    }
    void this.send(heartRateCommand(true));
  }

  private received(data: Uint8Array): void {
    this.sending = true;
    for (const frame of this.assembler.push(data)) {
      const message = decode(frame);
      if (message?.kind === 'heartRate') {
        this.heardAt = this.clock.now();
        this.heartRate.next(this.reading(message.bpm));
        // One request gives one measurement on the owner's band, so the next is asked for at once.
        if (frame[5] === FITPRO_FACTS.measurement.command) void this.send(heartRateCommand(true));
      } else if (message?.kind === 'totals') {
        this.countedAt = this.clock.now();
        this.totals.next(this.reading({ steps: message.steps, calories: message.calories }));
      }
      if (frame[3] === FITPRO_FACTS.group.activity)
        void this.send(acknowledgement(frame[3], frame.length - 3));
    }
  }

  private lost(session: number): void {
    if (session !== this.session) return;
    this.release();
    // The owner's band hangs up every few seconds. It is taken up again at once, and only a failure shows.
    if (this.sending) {
      this.sending = false;
      void this.open(session).then((ready) => {
        if (!ready && session === this.session) this.retry(session);
      });
    } else this.retry(session);
  }

  private retry(session: number): void {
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

  /** Writes are cut into pieces and sent one at a time. A refused or failed write keeps the band connected. */
  private send(frame: Uint8Array): Promise<void> {
    const link = this.link;
    if (!link || gate(FITPRO_FACTS.writeCharacteristic, frame) === 'refused') return this.writing;
    this.writing = this.writing
      .then(async () => {
        for (const piece of pieces(frame)) await link.write(piece);
      })
      .catch(() => undefined);
    return this.writing;
  }

  private reading<T>(value: T): Reading<T> {
    return { value, at: this.clock.now(), device: this.name, simulated: false };
  }
}
