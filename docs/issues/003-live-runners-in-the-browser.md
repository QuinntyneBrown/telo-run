# 003 — Prove the live runners in the browser

**Status:** Open · **Type:** Slice · **Journey:** J10 · **Effort:** 3 days

## Goal

Eight clearly different, lifelike runners run live in a browser along a real stretch of the chosen course, in morning
light, filmed by every shot of the director. It opens as one page on its own, before the rest of the app exists.

## Dependencies

- None

## Requirements

This issue proves the riskiest criteria early. Later issues take the rest of each requirement.

- [L2-049](../specs/L2.md#l2-049-choosing-the-course-by-research) — the place, chosen by research (settles
  [U-03](../specs/uncertain-requirements.md#u-03-which-place-the-course-is))
- [L2-050](../specs/L2.md#l2-050-the-reference-set) and [L2-051](../specs/L2.md#l2-051-sources-and-licences) —
  references, sources and licences
- [L2-052](../specs/L2.md#l2-052-real-route-and-elevation) — real route and elevation
- [L2-055](../specs/L2.md#l2-055-light-and-atmosphere) — morning light from the sun's real place, shadows and haze
- [L2-059](../specs/L2.md#l2-059-cinematic-camera) — the director's shots
- [L2-060](../specs/L2.md#l2-060-runner-figures) — the runners and their files
- [L2-063](../specs/L2.md#l2-063-repeatable-asset-builds) — files built by scripts
- [L2-067](../specs/L2.md#l2-067-60-fps-with-quality-tiers) AC3 and AC4 — speed on the build computer
- [L2-114](../specs/L2.md#l2-114-visual-parity-with-the-design) AC4 — live frames scored beside the approved pictures

## Design

- [Choose and evidence the course](../detailed-designs/course/choose-and-evidence-the-course/README.md)
- [Build the course data](../detailed-designs/course/build-the-course-data/README.md)
- [Build and load the assets](../detailed-designs/course/build-and-load-the-assets/README.md)
- [Draw the place](../detailed-designs/course/draw-the-place/README.md)
- [Animate the runners](../detailed-designs/course/animate-the-runners/README.md)
- [Move the camera](../detailed-designs/course/move-the-camera/README.md)
- [Hold 60 frames a second](../detailed-designs/course/hold-60-frames-a-second/README.md)
- The look to reach or beat: [the runner and the cameras](../design-rounds/runner-and-cameras/README.md)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI) — N/A: this issue adds no screen. The approved pictures are the design
- [ ] 4. HTML mocks match the design (UI) — N/A: no screen
- [ ] 5. Design system updated (UI) — N/A: no component
- [x] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI) — N/A: live 3D is judged side by
  side first (L2-114 AC4). The scores are written below instead
- [ ] 9. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## What is left

The app's own frames do not pass L2-114 AC4 yet, so this issue stays open. After ten independent reviews, body, cloth, motion, light and
framing score 4. Face and hands scores 3, and the reviewer still prefers the approved Sky. The scores, the
reasons, the speed and the devices nobody has tried are in [the live runners](../design-rounds/live-runners/README.md).

- [ ] Better heads and hair, and hands that move (L2-114 AC4, L2-060 AC10)
- [ ] Ground with its own plants and stones on far slopes, for Sky (L2-114 AC4)
- [ ] A second direction for the reference pictures of sections 2, 12, 15, 16 and 18 (L2-050 AC2)

Faster than needed on the build computer (L2-067 AC3): low 462–580 frames a second of 240, high 261–286 of 120.

## For the app

What issue [002](002-first-running-slice.md) and later issues need to show this world:

- `new CourseWorld({ assets, tier, still, seed })` from `@telo-run/world` implements `CourseScene`. Load it with a
  dynamic import. `open(host)` answers false when the scene cannot start; show the simple view then.
- `assets` is an address, `assets/world` unless told otherwise. The app must serve the folders `place` and
  `runners` of `frontend/projects/world/assets/` there. The project `run` in `frontend/angular.json` does not do so yet.
- `tier` is `medium` unless told otherwise. Nothing changes it during a run yet.
- `still` follows the device's wish for less motion unless told otherwise, and keeps one steady Chase.
- `hold(shot)` keeps a shot, `hold(null)` gives the choice back to the director.
- The finish gate stands where `raceMetres` ends. In a free run there is none.
- The app must show the line `attribution` of `place/place.json`, at most one press away.
- The world is one stretch of 1,120 m that repeats. Do not call it the whole lap.

To look at it alone: `node frontend/projects/world/page/serve.mjs`, then
`http://127.0.0.1:4300/?shot=finish&at=375&time=10&finish=402&tier=ultra&frozen`. `seed`, `at` (metres), `time`
(seconds), `shot`, `tier`, `finish` (metres or `none`), `still`, `webgl` and `frozen` fix what is drawn, and
`window.world` offers `freeze`, `step`, `settled`, `facts` and `measure`.

## Notes

- The owner approved the runners on 31 December 2026 and said "start building now" on 1 January 2027.
- [002](002-first-running-slice.md) builds the workspace and the screens. This issue works only in
  `frontend/projects/world/`, `tools/blender/`, `tools/course/` and `docs/course/`.
- Frame rates are measured on the build computer. Every other device stays unproven until it is tried.
