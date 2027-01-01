import type { OnInit } from '@angular/core';
import { Component, inject, output, signal } from '@angular/core';
import { LOCAL_STORE, MUSIC_PLAYER } from '@telo-run/api';
import { Button } from '@telo-run/components';
import type { PlaylistEntry, Repeat } from '@telo-run/domain';
import { PlaylistRepository, SettingsRepository } from '@telo-run/infrastructure';
import { MusicSession } from '../session/music-session';

/** Choosing music without leaving the run: an entry, the repeat mode and the volume (L2-071). */
@Component({
  selector: 'tr-run-music',
  imports: [Button],
  templateUrl: './run-music.html',
  styleUrl: './run-music.scss',
})
export class RunMusic implements OnInit {
  private readonly store = inject(LOCAL_STORE);
  private readonly settings = new SettingsRepository(this.store);
  private readonly player = inject(MUSIC_PLAYER);
  protected readonly music = inject(MusicSession);
  readonly closed = output();

  protected readonly modes: readonly { value: Repeat; name: string }[] = [
    { value: 'off', name: 'Repeat off' },
    { value: 'all', name: 'Repeat all' },
    { value: 'one', name: 'Repeat one' },
  ];
  protected readonly entries = signal<readonly PlaylistEntry[]>([]);
  protected readonly repeat = signal<Repeat>('all');

  async ngOnInit(): Promise<void> {
    this.repeat.set((await this.settings.read()).repeat);
    this.entries.set(await new PlaylistRepository(this.store).read());
  }

  protected async chooseRepeat(repeat: Repeat): Promise<void> {
    this.repeat.set(repeat);
    await this.settings.save({ ...(await this.settings.read()), repeat });
  }

  protected volume(percent: string): void {
    this.player.setVolume(Number(percent));
  }
}
