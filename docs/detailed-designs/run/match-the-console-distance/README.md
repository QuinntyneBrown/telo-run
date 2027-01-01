# Match the console's distance

## Overview

The app's distance is only as good as the speed the runner sets. A change made late adds an error the app
cannot see. After a run, the runner may type the distance the console shows. The app then scales the
whole run to it, and may be told to undo it.

Local terms:

- **correction** — factor between the console's distance and the app's, stored beside the run
- **corrected run** — view of a run with its correction applied

## Description

### Building blocks

- **`MatchConsole`** (`components`) — one line on the results: "Does your console show a different
  distance?" with a number field, "Use it" and "Not now".
- **`distanceCorrection()`** (`domain`) — turns the entered distance into a factor and says whether to
  ask first.
- **`correctedRun()`** (`domain`) — pure view over a stored run and its points. Every reader uses it:
  results, history, progress, best efforts, totals and ghosts.
- **`RunRepository.correct()`** — writes or clears the correction on the summary record.

### Rules

| Value | After a correction |
| --- | --- |
| Distances and speeds of every point | Multiplied by the factor |
| Running time, pauses, heart rate | Unchanged |
| Pace, splits, best efforts, totals, ghosts | Worked out again from the scaled points |
| Calories | Worked out again from the scaled speeds, and unchanged where heart rate gave them |
| Place and finish time of a race | Unchanged, as raced |

The raw points are never rewritten. Undo removes the correction, so the original values return exactly.
A second correction replaces the first and is measured against the raw distance.

### Interfaces and data

```ts
type CorrectionCheck =
  | { kind: 'ok'; correction: DistanceCorrection }
  | { kind: 'askFirst'; correction: DistanceCorrection; differencePercent: number }  // over 25 %
  | { kind: 'invalid'; reason: 'notANumber' | 'zeroOrLess' };
```

### Failure handling

- A value more than 25 % away asks "Is 7.0 km right?" before it is used. "Change it" returns to the
  field with the number kept.
- An invalid value names what is accepted and keeps what was typed.
- A failed save leaves the old values on the screen and offers "Try again".
- "Not now" hides the line for that run. The history offers it at any time.

### Security and privacy

The field accepts a number with a decimal point or comma. It is parsed, not evaluated, and stored as a
number.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-012`](../../../specs/L2.md#l2-012-matching-the-consoles-distance) | [`L1-003`](../../../specs/L1.md#l1-003-speed-set-from-the-treadmills-console) | **Matching the console's distance.**<br>**AC1.** Given a run that has ended, when results show, then the runner is able to enter the distance the console shows. This is offered once, without blame, and can be skipped or done later from the history.<br>**AC2.** Given a run of 5.00 km corrected to 5.20 km, when it is stored, then every recorded distance and speed is multiplied by 1.04, times do not change, and pace, calories, splits, best efforts, totals and ghosts follow.<br>**AC3.** Given a corrected value more than 25 % above or below the app's, when it is entered, then the app asks whether it is right before it uses it.<br>**AC4.** Given a corrected race, when results show, then the place and finish time stay as they were raced, and the distance is labelled as corrected by the runner.<br>**AC5.** Given a corrected run, when the runner undoes the correction, then the original values return exactly. |

## Diagrams

### Containers

The correction is one small record on the run. Points stay as recorded. No other system takes part,
so this view also serves as the system context.

![C4 container view for match the console's distance](diagrams/c4-container.png)

### Components

Every reader of a run passes through `correctedRun()`.

![C4 component view for match the console's distance](diagrams/c4-component.png)

### Class structure

A correction is optional on a stored run, and `correctedRun()` returns the same type it receives.

![Class diagram for match the console's distance](diagrams/class-structure.png)

### Behaviour — the runner corrects a run and undoes it

A large difference is questioned first. The place stays as raced (L2-012).

![Sequence diagram: the runner corrects a run and undoes it](diagrams/sequence-correct.png)
