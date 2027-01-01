import { InjectionToken } from '@angular/core';

/** The simulated band is for tests only, so the published app never offers it. */
export const OFFERS_SIMULATOR = new InjectionToken<boolean>('OffersSimulator', {
  providedIn: 'root',
  factory: () => false,
});
