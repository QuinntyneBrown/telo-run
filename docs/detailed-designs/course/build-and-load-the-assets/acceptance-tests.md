# Acceptance tests: build and load the assets

Each scenario shall fail for the expected reason before the code of
[build and load the assets](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `asset-budget.check.mjs` finds no manifest.

## Test data and page objects

`HomePage`, `RaceSetupPage`, `RunPage` and `LoadingCourse`. `courseFiles` serves the test course, held back
or cut off when a scenario asks. Checks read the real files.

## [L2-063](../../../specs/L2.md#l2-063-repeatable-asset-builds): Repeatable asset builds

### L2-063 AC1

> Given Blender 5.x and the documented command, when it is run from a clean checkout without opening Blender's window, then it builds every course and runner GLB file.

- **Proof:** Build check — `frontend/tools/checks/asset-build.check.mjs`
- **Test:** "one command builds everything"
- **Arrange:** A clean checkout with Blender 5.x.
- **Act:** Run the documented command.
- **Assert:** Every file in the course and runner lists exists, and no window opened.
- **Failure and recovery:** A wrong Blender version stops with the version needed.

### L2-063 AC2

> Given the same inputs, when the build is run twice, then the two results have the same mesh, material, bone and animation counts, sizes within 0.1 % and vertex positions within 1 mm.

- **Proof:** Build check — `frontend/tools/checks/asset-build.check.mjs`
- **Test:** "two builds are the same"
- **Arrange:** The same inputs.
- **Act:** Build twice and compare.
- **Assert:** Counts of meshes, materials, bones and animations are equal, sizes are within 0.1 % and vertices within 1 mm.

### L2-063 AC3

> Given a built file, when the build ends, then it is checked against the budgets of L2-064 and the build fails when one is exceeded.

- **Proof:** Build check — `frontend/tools/checks/asset-budget.check.mjs`
- **Test:** "a file over budget stops the build"
- **Arrange:** An example that is 1 byte too large.
- **Act:** Run the build's last step.
- **Assert:** It exits with an error and names the file and its budget.

### L2-063 AC4

> Given the scripts, when they are read, then no asset depends on a change made by hand that a rebuild would lose.

- **Proof:** Build check — `frontend/tools/checks/asset-build.check.mjs`
- **Test:** "nothing depends on hand work"
- **Arrange:** The scripts and the `.blend` files they open.
- **Act:** Delete every built file, rebuild and compare.
- **Assert:** The result matches the published files as in the criterion above. Any `.blend` file is itself written by a script.

## [L2-064](../../../specs/L2.md#l2-064-compact-lazy-files): Compact, lazy files

### L2-064 AC1

> Given the published course and runner files, when their transfer sizes are added, then what is needed for the first view is at most 8 MB and everything together at most 30 MB.

- **Proof:** Build check — `frontend/tools/checks/asset-budget.check.mjs`
- **Test:** "sizes stay within the limits"
- **Arrange:** The published build, compressed as served.
- **Act:** Add up the first view and all files.
- **Assert:** At most 8 MB and 30 MB.

### L2-064 AC2

> Given a runner who has not opened race setup or a run, when requests before the offline download of L2-096 are checked, then no course file, runner file or Three.js code has been requested by the first screen.

- **Proof:** Playwright — `frontend/e2e/specs/course/first-screen-requests.spec.ts`
- **Test:** "the first screen asks for no course file"
- **Arrange:** Published build, background download held.
- **Act:** Open Home and wait for its content.
- **Assert:** No request matches `/course/`, `/runners/` or the world module.
- **Failure and recovery:** Opening race setup then requests the first view.

### L2-064 AC3

> Given a 25 Mbps connection, when a run opens with nothing stored, then the first view of the course shows within 10 seconds, and later sections load before the runner reaches them at 20 km/h.

- **Proof:** Build check — `frontend/tools/checks/asset-load.check.mjs`; Playwright — `frontend/e2e/specs/course/build-and-load-the-assets.spec.ts`
- **Test:** "the first view is quick and sections arrive early"
- **Arrange:** Published build at 25 Mbps with an empty cache, then the test course.
- **Act:** Start a run at 20 km/h.
- **Assert:** The first view is drawn within 10 seconds. In the test course each section's request ends before the runner enters it.
- **Failure and recovery:** A section that fails shows a plain path, and the run goes on.

### L2-064 AC4

> Given loading, when it takes longer than 1 second, then progress is shown with a real percentage, over a picture or outline of the course.

- **Proof:** Playwright — `frontend/e2e/specs/course/build-and-load-the-assets.spec.ts`
- **Test:** "progress is real"
- **Arrange:** First view held at 0, 40 and 100 % of its bytes.
- **Act:** Start a run.
- **Assert:** After 1 second "Loading the course, 40 %" shows over the course picture, then the course.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A file that fails is tried 3 times, after 1, 3 and 9 seconds. A wrong hash counts as a failure, and the copy is removed from the cache. | [F1](#f1) |
| F2 | A first view that fails gives the simple view (L2-066). | [L2-066 AC1](../render-and-fall-back/acceptance-tests.md#l2-066-ac1), [L2-066 AC2](../render-and-fall-back/acceptance-tests.md#l2-066-ac2) |
| F3 | A later section that fails is drawn as far scenery and plain path, and the run goes on. | [L2-064 AC3](#l2-064-ac3) |
| F4 | A build that meets a wrong Blender version stops and names the version needed. | [L2-063 AC1](#l2-063-ac1) |

### F1

> A file that fails is tried 3 times, after 1, 3 and 9 seconds. A wrong hash counts as a failure, and the copy is removed from the cache.

- **Traces to:** [L2-064](../../../specs/L2.md#l2-064-compact-lazy-files)
- **Proof:** Playwright — `frontend/e2e/specs/course/build-and-load-the-assets.spec.ts`
- **Test:** "a file is tried again and a wrong copy is not kept"
- **Arrange:** The test course. The second section is aborted once, then answers with bytes that do not match its hash, then answers correctly.
- **Act:** Start a run and run the clock until the section is asked for, then 5 seconds more.
- **Assert:** The second request comes 1 second after the first failure and the third 3 seconds after the next. The course cache never holds the wrong bytes, and the run goes on.
- **Failure and recovery:** The third answer is drawn and cached. In a second case every answer fails: a last request follows after 9 seconds, and the section is then drawn as a plain path.
