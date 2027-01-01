import { Injectable } from '@angular/core';

const NAME = 'telo-run-in-progress';

/** Says across tabs that a run is going on (L2-003). A browser without the Web Locks API cannot, and starts anyway. */
@Injectable({ providedIn: 'root' })
export class RunLock {
  private free: () => void = () => undefined;

  hold(): void {
    this.release();
    const held = new Promise<void>((resolve) => (this.free = resolve));
    void navigator.locks?.request(NAME, () => held);
  }

  release(): void {
    this.free();
  }

  async elsewhere(): Promise<boolean> {
    const state = await navigator.locks?.query();
    return state?.held?.some((lock) => lock.name === NAME) ?? false;
  }
}
