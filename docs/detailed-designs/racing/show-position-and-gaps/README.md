# Show position and gaps

## Overview

In a race the runner wants two facts at a glance: the place, and how far away the next runner is. This
feature works out the order and the gaps in seconds, shows the next rival, and marks
everyone on a small map of the course. The full list is one press away.

Local terms:

- **gap ahead** — time since the runner ahead passed the point where the runner is now
- **gap behind** — time since the runner passed the point where the runner behind is now
- **settled order** — order shown on the screen, which does not flicker between two close runners

## Description

### Building blocks

- **`standings()`** (`domain`) — sorts the runner, field and ghosts by distance, or by finish time once
  finished, and works out both kinds of gap.
- **`SettledOrder`** (`domain`) — keeps the shown order. Two runners within 0.5 m swap at most once in 3
  seconds.
- **`RunnerTrack`** (`domain`) — the runner's own distance at each second, used for the gap behind. It has
  the same `timeAt()` as a plan.
- **`PlaceTile`** and **`GapTile`** (`components`) — "3 of 8", and the name and seconds of the next runner ahead, or
  of the one behind when the runner leads. Pressing the gap opens the full list.
- **`Standings`** (`components`) — full list with place, name, kind, seconds, and metres or feet.
- **`CourseMap`** (`components`) — route outline with elevation profile below, drawn as SVG from the course
  data. Marks for the runner, field, ghosts and finish differ in shape.
- **`LapMarks`** (`components`) — one small mark for each lap of the race, filled as laps are completed. It
  uses no digit, so a race still shows five numbers. Its name for assistive technology is "Lap 2 of 4".
  Above 12 laps it is one bar.

### Interfaces and data

```ts
interface Standing {
  place: number; who: RacerId; name: string; kind: 'you' | 'simulated' | 'ghost';
  gapSeconds: number | null; gapMetres: number; finishedAt: number | null;
}
standings(at: number, you: RunnerTrack, others: readonly RacerPlan[]): readonly Standing[];
```

The gap to a runner ahead at distance `d` is `now − timeAt(d of the runner)`. For a runner behind it is
`now − yourTimeAt(d of that runner)`. Both read the recorded times, so a change of speed does not make a
gap jump. The list is published at most once a second.

Below 576 CSS pixels the map leaves the main screen when it does not fit, and a "Map" button opens it.
Distance left is a metric of its own.

### Failure handling

- In the lead the tile reads "Leading" and names the runner behind. With nobody else left on the course it shows no
  gap.
- A runner at the start line has no earlier time at a point, so the gap reads "—" for the first second.
- A course file that failed its check gives a straight line with the distances, and the marks still move.

### Security and privacy

Names are invented or are dates of the runner's own runs. The map uses course data from the app's origin
and loads no map tiles from others (L2-088).

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-043`](../../../specs/L2.md#l2-043-position-and-gaps) | [`L1-012`](../../../specs/L1.md#l1-012-race-experience-and-results) | **Position and gaps.**<br>**AC1.** Given a race, when the run screen shows, then the runner's place and the field size are always visible, for example "3 of 8". Simulated runners and ghosts both count.<br>**AC2.** Given runners ahead and behind, when gaps show, then the next runner ahead, or the one behind when the runner leads, is named with the gap in seconds. The full field gives every gap, also in metres or feet.<br>**AC3.** Given a gap in seconds to a runner ahead, when it is worked out, then it is the time since that runner passed the place where the runner is now. For a runner behind it is the time since the runner passed the place where they are now.<br>**AC4.** Given places change, when the standings update, then they do so within 1 second and at most once a second.<br>**AC5.** Given two runners within 0.5 m, when places are worked out, then the order does not switch back and forth more than once in 3 seconds.<br>**AC6.** Given the runner opens the full field, when it shows, then every runner is listed with place and gap, reached in one press and closed in one press, while the main metrics stay visible. |
| [`L2-044`](../../../specs/L2.md#l2-044-where-everyone-is) | [`L1-012`](../../../specs/L1.md#l1-012-race-experience-and-results) | **Where everyone is.**<br>**AC1.** Given a race or free run, when the run screen shows, then a small map or profile of the course marks the runner, the field and the finish.<br>**AC2.** Given the race distance, when the runner advances, then the distance remaining and the lap, where there is more than one, are shown.<br>**AC3.** Given a width below 576 CSS pixels, when the run screen shows, then the map is reachable in one press if it does not fit beside the main metrics. |

## Diagrams

### Containers

Places and gaps are worked out in the app from plans and the runner's own track. No other system
takes part, so this view also serves as the system context.

![C4 container view for show position and gaps](diagrams/c4-container.png)

### Components

The engine hands racers to `standings()`. Components show the settled order.

![C4 component view for show position and gaps](diagrams/c4-component.png)

### Class structure

Every racer has `distanceAt()` and `timeAt()`. The runner's own track has them too.

![Class diagram for show position and gaps](diagrams/class-structure.png)

### Behaviour — two runners change places

The order settles within a second and does not flicker (L2-043).

![Sequence diagram: two runners change places](diagrams/sequence-pass.png)
