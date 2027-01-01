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
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-036`](../../../specs/L2.md#l2-036-choosing-a-run) | [`L1-010`](../../../specs/L1.md) | **Choosing a run.** |
| [`L2-037`](../../../specs/L2.md#l2-037-levels-of-the-field) | [`L1-010`](../../../specs/L1.md) | **Levels of the field.** |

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
