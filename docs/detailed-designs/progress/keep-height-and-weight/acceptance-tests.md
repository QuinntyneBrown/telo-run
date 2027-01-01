# Acceptance tests: keep height and weight

Each scenario shall fail for the expected reason before the code of
[keep height and weight](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** Home offers no "Add height and weight".

## Test data and page objects

`HomePage`, `SettingsPage`, `ProgressPage`, `ProfileForm` and `WeightForm`. Data: empty storage,
`weights([80, 1], [79, 4])`.

## [L2-074](../../../specs/L2.md#l2-074-height-and-weight-on-first-use): Height and weight on first use

### L2-074 AC1

> Given the results of a new runner's first run, or settings at any time, when the runner opens height and weight, then it asks for both, in metric (cm, kg) or imperial (feet and inches, lb), says why each is used and that both stay on this device. A weight added after the first run also works out that run's calories.

- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`
- **Test:** "both are asked for with their reasons"
- **Arrange:** Empty storage, in metric and in imperial.
- **Act:** Finish a first run and open the form from its results, then from settings. Save a weight.
- **Assert:** Height and weight show in cm and kg, or in feet, inches and pounds. Each has its reason, and "Both stay on this device" is visible. The first run's calories change from "—" to a figure.

### L2-074 AC2

> Given the form, when height is outside 100 to 250 cm or weight outside 25 to 300 kg, or their imperial equals, then the field names the accepted range and keeps what was typed.

- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`
- **Test:** "a value out of range is explained"
- **Arrange:** The form.
- **Act:** Enter 99 and 251 cm, and 24 and 301 kg, and their imperial equals.
- **Assert:** Each field names its range, keeps the text and nothing is saved.
- **Failure and recovery:** Correcting it saves and closes the form.

### L2-074 AC3

> Given a decimal comma or point, when a weight is entered, then both are accepted.

- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`
- **Test:** "a comma and a point both work"
- **Arrange:** The form.
- **Act:** Enter "70,5", then "70.5".
- **Assert:** Both are stored as 70.5 kg.

### L2-074 AC4

> Given the form, when the runner skips it, then the app works, and calories follow L2-029 without a weight.

- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`
- **Test:** "the form can be skipped"
- **Arrange:** Empty storage.
- **Act:** Skip it, then run 1 minute.
- **Assert:** The run works, and calories read "—" with "Add your weight".

### L2-074 AC5

> Given the form, when the runner opens more, then birth year and sex are offered as optional, with the one reason they are used: calories from heart rate (L2-030).

- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`
- **Test:** "birth year and sex are optional and explained"
- **Arrange:** The form.
- **Act:** Press "More", leave both empty and save.
- **Assert:** One reason shows: calories from heart rate. The form saves.

### L2-074 AC6

> Given settings, when the runner changes height, birth year or sex at any time, then later runs use the new value and stored runs keep the values they were calculated with.

- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`
- **Test:** "a change applies to later runs only"
- **Arrange:** A stored run at 175 cm and 70 kg with a measured heart rate.
- **Act:** Change height, birth year and sex in settings, then open the old run and make a new one.
- **Assert:** The old run's calories are unchanged. The new one uses the new values.

## [L2-075](../../../specs/L2.md#l2-075-weight-over-time): Weight over time

### L2-075 AC1

> Given Home or progress, when the runner adds a weight, then it takes at most two presses besides the number, and the date is today unless changed.

- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`
- **Test:** "a weight takes two presses"
- **Arrange:** A profile.
- **Act:** From Home and from progress, press "Add weight", type 69.8 and press Save.
- **Assert:** It is stored for today. The date field already held 31 December 2026.

### L2-075 AC2

> Given a second weight on the same date, when it is added, then it replaces the first after the app says so.

- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`
- **Test:** "a second weight in a day replaces the first"
- **Arrange:** 70.8 kg today.
- **Act:** Add 70.3.
- **Assert:** "Replaced today's 70.8 kg" shows with Undo, and the log has one entry for today.

### L2-075 AC3

> Given a weight in the log, when the runner edits or deletes it, then charts, trend and totals follow at once, and a deletion can be undone for 8 seconds.

- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`; Unit test — `frontend/projects/run/src/body/body-store.spec.ts`
- **Test:** "an edit or deletion shows at once"
- **Arrange:** Three weights.
- **Act:** Edit one, delete one and press Undo at 7 seconds.
- **Assert:** Chart table, trend and total change follow each step. After 8 seconds Undo is gone.
- **Failure and recovery:** A failed save restores the list and says so.

### L2-075 AC4

> Given a date in the future, when it is entered, then it is refused with the reason.

- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`
- **Test:** "a future date is refused"
- **Arrange:** The weight form.
- **Act:** Choose tomorrow.
- **Assert:** "Choose today or an earlier day" shows and nothing is stored.

### L2-075 AC5

> Given at least one weight, when a run starts, then the newest weight on or before that day is used for calories.

- **Proof:** Unit test — `frontend/projects/domain/src/body/weight-for.spec.ts`
- **Test:** "a run uses the newest weight up to its day"
- **Arrange:** 80 kg on day 1, 79 on day 4, 78 on day 7.
- **Act:** Ask for days 0, 1, 5 and 9.
- **Assert:** None, 80, 79 and 78.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A value outside its range names the range at the field and keeps what was typed. | [L2-074 AC2](#l2-074-ac2) |
| F2 | A date in the future is refused with "Choose today or an earlier day". | [L2-075 AC4](#l2-075-ac4) |
| F3 | A second weight on a day asks nothing: it replaces the first and says so, with Undo. | [L2-075 AC2](#l2-075-ac2) |
| F4 | A failed save leaves the form open with "Not saved. Try again". | [L2-075 AC3](#l2-075-ac3), [F4](#f4) |

### F4

> A failed save leaves the form open with "Not saved. Try again".

- **Traces to:** [L2-074](../../../specs/L2.md#l2-074-height-and-weight-on-first-use)
- **Proof:** Playwright — `frontend/e2e/specs/progress/keep-height-and-weight.spec.ts`
- **Test:** "a form that cannot be saved stays open"
- **Arrange:** `faults.storage('profile', 'refused')`.
- **Act:** Open the profile form, type 175 cm and 70 kg and press Save.
- **Assert:** The form stays open with both values and "Not saved. Try again".
- **Failure and recovery:** After `faults.clear()`, press "Try again". The form closes, and both values are there after a reload.
