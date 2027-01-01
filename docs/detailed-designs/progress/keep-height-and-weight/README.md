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
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-074`](../../../specs/L2.md#l2-074-height-and-weight-on-first-use) | [`L1-018`](../../../specs/L1.md) | **Height and weight on first use.** |
| [`L2-075`](../../../specs/L2.md#l2-075-weight-over-time) | [`L1-018`](../../../specs/L1.md) | **Weight over time.** |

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
