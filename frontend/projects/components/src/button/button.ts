import { Component, input } from '@angular/core';

/** The look of every button and of a link that acts like one. `start` begins a run, `main` is the next step. */
@Component({
  // It dresses the browser's own button or link, so it is an attribute and keeps their behaviour.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[trButton], a[trButton]',
  templateUrl: './button.html',
  styleUrl: './button.scss',
  host: { '[attr.data-look]': 'trButton() || "plain"' },
})
export class Button {
  readonly trButton = input<'' | 'plain' | 'main' | 'start'>('');
}
