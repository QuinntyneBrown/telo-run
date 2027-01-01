import { inject, Injectable, signal } from '@angular/core';
import { LOCAL_STORE } from '@telo-run/api';
import type { Units } from '@telo-run/domain';
import { SettingsRepository } from '@telo-run/infrastructure';

/** The units chosen in settings, for the screens of a run. Metric until they are read, and without a store. */
@Injectable()
export class UnitsChoice {
  private readonly store = inject(LOCAL_STORE, { optional: true });
  readonly units = signal<Units>('metric');

  constructor() {
    if (!this.store) return;
    void new SettingsRepository(this.store)
      .read()
      .then(({ units }) => this.units.set(units))
      .catch(() => undefined);
  }
}
