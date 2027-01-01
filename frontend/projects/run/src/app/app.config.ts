import type { ApplicationConfig } from '@angular/core';
import { inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  EFFORT_SOURCE,
  LOCAL_STORE,
  MONOTONIC_CLOCK,
  SIMULATED_BAND,
  type LocalStore,
} from '@telo-run/api';
import { BrowserClock, openStore, SimulatedBand } from '@telo-run/infrastructure';
import { routes } from './app.routes';
import { RunEffort } from './session/run-effort';
import { provideTestHooks } from './testing/provide-test-hooks';

let store: LocalStore;

/** The only place where an interface meets its implementation (L2-107). */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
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
    ...provideTestHooks(),
  ],
};
