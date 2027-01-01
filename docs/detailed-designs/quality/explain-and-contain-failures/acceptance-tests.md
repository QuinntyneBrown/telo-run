# Acceptance tests: explain and contain failures

Each scenario shall fail for the expected reason before the code of
[explain and contain failures](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** a thrown error in the scene stops the elapsed time.

## Test data and page objects

`RunPage`, `MessageArea`, `LogPage`, `SettingsPage` and forms. Faults: course files aborted, a context loss, `YouTubeStub`
errors, `band.dropOut()`, writes refused, and a test hook that throws inside one named reader.

## [L2-105](../../../specs/L2.md#l2-105-clear-messages): Clear messages

### L2-105 AC1

> Given any failure the runner is able to notice, when it is reported, then the message says what happened, what still works and what to do, without codes or jargon, and offers an action where one exists.

- **Proof:** Playwright — `frontend/e2e/specs/quality/messages.spec.ts`; Documented review — `docs/copy-review.md`
- **Test:** "each message has its three parts"
- **Arrange:** Every failure in `failureText`.
- **Act:** Raise each through its fault, and read the whole list.
- **Assert:** The message says what happened, what still works and what to do, with a button where one exists, and has no code. A reviewer finds the words plain.

### L2-105 AC2

> Given a run, when a message shows, then it covers neither pause nor the main metrics, and one that needs no action leaves after 8 seconds or when dismissed.

- **Proof:** Playwright — `frontend/e2e/specs/quality/messages.spec.ts`
- **Test:** "messages leave the run in view"
- **Arrange:** A notice and an action message in a race, at 375 and 1194.
- **Act:** Show each and run the clock 8 seconds.
- **Assert:** Neither covers "Pause run" or a main metric. The notice is gone after 8 seconds, or at once when dismissed. The action message stays.

### L2-105 AC3

> Given the same failure repeats, when it is reported, then it updates one message instead of adding more.

- **Proof:** Playwright — `frontend/e2e/specs/quality/messages.spec.ts`
- **Test:** "a repeat updates one message"
- **Arrange:** A band that drops five times.
- **Act:** Drop it.
- **Assert:** One band message is present each time.

### L2-105 AC4

> Given a form with errors, when it is sent, then focus moves to the first one, each is described at its field, and nothing typed is lost.

- **Proof:** Playwright — `frontend/e2e/specs/quality/messages.spec.ts`
- **Test:** "a form leads to its first error"
- **Arrange:** The profile form with two wrong values.
- **Act:** Press Save.
- **Assert:** Focus is on the first wrong field, each has its own text tied to it, and both values are still there.
- **Failure and recovery:** Correcting both saves.

## [L2-106](../../../specs/L2.md#l2-106-one-failure-never-ends-a-run): One failure never ends a run

### L2-106 AC1

> Given a run, when the course, music, band, storage or a chart fails, alone or two together, then the clock, distance, speed control, pause and the rest continue.

- **Proof:** Playwright — `frontend/e2e/specs/quality/containment.spec.ts`; Unit test — `frontend/projects/run/src/run/guard.spec.ts`
- **Test:** "a run survives any failure or two together"
- **Arrange:** A race, with each fault alone and each pair of course, music, band, storage and chart.
- **Act:** Raise them at 1 minute and run 2 more.
- **Assert:** Time, distance, places, speed control and pause work in each case, and results open.

### L2-106 AC2

> Given an unexpected error in the app, when it happens in a run, then the run stays on the screen or is recovered under L2-035, and the error is kept in a local log.

- **Proof:** Playwright — `frontend/e2e/specs/quality/containment.spec.ts`
- **Test:** "an unexpected error leaves the run in place"
- **Arrange:** A hook that throws in the map, then one that throws in the session.
- **Act:** Run on, or let the page reload.
- **Assert:** The first leaves the run screen going. The second offers the run back with at most 5 seconds missing. Both are in the log.

### L2-106 AC3

> Given an unexpected error outside a run, when it happens, then a page explains it and offers to reload or go Home, and the runner's data is unchanged.

- **Proof:** Playwright — `frontend/e2e/specs/quality/containment.spec.ts`
- **Test:** "an error elsewhere has a page"
- **Arrange:** A hook that throws while progress opens.
- **Act:** Open progress, then press "Go to Home".
- **Assert:** "Something went wrong" shows with Reload and Home. Home works, and runs and weights are unchanged.

### L2-106 AC4

> Given help, when the runner opens the local log, then the last 200 errors can be read, copied and cleared, and nothing is sent.

- **Proof:** Playwright — `frontend/e2e/specs/quality/containment.spec.ts`
- **Test:** "the log can be read, copied and cleared"
- **Arrange:** 205 logged errors.
- **Act:** Open the log, press Copy and then Clear.
- **Assert:** 200 entries show, the newest first. The clipboard holds them, then the list is empty. No request was made.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | An error while showing an error is logged and dropped. | [F1](#f1) |
| F2 | An error in `RunSession` itself is the worst case. The page then reloads into recovery with a draft at most 5 seconds old (L2-035). | [L2-106 AC2](#l2-106-ac2) |

### F1

> An error while showing an error is logged and dropped.

- **Traces to:** [L2-106](../../../specs/L2.md#l2-106-one-failure-never-ends-a-run)
- **Proof:** Unit test — `frontend/projects/run/src/errors/app-error-handler.spec.ts`
- **Test:** "an error while showing an error ends there"
- **Arrange:** `AppErrorHandler` with a `Messages` stand-in whose `show()` throws once.
- **Act:** Hand it an error.
- **Assert:** Nothing is thrown, and `show()` was called once, so there is no loop. The log has the first error and the one from showing it.
- **Failure and recovery:** Hand it a second error. Its message shows.
