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
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-076`](../../../specs/L2.md#l2-076-goal-trend-and-total-change) | [`L1-018`](../../../specs/L1.md#l1-018-height-weight-and-weight-loss) | **Goal, trend and total change.**<br>**AC1.** Given progress, when the runner sets a goal weight from 25 to 300 kg, then it shows as a line on the chart with the difference still to go. The goal can be changed or removed.<br>**AC2.** Given two or more weights, when the total change shows, then it is the newest minus the first, with its sign in words, for example "3.2 kg less since 4 January".<br>**AC3.** Given weights over time, when the trend shows, then each day's trend is the average of the weights of the last 7 days, and is labelled as such.<br>**AC4.** Given weights 80.0, 79.0 and 78.0 kg on days 1, 4 and 7, when day 7 shows, then the trend is 79.0 kg and the total change is 2.0 kg less.<br>**AC5.** Given one weight or none, when the chart shows, then it explains what will appear instead of drawing a trend. |
| [`L2-077`](../../../specs/L2.md#l2-077-kind-words-no-medical-claims) | [`L1-018`](../../../specs/L1.md#l1-018-height-weight-and-weight-loss) | **Kind words, no medical claims.**<br>**AC1.** Given weight or performance goes up, down or stays, when it is described, then the words are neutral and no colour or symbol marks a change as bad.<br>**AC2.** Given any text in the app, when it is reviewed, then it makes no claim about health, diagnosis, treatment or safe weight, and shows no body mass index or heart rate zone presented as medical advice.<br>**AC3.** Given a goal weight or a gap in the log, when it shows, then the app neither urges a speed of weight loss nor scolds for days missed.<br>**AC4.** Given settings, when the runner hides weight, then no weight, goal or change shows on Home, progress or results until they show it again. |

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
