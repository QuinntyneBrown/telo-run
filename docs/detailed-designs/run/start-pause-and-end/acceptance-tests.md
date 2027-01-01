# Acceptance tests: start, pause and end a run

Each scenario shall fail for the expected reason before the code of
[start, pause and end a run](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** Start opens `/run` with no countdown digit.

## Test data and page objects

`RunPage`, `Countdown`, `ConfirmDialog`, `ResultsPage` and `CourseMap`. Data: `aProfile()`, race seed 42.

## [L2-032](../../../specs/L2.md#l2-032-starting-a-run): Starting a run

### L2-032 AC1

> Given race setup or Home, when the runner presses start, then the countdown of 5, 4, 3, 2, 1 is shown in digits at least 96 CSS pixels high, announced to screen readers, and can be cancelled.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`
- **Test:** "a large countdown can be cancelled"
- **Arrange:** Race setup at 9.0 km/h.
- **Act:** Start and run the clock second by second. In a second test press Cancel at 3.
- **Assert:** "5" to "1" show in turn, each at least 96 CSS pixels high, and the assertive live region reads each.
- **Failure and recovery:** Cancel returns to the screen it came from, and no run is stored.

### L2-032 AC2

> Given the countdown is shown, when it runs, then the screen says to bring the belt up to speed at the console, and the speed can still be changed.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`
- **Test:** "the countdown leaves the speed open"
- **Arrange:** The countdown at 4.
- **Act:** Press +0.5.
- **Assert:** "Bring the belt up to speed at the console" is visible, and the speed reads 9.5.

### L2-032 AC3

> Given the countdown reaches zero, when the run begins, then the run clock, distance and field start together at the hand-set speed.

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`; Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`
- **Test:** "everything starts together"
- **Arrange:** A race against 3 runners.
- **Act:** Advance to zero, then 1 second.
- **Assert:** Before zero, time, distance and every field distance are 0. One second later all are above 0, and the runner's speed is the hand-set one.

### L2-032 AC4

> Given the course is still loading, when the runner presses start, then the run can start on the simple view of L2-066 and the course replaces it when ready.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`
- **Test:** "a slow course does not delay the start"
- **Arrange:** `**/course/**` held back by the mock.
- **Act:** Start, pass the countdown, then release the files.
- **Assert:** The simple view shows the moving runner. Then the course view replaces it, and the time never stops.
- **Failure and recovery:** With the files aborted, the run finishes on the simple view.

## [L2-033](../../../specs/L2.md#l2-033-pausing-and-resuming): Pausing and resuming

### L2-033 AC1

> Given a run, when the runner presses pause, then the run clock, distance, calories, field and ghosts all hold within 200 ms, and the runners in the scene stand still.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`; Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "pause holds everything"
- **Arrange:** A race with a ghost at 1 minute.
- **Act:** Press "Pause run", then run the clock 60 seconds.
- **Assert:** Within 200 ms time, distance, calories, places and map marks stop. All are the same after 60 seconds, and the course view reads "Paused".

### L2-033 AC2

> Given a run, when it shows in any state, then the pause control is visible without scrolling, nothing covers it, and one press pauses without a question.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`
- **Test:** "pause is always one press away"
- **Arrange:** Each state: panels open, message shown, music open, countdown to resume.
- **Act:** Take the box of "Pause run" and the element at its centre, then press it.
- **Assert:** It is in the viewport without scrolling, the element at its centre is the button, and one press pauses without a question.

### L2-033 AC3

> Given a paused run, when the runner presses resume, then the 5-second countdown runs again and everything continues from where it held, at the speed set before the pause unless the runner changes it.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`
- **Test:** "resume counts down and goes on"
- **Arrange:** The held race at 10 km/h.
- **Act:** Press Resume, run the clock 5 seconds, then 10 more.
- **Assert:** "5" to "1" show. Time and distance go on from their held values at 10 km/h.
- **Failure and recovery:** Pressing Pause during that countdown returns to the hold.

### L2-033 AC4

> Given a run with pauses, when results show, then they state the running time and the paused time separately, and pace uses the running time.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`; Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "results separate running and paused time"
- **Arrange:** 5 minutes of running, held for 1:55 before Resume.
- **Act:** End the run.
- **Assert:** "Running time 05:00" and "Paused 02:00" show. Pace uses 05:00. The 5 seconds of the resume countdown are part of the 02:00.

### L2-033 AC5

> Given a paused run, when it shows, then resume and end run are visible, the screen reminds the runner to stop the belt at the console, and a paused run is never ended by the app.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`
- **Test:** "a pause waits for the runner"
- **Arrange:** A held run.
- **Act:** Run the clock 2 hours.
- **Assert:** Resume and "End run" are visible, with "Stop the belt at the console". The run is still paused.

## [L2-034](../../../specs/L2.md#l2-034-ending-a-run): Ending a run

### L2-034 AC1

> Given a free run, when the runner presses end run and confirms, then the run is stored and its results open within 2 seconds.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`
- **Test:** "a free run ends in results"
- **Arrange:** A free run of 5 minutes.
- **Act:** Press "End run", then confirm.
- **Assert:** Results open within 2 seconds, and history holds the run.
- **Failure and recovery:** With storage full, results open with "Not stored yet" and "Try again".

### L2-034 AC2

> Given a race, when the runner ends it before the distance is reached, then the run is stored as not finished, with no place, and still counts in distance and time totals.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`; Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "an unfinished race has no place"
- **Arrange:** A 5 km race at 2 km.
- **Act:** End it.
- **Assert:** Results read "Not finished" and "2.00 km", with no place. The week's totals include it.

### L2-034 AC3

> Given a run shorter than 60 seconds or 100 m, when it ends, then the app asks whether to keep it.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`
- **Test:** "a very short run asks first"
- **Arrange:** Runs of 59 seconds, and of 99 m.
- **Act:** End each, then choose "Discard" once and "Keep" once.
- **Assert:** "Keep this short run?" shows for both. A run of 61 seconds and 170 m is kept without the question.

### L2-034 AC4

> Given the confirmation, when it shows, then the run goes on behind it, pause stays visible, and dismissing it returns to the run.

- **Proof:** Playwright — `frontend/e2e/specs/run/start-pause-and-end.spec.ts`
- **Test:** "the question does not stop the run"
- **Arrange:** A run at 3 minutes.
- **Act:** Press "End run", run the clock 10 seconds, then press "Keep running".
- **Assert:** Time reads 03:10 behind the dialog, "Pause run" is visible and works, and the run goes on.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | **The course is not ready.** The run starts on the simple view, and the course replaces it when loaded (L2-066). Start never waits for it. | [L2-032 AC4](#l2-032-ac4) |
| F2 | **Saving fails.** The run stays in memory, and results open with "Not stored yet" (L2-086). | [L2-034 AC1](#l2-034-ac1), [L2-086 AC1](../../data/store-on-the-device/acceptance-tests.md#l2-086-ac1) |
| F3 | **The dialog is dismissed.** The run went on behind it, so nothing is lost. | [L2-034 AC4](#l2-034-ac4) |
| F4 | **Pause during a countdown to resume** returns to the hold. | [L2-033 AC3](#l2-033-ac3) |
