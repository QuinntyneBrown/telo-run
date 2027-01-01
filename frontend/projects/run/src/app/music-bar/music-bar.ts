import type { AfterViewInit, ElementRef } from '@angular/core';
import { Component, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@telo-run/components';
import { MusicSession } from '../session/music-session';
import { PlayerHost } from '../session/player-host';

/** The consent notice, the player and its controls. It sits below every screen (L2-071 to L2-073). */
@Component({
  selector: 'tr-music-bar',
  imports: [Button, RouterLink],
  templateUrl: './music-bar.html',
  styleUrl: './music-bar.scss',
})
export class MusicBar implements AfterViewInit {
  protected readonly music = inject(MusicSession);
  private readonly host = inject(PlayerHost);
  private readonly player = viewChild.required<ElementRef<HTMLElement>>('player');

  ngAfterViewInit(): void {
    this.host.use(this.player().nativeElement);
  }
}
