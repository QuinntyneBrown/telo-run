# Simulate a band

## Overview

The real band is not available during the build, and many runners have none. The simulated band stands
in for it. It connects through the same steps, sends heart rate, steps and calories that follow the
runner's effort, and can fail in the ways a real band fails. It is part of the published app, so anyone
can try the product.

Honesty is the other half of the feature. Every value the simulated band produces is labelled
"Simulated" wherever it appears, for as long as the run is stored.

Local terms:

- **effort** — oxygen cost worked out from the hand-set speed and incline with the ACSM equations
- **test controls** — commands that make the simulated band drop out, lose contact or run low
- **mark** — stored fact that a reading came from the simulated band

## Description

### Building blocks

- **`SimulatedBand`** (`infrastructure`) — second implementation of `Band`. It walks through
  `connecting` for 1 second, then streams once a second from `MonotonicClock`.
- **`HeartRateModel`** (`domain`) — moves heart rate towards a target set by the effort.
- **`StepModel`** (`domain`) — adds steps from the cadence of the speed, and calories from the effort.
- **`EffortSource`** (`api`) — gives the simulated band the current speed and incline. `RunSession`
  provides it, so the band never reads the run screen.
- **`SimulatedBandControls`** (`infrastructure`) — `dropOut()`, `reconnect()`, `loseContact()`,
  `regainContact()` and `battery(percent)`. The `e2e` build exposes it. The published app does not.
- **`SourceLabel`** (`components`) — shows the word "Simulated" beside a value.

### The model

With oxygen cost `x` above rest, in ml/kg/min from [estimate
calories](../../metrics/estimate-calories/README.md), the target is `62 + 133 × (1 − e^(−x ÷ 45))` bpm.
Heart rate closes the gap with a time constant of 45 seconds when rising and 75 seconds when falling, and
never rises faster than 3 bpm a second. At 10 km/h `x` is 33.3, the target 131 bpm and the value after
3 minutes about 130 bpm. The target always grows with effort, so a harder effort always reads higher.

Steps rise by the cadence of the speed, held between 140 and 200 a minute while running. The battery
starts at 80 % and loses 1 % every 10 minutes. These figures are design choices, not physiology.

### Interfaces and data

A stored run keeps a mark with each point's heart rate, and with each stretch of band steps and
calories. Values are `0` none, `1` measured and `2` simulated. Export writes them as words. Speed,
distance and time are not marked, because the runner entered the speed (L2-025).

### Failure handling

A dropped simulated band goes through the same reconnector as a real one
([recover a dropped band](../recover-a-dropped-band/README.md)). Lost contact stops the values and keeps the
connection. Steps and calories never fall after a reconnection.

### Security and privacy

The simulated band contacts nothing. It is offered under "Try the app without a band", apart from the
real one, and is never chosen without the runner's press.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-024`](../../../specs/L2.md#l2-024-simulated-band) | [`L1-006`](../../../specs/L1.md) | **Simulated band.** |
| [`L2-025`](../../../specs/L2.md#l2-025-simulated-data-is-labelled) | [`L1-006`](../../../specs/L1.md) | **Simulated data is labelled.** |

## Diagrams

### Containers

The simulated band runs inside the app and takes the effort from the run in progress. No other
system takes part, so this view also serves as the system context.

![C4 container view for simulate a band](diagrams/c4-container.png)

### Components

`SimulatedBand` is one of two implementations of `Band`. Its models are pure functions of effort and
time.

![C4 component view for simulate a band](diagrams/c4-component.png)

### Class structure

The models take effort and elapsed seconds. Nothing in them reads a clock.

![Class diagram for simulate a band](diagrams/class-structure.png)

### Behaviour — the simulated band follows the runner's effort

Each second the models move one step and the reading is marked simulated (L2-024, L2-025).

![Sequence diagram: the simulated band follows the runner's effort](diagrams/sequence-stream.png)
