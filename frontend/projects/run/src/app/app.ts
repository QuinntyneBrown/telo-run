import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, tap } from 'rxjs';
import { MusicBar } from './music-bar/music-bar';
import { MusicSession } from './session/music-session';
import { OfflineCourse } from './session/offline-course';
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

  constructor() {
    // In the background, so that a later run needs no connection (L2-096).
    void inject(OfflineCourse).start();
  }

  protected readonly tabs = [
    { name: 'Run', path: '/', under: ['/race'] },
    { name: 'Progress', path: '/progress', under: ['/runs', '/weight'] },
    { name: 'Music', path: '/music', under: [] },
    { name: 'Band', path: '/band', under: [] },
    { name: 'Settings', path: '/settings', under: [] },
  ];
  private readonly address = signal('/');

  protected current({ path, under }: { path: string; under: readonly string[] }): boolean {
    const at = this.address();
    if (path === '/') return at === '/' || under.some((start) => at.startsWith(start));
    return [path, ...under].some((start) => at.startsWith(start));
  }

  /** Nothing but the run shows during a run. */
  protected readonly inRun = toSignal(
    inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      tap((event) => this.address.set(event.urlAfterRedirects)),
      map((event) => /^\/run($|[?#])/.test(event.urlAfterRedirects)),
      // Leaving a run and its result stops the music (L2-071).
      tap((inRun) => {
        if (this.wasInRun && !inRun) this.music.stop();
        this.wasInRun = inRun;
      }),
    ),
    { initialValue: true },
  );
}
