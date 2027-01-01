import { signal } from '@angular/core';
import type { AwakeState, ScreenAwake } from '@telo-run/api';

interface Sentinel {
  release(): Promise<void>;
  addEventListener(name: 'release', listener: () => void): void;
}

export interface WakeLockApi {
  request(type: 'screen'): Promise<Sentinel>;
}

/** The part of the document that the lock listens to. */
interface Page {
  readonly visibilityState: DocumentVisibilityState;
  addEventListener(name: 'visibilitychange', listener: () => void): void;
  removeEventListener(name: 'visibilitychange', listener: () => void): void;
}

/** The Screen Wake Lock API. The system may let go, so it is asked for again when the tab is shown. */
export class WakeLockScreen implements ScreenAwake {
  readonly state = signal<AwakeState>('released');
  private sentinel: Sentinel | null = null;
  private wanted = false;

  constructor(
    private readonly lock: WakeLockApi | undefined = globalThis.navigator?.wakeLock,
    private readonly page: Page = document,
  ) {}

  async hold(): Promise<void> {
    if (this.wanted) return;
    this.wanted = true;
    this.page.addEventListener('visibilitychange', this.shown);
    await this.request();
  }

  async release(): Promise<void> {
    this.wanted = false;
    this.page.removeEventListener('visibilitychange', this.shown);
    const sentinel = this.sentinel;
    this.sentinel = null;
    await sentinel?.release().catch(() => undefined);
    this.state.set('released');
  }

  private readonly shown = (): void => {
    if (this.wanted && !this.sentinel && this.page.visibilityState === 'visible')
      void this.request();
  };

  private async request(): Promise<void> {
    if (!this.lock) {
      this.state.set('unavailable');
      return;
    }
    try {
      const sentinel = await this.lock.request('screen');
      // Released while waiting: do not keep the screen lit.
      if (!this.wanted) return void (await sentinel.release());
      this.sentinel = sentinel;
      sentinel.addEventListener('release', () => {
        this.sentinel = null;
        this.state.set('released');
      });
      this.state.set('held');
    } catch {
      this.state.set('unavailable');
    }
  }
}
