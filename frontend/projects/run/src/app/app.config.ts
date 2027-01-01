import type { ApplicationConfig } from '@angular/core';
import { inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { EFFORT_SOURCE, MONOTONIC_CLOCK, SIMULATED_BAND } from '@telo-run/api';
import { BrowserClock, SimulatedBand } from '@telo-run/infrastructure';
import { routes } from './app.routes';
import { RunEffort } from './session/run-effort';
import { provideTestHooks } from './testing/provide-test-hooks';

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
    ...provideTestHooks(),
  ],
};
