# Acceptance tests: move the camera

Each scenario shall fail for the expected reason before the code of
[move the camera](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** the run screen has no "Follow" button.

## Test data and page objects

`RunPage` with `ViewButtons`. Unit tests walk the real course file each 0.5 m.

## [L2-059](../../../specs/L2.md#l2-059-cinematic-camera): Cinematic camera

### L2-059 AC1

> Given a run, when the camera follows the runner, then it moves smoothly, never enters the ground, scenery or a runner, and keeps the runner and the path ahead in view.

- **Proof:** Unit test — `frontend/projects/world/src/camera/camera-rig.spec.ts`; Documented review — `docs/course/review/README.md`
- **Test:** "the camera is smooth and clear"
- **Arrange:** A lap of the real course at 10 km/h and 60 frames a second, with a field of 11.
- **Act:** Read position and target of each frame in each view.
- **Assert:** Clearance is at least 0.3 m. Speed changes by at most 0.05 m/s from frame to frame. The runner and a point 6 m ahead are inside the picture. A reviewer agrees on a recording.
- **Failure and recovery:** A jump of 10 minutes places the camera at its wish in one frame.

### L2-059 AC2

> Given a run, when the runner changes the view, then at least three are offered in one press each: follow, close to the runner's own eyes, and wide.

- **Proof:** Playwright — `frontend/e2e/specs/course/move-the-camera.spec.ts`
- **Test:** "three views, one press each"
- **Arrange:** A run on the test course.
- **Act:** Press "Wide", "Eyes" and "Follow", then reload into a new run.
- **Assert:** The pressed one is marked each time and the course view's text names it. The last choice is kept.

### L2-059 AC3

> Given the race start, final stretch and finish, when they happen, then the camera moves to a composed view and returns within 6 seconds, without hiding the metrics.

- **Proof:** Playwright — `frontend/e2e/specs/course/move-the-camera.spec.ts`; Unit test — `frontend/projects/domain/src/camera/composed-views.spec.ts`
- **Test:** "composed views end within 6 seconds"
- **Arrange:** A 1.2 km race.
- **Act:** Run through the start, the final stretch and the finish.
- **Assert:** The course view reads "Start view", "Final stretch view" and "Finish view" for at most 6 seconds each. All metrics stay in view and uncovered.

### L2-059 AC4

> Given reduced motion, when the scene is drawn, then L2-104 applies to the camera.

- **Proof:** Playwright — `frontend/e2e/specs/course/move-the-camera.spec.ts`; Unit test — `frontend/projects/world/src/camera/camera-rig.spec.ts`
- **Test:** "reduced motion only follows"
- **Arrange:** `reducedMotion: 'reduce'`.
- **Act:** Run the same race.
- **Assert:** No composed view is named. In the unit test the camera's height above the path and its field of view never change on level ground.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | With no clear place behind the runner, the camera rises and moves closer instead of passing through. | [F1](#f1) |
| F2 | A composed view that finds no clearance is skipped. | [F2](#f2) |
| F3 | After a hidden tab the camera is placed at the wish at once, so it does not race over the course. | [L2-059 AC1](#l2-059-ac1) |

### F1

> With no clear place behind the runner, the camera rises and moves closer instead of passing through.

- **Traces to:** [L2-059](../../../specs/L2.md#l2-059-cinematic-camera)
- **Proof:** Unit test — `frontend/projects/world/src/camera/camera-rig.spec.ts`
- **Test:** "a blocked camera rises and comes closer"
- **Arrange:** A follow view with a wall across the path 2 m behind the runner.
- **Act:** Draw 5 seconds of frames.
- **Assert:** The camera never comes within 0.3 m of the wall or passes through it. It ends higher than 2.2 m and closer than 4.5 m, with the runner in the picture.
- **Failure and recovery:** With the wall behind, the camera returns to 4.5 m and 2.2 m without a jump in speed above 0.05 m/s from frame to frame.

### F2

> A composed view that finds no clearance is skipped.

- **Traces to:** [L2-059](../../../specs/L2.md#l2-059-cinematic-camera)
- **Proof:** Unit test — `frontend/projects/world/src/camera/camera-rig.spec.ts`
- **Test:** "a composed view without room is skipped"
- **Arrange:** A final stretch where scenery stands on every point of the composed movement.
- **Act:** Pass the 400 m mark.
- **Assert:** The chosen view is kept with its clearance, and no composed view is named.
- **Failure and recovery:** The finish has room. Its composed view plays and ends within 6 seconds.
