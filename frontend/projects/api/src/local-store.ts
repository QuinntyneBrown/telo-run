import { InjectionToken } from '@angular/core';

export const STORE_AREAS = [
  'profile',
  'weights',
  'runs',
  'runPoints',
  'runDraft',
  'draftPoints',
  'playlist',
  'settings',
  'devices',
  'diagnostics',
  'log',
] as const;

export type StoreArea = (typeof STORE_AREAS)[number];

/** Expected failures are values, never exceptions. */
export type SaveResult = { kind: 'saved' } | { kind: 'full' } | { kind: 'failed'; reason: string };

export interface StoreStatus {
  mode: 'device' | 'memory';
  trouble: 'none' | 'newerData' | 'blocked';
}

export interface StoreWriter {
  put(area: StoreArea, key: string, value: unknown): void;
  remove(area: StoreArea, key: string): void;
  clear(area: StoreArea): void;
}

/** What is kept on this device. Screens never see how (L2-082). */
export interface LocalStore {
  readonly status: StoreStatus;
  read<T>(area: StoreArea, key: string): Promise<T | undefined>;
  /** Every value of an area, in the order of its keys. */
  list<T>(area: StoreArea): Promise<readonly T[]>;
  /** All of the work is kept, or none of it. */
  transact(areas: readonly StoreArea[], work: (writer: StoreWriter) => void): Promise<SaveResult>;
}

export const LOCAL_STORE = new InjectionToken<LocalStore>('LocalStore');
