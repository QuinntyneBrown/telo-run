import { InjectionToken } from '@angular/core';
import type { RaceFrame, Settings } from '@telo-run/domain';

type Quality = Settings['quality'];

/**
 * The live course. The `world` library implements it, and only a dynamic import reaches it. The scene reads frames and
 * never changes a run, so a lost scene costs only the picture (docs/detailed-designs/course/render-and-fall-back).
 */
export interface CourseScene {
  /** Fills the host with the course. Answers false when this device cannot draw it. */
  open(host: HTMLElement): Promise<boolean>;
  /** Called once for each animation frame. */
  show(frame: RaceFrame): void;
  /** Releases everything the scene holds. */
  close(): void;
}

/** Makes a scene, loading the 3D code only when it is first asked for. */
export const COURSE_SCENE = new InjectionToken<
  (tier: Quality, still: boolean) => Promise<CourseScene>
>('CourseScene');
