# Build the course data

## Overview

One small file tells the rest of the app what the course is: where the path goes, how high it is, how long
a lap is and what each part is called. It is made from real map and elevation data by a script, so it can
be made again and compared with its sources.

Local terms:

- **course file** — `course.json`, the data every part of the app reads
- **lap** — one pass of the closed route
- **course gradient** — steepness of the path in the scene, which is not the belt's incline

## Description

### Building blocks

- **`build-course-data.mjs`** (`tools/course/`) — reads saved inputs, never the network. It projects,
  samples each 4 m, smooths the heights, closes the lap and writes the file.
- **`tools/course/inputs/`** — route and height extracts as fetched, with address and date.
- **`docs/course/data.md`** — sources, licences, date, script and smoothing method.
- **`course.schema.json`** and **`checkCourse()`** (`domain`) — the schema and the check the app runs
  before it uses a file.
- **`CoursePosition`** (`domain`) — turns a runner's distance into lap, place, height, direction and
  gradient.
- **`CourseRepository`** (`api`, `infrastructure`) — loads and checks the file. A failure is a value.
- **`Attribution`** (`components`) — the map data line, one press from the map and the course.

### Interfaces and data

```ts
interface Course {
  version: 1; id: string; name: string; country: string;
  lapMetres: number; climbMetres: number;
  points: readonly { d: number; x: number; y: number; z: number }[];   // metres, d from 0 to lapMetres
  sections: readonly { from: number; to: number; name: string; file: string }[];
  attribution: string;
}
positionAt(course: Course, distanceM: number): CoursePlace;   // lap, x, y, z, heading, gradient
```

`x` and `y` are metres east and north of the start. The last point meets the first, so a lap line has no
jump in place, height or heading. `positionAt()` finds the point by binary search and reads between points
by a straight line. Gradient is taken over 20 m.

Likely sources are OpenStreetMap for the route (ODbL) and an open elevation model. The final sources are
`<TO SUPPLY>` with the place (U-03).

### Failure handling

- **The check fails.** `loadCourse()` returns `damaged`. The run uses the simple view with a straight line
  of the race's length, and one message says the course did not load (L2-066).
- **A height gap in the source** is filled from its neighbours up to 50 m, and the script fails beyond that.
- **The route does not close within 10 m.** The script fails and names the distance.

### Security and privacy

The file is untrusted until checked, although it comes from the app's origin: a cache can be damaged.
Text from it is shown as plain text.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-052`](../../../specs/L2.md#l2-052-real-route-and-elevation) | [`L1-013`](../../../specs/L1.md) | **Real route and elevation.** |
| [`L2-053`](../../../specs/L2.md#l2-053-course-data-and-laps) | [`L1-013`](../../../specs/L1.md) | **Course data and laps.** |

## Diagrams

### System context

The runner runs along a real route in Telo Run. Telo Run derives the route and heights from the map
and elevation data.

![C4 system context for build the course data](diagrams/c4-context.png)

### Containers

A script turns saved map extracts into one file. The app checks it before use.

![C4 container view for build the course data](diagrams/c4-container.png)

### Components

The build side and the app share the schema.

![C4 component view for build the course data](diagrams/c4-component.png)

### Class structure

`CoursePlace` is what every reader needs at a distance.

![Class diagram for build the course data](diagrams/class-structure.png)

### Behaviour — a run loads the course

A damaged file never stops the run (L2-053 AC5).

![Sequence diagram: a run loads the course](diagrams/sequence-load.png)
