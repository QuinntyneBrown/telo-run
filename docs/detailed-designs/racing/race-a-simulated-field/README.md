# Race a simulated field

## Overview

The runner races people who do not exist, and their running is built to be believable. Each simulated runner
has a target time, a pacing style and small changes of pace, all fixed before the start. Nobody speeds up
because the runner does: a place won is a place earned.

Local terms:

- **pace plan** — distance of one simulated runner at each second of a race
- **pacing style** — even, fading or finishing strongly
- **seed** — number from which every random choice of a race follows

## Description

### Building blocks

- **`createField()`** (`domain`) — from a plan, course length and seed, returns the field: name, look,
  target, style and pace plan for each runner.
- **`PacePlan`** (`domain`) — `distanceAt(seconds)` and `timeAt(distance)`, over a table of one value a
  second with straight lines between.
- **`createPacePlan()`** (`domain`) — builds the table. See below.
- **`SeededRandom`** (`domain`) — small repeatable generator. `Math.random()` is a lint error in `domain`.
- **`fieldNames`** (`domain`) — 60 invented names from many cultures, reviewed against a list of
  well-known athletes.
- **`RunnerLook`** (`domain`) — body, skin tone, hair and kit, shared with
  [animate the runners](../../course/animate-the-runners/README.md).
- **`Standings`** (`components`) — labels each row "You", "Simulated" or "Ghost" and gives each a shape.

### How a pace plan is made

1. Average speed `v` is the race distance divided by the target time.
2. A style curve over the race multiplies it: even ±1 %, fading from +5 % to −6 %, strong finish from −4 %
   to +5 %.
3. Three slow waves with seeded lengths of 20 to 180 seconds add up to ±3 %. A small seeded step each
   second adds up to ±0.5 %.
4. The first 10 seconds rise from standing. In the last 400 m a finisher may add up to 10 % more.
5. A limiter holds each change within 0.3 m/s a second and each speed within 15 % of the average outside
   the last 400 m.
6. The table is scaled in time so the finish falls on the target within 2 %, and the limits are checked
   again.

The first three runners take one style each, and the rest draw one. A free run uses the even style and
adds the next 10 minutes of the table when needed.

### Interfaces and data

```ts
interface FieldRunner {
  id: number; name: string; look: RunnerLook; style: PacingStyle;
  targetSeconds: number; plan: PacePlan;
}
createField(plan: RunPlan, seed: number): readonly FieldRunner[];
```

A half marathon at the slowest easy target takes 13,900 seconds. Eleven plans of 64-bit values take 1.2 MB
in memory. Only the seed and the plan are stored, because they rebuild every position.

The runner's own speed, pauses and place are not arguments of any of these functions. That is how the
field is kept from adapting (A-09).

### Failure handling

A plan that breaks a limit after scaling is drawn again with the next number of the seed, up to 20 times,
then falls back to the even style. The fallback is logged and still repeatable.

### Security and privacy

Names are invented and carry no real person's data. The seed holds nothing about the runner.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-038`](../../../specs/L2.md#l2-038-believable-pacing) | [`L1-010`](../../../specs/L1.md) | **Believable pacing.** |
| [`L2-039`](../../../specs/L2.md#l2-039-telling-the-field-apart) | [`L1-010`](../../../specs/L1.md) | **Telling the field apart.** |

## Diagrams

### Containers

The field is worked out once in the app, then read by the screen and the scene. No other system
takes part, so this view also serves as the system context.

![C4 container view for race a simulated field](diagrams/c4-container.png)

### Components

All chance comes from one seeded generator. The engine reads plans and never changes them.

![C4 component view for race a simulated field](diagrams/c4-component.png)

### Class structure

A field runner owns its plan. The run engine reads it by time.

![Class diagram for race a simulated field](diagrams/class-structure.png)

### Behaviour — a race creates its field

The same seed gives the same race. The runner's speed is never an input (L2-038).

![Sequence diagram: a race creates its field](diagrams/sequence-field.png)
