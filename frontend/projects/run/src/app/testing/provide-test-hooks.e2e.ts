import type { EnvironmentProviders, Provider } from '@angular/core';
import { ErrorHandler, inject, provideEnvironmentInitializer } from '@angular/core';
import { MONOTONIC_CLOCK, SIMULATED_BAND } from '@telo-run/api';
import { BrowserClock, ManualClock, openStore, SimulatedBand } from '@telo-run/infrastructure';
import { RACE_SEED } from '../session/run-starter';

/** What a test may choose before the app starts. */
interface Choices {
  seed?: number;
  /** `manual`: time passes only when the test calls `pass`. */
  clock?: 'manual' | 'real';
}

/** Lets a test decide chance, time and the band's failures. Only the `e2e` build holds this file. */
export function provideTestHooks(): (Provider | EnvironmentProviders)[] {
  const page = window as { teloRunTest?: Choices };
  const choices = page.teloRunTest ?? {};
  const clock = choices.clock === 'manual' ? new ManualClock() : new BrowserClock();
  return [
    { provide: RACE_SEED, useValue: () => choices.seed ?? 42 },
    { provide: MONOTONIC_CLOCK, useValue: clock },
    provideEnvironmentInitializer(() => {
      const band = inject(SIMULATED_BAND);
      const errors = inject(ErrorHandler);
      Object.assign((page.teloRunTest ??= {}), {
        openStore,
        fail: (message: string) => errors.handleError(new TypeError(message)),
        pass: (ms: number) => clock instanceof ManualClock && clock.pass(ms),
        band: band instanceof SimulatedBand ? band.controls : undefined,
      });
    }),
  ];
}
