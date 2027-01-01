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
4. The plan begins at race speed, because the start is moving: everyone already runs when they cross the line (L2-046). In the
   last 400 m a finisher may add up to 10 % more.
5. A limiter holds each change within 0.3 m/s a second and each speed within 15 % of the average outside
   the last 400 m.
6. The table is scaled in time so the finish falls on the target within 2 %, and the limits are checked
   again.

The first three runners take one style each, and the rest draw one. A free run uses the even style and
adds the next 10 minutes of the table when needed.

### Interfaces and data

```ts
interface FieldRunner {
  id: string; name: string; look: RunnerLook; style: PacingStyle;
  targetSeconds: number; plan: PacePlan;
}
createField(distanceM: number, field: { size: FieldSize; level: Level }, seed: number): readonly FieldRunner[];
createPacePlan({ distanceM, targetSeconds, style, seed, limits? }): PacePlan;
interface PaceLimits { changePerSecond: number; partOfAverage: number; }    // 0.3 m/s and 0.15 unless given
```
A `PacePlan` also holds `redraws`, from 0 to 20, and `fellBack`. `domain` cannot log, so `RunSession` reads
`fellBack` and writes one `paceFallback` entry with the number of runners. Tests give tighter `limits` to reach both cases.

A half marathon at the slowest easy target takes 13,900 seconds. Eleven plans of 64-bit values take 1.2 MB
in memory. Only the seed and the plan are stored, because they rebuild every position.

The runner's own speed, pauses and place are not arguments of any of these functions. That is how the
field is kept from adapting (A-09).

### Failure handling

- A plan that breaks a limit after scaling is drawn again with the next number of the seed, up to 20 times.
- When the twentieth new draw breaks a limit too, the plan falls back to the even style. `RunSession` logs the
  fallback, and the same seed still gives the same plan.

### Security and privacy

Names are invented and carry no real person's data. The seed holds nothing about the runner.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-038`](../../../specs/L2.md#l2-038-believable-pacing) | [`L1-010`](../../../specs/L1.md#l1-010-racing-simulated-runners) | **Believable pacing.**<br>**AC1.** Given a simulated runner, when it runs a race distance, then its finish time is within 2 % of the target time drawn for it.<br>**AC2.** Given the whole field, when it is made, then at least three pacing styles are present: even, fast start that fades, and slow start that finishes strongly.<br>**AC3.** Given a simulated runner's speed, when it is sampled every second after the first 10 seconds, then it changes from second to second, by at most 0.3 m/s in a second, and stays within 15 % of its average outside the last 400 m.<br>**AC4.** Given a race of 21 km, when the first and last quarters are compared, then a runner with the fading style is slower in the last quarter.<br>**AC5.** Given the same seed, field and distance, when the race is simulated twice, then every runner's position at every second is the same. Two races with different seeds differ.<br>**AC6.** Given the runner speeds up, slows down or pauses, when the field's planned paces are compared, then they are unchanged: the field never adjusts itself to the runner (A-09). |
| [`L2-039`](../../../specs/L2.md#l2-039-telling-the-field-apart) | [`L1-010`](../../../specs/L1.md#l1-010-racing-simulated-runners) | **Telling the field apart.**<br>**AC1.** Given a field, when it is made, then each runner has a different invented name and a look of its own from L2-062, and is described as simulated in race setup, standings and results.<br>**AC2.** Given the standings, when they show, then the runner, simulated runners and ghosts are told apart by text or shape as well as colour.<br>**AC3.** Given the names, when they are chosen, then none is the name of a well-known athlete, and names come from varied cultures. |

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
