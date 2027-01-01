// The one sun of the scene, shared by every material that has its own way of taking light.
import { uniform } from 'three/tsl';
import { Color, Vector3 } from 'three/webgpu';

/** Direction to the sun in the world, and its colour times its strength. */
export const sunDirection = uniform(new Vector3(0.6, 0.3, -0.4).normalize());
export const sunColour = uniform(new Color(1, 0.86, 0.7));
/** Seconds of scene time: wind, water and grass move by it, never by the wall clock. */
export const sceneSeconds = uniform(0);
