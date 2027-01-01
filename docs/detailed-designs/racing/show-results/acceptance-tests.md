# Acceptance tests: show results

Each scenario shall fail for the expected reason before the code of
[show results](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `/results/:runId` shows "Page not found".

## Test data and page objects

`ResultsPage`, `RaceSetupPage`, `HistoryPage` and `MetricTile`. Data: a finished race with a full field, an
earlier 5 km in 30:00, a run with a lost band, and an unfinished race.

## [L2-048](../../../specs/L2.md#l2-048-results): Results

### L2-048 AC1

> Given a finished race, when results show, then they give the place, finish time, average pace, the full field with times and gaps, splits, calories, average and highest heart rate if known, and every metric's source.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-results.spec.ts`
- **Test:** "a finished race has a full result"
- **Arrange:** A race of 5 km against 7 with the simulated band.
- **Act:** Open its results.
- **Assert:** Place, finish time, average pace, 8 rows with times and gaps, 5 splits, calories, and average and highest heart rate show, each metric with its source.
- **Failure and recovery:** With damaged points the summary shows and "Splits are not available for this run" replaces the table.

### L2-048 AC2

> Given a new best effort, when results show, then it is named, with the previous best and the difference.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-results.spec.ts`
- **Test:** "a new best is named"
- **Arrange:** An earlier 5 km in 30:00 and a new one in 28:30.
- **Act:** Open the new results.
- **Assert:** "Best 5 km: 28:30, 1:30 faster than 30:00" shows. A slower run shows no such note.

### L2-048 AC3

> Given results, when they show, then "Race this run" is the main action, and the runner is also able to run again, see progress, or go Home, each in one press.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-results.spec.ts`
- **Test:** "racing this run is the main action"
- **Arrange:** The same results.
- **Act:** Press "Race this run", "Run again", "Progress" and "Home", each from a fresh page.
- **Assert:** Each takes one press. "Race this run" is first and styled as the main action.

### L2-048 AC4

> Given a run that lost the band or used several sources, when results show, then they say so in one sentence.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-results.spec.ts`
- **Test:** "lost or mixed data is stated once"
- **Arrange:** A run with the band lost for 2 minutes.
- **Act:** Open the results.
- **Assert:** One sentence says so.

### L2-048 AC5

> Given a race that was not finished, when results show, then they say how far the runner went, kindly, with no place.

- **Proof:** Playwright — `frontend/e2e/specs/racing/show-results.spec.ts`
- **Test:** "an unfinished race is treated kindly"
- **Arrange:** A 5 km race ended at 2 km.
- **Act:** Open the results.
- **Assert:** "You ran 2.00 km of 5 km" shows, with no place and no word such as "failed".

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | An unknown run ID shows "This run is not on this device" with links to History and Home. | [F1](#f1) |
| F2 | Damaged points hide the chart and splits, and say so. The summary still shows. | [L2-048 AC1](#l2-048-ac1) |
| F3 | A failed best-effort search leaves the note out and is logged. | [F3](#f3) |

### F1

> An unknown run ID shows "This run is not on this device" with links to History and Home.

- **Traces to:** [L2-048](../../../specs/L2.md#l2-048-results)
- **Proof:** Playwright — `frontend/e2e/specs/racing/show-results.spec.ts`
- **Test:** "an unknown run has a way on"
- **Arrange:** One stored run.
- **Act:** Open `/results/no-such-run`.
- **Assert:** "This run is not on this device" shows with links to History and Home, and no metric shows.
- **Failure and recovery:** Press History and open the stored run. Its results show.

### F3

> A failed best-effort search leaves the note out and is logged.

- **Traces to:** [L2-048](../../../specs/L2.md#l2-048-results)
- **Proof:** Playwright — `frontend/e2e/specs/racing/show-results.spec.ts`
- **Test:** "a failed best-effort search costs only its note"
- **Arrange:** An earlier 5 km in 30:00, a new one in 28:30, and `faults.raise('bestEfforts')`.
- **Act:** Open the new results, then the log.
- **Assert:** Place, time, splits and field show, and there is no best-effort note. The log has one entry for it.
- **Failure and recovery:** After `faults.clear()` and a reload, "Best 5 km: 28:30, 1:30 faster than 30:00" shows.
