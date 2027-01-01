import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, tap } from 'rxjs';
import { MusicBar } from './music-bar/music-bar';
import { MusicSession } from './session/music-session';
import { Theme } from './session/theme';
import { UpdateOffer } from './update-offer/update-offer';

@Component({
  selector: 'tr-root',
  imports: [MusicBar, RouterLink, RouterOutlet, UpdateOffer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly music = inject(MusicSession);
  /** Made with the app, so that the chosen colours show from the first screen. */
  private readonly theme = inject(Theme, { optional: true });

  private wasInRun = false;

  /** Nothing but the run shows during a run. */
  protected readonly inRun = toSignal(
    inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects.startsWith('/run')),
      // Leaving a run and its result stops the music (L2-071).
      tap((inRun) => {
        if (this.wasInRun && !inRun) this.music.stop();
        this.wasInRun = inRun;
      }),
    ),
    { initialValue: true },
  );
}
