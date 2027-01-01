import { DestroyRef, Directive, inject, output } from '@angular/core';
import { MONOTONIC_CLOCK, type Release } from '@telo-run/api';

const REPEAT_MS = 200;

/** Counts a press at once, and again 5 times a second while it is held. */
@Directive({
  selector: 'button[trHoldRepeat]',
  host: {
    '(pointerdown)': 'press($event)',
    '(pointerup)': 'release()',
    '(pointercancel)': 'release()',
    '(pointerleave)': 'release()',
    '(contextmenu)': '$event.preventDefault()',
    '(click)': 'click($event)',
  },
})
export class HoldRepeat {
  readonly trHoldRepeat = output();

  private readonly clock = inject(MONOTONIC_CLOCK);
  protected release: Release = () => undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.release());
  }

  protected press(event: PointerEvent): void {
    if (event.button !== 0) return;
    this.release();
    this.trHoldRepeat.emit();
    this.release = this.clock.every(REPEAT_MS, () => this.trHoldRepeat.emit());
  }

  /** A click without a pointer comes from a key or from assistive technology. */
  protected click(event: MouseEvent): void {
    if (event.detail === 0) this.trHoldRepeat.emit();
  }
}
