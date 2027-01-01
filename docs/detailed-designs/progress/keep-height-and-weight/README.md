# Keep height and weight

## Overview

Weight makes the calorie estimate possible, and height sets the runner's figure and stride. Both are
offered on first use, can be skipped, and can be changed at any time. Weight is a log: one value a day.

Local terms:

- **profile** — height, and if the runner wants, birth year and sex
- **weight log** — list of dates and weights

## Description

### Building blocks

- **`ProfileForm`** (`components`) — height and weight in the runner's units, with the reason for each and
  "Both stay on this device". "More" opens birth year and sex as optional.
- **`WeightForm`** (`components`) — a number, today's date, and Save. It opens from Home and progress.
- **`WeightLog`** (`components`) — list with edit, delete and undo.
- **`BodyStore`** (`run`) — profile and weights for every screen.
- **`bodyRules`** (`domain`) — ranges, number reading and conversions. `readNumber()` accepts a point or a
  comma.
- **`weightFor()`** (`domain`) — newest weight on or before a day.
- **`ProfileRepository`** and **`WeightRepository`** — `put()` by date replaces.

### Ranges

| Field | Metric | Imperial |
| --- | --- | --- |
| Height | 100 to 250 cm | 3 ft 4 in to 8 ft 2 in |
| Weight | 25 to 300 kg | 55.2 to 661.3 lb |
| Birth year | 1900 to this year less 5 | The same |

The limits are checked in metric after conversion, so both unit systems accept the same bodies. The imperial
texts are rounded inward.

### Interfaces and data

```ts
interface Profile { heightCm: number | null; birthYear: number | null; sex: 'female' | 'male' | null; goalKg: number | null; }
interface WeightEntry { date: LocalDate; kg: number; }
weightFor(log: readonly WeightEntry[], day: LocalDate): number | null;
```

A date is the local calendar day, stored as `2026-12-31` without a time zone. Sex offers "Female", "Male" and
"Leave empty", because the published equations know only two (U-07). A stored run keeps copies of the values
it used, so a change of profile never changes an old run.

### Failure handling

- A value outside its range names the range at the field and keeps what was typed.
- A date in the future is refused with "Choose today or an earlier day".
- A second weight on a day asks nothing: it replaces the first and says so, with Undo.
- A failed save leaves the form open with "Not saved. Try again".

### Security and privacy

Body values are the most private data here. They never appear in a log, a page title or an address, and no
field uses browser autofill names.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-074`](../../../specs/L2.md#l2-074-height-and-weight-on-first-use) | [`L1-018`](../../../specs/L1.md#l1-018-height-weight-and-weight-loss) | **Height and weight on first use.**<br>**AC1.** Given the results of a new runner's first run, or settings at any time, when the runner opens height and weight, then it asks for both, in metric (cm, kg) or imperial (feet and inches, lb), says why each is used and that both stay on this device. A weight added after the first run also works out that run's calories.<br>**AC2.** Given the form, when height is outside 100 to 250 cm or weight outside 25 to 300 kg, or their imperial equals, then the field names the accepted range and keeps what was typed.<br>**AC3.** Given a decimal comma or point, when a weight is entered, then both are accepted.<br>**AC4.** Given the form, when the runner skips it, then the app works, and calories follow L2-029 without a weight.<br>**AC5.** Given the form, when the runner opens more, then birth year and sex are offered as optional, with the one reason they are used: calories from heart rate (L2-030).<br>**AC6.** Given settings, when the runner changes height, birth year or sex at any time, then later runs use the new value and stored runs keep the values they were calculated with. |
| [`L2-075`](../../../specs/L2.md#l2-075-weight-over-time) | [`L1-018`](../../../specs/L1.md#l1-018-height-weight-and-weight-loss) | **Weight over time.**<br>**AC1.** Given Home or progress, when the runner adds a weight, then it takes at most two presses besides the number, and the date is today unless changed.<br>**AC2.** Given a second weight on the same date, when it is added, then it replaces the first after the app says so.<br>**AC3.** Given a weight in the log, when the runner edits or deletes it, then charts, trend and totals follow at once, and a deletion can be undone for 8 seconds.<br>**AC4.** Given a date in the future, when it is entered, then it is refused with the reason.<br>**AC5.** Given at least one weight, when a run starts, then the newest weight on or before that day is used for calories. |

## Diagrams

### Containers

The form writes to the device and nowhere else. No other system takes part, so this view also serves
as the system context.

![C4 container view for keep height and weight](diagrams/c4-container.png)

### Components

Rules read and check the numbers. The store gives every screen the same values.

![C4 component view for keep height and weight](diagrams/c4-component.png)

### Class structure

`BodyStore` is the only writer of both repositories.

![Class diagram for keep height and weight](diagrams/class-structure.png)

### Behaviour — the runner adds a weight twice in a day

The second replaces the first after the app says so (L2-075 AC2).

![Sequence diagram: the runner adds a weight twice in a day](diagrams/sequence-add.png)
