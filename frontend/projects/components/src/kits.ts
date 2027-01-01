import type { RunnerLook } from '@telo-run/domain';

const kits = ['', 'violet', 'teal', 'deep-teal', 'amber', 'silver', 'plum', 'copper'];

/** The colour of a runner's dot: that of their kit. */
export function kitColour({ kit }: RunnerLook): string {
  return `var(--color-kit-${kits[kit] || 'steel'})`;
}
