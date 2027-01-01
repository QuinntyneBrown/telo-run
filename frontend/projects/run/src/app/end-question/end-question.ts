import { afterNextRender, Component, ElementRef, output, viewChild } from '@angular/core';
import { Button } from '@telo-run/components';

/** Asks before a run ends. The run stays held behind it. */
@Component({
  selector: 'tr-end-question',
  imports: [Button],
  templateUrl: './end-question.html',
  styleUrl: './end-question.scss',
})
export class EndQuestion {
  readonly answered = output<'end' | 'back'>();
  private readonly dialog = viewChild.required('dialog', { read: ElementRef<HTMLDialogElement> });

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }
}
