# Choose a race

## Overview

Race setup, at `/race`, is where the runner picks how far to run, against whom and how hard. Each choice
already has a sensible value, so Start works at once. The levels are named by a 5 km time that any runner
can compare with their own.

Local terms:

- **field** — simulated runners in a race
- **level** — target 5 km time of the field: easy, steady, brisk, fast, elite, or around the runner's pace
- **spread** — difference between the fastest and slowest target of a field

## Description

### Building blocks

- **`RaceSetupPage`** (`run`, route `/race`) — distance, opponents, level, field size, ghosts, speed and
  Start.
- **`RaceSetupStore`** (`run`) — holds one `RunPlan`, starts from the last one stored and saves each change.
- **`DistancePicker`**, **`LevelPicker`**, **`FieldSizePicker`** (`components`) — groups of large radio
  buttons.
- **`checkPlan()`** (`domain`) — returns the first reason a plan cannot start, or none.
- **`levels`** (`domain`) — the five levels, `aroundMyPace()` and `scaleTime()`.
- **`fieldTargets()`** (`domain`) — target times of a field from its level time.

### Choices

| Choice | Values | First value |
| --- | --- | --- |
| Distance | Free run, one lap, 1 mile, 5 km, 10 km, half marathon, own distance of 0.5 to 42.2 km | 5 km |
| Opponents | None, simulated runners, ghosts, both | Simulated runners |
| Field size | 3, 5, 7, 11 | 7 |
| Level | Easy 45:00, steady 35:00, brisk 28:00, fast 22:00, elite 16:00, around my pace | Steady, then around my pace |

### Interfaces and data

```ts
interface RunPlan {
  distanceM: number | null;                 // null is a free run
  field: { size: 3 | 5 | 7 | 11; level: Level } | null;
  ghosts: readonly RunId[];
  speedKmh: number | null;
}
scaleTime(t1: number, d1: number, d2: number): number;   // t1 × (d2 ÷ d1) ^ 1.06
```

`aroundMyPace()` takes the best effort of the last 90 days over at least 1 km, or the latest run when
there is none, and scales it to 5 km. It is offered after one finished run of 1 km. The targets run in
even steps from 12 % faster to 12 % slower than the level's time, so the middle runner holds the level's
time exactly. Each size is odd for that reason.

In a free run the field runs at the level's 5 km pace, with no finish line and no race place.

### Failure handling

- An own distance that is not a number or outside the range marks the field, names the range and turns
  Start off with the reason beside it. What was typed stays.
- A stored plan with a ghost that was deleted opens without that ghost.
- A damaged stored plan is replaced by the ready race.

### Security and privacy

The own distance is parsed as a number with a point or comma. Nothing on this page leaves the device.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-036`](../../../specs/L2.md#l2-036-choosing-a-run) | [`L1-010`](../../../specs/L1.md#l1-010-racing-simulated-runners) | **Choosing a run.**<br>**AC1.** Given race setup, when it shows, then the runner chooses a free run, one lap of the course, 1 mile, 5 km, 10 km, a half marathon (21.0975 km) or their own distance from 0.5 to 42.2 km.<br>**AC2.** Given an own distance outside that range or not a number, when it is entered, then the field says what is accepted and start stays unavailable with the reason stated.<br>**AC3.** Given race setup, when it shows, then the runner chooses no opponents, simulated runners, ghosts, or both.<br>**AC4.** Given simulated runners, when they are chosen, then the field size is 3, 5, 7 or 11, with 7 as the default.<br>**AC5.** Given a free run, when simulated runners join it, then standings compare distance covered, no finish line is drawn and results give no race place.<br>**AC6.** Given a runner returns to race setup, when it opens, then the last choices are kept. |
| [`L2-037`](../../../specs/L2.md#l2-037-levels-of-the-field) | [`L1-010`](../../../specs/L1.md#l1-010-racing-simulated-runners) | **Levels of the field.**<br>**AC1.** Given race setup, when levels show, then there are five, each named with its typical 5 km time: easy 45:00, steady 35:00, brisk 28:00, fast 22:00 and elite 16:00.<br>**AC2.** Given at least one finished run of 1 km or more, when levels show, then a sixth, "around my pace", is offered and is the default. Before that the default is steady. Its middle runner is set from the runner's best effort of the last 90 days, or their latest run if there is none.<br>**AC3.** Given a level and a distance other than 5 km, when a target time is worked out, then it is T₂ = T₁ × (D₂ ÷ D₁)^1.06.<br>**AC4.** Given a chosen level, when the field is made, then the runners' target times spread from 12 % faster to 12 % slower than the level's time. |

## Diagrams

### Containers

Race setup reads the last plan and past runs, and hands a checked plan to the run. No other system
takes part, so this view also serves as the system context.

![C4 container view for choose a race](diagrams/c4-container.png)

### Components

The store holds one plan. Pure functions check it and turn a level into target times.

![C4 component view for choose a race](diagrams/c4-component.png)

### Class structure

A plan is plain data. The plan and a seed are enough to repeat a field.

![Class diagram for choose a race](diagrams/class-structure.png)

### Behaviour — the runner sets an own distance

A wrong distance names what is accepted. A right one starts (L2-036).

![Sequence diagram: the runner sets an own distance](diagrams/sequence-choose.png)
