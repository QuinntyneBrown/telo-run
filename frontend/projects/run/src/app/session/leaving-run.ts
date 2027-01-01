import type { CanDeactivateFn } from '@angular/router';

/** A screen that may have to ask before the runner leaves it. */
export interface Leavable {
  mayLeave(): boolean;
}

/** The browser's back action during a run asks first (L2-003). */
export const asksBeforeLeaving: CanDeactivateFn<Leavable> = (screen) => screen.mayLeave();
