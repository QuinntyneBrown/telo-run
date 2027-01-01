import { inject, Injectable, signal } from '@angular/core';
import { LOCAL_STORE } from '@telo-run/api';
import type { Units } from '@telo-run/domain';
import { SettingsRepository } from '@telo-run/infrastructure';

/** The units chosen in settings, for the screens of a run. Metric until they are read, and without a store. */
@Injectable()
export class UnitsChoice {
  private readonly store = inject(LOCAL_STORE, { optional: true });
  readonly units = signal<Units>('metric');
  /** Off until the setting is read, so that a key never acts against it. */
  readonly shortcuts = signal(false);

  constructor() {
    if (!this.store) return;
    void new SettingsRepository(this.store)
      .read()
      .then(({ units, shortcuts }) => {
        this.units.set(units);
        this.shortcuts.set(shortcuts);
      })
      .catch(() => undefined);
  }
}
