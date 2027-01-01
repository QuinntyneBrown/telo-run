# Acceptance tests: estimate calories

Each scenario shall fail for the expected reason before the code of
[estimate calories](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `acsmRate()` does not exist, or calories show no "estimated".

## Test data and page objects

`RunPage`, `ResultsPage`, `SourceDetails` and `ProfileForm`. Data: 70 kg, and the full profile with a birth
year of 1986 and each sex, on 31 December 2026.

## [L2-029](../../../specs/L2.md#l2-029-calories-from-speed-incline-and-weight): Calories from speed, incline and weight

### L2-029 AC1

> Given 70 kg and level ground, when the rate is worked out at 5, 7 and 10 km/h, then it is 4.14, 7.35 and 12.89 kcal a minute, each within 0.01.

- **Proof:** Unit test — `frontend/projects/domain/src/calories/acsm.spec.ts`
- **Test:** "level rates match the equations"
- **Arrange:** 70 kg at 0 %.
- **Act:** Rates at 5, 7 and 10 km/h.
- **Assert:** 4.14, 7.35 and 12.89 kcal a minute, each within 0.01.

### L2-029 AC2

> Given 70 kg, when the rate is worked out at 5 km/h and 5 % and at 10 km/h and 1 %, then it is 6.77 and 13.42 kcal a minute, each within 0.01.

- **Proof:** Unit test — `frontend/projects/domain/src/calories/acsm.spec.ts`
- **Test:** "incline raises the rate"
- **Arrange:** 70 kg.
- **Act:** Rates at 5 km/h and 5 %, and at 10 km/h and 1 %.
- **Assert:** 6.77 and 13.42, each within 0.01.

### L2-029 AC3

> Given a speed up to 6 km/h, from 8 km/h, or between them, when the equation is chosen, then it is walking, running, or a straight-line blend of the two VO₂ values (A-06).

- **Proof:** Unit test — `frontend/projects/domain/src/calories/acsm.spec.ts`
- **Test:** "walking blends into running"
- **Arrange:** Speeds 5.9, 6, 6.5, 7, 7.5, 8 and 8.1.
- **Act:** Read VO₂ and the equation used.
- **Assert:** Walking to 6, running from 8, and a straight line between. No step is larger than its neighbours allow.

### L2-029 AC4

> Given a speed of 0 or a paused run, when time passes, then calories do not rise.

- **Proof:** Unit test — `frontend/projects/domain/src/calories/calorie-counter.spec.ts`
- **Test:** "nothing is added at rest"
- **Arrange:** A run with speed 0 for a minute, then a pause.
- **Act:** Advance both.
- **Assert:** The total does not change.

### L2-029 AC5

> Given no weight is stored, when calories show, then they read "—" with an action to add a weight. No default weight is used.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/estimate-calories.spec.ts`
- **Test:** "no weight gives a dash and an action"
- **Arrange:** No profile.
- **Act:** Start a run, end it, then add 70 kg and start another.
- **Assert:** The first run reads "—" with "Add your weight", and no default is used. The second shows a number.

### L2-029 AC6

> Given the course gradient differs from the hand-set incline, when calories are worked out, then the hand-set incline is used, because it is what the runner climbs.

- **Proof:** Unit test — `frontend/projects/domain/src/calories/calorie-counter.spec.ts`
- **Test:** "the belt's incline counts, not the course's"
- **Arrange:** Hand-set 1 %, course gradient 8 %.
- **Act:** Advance 1 minute at 10 km/h.
- **Assert:** 13.42 kcal, within 0.01.

## [L2-030](../../../specs/L2.md#l2-030-calories-from-a-real-heart-rate): Calories from a real heart rate

### L2-030 AC1

> Given 150 bpm, 70 kg and 40 years, when the rate is worked out, then it is 14.70 kcal a minute for male and 9.75 for female, each within 0.01.

- **Proof:** Unit test — `frontend/projects/domain/src/calories/heart-rate-rate.spec.ts`
- **Test:** "the published values are met"
- **Arrange:** 150 bpm, 70 kg, 40 years.
- **Act:** Rate for male and female.
- **Assert:** 14.70 and 9.75, each within 0.01.

### L2-030 AC2

> Given a missing weight, birth year or sex, when a real heart rate is available, then the ACSM estimate is used and nothing blocks the run.

- **Proof:** Unit test — `frontend/projects/domain/src/calories/calorie-method.spec.ts`
- **Test:** "a missing input falls back"
- **Arrange:** Weight, birth year and sex missing in turn.
- **Act:** Choose the method with 150 bpm measured.
- **Assert:** `acsm` for a missing birth year or sex. Without weight the total is unknown and the run goes on.

### L2-030 AC3

> Given a heart rate below 90 bpm, a stale one or a simulated one, when calories are worked out, then the ACSM estimate is used.

- **Proof:** Unit test — `frontend/projects/domain/src/calories/calorie-method.spec.ts`
- **Test:** "low, stale and simulated rates are not used"
- **Arrange:** 89 and 90 bpm measured, a stale rate, and 150 simulated.
- **Act:** Choose the method.
- **Assert:** Only 90 bpm measured gives `heartRate`.

### L2-030 AC4

> Given the method changes during a run, when the total is worked out, then the calories already counted stay and never decrease.

- **Proof:** Unit test — `frontend/projects/domain/src/calories/calorie-counter.spec.ts`
- **Test:** "a change of method keeps the total"
- **Arrange:** One minute of each method, twice.
- **Act:** Read the total after each minute.
- **Assert:** It never falls, and equals the sum of the four minutes.

### L2-030 AC5

> Given a result below 0, when it is worked out, then it counts as 0.

- **Proof:** Unit test — `frontend/projects/domain/src/calories/heart-rate-rate.spec.ts`
- **Test:** "a negative rate counts as zero"
- **Arrange:** 90 bpm, 200 kg, 40 years, female.
- **Act:** Compute the raw formula, then the rate.
- **Assert:** The formula gives −0.59 and the rate is 0.

## [L2-031](../../../specs/L2.md#l2-031-calories-shown-as-an-estimate): Calories shown as an estimate

### L2-031 AC1

> Given calories anywhere in the app, when they show, then they are whole numbers with "estimated" beside them, or "simulated" under L2-027.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/estimate-calories.spec.ts`
- **Test:** "calories are whole and called estimates"
- **Arrange:** A run, results, history, progress and an export screen.
- **Act:** Read each calorie value.
- **Assert:** Each is a whole number with "estimated".

### L2-031 AC2

> Given the runner opens the calorie explanation, when it shows, then it names the formula in use, its inputs, both sources, and that individual results differ.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/estimate-calories.spec.ts`
- **Test:** "the explanation is complete"
- **Arrange:** A run with weight.
- **Act:** Press "estimated".
- **Assert:** The formula, its inputs, both sources and "Your own result differs" show.

### L2-031 AC3

> Given calories reported by the band, when results show, then they appear apart, named after the band, and are never added to the app's estimate.

- **Proof:** Playwright — `frontend/e2e/specs/metrics/estimate-calories.spec.ts`
- **Test:** "band calories stay apart"
- **Arrange:** `FakeBluetooth` band with 250 calories.
- **Act:** End the run.
- **Assert:** "Band calories 250" shows on its own line, "estimated by the band". The app's estimate is unchanged by it.

### L2-031 AC4

> Given the repository, when `docs/calories.md` is read, then it states the equations, units, blend, limits and full references of L2-029 and L2-030, and its worked examples match the unit tests.

- **Proof:** Documented review — `docs/calories.md`
- **Test:** "the document matches the code"
- **Arrange:** The document's table of worked examples.
- **Act:** A reviewer compares each row with the expected values in `acsm.spec.ts` and `heart-rate-rate.spec.ts`, and checks each reference.
- **Assert:** Every row matches within 0.01, and the blend, limits and full references are present.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A missing input falls back to ACSM without a message during the run. | [L2-030 AC2](#l2-030-ac2), [F1](#f1) |
| F2 | A heart rate that goes stale changes the method from that moment. Calories already counted stay. | [L2-030 AC3](#l2-030-ac3), [L2-030 AC4](#l2-030-ac4) |
| F3 | A weight added during a run applies to later runs. The current one still reads "—". | [L2-029 AC5](#l2-029-ac5), [F3](#f3) |

### F1

> A missing input falls back to ACSM without a message during the run.

- **Traces to:** [L2-029](../../../specs/L2.md#l2-029-calories-from-speed-incline-and-weight)
- **Proof:** Playwright — `frontend/e2e/specs/metrics/estimate-calories.spec.ts`
- **Test:** "a missing birth year changes the formula quietly"
- **Arrange:** A profile with 70 kg and no birth year or sex. A `FakeBluetooth` band that sends 150 bpm.
- **Act:** Run 2 minutes at 10 km/h, then press "estimated".
- **Assert:** Calories are a whole number above 0, and no message showed in the run. The explanation names the ACSM running equation.
- **Failure and recovery:** Add a birth year and a sex, then start another run. Its explanation names the heart rate formula.

### F3

> A weight added during a run applies to later runs. The current one still reads "—".

- **Traces to:** [L2-029](../../../specs/L2.md#l2-029-calories-from-speed-incline-and-weight)
- **Proof:** Playwright — `frontend/e2e/specs/metrics/estimate-calories.spec.ts`
- **Test:** "a weight added during a run waits for the next one"
- **Arrange:** No weight. A run in progress in page one.
- **Act:** Add 70 kg in page two of the same context, then run page one's clock 1 minute and end the run.
- **Assert:** Calories read "—" in the run and in its results.
- **Failure and recovery:** Start another run. Calories show a number with "estimated".
