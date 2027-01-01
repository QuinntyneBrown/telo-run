# Acceptance tests: review run history

Each scenario shall fail for the expected reason before the code of
[review run history](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `/history` shows "Page not found".

## Test data and page objects

`HistoryPage`, `ResultsPage`, `ProgressPage` and `GhostPicker`. Data: 1,000 built runs,
`aRunWithPaces([10, 12], [14, 30], [9, 10])`, and races at two levels.

## [L2-078](../../../specs/L2.md#l2-078-run-history): Run history

### L2-078 AC1

> Given finished runs, when history opens, then each shows date, type, distance, time, average pace, and place if it was a race, newest first.

- **Proof:** Playwright — `frontend/e2e/specs/progress/review-run-history.spec.ts`
- **Test:** "runs are listed newest first"
- **Arrange:** A free run, a finished race and an unfinished one.
- **Act:** Open history.
- **Assert:** Three rows show date, type, distance, time and average pace. Only the finished race has a place. The newest is first.

### L2-078 AC2

> Given a run in the history, when it is opened, then its full results show, as in L2-048, with speed and heart rate over the run.

- **Proof:** Playwright — `frontend/e2e/specs/progress/review-run-history.spec.ts`
- **Test:** "a run opens in full"
- **Arrange:** A race with heart rate.
- **Act:** Open it.
- **Assert:** The results page shows with speed and heart rate over the run, and their table.

### L2-078 AC3

> Given a run, when the runner deletes it, then charts, best efforts and ghosts follow, and undo is offered for 8 seconds.

- **Proof:** Playwright — `frontend/e2e/specs/progress/review-run-history.spec.ts`
- **Test:** "a deletion can be undone"
- **Arrange:** Three runs, one the best 5 km.
- **Act:** Delete the best, look at progress and race setup, then press Undo at 7 seconds.
- **Assert:** The week's total, best effort and ghost list change, then return. After 8 seconds Undo is gone.
- **Failure and recovery:** When the store refuses the deletion, the row stays with "Could not delete. Try again".

### L2-078 AC4

> Given 1,000 stored runs, when history opens, then the first screen shows within 1 second.

- **Proof:** Playwright — `frontend/e2e/specs/progress/review-run-history.spec.ts`; Unit test — `frontend/projects/run/src/history/history-store.spec.ts`
- **Test:** "a long history opens at once"
- **Arrange:** 1,000 runs.
- **Act:** Open history and time it, then scroll to the end.
- **Assert:** The first rows show within 1 second. At most 60 rows are in the page, and the last run can be reached by keyboard.

### L2-078 AC5

> Given no runs, when history opens, then it says so and offers to start one.

- **Proof:** Playwright — `frontend/e2e/specs/progress/review-run-history.spec.ts`
- **Test:** "no runs leads to one"
- **Arrange:** Empty storage.
- **Act:** Open history.
- **Assert:** "No runs yet" shows with "Start a run", which opens Home.

## [L2-080](../../../specs/L2.md#l2-080-best-efforts-and-race-results): Best efforts and race results

### L2-080 AC1

> Given stored runs, when best efforts show, then they give the fastest 1 km, 1 mile, 5 km, 10 km and half marathon, and the longest run, each with its date.

- **Proof:** Playwright — `frontend/e2e/specs/progress/review-run-history.spec.ts`
- **Test:** "six bests have their dates"
- **Arrange:** Runs up to 22 km.
- **Act:** Open best efforts.
- **Assert:** 1 km, 1 mile, 5 km, 10 km, half marathon and the longest run show, each with a time or distance and a date. A distance never covered reads "—".

### L2-080 AC2

> Given a longer run, when a best effort is worked out, then it is the fastest continuous stretch of that distance anywhere in the run, in running time, within 1 second.

- **Proof:** Unit test — `frontend/projects/domain/src/progress/best-stretch.spec.ts`
- **Test:** "the best stretch is found anywhere"
- **Arrange:** The run above with 7 km at 14 km/h in the middle.
- **Act:** Best 5 km.
- **Assert:** 1,285.7 seconds within 1 second, starting in the fast part. A pause inside it is not counted.

### L2-080 AC3

> Given best efforts, when they show, then each says that its distance is calculated from the speed the runner set.

- **Proof:** Playwright — `frontend/e2e/specs/progress/review-run-history.spec.ts`
- **Test:** "each best says how it was measured"
- **Arrange:** The bests above.
- **Act:** Press the source of each.
- **Assert:** "Distance calculated from the speed you set" shows.

### L2-080 AC4

> Given finished races, when race results show, then they list distance, level, place, field size and time, and can be opened.

- **Proof:** Playwright — `frontend/e2e/specs/progress/review-run-history.spec.ts`
- **Test:** "races are listed and open"
- **Arrange:** Two races.
- **Act:** Open race results, then the first.
- **Assert:** Each has distance, level, place, field size and time. The result opens.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A damaged summary is left out of the list, and one line says how many could not be read. | [L2-090 AC4](../../security/protect-the-browser/acceptance-tests.md#l2-090-ac4) |
| F2 | A run whose points are damaged keeps its row and opens with what is there. | [L2-048 AC1](../../racing/show-results/acceptance-tests.md#l2-048-ac1), [L2-042 AC6](../../racing/race-a-ghost/acceptance-tests.md#l2-042-ac6) |
| F3 | A failed deletion puts the row back and says so. Undo after a failed restore keeps the run in memory and offers "Try again". | [L2-078 AC3](#l2-078-ac3), [F3](#f3) |

### F3

> A failed deletion puts the row back and says so. Undo after a failed restore keeps the run in memory and offers "Try again".

- **Traces to:** [L2-078](../../../specs/L2.md#l2-078-run-history)
- **Proof:** Playwright — `frontend/e2e/specs/progress/review-run-history.spec.ts`
- **Test:** "a run is not lost when Undo cannot be stored"
- **Arrange:** Three runs. The best 5 km is deleted, then `faults.storage('runs', 'refused')`.
- **Act:** Press Undo at 3 seconds, then run the clock 10 seconds.
- **Assert:** A message says that the run could not be put back and offers "Try again". It is still offered after the 8 seconds.
- **Failure and recovery:** After `faults.clear()`, press "Try again". The row, the week's total and the best effort are back, also after a reload.
