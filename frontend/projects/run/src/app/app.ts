import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { UpdateOffer } from './update-offer/update-offer';

@Component({
  selector: 'tr-root',
  imports: [RouterLink, RouterOutlet, UpdateOffer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  /** Nothing but the run shows during a run. */
  protected readonly inRun = toSignal(
    inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects.startsWith('/run')),
    ),
    { initialValue: true },
  );
}
