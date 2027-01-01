import { inject, Injectable, signal } from '@angular/core';
import { LOCAL_STORE } from '@telo-run/api';
import type { Settings } from '@telo-run/domain';
import { SettingsRepository } from '@telo-run/infrastructure';

/** Day, night, or whatever the device says. The stylesheet does the rest from one attribute. */
@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly store = inject(LOCAL_STORE, { optional: true });
  readonly chosen = signal<Settings['theme']>('device');

  constructor() {
    if (!this.store) return;
    void new SettingsRepository(this.store)
      .read()
      .then(({ theme }) => this.apply(theme))
      .catch(() => undefined);
  }

  apply(theme: Settings['theme']): void {
    this.chosen.set(theme);
    if (theme === 'device') delete document.documentElement.dataset['theme'];
    else document.documentElement.dataset['theme'] = theme;
  }
}
