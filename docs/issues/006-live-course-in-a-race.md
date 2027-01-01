# 006 — Show the live course in a race

**Status:** Open · **Type:** Slice · **Journey:** J05 · **Effort:** 3 days

## Goal

A race runs through the live course above the line, with the real field around the runner. The runner can hold a camera
in one press. When the course cannot be drawn, the race goes on over a simple map, and a plain message says so.

## Dependencies

- None. It works beside [003 — Prove the live runners in the browser](003-live-runners-in-the-browser.md), which owns the
  world library and its files. This issue only reads them.

## Requirements

Only the criteria listed here belong to this issue.

- [L2-065](../specs/L2.md#l2-065-webgpu-with-webgl2-fallback) AC1 and AC3 — WebGPU where it exists, and a lost graphics device
- [L2-066](../specs/L2.md#l2-066-simple-view-without-3d) AC1 and AC2 — the simple view, its message and trying again
- [L2-064](../specs/L2.md#l2-064-compact-lazy-files) AC1 and AC2 — small files, and none of them with the first screen
- [L2-059](../specs/L2.md#l2-059-cinematic-camera) AC2 — the choice of a camera from the run screen
- [L2-104](../specs/L2.md#l2-104-reduced-motion) AC1 and AC4 — one steady camera, and the simple map on offer
- [L2-051](../specs/L2.md#l2-051-sources-and-licences) AC4 — the sources of the course, one press away in a run
- [L2-046](../specs/L2.md#l2-046-race-start) AC1 and [L2-047](../specs/L2.md#l2-047-race-finish) AC1 — the scene at the start and finish
- [L2-067](../specs/L2.md#l2-067-60-fps-with-quality-tiers) AC7 — nothing is drawn in a hidden tab
- [L2-106](../specs/L2.md#l2-106-one-failure-never-ends-a-run) AC1 — a failing course never ends a run

## Design

- [Render and fall back](../detailed-designs/course/render-and-fall-back/README.md)
- [Build and load the assets](../detailed-designs/course/build-and-load-the-assets/README.md)
- [Move the camera](../detailed-designs/course/move-the-camera/README.md)
- The approved run screen: [mocks of Run](../mocks/pages/run/default.html), [of the camera panel](../mocks/dialogs/camera-panel/default.html)
  and [of a course that failed](../mocks/pages/run/error.html)

## Definition of done

See [the definition of done](../definition-of-done.md). Mark steps that don't apply as N/A, with the reason.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. Magic Patterns design confirmed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and failing, then passing; all required checks green
- [ ] 8. Design, mock and app have zero differing pixels; totals written here (UI)
- [ ] 9. Requirement statuses, journeys and this issue's status updated; pushed to `main`

## Notes

- The world offers Chase, Side, Front, Duel, Ground, Sky and Finish. It has no "My eyes" and no "Wide" yet.
- The world is one stretch of 1,120 m that repeats. Nothing may call it the whole lap.
