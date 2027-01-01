import type { Signal } from '@angular/core';
import { InjectionToken } from '@angular/core';
import type { BandTotals, ConnectionState, Reading } from '@telo-run/domain';
import type { Observable } from 'rxjs';

export type Battery = { kind: 'level'; percent: number } | { kind: 'notReported' };
export type ConnectResult =
  | { kind: 'connected' }
  | { kind: 'cancelled' }
  /** The device did not answer, or refused. */
  | { kind: 'noAnswer' };

/** A fitness band. Every reading says whether the simulated band made it (L2-025). */
export interface Band {
  readonly name: string;
  readonly state: Signal<ConnectionState>;
  readonly battery: Signal<Battery>;
  readonly heartRate: Observable<Reading<number>>;
  readonly totals: Observable<Reading<BandTotals>>;
  /** Only the runner's own press calls this. */
  connect(): Promise<ConnectResult>;
  disconnect(): void;
}

/** What the simulated band's heart rate follows. */
export interface EffortSource {
  effort(): { speedKmh: number; inclinePercent: number };
}

/** The real band, over Web Bluetooth. */
export const FITPRO_BAND = new InjectionToken<Band>('FitProBand');

export const SIMULATED_BAND = new InjectionToken<Band>('SimulatedBand');
export const EFFORT_SOURCE = new InjectionToken<EffortSource>('EffortSource');
