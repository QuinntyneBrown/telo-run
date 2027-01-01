# Acceptance tests: recover an interrupted run

Each scenario shall fail for the expected reason before the code of
[recover an interrupted run](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** after a reload Home opens with no offer to continue.

## Test data and page objects

`HomePage`, `RunPage`, `ResultsPage` and `ConfirmDialog`. A crash is a context whose page closes without
`beforeunload`, reopened with the same storage state.

## [L2-035](../../../specs/L2.md#l2-035-recovering-an-interrupted-run): Recovering an interrupted run

### L2-035 AC1

> Given a run in progress, when 5 seconds of running time have passed since the last save, then the run so far is saved on the device.

- **Proof:** Unit test — `frontend/projects/run/src/run/run-draft-writer.spec.ts`; Playwright — `frontend/e2e/specs/run/recover-an-interrupted-run.spec.ts`
- **Test:** "the run is saved every five seconds"
- **Arrange:** `ManualClock`, `MemoryStore`. In the browser, a run at 12 seconds.
- **Act:** Advance 60 seconds with a pause at 32.
- **Assert:** Saves follow at 5, 10, … 60 seconds of running time and one at the pause. In the browser, a reload offers a run of 00:10.

### L2-035 AC2

> Given a reload, crash or closed tab during a run, when the app opens again, then it offers to continue, keep or discard the run, and at most 5 seconds of it are missing.

- **Proof:** Playwright — `frontend/e2e/specs/run/recover-an-interrupted-run.spec.ts`
- **Test:** "a lost run is offered back"
- **Arrange:** A race at 03:07.
- **Act:** Reload, close and reopen, and crash, in three tests.
- **Assert:** "Continue your run?" offers Continue, Keep and Discard and states at least 03:02.
- **Failure and recovery:** Keep opens results. Discard opens Home and clears the draft. A damaged last chunk offers the run up to the chunk before.

### L2-035 AC3

> Given the runner continues a recovered run, when it opens, then it is paused and the band reconnects only by the runner's action.

- **Proof:** Playwright — `frontend/e2e/specs/run/recover-an-interrupted-run.spec.ts`
- **Test:** "a recovered run waits"
- **Arrange:** The race above with the simulated band.
- **Act:** Choose Continue.
- **Assert:** The run is paused with the same distance and places. The band reads "Not connected" and connects only after a press.
- **Failure and recovery:** Resume counts down, and the race finishes with results.

### L2-035 AC4

> Given 50 forced reloads, closed tabs and band drops in automated tests, when each run is opened again, then none is lost.

- **Proof:** Playwright — `frontend/e2e/specs/run/recover-fault-loop.spec.ts`
- **Test:** "fifty faults lose no run"
- **Arrange:** A free run and a seeded list of 50 faults: reload, close, band drop.
- **Act:** Apply each fault, reopen and continue, with 7 seconds of running between them.
- **Assert:** Every time the run is offered back, and each loss is at most 5 seconds.

### L2-035 AC5

> Given the time the app was closed, when the run is continued, then that time counts as neither running time nor distance.

- **Proof:** Playwright — `frontend/e2e/specs/run/recover-an-interrupted-run.spec.ts`; Unit test — `frontend/projects/domain/src/run/restore-run.spec.ts`
- **Test:** "closed time counts for nothing"
- **Arrange:** A race lost at 03:05.
- **Act:** Move the clock on 1 hour, reopen and continue.
- **Assert:** Running time and distance equal the last save. Paused time does not include the hour. The date of the run is its start.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | **A chunk is missing or damaged.** The run is rebuilt up to the last good chunk, and the dialog says how much was recovered. | [L2-035 AC2](#l2-035-ac2), [F1](#f1) |
| F2 | **Saving fails during a run.** The run goes on, and one message says it cannot be recovered after a reload (L2-086). The writer tries again at the next chunk. | [L2-086 AC2](../../data/store-on-the-device/acceptance-tests.md#l2-086-ac2) |
| F3 | **The draft belongs to a tab that is still open.** The run lock is held, so nothing is offered (L2-003). | [L2-003 AC3](../../journey/leave-and-return-safely/acceptance-tests.md#l2-003-ac3), [F3](#f3) |
| F4 | **An unreadable draft** is set aside and reported, and Home opens. | [F4](#f4) |

### F1

> **A chunk is missing or damaged.** The run is rebuilt up to the last good chunk, and the dialog says how much was recovered.

- **Traces to:** [L2-035](../../../specs/L2.md#l2-035-recovering-an-interrupted-run)
- **Proof:** Unit test — `frontend/projects/domain/src/run/restore-run.spec.ts`
- **Test:** "a hole in the draft ends the recovery there"
- **Arrange:** A draft of 30 seconds in 6 chunks at 10 km/h. In one copy the third chunk is missing, and in another it is damaged.
- **Act:** `restoreRun()` on each.
- **Assert:** Each engine is `paused` at 10 seconds and 27.8 m, within 0.1 m. The result states 10 of 30 seconds recovered. Later chunks are not used.
- **Failure and recovery:** Resume and advance 10 seconds after the countdown. The time is 20 seconds, and distance never fell.

### F3

> **The draft belongs to a tab that is still open.** The run lock is held, so nothing is offered (L2-003).

- **Traces to:** [L2-035](../../../specs/L2.md#l2-035-recovering-an-interrupted-run)
- **Proof:** Playwright — `frontend/e2e/specs/run/recover-an-interrupted-run.spec.ts`
- **Test:** "a run that is still open is not offered elsewhere"
- **Arrange:** A run at 1 minute in page one.
- **Act:** Open Home in page two of the same context.
- **Assert:** "Continue your run?" does not show in page two. Page one's run goes on, and its draft is unchanged.
- **Failure and recovery:** Close page one without ending the run, then reload page two. The run is offered, with at most 5 seconds missing.

### F4

> **An unreadable draft** is set aside and reported, and Home opens.

- **Traces to:** [L2-035](../../../specs/L2.md#l2-035-recovering-an-interrupted-run)
- **Proof:** Playwright — `frontend/e2e/specs/run/recover-an-interrupted-run.spec.ts`
- **Test:** "an unreadable draft does not block the app"
- **Arrange:** A stored draft whose header has no plan.
- **Act:** Open the app.
- **Assert:** Home opens with Start, and one message says that a run could not be recovered. No dialog shows, and the draft is set aside, not deleted.
- **Failure and recovery:** Start a new run, reload at 12 seconds, and the new run is offered at 00:10.
