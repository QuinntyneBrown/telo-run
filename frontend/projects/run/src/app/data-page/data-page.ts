import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOCAL_STORE, type SaveResult } from '@telo-run/api';
import { Button } from '@telo-run/components';
import { exportTexts, planImport, readExport, type ExportData } from '@telo-run/domain';
import { DataEraser, DataTransfer } from '@telo-run/infrastructure';

const count = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Export, import and delete (L2-083 to L2-085). */
@Component({
  selector: 'tr-data-page',
  imports: [Button, RouterLink],
  templateUrl: './data-page.html',
  styleUrl: './data-page.scss',
})
export class DataPage {
  private readonly store = inject(LOCAL_STORE);
  private readonly transfer = new DataTransfer(this.store);

  protected readonly status = signal('');
  protected readonly problem = signal('');
  protected readonly chosen = signal<{ data: ExportData; clashes: number } | null>(null);
  protected readonly keep = signal<'mine' | 'file'>('mine');
  protected readonly deleting = signal(false);
  protected readonly understood = signal(false);
  protected readonly holds = computed(() => {
    const data = this.chosen()?.data;
    return data
      ? `${count(data.runs.length, 'run')} and ${count(data.weights.length, 'weight')}`
      : '';
  });

  protected async export(): Promise<void> {
    this.say('');
    const files = exportTexts(await this.transfer.gather(), {
      exportedAt: new Date().toISOString(),
      exportId: crypto.randomUUID(),
    });
    for (const file of files) {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([file.text], { type: 'application/json' }));
      link.download = file.name;
      link.click();
      URL.revokeObjectURL(link.href);
    }
  }

  protected async choose(input: HTMLInputElement): Promise<void> {
    this.say('');
    this.chosen.set(null);
    const texts = await Promise.all(Array.from(input.files ?? [], (file) => file.text()));
    // So that the same file can be chosen again.
    input.value = '';
    if (texts.length === 0) return;
    const read = readExport(texts);
    if (read.kind === 'refused') {
      this.problem.set(`${read.detail} Nothing was changed.`);
      return;
    }
    const kept = await this.transfer.gather();
    const plan = planImport({ ...kept, runIds: kept.runs.map((run) => run.id) }, read.data);
    this.keep.set('mine');
    this.chosen.set({ data: read.data, clashes: plan.clashingDates.length });
  }

  protected async import(how: 'merge' | 'replace'): Promise<void> {
    const chosen = this.chosen();
    if (!chosen) return;
    const result =
      how === 'merge'
        ? await this.transfer.merge(chosen.data, this.keep())
        : await this.transfer.replace(chosen.data);
    if (result.kind === 'saved') this.chosen.set(null);
    this.report(result);
  }

  protected async erase(): Promise<void> {
    const result = await new DataEraser(this.store).erase();
    // A full load, so that nothing of the old data stays in memory.
    if (result.kind === 'done') document.location.assign('/');
    else this.problem.set(`Not everything was deleted. Still kept: ${result.left.join(', ')}.`);
  }

  private say(status: string): void {
    this.status.set(status);
    this.problem.set('');
  }

  private report(result: SaveResult): void {
    this.say(result.kind === 'saved' ? 'Imported.' : '');
    if (result.kind === 'full') this.problem.set('The storage is full. Nothing was changed.');
    if (result.kind === 'failed') this.problem.set('The import did not work. Nothing was changed.');
  }
}
