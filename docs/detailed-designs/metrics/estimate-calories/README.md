# Estimate calories

## Overview

No device here measures energy. Telo Run estimates it from published equations and says so wherever the
number appears. With speed, incline and weight it uses the equations of the American College of Sports
Medicine (ACSM). With a real heart rate, age and sex it uses those of Keytel and others (2005).

Local terms:

- **VO₂** — oxygen use in millilitres for each kilogram of body weight each minute
- **method** — `acsm` or `heartRate`, the equation in use at a moment
- **gross calories** — energy including what the body uses at rest

## Description

### Building blocks

- **`oxygenCost()`** (`domain`) — ACSM equations with a blend between walking and running.
- **`acsmRate()`** (`domain`) — kcal a minute from oxygen cost and weight.
- **`heartRateRate()`** (`domain`) — kcal a minute from heart rate, weight, age and sex, never below 0.
- **`calorieMethod()`** (`domain`) — picks the method for one moment.
- **`CalorieCounter`** (`domain`) — adds the rate over time inside `RunEngine`. Its total never falls.
- **`CalorieExplanation`** (`components`) — formula in use, inputs, sources and limits.
- **`docs/calories.md`** — equations, units, blend, limits, references and worked examples.

### Rules

With S in metres a minute and G as a fraction:

| Speed | VO₂ |
| --- | --- |
| Up to 6 km/h | `0.1 S + 1.8 S G + 3.5` |
| From 8 km/h | `0.2 S + 0.9 S G + 3.5` |
| Between | Straight line between the two values, by speed |

`kcal a minute = VO₂ × weight ÷ 1000 × 5`. The heart rate method applies only when the heart rate is
live, measured and at least 90 bpm, and weight, birth year and sex are all stored. Age is the year of the
run less the birth year. G is the hand-set incline, never the course's gradient. Speed 0 and a hold add
nothing.

| Case | Shown |
| --- | --- |
| No weight | "—" and "Add your weight" |
| Anywhere else | Whole number with "estimated" |
| Reported by the band | On its own line, "Band calories", never added |

### Interfaces and data

```ts
interface Body { kg: number; birthYear: number | null; sex: 'female' | 'male' | null; }
interface CalorieInput { speedKmh: number; inclinePercent: number; heartRate: HeartRateView; }
class CalorieCounter { add(input: CalorieInput, ms: number): void; readonly kcal: number | null; }
```

The weight is the newest one on or before the day of the run (L2-075). The run stores the body values
and the method of each stretch, so a later change of profile never changes an old result.

### Failure handling

- A missing input falls back to ACSM without a message during the run.
- A heart rate that goes stale changes the method from that moment. Calories already counted stay.
- A weight added during a run applies to later runs. The current one still reads "—".

### Security and privacy

Body values stay in the domain functions and the stored run. The explanation names inputs by name and
shows their values only on the screen. The text makes no claim about weight loss (L2-077).

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-029`](../../../specs/L2.md#l2-029-calories-from-speed-incline-and-weight) | [`L1-008`](../../../specs/L1.md) | **Calories from speed, incline and weight.** The estimate uses the ACSM metabolic equations, with S in metres a minute and G as a fraction. Walking: VO₂ = 0.1 S + 1.8 S G + 3.5. Running: VO₂ = 0.2 S + 0.9 S G + 3.5. Then kcal a minute = VO₂ × weight in kg ÷ 1000 × 5. |
| [`L2-030`](../../../specs/L2.md#l2-030-calories-from-a-real-heart-rate) | [`L1-008`](../../../specs/L1.md) | **Calories from a real heart rate.** With a real heart rate, the estimate uses the equations of Keytel and others (2005), which need age and sex as well as weight. H is bpm, W is kg and A is years. Male: (−55.0969 + 0.6309 H + 0.1988 W + 0.2017 A) ÷ 4.184. Female: (−20.4022 + 0.4472 H − 0.1263 W + 0.074 A) ÷ 4.184. U-07 applies. |
| [`L2-031`](../../../specs/L2.md#l2-031-calories-shown-as-an-estimate) | [`L1-008`](../../../specs/L1.md) | **Calories shown as an estimate.** |

## Diagrams

### Containers

The estimate is arithmetic inside the app. The document in the repository shows the same examples as
the tests. No other system takes part, so this view also serves as the system context.

![C4 container view for estimate calories](diagrams/c4-container.png)

### Components

`RunEngine` feeds the counter for each speed segment. The method is chosen again whenever an input
changes.

![C4 component view for estimate calories](diagrams/c4-component.png)

### Class structure

The counter owns the total. The equations are functions without state.

![Class diagram for estimate calories](diagrams/class-structure.png)

### Behaviour — the method changes during a run

A lost heart rate returns the estimate to ACSM, and the total never falls (L2-030 AC4).

![Sequence diagram: the method changes during a run](diagrams/sequence-method.png)
