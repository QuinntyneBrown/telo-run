# Acceptance tests: match the console's distance

Each scenario shall fail for the expected reason before the code of
[match the console's distance](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** results show no "Does your console show a different distance?" line.

## Test data and page objects

`ResultsPage`, `HistoryPage`, `ProgressPage` and `RaceSetupPage`. Data: `aRun()` of 5.00 km, and one
finished race with place 3.

## [L2-012](../../../specs/L2.md#l2-012-matching-the-consoles-distance): Matching the console's distance

### L2-012 AC1

> Given a run that has ended, when results show, then the runner is able to enter the distance the console shows. This is offered once, without blame, and can be skipped or done later from the history.

- **Proof:** Playwright — `frontend/e2e/specs/run/match-the-console-distance.spec.ts`
- **Test:** "the question comes once and can wait"
- **Arrange:** A run just ended.
- **Act:** Press "Not now", leave and return to the results. Then open the run from history.
- **Assert:** The line shows once, without blame, then not again. History still offers "Match your console".

### L2-012 AC2

> Given a run of 5.00 km corrected to 5.20 km, when it is stored, then every recorded distance and speed is multiplied by 1.04, times do not change, and pace, calories, splits, best efforts, totals and ghosts follow.

- **Proof:** Unit test — `frontend/projects/domain/src/run/corrected-run.spec.ts`; Playwright — `frontend/e2e/specs/run/match-the-console-distance.spec.ts`
- **Test:** "5.00 km corrected to 5.20 scales everything"
- **Arrange:** `aRun()` of 5.00 km in 30:00.
- **Act:** Enter 5.20.
- **Assert:** Every point's distance and speed is multiplied by 1.04 and no time changes. Results read 5.20 km and 5:46 per km. Splits, best efforts, the week's total and a ghost of the run follow.

### L2-012 AC3

> Given a corrected value more than 25 % above or below the app's, when it is entered, then the app asks whether it is right before it uses it.

- **Proof:** Playwright — `frontend/e2e/specs/run/match-the-console-distance.spec.ts`; Unit test — `frontend/projects/domain/src/run/distance-correction.spec.ts`
- **Test:** "a large difference is questioned"
- **Arrange:** The same run.
- **Act:** Enter 7.0, choose "Change it", then enter 5.20.
- **Assert:** "Is 7.0 km right?" shows and nothing is stored before the answer.
- **Failure and recovery:** After "Change it" the field still holds 7.0. In the unit test 6.25 is accepted and 6.26 asks.

### L2-012 AC4

> Given a corrected race, when results show, then the place and finish time stay as they were raced, and the distance is labelled as corrected by the runner.

- **Proof:** Playwright — `frontend/e2e/specs/run/match-the-console-distance.spec.ts`
- **Test:** "the place stays as raced"
- **Arrange:** A race with place 3 of 8 in 30:00.
- **Act:** Correct it by 4 %.
- **Assert:** Place 3 and 30:00 stay. "Distance corrected by you" shows.

### L2-012 AC5

> Given a corrected run, when the runner undoes the correction, then the original values return exactly.

- **Proof:** Unit test — `frontend/projects/domain/src/run/corrected-run.spec.ts`; Playwright — `frontend/e2e/specs/run/match-the-console-distance.spec.ts`
- **Test:** "undo restores exact values"
- **Arrange:** The corrected run.
- **Act:** Press "Undo correction".
- **Assert:** Every number equals the original, and the stored points are byte for byte the same.
- **Failure and recovery:** A failed save keeps the corrected values and offers "Try again".

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A value more than 25 % away asks "Is 7.0 km right?" before it is used. "Change it" returns to the field with the number kept. | [L2-012 AC3](#l2-012-ac3) |
| F2 | An invalid value names what is accepted and keeps what was typed. | [F2](#f2) |
| F3 | A failed save leaves the old values on the screen and offers "Try again". | [L2-012 AC5](#l2-012-ac5), [F3](#f3) |
| F4 | "Not now" hides the line for that run. The history offers it at any time. | [L2-012 AC1](#l2-012-ac1) |

### F2

> An invalid value names what is accepted and keeps what was typed.

- **Traces to:** [L2-012](../../../specs/L2.md#l2-012-matching-the-consoles-distance)
- **Proof:** Playwright — `frontend/e2e/specs/run/match-the-console-distance.spec.ts`
- **Test:** "a distance that is no distance is explained"
- **Arrange:** `aRun()` of 5.00 km.
- **Act:** Enter "abc", "0" and "-1" in turn and press "Use it" each time.
- **Assert:** Each time the field names what is accepted, a number above 0, and keeps what was typed. The results still read 5.00 km.
- **Failure and recovery:** Enter 5.20. The results read 5.20 km, and the message is gone.

### F3

> A failed save leaves the old values on the screen and offers "Try again".

- **Traces to:** [L2-012](../../../specs/L2.md#l2-012-matching-the-consoles-distance)
- **Proof:** Playwright — `frontend/e2e/specs/run/match-the-console-distance.spec.ts`
- **Test:** "a correction that is not saved is not shown"
- **Arrange:** `aRun()` of 5.00 km in 30:00 and `faults.storage('runs', 'refused')`.
- **Act:** Enter 5.20 and press "Use it".
- **Assert:** The results still read 5.00 km and 6:00 per km. A message offers "Try again", and the field holds 5.20.
- **Failure and recovery:** After `faults.clear()`, press "Try again". 5.20 km and 5:46 per km show, also after a reload.
