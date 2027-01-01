import { Injectable, signal } from '@angular/core';

export interface CourseFiles {
  readonly kept: number;
  readonly total: number;
}

interface Manifest {
  readonly assetGroups?: readonly { readonly name: string; readonly urls: readonly string[] }[];
}

/** The course's files, which the service worker keeps once each has been asked for (L2-096). */
@Injectable({ providedIn: 'root' })
export class OfflineCourse {
  /** Null where this browser has no worker to keep them. */
  readonly files = signal<CourseFiles | null>(null);
  private busy: Promise<void> | null = null;

  /** Downloads in the background, unless the device asks to save data. */
  async start(): Promise<void> {
    if (!(await this.urls())) return;
    const { connection } = navigator as { connection?: { saveData?: boolean } };
    if (!connection?.saveData) await this.download();
  }

  /** Starts the download, or continues one that was cut off. */
  download(): Promise<void> {
    this.busy ??= this.fetchMissing().finally(() => (this.busy = null));
    return this.busy;
  }

  private async fetchMissing(): Promise<void> {
    const urls = await this.urls();
    if (!urls) return;
    for (const url of urls.missing) {
      const answer = await fetch(url).catch(() => null);
      // Offline, or a server in trouble: the next start or press goes on from here.
      if (!answer?.ok) break;
      await answer.arrayBuffer();
      this.files.update((files) => files && { ...files, kept: files.kept + 1 });
    }
  }

  private async urls(): Promise<{ missing: string[] } | null> {
    // Offline there is nothing to fetch, and asking would only log a failure.
    if (!navigator.onLine) return null;
    if (!navigator.serviceWorker?.controller && !(await this.controlled())) return null;
    const answer = await fetch('ngsw.json').catch(() => null);
    if (!answer?.ok) return null;
    const manifest = (await answer.json()) as Manifest;
    const all = manifest.assetGroups?.find(({ name }) => name === 'course')?.urls ?? [];
    const kept = await Promise.all(all.map((url) => caches.match(url)));
    const missing = all.filter((_, index) => !kept[index]);
    this.files.set({ kept: all.length - missing.length, total: all.length });
    return { missing };
  }

  /** A first visit is controlled a moment after it loads. Where workers are off, this never answers. */
  private controlled(): Promise<boolean> {
    const workers = navigator.serviceWorker;
    if (!workers) return Promise.resolve(false);
    return new Promise((done) => {
      workers.addEventListener('controllerchange', () => done(true), { once: true });
      if (workers.controller) done(true);
    });
  }
}
