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
