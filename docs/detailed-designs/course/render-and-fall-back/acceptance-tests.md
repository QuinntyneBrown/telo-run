# Acceptance tests: render and fall back

Each scenario shall fail for the expected reason before the code of
[render and fall back](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** with `getContext` returning null the run page is blank.

## Test data and page objects

`RunPage`, `CourseMap`, `SimpleView` and `SettingsPage`. `addInitScript` removes `navigator.gpu`, makes
`requestAdapter` reject, or makes `getContext` return null. A loss is raised with `WEBGL_lose_context` or
`GPUDevice.destroy()`. The `chromium-gpu` project turns WebGPU on.

## [L2-065](../../../specs/L2.md#l2-065-webgpu-with-webgl2-fallback): WebGPU with WebGL2 fallback

### L2-065 AC1

> Given a browser with WebGPU, when the course opens, then it is drawn with WebGPU.

- **Proof:** Playwright — `frontend/e2e/specs/course/render-and-fall-back.spec.ts`
- **Test:** "WebGPU draws the course where it exists"
- **Arrange:** Project `chromium-gpu`.
- **Act:** Start a run, then open Settings after it.
- **Assert:** The course view is visible and settings read "Drawn with WebGPU".

### L2-065 AC2

> Given WebGPU is absent, fails to start or is lost, when the course opens or is running, then WebGL2 is used, the run continues, and all runners, places and metrics are the same.

- **Proof:** Playwright — `frontend/e2e/specs/course/render-and-fall-back.spec.ts`; Unit test — `frontend/projects/domain/src/course/view-choice.spec.ts`
- **Test:** "WebGL2 takes over and nothing else changes"
- **Arrange:** `navigator.gpu` missing, `requestAdapter` rejecting, and the device destroyed at 1 minute, each with seed 42.
- **Act:** Run 2 minutes.
- **Assert:** The course shows, settings read "Drawn with WebGL2", and time, places, gaps and distance equal those of a WebGPU run.

### L2-065 AC3

> Given a graphics context lost during a run, when it happens, then the metrics continue without a gap and the course returns or the simple view replaces it within 5 seconds.

- **Proof:** Playwright — `frontend/e2e/specs/course/render-and-fall-back.spec.ts`
- **Test:** "a lost context costs no metric"
- **Arrange:** A run on WebGL2.
- **Act:** Lose the context at 1 minute and run the clock 5 seconds.
- **Assert:** Time and distance change each second. Within 5 seconds the course or the simple view shows.
- **Failure and recovery:** A second loss gives the simple view with "Try the course again".

### L2-065 AC4

> Given the two renderers, when the review pictures are compared, then the same objects are present in both.

- **Proof:** Unit test — `frontend/projects/world/src/scene/scene-objects.spec.ts`; Playwright — `frontend/e2e/specs/course/render-and-fall-back.spec.ts`
- **Test:** "both renderers hold the same scene"
- **Arrange:** The same frame and tier.
- **Act:** List the named objects for each backend. In the browser, open the test course with each.
- **Assert:** The lists are equal, and both views name the same runners and landmarks.

## [L2-066](../../../specs/L2.md#l2-066-simple-view-without-3d): Simple view without 3D

### L2-066 AC1

> Given neither renderer works, or the course files cannot be loaded, when a run is in progress, then a flat view of the route shows the runner, field, ghosts, elevation and finish, and every other feature works.

- **Proof:** Playwright — `frontend/e2e/specs/course/render-and-fall-back.spec.ts`
- **Test:** "the simple view carries a whole race"
- **Arrange:** `getContext` null and no WebGPU. In a second case the course files are aborted.
- **Act:** Finish a 1 km race against 3 runners and a ghost, with music.
- **Assert:** The route, runner, field, ghost, elevation and finish show. Standings, music, pause and results all work.

### L2-066 AC2

> Given the simple view, when it shows because of a failure, then the app says why in one sentence and offers to try the course again.

- **Proof:** Playwright — `frontend/e2e/specs/course/render-and-fall-back.spec.ts`
- **Test:** "the reason is one sentence with a way back"
- **Arrange:** The aborted files above.
- **Act:** Start a run, then let the files through and press "Try the course again".
- **Assert:** "The course files could not be loaded." shows with the button.
- **Failure and recovery:** The course view returns, and the time never stopped.

### L2-066 AC3

> Given settings, when the runner prefers the simple view, then it is used from the start and no course model is requested.

- **Proof:** Playwright — `frontend/e2e/specs/course/render-and-fall-back.spec.ts`
- **Test:** "the simple view can be chosen"
- **Arrange:** Setting "Simple view" on.
- **Act:** Start a run.
- **Assert:** The simple view shows with no message, and no request matches a `.glb` file or the world module.
