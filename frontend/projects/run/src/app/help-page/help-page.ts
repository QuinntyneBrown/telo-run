import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE } from '@telo-run/api';
import { Button } from '@telo-run/components';
import { ErrorLog, type LogEntry } from '@telo-run/infrastructure';

@Component({
  selector: 'tr-help-page',
  imports: [Button, RouterLink],
  templateUrl: './help-page.html',
  styleUrl: './help-page.scss',
})
export class HelpPage implements OnInit {
  private readonly log = new ErrorLog(inject(LOCAL_STORE));

  /** Newest first. */
  protected readonly entries = signal<readonly LogEntry[]>([]);

  async ngOnInit(): Promise<void> {
    this.entries.set((await this.log.read()).reverse());
  }

  protected readonly copied = signal('');

  protected async copy(): Promise<void> {
    const text = this.entries()
      .map(({ at, part, event }) => `${at} ${part} ${event}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      this.copied.set('Copied.');
    } catch {
      this.copied.set('The browser did not allow copying. Select the text instead.');
    }
  }

  protected async clear(): Promise<void> {
    await this.log.clear();
    await this.ngOnInit();
  }
}
