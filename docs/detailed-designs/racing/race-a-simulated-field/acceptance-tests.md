# Acceptance tests: race a simulated field

Each scenario shall fail for the expected reason before the code of
[race a simulated field](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `createField()` does not exist.

## Test data and page objects

`RaceSetupPage`, `RunPage`, `Standings` and `ResultsPage`. Unit tests use seeds 1 to 200.

## [L2-038](../../../specs/L2.md#l2-038-believable-pacing): Believable pacing

### L2-038 AC1

> Given a simulated runner, when it runs a race distance, then its finish time is within 2 % of the target time drawn for it.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/pace-plan.spec.ts`
- **Test:** "each runner meets their target"
- **Arrange:** 200 seeds, distances of 1.6, 5, 10 and 21.1 km, each level.
- **Act:** Read `timeAt(distance)`.
- **Assert:** It is within 2 % of the target.

### L2-038 AC2

> Given the whole field, when it is made, then at least three pacing styles are present: even, fast start that fades, and slow start that finishes strongly.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/create-field.spec.ts`
- **Test:** "three styles are always present"
- **Arrange:** 200 seeds and each size.
- **Act:** List the styles.
- **Assert:** Even, fading and strong finish all appear.

### L2-038 AC3

> Given a simulated runner's speed, when it is sampled every second after the first 10 seconds, then it changes from second to second, by at most 0.3 m/s in a second, and stays within 15 % of its average outside the last 400 m.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/pace-plan.spec.ts`
- **Test:** "speed changes gently and believably"
- **Arrange:** The plans above.
- **Act:** Take the speed each second after the first 10.
- **Assert:** It changes from second to second, by at most 0.3 m/s, and stays within 15 % of the average before the last 400 m.

### L2-038 AC4

> Given a race of 21 km, when the first and last quarters are compared, then a runner with the fading style is slower in the last quarter.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/pace-plan.spec.ts`
- **Test:** "a fading runner slows at the end"
- **Arrange:** 21 km, fading style, 200 seeds.
- **Act:** Compare the time of the first and last quarter.
- **Assert:** The last quarter is slower each time.

### L2-038 AC5

> Given the same seed, field and distance, when the race is simulated twice, then every runner's position at every second is the same. Two races with different seeds differ.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/create-field.spec.ts`
- **Test:** "the seed decides everything"
- **Arrange:** Seed 42 twice, then 43.
- **Act:** Compare each position at each second.
- **Assert:** The first two are equal and the third differs.

### L2-038 AC6

> Given the runner speeds up, slows down or pauses, when the field's planned paces are compared, then they are unchanged: the field never adjusts itself to the runner (A-09).

- **Proof:** Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "the field ignores the runner"
- **Arrange:** One race run steadily, one with changes of speed and a pause.
- **Act:** Compare the field's distance at each second of race time.
- **Assert:** They are equal.

## [L2-039](../../../specs/L2.md#l2-039-telling-the-field-apart): Telling the field apart

### L2-039 AC1

> Given a field, when it is made, then each runner has a different invented name and a look of its own from L2-062, and is described as simulated in race setup, standings and results.

- **Proof:** Playwright — `frontend/e2e/specs/racing/race-a-simulated-field.spec.ts`
- **Test:** "each runner has a name, a look and a label"
- **Arrange:** A field of 11, seed 42.
- **Act:** Read race setup, the full standings and the results.
- **Assert:** 11 different names show, each marked "Simulated". Setup says the runners are simulated.

### L2-039 AC2

> Given the standings, when they show, then the runner, simulated runners and ghosts are told apart by text or shape as well as colour.

- **Proof:** Playwright — `frontend/e2e/specs/racing/race-a-simulated-field.spec.ts`
- **Test:** "rows differ by more than colour"
- **Arrange:** A race with 3 runners and a ghost.
- **Act:** Open the full standings, then turn on forced colours.
- **Assert:** Rows read "You", "Simulated" and "Ghost", each with its own shape, in both modes.

### L2-039 AC3

> Given the names, when they are chosen, then none is the name of a well-known athlete, and names come from varied cultures.

- **Proof:** Playwright — `frontend/e2e/specs/racing/field-names.spec.ts`
- **Test:** "names are invented and varied"
- **Arrange:** The names shown over 20 seeds, and the reviewed list with its culture groups.
- **Act:** Collect them.
- **Assert:** Every name is on the list, at least 8 culture groups appear, and none is on the list of well-known athletes.
