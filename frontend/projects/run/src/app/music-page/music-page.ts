import type { OnDestroy, OnInit } from '@angular/core';
import { Component, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE, MONOTONIC_CLOCK, type Release } from '@telo-run/api';
import { Button } from '@telo-run/components';
import {
  addEntry,
  firstEntries,
  longestName,
  maxEntries,
  moveEntry,
  removeEntry,
  renameEntry,
  restoreEntry,
  videoIdFrom,
  type PlaylistEntry,
  type RemovedEntry,
} from '@telo-run/domain';
import { PlaylistRepository } from '@telo-run/infrastructure';
import { MusicSession } from '../session/music-session';

const UNDO_MS = 8000;

/** The playlist (L2-069, L2-070). Nothing here asks YouTube for anything. */
@Component({
  selector: 'tr-music-page',
  imports: [Button, RouterLink],
  templateUrl: './music-page.html',
  styleUrl: './music-page.scss',
})
export class MusicPage implements OnInit, OnDestroy {
  private readonly clock = inject(MONOTONIC_CLOCK);
  private readonly playlist = new PlaylistRepository(inject(LOCAL_STORE));
  private release: Release = () => undefined;
  private dragged = '';

  protected readonly music = inject(MusicSession);

  protected readonly longestName = longestName;
  protected readonly entries = signal<readonly PlaylistEntry[]>([]);
  protected readonly loaded = signal(false);
  protected readonly renaming = signal('');
  protected readonly removed = signal<RemovedEntry | null>(null);
  protected readonly status = signal('');
  protected readonly problem = signal('');

  constructor() {
    effect(() => {
      // Playing may mark an entry as unavailable.
      if (this.music.changed() > 0) untracked(() => void this.ngOnInit());
    });
  }

  async ngOnInit(): Promise<void> {
    this.entries.set(await this.playlist.read());
    this.loaded.set(true);
  }

  ngOnDestroy(): void {
    this.release();
  }

  protected async add(link: HTMLInputElement, name: HTMLInputElement): Promise<void> {
    this.say('');
    const found = videoIdFrom(link.value);
    if (found.kind === 'refused') {
      this.problem.set('Use a link to one YouTube video, such as youtube.com/watch?v=…');
      return;
    }
    const added = addEntry(this.entries(), found.videoId, name.value, crypto.randomUUID());
    if (added.kind === 'full') {
      this.problem.set(`The list is full: it holds ${maxEntries} entries.`);
      return;
    }
    if (added.kind === 'alreadyThere') {
      this.say(`“${added.entry.name}” is already in the list.`);
      return;
    }
    if (!(await this.keep(added.entries))) return;
    link.value = '';
    name.value = '';
    this.say(`Added “${added.entry.name}”.`);
  }

  protected async rename(id: string, name: string): Promise<void> {
    this.say('');
    const renamed = renameEntry(this.entries(), id, name);
    if (!renamed) {
      this.problem.set(`A name has 1 to ${longestName} characters.`);
      return;
    }
    if (await this.keep(renamed)) this.renaming.set('');
  }

  protected async move(id: string, by: number): Promise<void> {
    this.say('');
    await this.keep(moveEntry(this.entries(), id, by));
  }

  protected drag(event: DragEvent, id: string): void {
    this.dragged = id;
    // Firefox starts a drag only when data is set.
    event.dataTransfer?.setData('text/plain', id);
  }

  protected async drop(event: DragEvent, id: string): Promise<void> {
    event.preventDefault();
    const index = (of: string) => this.entries().findIndex((entry) => entry.id === of);
    if (this.dragged) await this.move(this.dragged, index(id) - index(this.dragged));
    this.dragged = '';
  }

  protected async remove(id: string): Promise<void> {
    this.say('');
    const removed = removeEntry(this.entries(), id);
    if (!removed || !(await this.keep(removed.entries))) return;
    this.removed.set(removed);
    this.release();
    this.release = this.clock.every(UNDO_MS, () => this.forgetRemoved());
  }

  protected async undo(): Promise<void> {
    const removed = this.removed();
    if (removed && (await this.keep(restoreEntry(this.entries(), removed)))) this.forgetRemoved();
  }

  protected async restoreFirst(): Promise<void> {
    await this.keep(firstEntries());
  }

  private forgetRemoved(): void {
    this.release();
    this.removed.set(null);
  }

  private say(status: string): void {
    this.status.set(status);
    this.problem.set('');
  }

  private async keep(entries: PlaylistEntry[]): Promise<boolean> {
    const result = await this.playlist.save(entries);
    if (result.kind === 'saved') this.entries.set(entries);
    else this.problem.set('That was not saved. Try again.');
    return result.kind === 'saved';
  }
}
