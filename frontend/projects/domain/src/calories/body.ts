import type { Sex } from './heart-rate-rate';

/** What the calorie estimate knows about the runner. Without it the calories are unknown. */
export interface Body {
  kg: number;
  birthYear: number | null;
  sex: Sex | null;
}
