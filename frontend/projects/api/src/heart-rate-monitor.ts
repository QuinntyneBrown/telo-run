import { InjectionToken, type Signal } from '@angular/core';
import type { ConnectionState, Reading } from '@telo-run/domain';
import type { Observable } from 'rxjs';
import type { Battery, ConnectResult } from './band';

/** A standard Bluetooth heart rate monitor. It is a second source, not a band (L2-018). */
export interface HeartRateMonitor {
  readonly name: string;
  readonly state: Signal<ConnectionState>;
  readonly battery: Signal<Battery>;
  /** False while the monitor says it does not feel skin. */
  readonly skinContact: Signal<boolean>;
  readonly heartRate: Observable<Reading<number>>;
  connect(): Promise<ConnectResult>;
  disconnect(): void;
}

export const HEART_RATE_MONITOR = new InjectionToken<HeartRateMonitor>('HeartRateMonitor');
