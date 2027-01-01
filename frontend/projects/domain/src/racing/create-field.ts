import { fieldNames } from './field-names';
import { fieldTargets, type FieldSize, type Level } from './levels';
import { createPacePlan, pacingStyles, type PacePlan, type PacingStyle } from './pace-plan';
import type { RunnerLook } from './runner-look';
import { SeededRandom } from './seeded-random';

export interface FieldRequest {
  size: FieldSize;
  level: Level;
  /** Set for "around my pace": the middle runner's 5 km time. */
  own5kSeconds?: number;
}

/** A simulated runner. Everything about them is fixed before the start. */
export interface FieldRunner {
  id: string;
  name: string;
  look: RunnerLook;
  style: PacingStyle;
  targetSeconds: number;
  plan: PacePlan;
  /** An earlier run of the runner's own. */
  ghost?: boolean;
}

const bodies = [0, 1, 2, 3] as const;
const sixths = [0, 1, 2, 3, 4, 5] as const;
const kits = [1, 2, 3, 4, 5, 6, 7] as const;
const at = <T>(values: readonly T[], index: number): T => values[index % values.length] as T;

/** The field of one race, decided by the seed. */
export function createField(
  distanceM: number,
  { size, level, own5kSeconds }: FieldRequest,
  seed: number,
): readonly FieldRunner[] {
  const random = new SeededRandom(seed);
  const names = random.shuffled(Object.values(fieldNames).flat());
  const looks = {
    bodies: random.shuffled(bodies),
    skins: random.shuffled(sixths),
    hairs: random.shuffled(sixths),
    kits: random.shuffled(kits),
  };
  return fieldTargets(level, size, distanceM, own5kSeconds).map((targetSeconds, index) => {
    const style = pacingStyles[index] ?? at(pacingStyles, random.whole());
    const plan = createPacePlan({ distanceM, targetSeconds, style, seed: random.whole() });
    return {
      id: `runner-${index + 1}`,
      name: at(names, index),
      look: {
        body: at(looks.bodies, index),
        skin: at(looks.skins, index),
        hair: at(looks.hairs, index),
        kit: at(looks.kits, index),
      },
      style: plan.style,
      targetSeconds,
      plan,
    };
  });
}
