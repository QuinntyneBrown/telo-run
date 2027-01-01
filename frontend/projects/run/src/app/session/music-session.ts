import { computed, inject, Injectable, signal } from '@angular/core';
import { LOCAL_STORE, MUSIC_PLAYER, type PlayerEvent } from '@telo-run/api';
import { FailureRound, nextEntry, type PlaylistEntry } from '@telo-run/domain';
import { PlaylistRepository, SettingsRepository } from '@telo-run/infrastructure';

const messages = {
  unreachable: 'YouTube cannot be reached. Your run is not affected.',
  cannotPlay: 'YouTube is unable to play this video.',
  needsPress: 'Your browser needs a press before it plays sound.',
} as const;

/** What is playing, and what follows it. It never touches the run (L2-072). */
@Injectable({ providedIn: 'root' })
export class MusicSession {
  private readonly player = inject(MUSIC_PLAYER);
  private readonly store = inject(LOCAL_STORE);
  private readonly playlist = new PlaylistRepository(this.store);
  private readonly settings = new SettingsRepository(this.store);
  private readonly round = new FailureRound();

  /** The entry the runner asked for before they accepted YouTube's terms. */
  readonly waiting = signal<PlaylistEntry | null>(null);
  readonly current = signal<PlaylistEntry | null>(null);
  readonly message = signal('');
  readonly failed = signal(false);
  /** Bumped when this changes an entry, so that an open list reads again. */
  readonly changed = signal(0);
  readonly state = this.player.state;
  readonly line = computed(() => {
    const name = this.current()?.name;
    if (!name || this.failed()) return '';
    if (this.state() === 'playing') return `Playing ${name}`;
    return this.state() === 'loading' ? `Loading ${name}` : `Paused: ${name}`;
  });

  constructor() {
    this.player.events.subscribe((event) => void this.heard(event));
  }

  async choose(entry: PlaylistEntry): Promise<void> {
    this.message.set('');
    if (!(await this.settings.read()).youtubeAccepted) {
      this.waiting.set(entry);
      return;
    }
    await this.play(entry);
  }

  async accept(): Promise<void> {
    const entry = this.waiting();
    this.waiting.set(null);
    const youtubeAccepted = new Date().toISOString().slice(0, 10);
    await this.settings.save({ ...(await this.settings.read()), youtubeAccepted });
    if (entry) await this.play(entry);
  }

  pause(): void {
    this.player.pause();
  }

  resume(): void {
    this.player.resume();
  }

  retry(): void {
    const entry = this.current();
    this.message.set('');
    if (entry) void this.play(entry);
  }

  async next(): Promise<void> {
    const current = this.current();
    if (!current) return;
    this.message.set('');
    const entry = nextEntry(await this.playlist.read(), current.id, 'all');
    if (entry) await this.play(entry);
  }

  stop(): void {
    this.player.close();
    this.current.set(null);
    this.waiting.set(null);
    this.message.set('');
    this.failed.set(false);
  }

  private async play(entry: PlaylistEntry): Promise<void> {
    this.failed.set(false);
    this.current.set(entry);
    await this.player.play(entry);
  }

  private async heard({ entry, kind }: PlayerEvent): Promise<void> {
    const current = this.current();
    if (current?.id !== entry) return;
    if (kind === 'playing') {
      this.round.played();
    } else if (kind === 'ended') {
      const { repeat } = await this.settings.read();
      const following = nextEntry(await this.playlist.read(), entry, repeat);
      if (following) await this.play(following);
      else this.stop();
    } else if (kind === 'unavailable') {
      await this.skipUnavailable(current);
    } else {
      this.failed.set(true);
      this.message.set(messages[kind]);
    }
  }

  private async skipUnavailable(gone: PlaylistEntry): Promise<void> {
    const entries = (await this.playlist.read()).map((item) =>
      item.id === gone.id ? { ...item, unavailable: true } : item,
    );
    await this.playlist.save(entries);
    this.changed.update((count) => count + 1);
    const following = nextEntry(entries, gone.id, 'all');
    if (!following || this.round.failed(gone.id, entries.length)) {
      this.failed.set(true);
      this.message.set('No video in your list can be played.');
      return;
    }
    this.message.set(`${gone.name} is unavailable, or its owner does not allow it here.`);
    await this.play(following);
  }
}
