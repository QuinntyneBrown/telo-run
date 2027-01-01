// The world on its own: eight runners on the real path, with no app around them. What the address says is fixed stays fixed,
// so the same address always gives the same picture: /?seed=1&at=320&time=12&shot=side&tier=high&frozen
import type { Shot } from '../src/camera/shots';
import { SHOTS } from '../src/camera/shots';
import { Director } from '../src/camera/director';
import { CourseView } from '../src/view/course-view';
import type { Tier } from '../src/view/tiers';
import { TIERS } from '../src/view/tiers';
import { demoRace, PEOPLE } from './demo-race';

const ask = new URLSearchParams(location.search);
const number = (name: string, usual: number): number =>
  ask.has(name) ? Number(ask.get(name)) : usual;
const pick = <T extends string>(name: string, from: readonly T[], usual: T): T =>
  from.find((v) => v === ask.get(name)) ?? usual;
const seed = number('seed', 1);
const start = number('at', 300);
const held: Shot | null = SHOTS.find((s) => s === ask.get('shot')) ?? null;
const tier: Tier = pick('tier', TIERS, 'high');
const frozen = ask.has('frozen');
const still = ask.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;

const began = performance.now();
const view = await CourseView.open(document.getElementById('world')!, {
  tier,
  people: PEOPLE,
  assets: '/assets',
  webgl: ask.has('webgl'),
});
const race = demoRace(seed, start, view.path.length);
const director = new Director(seed, { still });

/** One moment of the race, `passed` seconds after the one before. */
function draw(seconds: number, passed: number, shot?: Shot): void {
  const runners = race(seconds);
  const you = runners[0]!;
  const gaps = runners.slice(1).map((r) => (r.metres - you.metres) / 3);
  const ahead = Math.min(...gaps.filter((g) => g > 0), 99);
  const behind = Math.min(...gaps.filter((g) => g <= 0).map((g) => -g), 99);
  const choice = director.choose(seconds, {
    gapAhead: ahead,
    gapBehind: behind,
    gradient: view.path.at(you.metres).gradient,
    longView: false,
    remaining: view.path.length - you.metres,
    surging: false,
  });
  view.draw({
    seconds,
    passed,
    runners,
    you: you.id,
    shot: shot ?? held ?? choice.shot,
    glide: choice.move === 'glide',
    still,
  });
}

let seconds = number('time', 10);
const world = {
  seconds: () => seconds,
  /** Draws one moment and keeps it. A second picture just before it gives the blur of a moving camera. */
  freeze(at: number, shot?: Shot, step = 1 / 60): void {
    seconds = at;
    view.cut();
    draw(at - step, 0, shot);
    draw(at, step, shot);
  },
  /** The next picture of a film. */
  step(passed: number, shot?: Shot): void {
    seconds += passed;
    draw(seconds, passed, shot);
  },
  facts: () => ({
    calls: view.renderer.info.render.drawCalls,
    triangles: view.renderer.info.render.triangles,
    backend: 'isWebGPUBackend' in view.renderer.backend ? 'WebGPU' : 'WebGL 2',
    loadSeconds: loaded,
    tier,
  }),
  /** When the graphics chip has done all it was given. */
  async settled(): Promise<void> {
    await (
      view.renderer.backend as unknown as { device?: GPUDevice }
    ).device?.queue.onSubmittedWorkDone();
    await new Promise(requestAnimationFrame);
  },
  /** Draws as fast as the graphics chip can and waits for it, without the screen's own beat. */
  async measure(frames: number, shot?: Shot): Promise<number[]> {
    const device = (view.renderer.backend as unknown as { device?: GPUDevice }).device;
    const times: number[] = [];
    for (let i = 0; i < frames; i++) {
      const t = performance.now();
      this.step(1 / 60, shot);
      await device?.queue.onSubmittedWorkDone();
      times.push(performance.now() - t);
    }
    return times;
  },
  view,
};
Object.assign(window, { world });
world.freeze(seconds);
const loaded = (performance.now() - began) / 1000;
if (!frozen) {
  let before = performance.now();
  view.renderer.setAnimationLoop((now: number) => {
    const passed = Math.min(Math.max((now - before) / 1000, 0), 0.1);
    before = now;
    world.step(passed);
  });
} else {
  // The first pictures come while the graphics chip is still reading textures.
  for (let i = 0; i < 3; i++) {
    await world.settled();
    world.freeze(seconds);
  }
}
document.title = 'ready';
