import { ErrorHandler, type ApplicationConfig } from '@angular/core';
import {
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import {
  COURSE_SCENE,
  EFFORT_SOURCE,
  FITPRO_BAND,
  HEART_RATE_MONITOR,
  LOCAL_STORE,
  MONOTONIC_CLOCK,
  SCREEN_AWAKE,
  MUSIC_PLAYER,
  SIMULATED_BAND,
  type LocalStore,
} from '@telo-run/api';
import {
  BrowserClock,
  chooseFitPro,
  chooseHeartRateMonitor,
  FitProBand,
  HeartRateMonitorDriver,
  openStore,
  WakeLockScreen,
  recordedLink,
  rememberedFitPro,
  SimulatedBand,
  webBluetooth,
} from '@telo-run/infrastructure';
import type { Settings } from '@telo-run/domain';
import { loadYouTubeApi, YouTubePlayer } from '@telo-run/music';
import { routes } from './app.routes';
import { BandSearch } from './session/band-search';
import { Diagnostics } from './session/diagnostics';
import { LoggingErrorHandler } from './session/logging-error-handler';
import { PlayerHost } from './session/player-host';
import { RunEffort } from './session/run-effort';
import { provideTestHooks } from './testing/provide-test-hooks';

let store: LocalStore;

/** The only place where an interface meets its implementation (L2-107). */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: LoggingErrorHandler },
    provideRouter(routes),
    { provide: MONOTONIC_CLOCK, useClass: BrowserClock },
    { provide: EFFORT_SOURCE, useExisting: RunEffort },
    {
      provide: SIMULATED_BAND,
      useFactory: () => new SimulatedBand(inject(MONOTONIC_CLOCK), inject(EFFORT_SOURCE)),
    },
    // Opened before the first screen, so that no screen has to wait for it.
    provideAppInitializer(async () => void (store = await openStore())),
    { provide: LOCAL_STORE, useFactory: () => store },
    // The app is kept on the device after the first load (L2-096).
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:5000',
    }),
    {
      provide: MUSIC_PLAYER,
      useFactory: () => {
        const host = inject(PlayerHost);
        return new YouTubePlayer(inject(MONOTONIC_CLOCK), loadYouTubeApi, () => host.slot());
      },
    },
    {
      provide: FITPRO_BAND,
      useFactory: () => {
        const search = inject(BandSearch);
        const diagnostics = inject(Diagnostics);
        const clock = inject(MONOTONIC_CLOCK);
        const inARun = () => location.pathname === '/run';
        return new FitProBand(
          clock,
          async () => {
            const link = search.remembered
              ? await rememberedFitPro(webBluetooth(), search.remembered)
              : await chooseFitPro(webBluetooth(), search.mode);
            search.chosen =
              link && 'id' in link ? { id: String(link.id), name: link.name ?? '' } : null;
            return link && recordedLink(link, diagnostics, () => Math.round(clock.now()));
          },
          inARun,
        );
      },
    },
    {
      provide: HEART_RATE_MONITOR,
      useFactory: () =>
        new HeartRateMonitorDriver(
          inject(MONOTONIC_CLOCK),
          () => chooseHeartRateMonitor(webBluetooth()),
          () => location.pathname === '/run',
        ),
    },
    // The 3D course comes in its own file, and only a run asks for it.
    {
      provide: COURSE_SCENE,
      useValue: async (tier: Settings['quality'], still: boolean) =>
        new (await import('@telo-run/world')).CourseWorld({ tier, still }),
    },
    { provide: SCREEN_AWAKE, useFactory: () => new WakeLockScreen() },
    ...provideTestHooks(),
  ],
};
