import { Injectable } from '@angular/core';

/** The place in the page that the player is put into. It outlives every screen, so music plays on. */
@Injectable({ providedIn: 'root' })
export class PlayerHost {
  private container: HTMLElement | null = null;

  use(container: HTMLElement): void {
    this.container = container;
  }

  /** A fresh element each time, because the player replaces the one it is given. */
  slot(): HTMLElement {
    const slot = document.createElement('div');
    this.container?.replaceChildren(slot);
    return slot;
  }
}
