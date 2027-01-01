# Acceptance tests: last a two-hour run

Each scenario shall fail for the expected reason before the code of
[last a two-hour run](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `soak.check.mjs` is missing, or the race shows no results.

## Test data and page objects

`RunPage`, `ResultsPage` and `ResourceCounter`. Data: a half marathon against 11 runners and 2 ghosts with the simulated
band at 10.5 km/h, which takes 2:00:33.

## [L2-093](../../../specs/L2.md#l2-093-a-two-hour-run): A two-hour run

### L2-093 AC1

> Given a race of 2 hours of simulated time with a field of 11, 2 ghosts, the simulated band and the course, when it runs, then it ends with results and no error in the console.

- **Proof:** Playwright — `frontend/e2e/specs/quality/last-a-two-hour-run.spec.ts`
- **Test:** "two simulated hours end in results"
- **Arrange:** The race above on the test course.
- **Act:** Run the clock to the finish in steps of 1 minute.
- **Assert:** Results open with 2:00:33 and a place. The console has no error.

### L2-093 AC2

> Given that run in real time, when memory is measured after 10 minutes and at 2 hours, following garbage collection, then it has grown by at most 50 MB.

- **Proof:** Build check — `frontend/tools/checks/soak.check.mjs`
- **Test:** "memory stays level"
- **Arrange:** The same race in real time on the published build with the real course.
- **Act:** Collect garbage and read memory at 10 minutes and 2 hours.
- **Assert:** It has grown by at most 50 MB.

### L2-093 AC3

> Given that run, when frame times of the first and last 10 minutes are compared, then the average is at most 10 % slower.

- **Proof:** Build check — `frontend/tools/checks/soak.check.mjs`
- **Test:** "frames stay as quick"
- **Arrange:** The same run.
- **Act:** Compare the average frame time of the first and last 10 minutes.
- **Assert:** The last is at most 10 % longer.

### L2-093 AC4

> Given the runner opens and leaves a run 10 times, when timers, listeners, players and graphics memory are counted, then the tenth leaves no more than the third.

- **Proof:** Playwright — `frontend/e2e/specs/quality/last-a-two-hour-run.spec.ts`
- **Test:** "leaving a run leaves nothing behind"
- **Arrange:** The test course and `YouTubeStub`.
- **Act:** Open and leave a run with music ten times, and count after each.
- **Assert:** Timers, listeners, frames, workers, geometries and textures after the tenth are no more than after the third.
- **Failure and recovery:** A release made to throw does not stop the others.

### L2-093 AC5

> Given a hidden or throttled tab for 10 minutes, when it shows again, then time and distance are within 1 second of true, and the field is where it belongs.

- **Proof:** Playwright — `frontend/e2e/specs/quality/last-a-two-hour-run.spec.ts`
- **Test:** "a hidden tab loses no time"
- **Arrange:** A race at 5 minutes, page hidden, heartbeats on, page timers held back to one a minute.
- **Act:** Run the clock 10 minutes and show the page.
- **Assert:** Time reads 15:00 within 1 second, distance matches, and places equal those of the same race left visible.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | Growing memory fails the soak test, which names the type of object that grew most. | [L2-093 AC2](#l2-093-ac2), [F1](#f1) |
| F2 | A lost renderer in a long run follows [render and fall back](../../course/render-and-fall-back/README.md). | [L2-065 AC3](../../course/render-and-fall-back/acceptance-tests.md#l2-065-ac3) |

### F1

> Growing memory fails the soak test, which names the type of object that grew most.

- **Traces to:** [L2-093](../../../specs/L2.md#l2-093-a-two-hour-run)
- **Proof:** Build check — `frontend/tools/checks/soak.check.mjs`
- **Test:** "growing memory is caught and named"
- **Arrange:** Saved readings of two runs: one whose memory grows by 80 MB, mostly in `Float32Array`, and one that grows by 10 MB.
- **Act:** Run the check's comparison on both.
- **Assert:** The first fails and names `Float32Array` with its growth.
- **Failure and recovery:** The second passes.
