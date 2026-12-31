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
