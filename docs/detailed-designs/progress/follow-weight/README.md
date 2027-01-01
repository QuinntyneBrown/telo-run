# Follow weight over time

## Overview

The runner can set a goal and see where their weight has been. The chart shows each weight, a seven-day
average that calms daily swings, and the total change. Its words are neutral. Weight is never praised or
blamed, and the app gives no medical view.

Local terms:

- **trend** — average of the weights logged in the last 7 days
- **total change** — newest weight less the first

## Description

### Building blocks

- **`WeightCard`** (`components`) — chart, trend, total change, goal and its table.
- **`weightTrend()`** (`domain`) — one value for each day that has a weight in its last 7 days. Today counts
  as the seventh.
- **`weightSummary()`** (`domain`) — total change in words and the difference to the goal.
- **`GoalForm`** (`components`) — set, change or remove a goal of 25 to 300 kg.
- **`kindWords`** (`domain`) — the constant file of every sentence about weight and performance.
- **`HideWeight`** (`run`) — setting that removes weight, goal and change from Home, progress and results.
- **`kind-words.check`** — part of the copy review. A list of words that blame, urge or claim medical
  knowledge is searched in the browser test.

### Text

| Case | Text |
| --- | --- |
| Lower than the first | "3.2 kg less since 4 January" |
| Higher | "1.1 kg more since 4 January" |
| The same | "The same as on 4 January" |
| Goal set | "4.0 kg to your goal" |
| Goal reached or passed | "You are at your goal" |
| One weight | "Add another weight to see your trend" |
| None | "Add a weight to start your chart" |
| Gap in the log | Nothing is said. The line has a gap |

Both directions use one colour and no arrow or face. The goal is a line on the chart and sets no date or
weekly rate.

### Interfaces and data

```ts
interface WeightSummary { changeKg: number | null; since: LocalDate | null; toGoalKg: number | null; }
weightTrend(log: readonly WeightEntry[]): readonly { date: LocalDate; kg: number }[];
```

All sums use stored kilograms and are rounded only for display, so 80.0, 79.0 and 78.0 give exactly 79.0.

### Failure handling

- With fewer than two weights the chart explains what will appear.
- A goal outside the range names it at the field.
- A chart that fails to draw leaves its table and sentence.

### Security and privacy

"Hide weight" also hides it from the calorie explanation. Calories still use it. The setting changes the
screen and not the export, and says so.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-076`](../../../specs/L2.md#l2-076-goal-trend-and-total-change) | [`L1-018`](../../../specs/L1.md) | **Goal, trend and total change.** |
| [`L2-077`](../../../specs/L2.md#l2-077-kind-words-no-medical-claims) | [`L1-018`](../../../specs/L1.md) | **Kind words, no medical claims.** |

## Diagrams

### Containers

Everything shown is worked out from the log on the device. No other system takes part, so this view
also serves as the system context.

![C4 container view for follow weight over time](diagrams/c4-container.png)

### Components

Pure functions give numbers and sentences. The card shows them.

![C4 component view for follow weight over time](diagrams/c4-component.png)

### Class structure

The card's view has sentences, not colours or judgements.

![Class diagram for follow weight over time](diagrams/class-structure.png)

### Behaviour — the runner opens progress

Hidden weight is never worked out for the screen (L2-077 AC4).

![Sequence diagram: the runner opens progress](diagrams/sequence-show.png)
