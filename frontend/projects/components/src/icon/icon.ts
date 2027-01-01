import { Component, input } from '@angular/core';

export type IconName =
  | 'pause'
  | 'play'
  | 'flag'
  | 'music'
  | 'ellipsis'
  | 'heart'
  | 'flask-conical'
  | 'chevron-up'
  | 'x'
  | 'calculator'
  | 'maximize'
  | 'minus'
  | 'plus'
  | 'skip-forward';

/** A picture for a button or a label, from Lucide (ISC). The words beside it, or its button's name, say what it means. */
@Component({
  // It fills the browser's own svg element, so that the design system's rules for `svg` reach it.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'svg[trIcon]',
  templateUrl: './icon.html',
  styleUrl: './icon.scss',
  host: {
    class: 'lucide',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  },
})
export class Icon {
  readonly trIcon = input.required<IconName>();
}
