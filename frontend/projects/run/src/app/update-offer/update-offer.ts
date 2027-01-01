import { Component, inject, InjectionToken } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SwUpdate } from '@angular/service-worker';
import { Button } from '@telo-run/components';
import { EMPTY, filter, map } from 'rxjs';

export const PAGE_RELOAD = new InjectionToken<() => void>('PageReload', {
  factory: () => () => document.location.reload(),
});

/** Offers a new version that is already downloaded (L2-097). The app hides it during a run. */
@Component({
  selector: 'tr-update-offer',
  imports: [Button],
  templateUrl: './update-offer.html',
  styleUrl: './update-offer.scss',
})
export class UpdateOffer {
  private readonly updates = inject(SwUpdate, { optional: true });
  private readonly reload = inject(PAGE_RELOAD);

  protected readonly ready = toSignal(
    this.updates?.versionUpdates.pipe(
      filter((event) => event.type === 'VERSION_READY'),
      map(() => true),
    ) ?? EMPTY,
    { initialValue: false },
  );

  protected async update(): Promise<void> {
    await this.updates?.activateUpdate();
    this.reload();
  }
}
