# Acceptance tests: choose a race

Each scenario shall fail for the expected reason before the code of
[choose a race](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `/race` does not exist.

## Test data and page objects

`RaceSetupPage`, `RunPage` and `ResultsPage`. Data: empty storage, `aRun()` of 5 km in 30:00, and an older
best effort of 100 days ago.

## [L2-036](../../../specs/L2.md#l2-036-choosing-a-run): Choosing a run

### L2-036 AC1

> Given race setup, when it shows, then the runner chooses a free run, one lap of the course, 1 mile, 5 km, 10 km, a half marathon (21.0975 km) or their own distance from 0.5 to 42.2 km.

- **Proof:** Playwright — `frontend/e2e/specs/racing/choose-a-race.spec.ts`
- **Test:** "every distance can be chosen"
- **Arrange:** Empty storage.
- **Act:** Choose each distance, then an own distance of 8.
- **Assert:** Free run, one lap, 1 mile, 5 km, 10 km, half marathon and own distance each become the race in the summary. The half marathon reads 21.1 km and stores 21,097.5 m.

### L2-036 AC2

> Given an own distance outside that range or not a number, when it is entered, then the field says what is accepted and start stays unavailable with the reason stated.

- **Proof:** Playwright — `frontend/e2e/specs/racing/choose-a-race.spec.ts`
- **Test:** "a wrong distance is explained"
- **Arrange:** Race setup.
- **Act:** Type "0.4", "42.3" and "far".
- **Assert:** "Enter 0.5 to 42.2 km" shows at the field, the text typed stays, and Start is off with that reason.
- **Failure and recovery:** Typing "8,5" clears the message and Start works.

### L2-036 AC3

> Given race setup, when it shows, then the runner chooses no opponents, simulated runners, ghosts, or both.

- **Proof:** Playwright — `frontend/e2e/specs/racing/choose-a-race.spec.ts`
- **Test:** "four kinds of opponents"
- **Arrange:** One stored run.
- **Act:** Choose none, simulated runners, ghosts and both.
- **Assert:** The race starts with 0, 7, 1 and 8 opponents in the standings.

### L2-036 AC4

> Given simulated runners, when they are chosen, then the field size is 3, 5, 7 or 11, with 7 as the default.

- **Proof:** Playwright — `frontend/e2e/specs/racing/choose-a-race.spec.ts`
- **Test:** "field sizes are 3, 5, 7 and 11"
- **Arrange:** Race setup.
- **Act:** Read the group, then choose 11.
- **Assert:** 7 is chosen first. The race shows "of 12".

### L2-036 AC5

> Given a free run, when simulated runners join it, then standings compare distance covered, no finish line is drawn and results give no race place.

- **Proof:** Playwright — `frontend/e2e/specs/racing/choose-a-race.spec.ts`
- **Test:** "a free run with a field has no finish"
- **Arrange:** A free run with 3 runners.
- **Act:** Run 2 minutes and end it.
- **Assert:** Standings compare distance, the map has no finish mark, and results show no place.

### L2-036 AC6

> Given a runner returns to race setup, when it opens, then the last choices are kept.

- **Proof:** Playwright — `frontend/e2e/specs/racing/choose-a-race.spec.ts`
- **Test:** "the last choices return"
- **Arrange:** 10 km, 11 runners, brisk.
- **Act:** Start, end, then open race setup.
- **Assert:** The same choices are set.
- **Failure and recovery:** With a deleted ghost in the plan, setup opens without it and Start works.

## [L2-037](../../../specs/L2.md#l2-037-levels-of-the-field): Levels of the field

### L2-037 AC1

> Given race setup, when levels show, then there are five, each named with its typical 5 km time: easy 45:00, steady 35:00, brisk 28:00, fast 22:00 and elite 16:00.

- **Proof:** Playwright — `frontend/e2e/specs/racing/choose-a-race.spec.ts`
- **Test:** "five levels carry their times"
- **Arrange:** Empty storage.
- **Act:** Open the levels.
- **Assert:** Easy 45:00, steady 35:00, brisk 28:00, fast 22:00 and elite 16:00 show, and steady is chosen.

### L2-037 AC2

> Given at least one finished run of 1 km or more, when levels show, then a sixth, "around my pace", is offered and is the default. Before that the default is steady. Its middle runner is set from the runner's best effort of the last 90 days, or their latest run if there is none.

- **Proof:** Playwright — `frontend/e2e/specs/racing/choose-a-race.spec.ts`; Unit test — `frontend/projects/domain/src/racing/levels.spec.ts`
- **Test:** "around my pace follows the runner"
- **Arrange:** A 5 km in 30:00 last month and one in 25:00 100 days ago.
- **Act:** Open race setup.
- **Assert:** "Around my pace" is offered and chosen, with 30:00. With no run in 90 days the latest run is used. With no run of 1 km it is absent.

### L2-037 AC3

> Given a level and a distance other than 5 km, when a target time is worked out, then it is T₂ = T₁ × (D₂ ÷ D₁)^1.06.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/levels.spec.ts`
- **Test:** "times scale with distance"
- **Arrange:** Steady at 35:00.
- **Act:** Scale to 10 km and 1 mile.
- **Assert:** 4,378 and 632 seconds, each within 1 second, from T₁ × (D₂ ÷ D₁)^1.06.

### L2-037 AC4

> Given a chosen level, when the field is made, then the runners' target times spread from 12 % faster to 12 % slower than the level's time.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/field-targets.spec.ts`
- **Test:** "targets spread by 12 % each way"
- **Arrange:** 35:00 and each size.
- **Act:** `fieldTargets()`.
- **Assert:** The fastest is 1,848 s, the slowest 2,352 s, the middle 2,100 s and the steps are even.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | An own distance that is not a number or outside the range marks the field, names the range and turns Start off with the reason beside it. What was typed stays. | [L2-036 AC2](#l2-036-ac2) |
| F2 | A stored plan with a ghost that was deleted opens without that ghost. | [L2-036 AC6](#l2-036-ac6) |
| F3 | A damaged stored plan is replaced by the ready race. | [F3](#f3) |

### F3

> A damaged stored plan is replaced by the ready race.

- **Traces to:** [L2-036](../../../specs/L2.md#l2-036-choosing-a-run)
- **Proof:** Playwright — `frontend/e2e/specs/racing/choose-a-race.spec.ts`
- **Test:** "a damaged stored plan gives the ready race"
- **Arrange:** A stored plan with the distance "far" and a field of 4.
- **Act:** Open race setup.
- **Assert:** 5 km and 7 steady runners are set, nothing is marked as wrong, and Start works once a speed is set.
- **Failure and recovery:** Choose 10 km and reload. The new choice is there.
