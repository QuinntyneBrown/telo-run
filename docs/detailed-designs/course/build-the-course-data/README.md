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
- **`fetch-route.py`**, **`fetch-terrain.py`** and **`make-scene-data.py`** (`tools/course/`) — fetch the inputs and the
  terrain grids. They are run by hand, and the grids stay out of the repository.
- **`course-data.check.mjs`** (`tools/course/`) — compares the file, its inputs and its document. `npm run test:course`
  runs it, with bad examples.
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

The route comes from OpenStreetMap (ODbL) and the heights from swissALTI3D (swisstopo). [data.md](../../../course/data.md)
gives every source, licence and date.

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
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-052`](../../../specs/L2.md#l2-052-real-route-and-elevation) | [`L1-013`](../../../specs/L1.md#l1-013-the-course-and-its-evidence) | **Real route and elevation.**<br>**AC1.** Given the course data, when `docs/course/data.md` is read, then it names the map and elevation sources, their licences, the date they were fetched and the script that turns them into the course file.<br>**AC2.** Given the built route, when it is compared with the source route, then every point is within 10 m of it and the length differs by at most 1 %.<br>**AC3.** Given the built elevation, when it is compared with the source elevation every 50 m, then it is within 5 m, and smoothing is described in the document.<br>**AC4.** Given the script and its saved inputs, when it is run twice, then the course file is identical.<br>**AC5.** Given map data that requires attribution, when the course or map shows in the app, then the attribution is one press away at most. |
| [`L2-053`](../../../specs/L2.md#l2-053-course-data-and-laps) | [`L1-013`](../../../specs/L1.md#l1-013-the-course-and-its-evidence) | **Course data and laps.**<br>**AC1.** Given the course file, when it is checked against its schema, then it has a version, name, route points with distance and elevation, total distance, climb, and lap definition, and distances rise from 0 to the total.<br>**AC2.** Given a runner's distance, when the place on the course is worked out, then it is distance modulo the lap length and moves without a jump at the lap line.<br>**AC3.** Given a run longer than one lap, when a lap is completed, then the lap count rises by one and the scene continues without a break or reload.<br>**AC4.** Given the runner's gradient and elevation gained on the course, when they show, then they come from the course file and are labelled as the course's.<br>**AC5.** Given a course file that fails its check, when a run starts, then the run works on the simple view of L2-066 and the app says the course did not load. |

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
