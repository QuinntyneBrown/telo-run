# Render and fall back

## Overview

Devices differ in what they can draw. Telo Run uses WebGPU where it exists, WebGL2 where it does not, and a
flat simple view when neither works. A change from one to the next, even in the middle of a run, costs the
runner nothing but the picture.

Local terms:

- **renderer** — part that draws the 3D scene, on WebGPU or WebGL2
- **simple view** — flat drawing of the route with everyone on it
- **context loss** — the browser taking the graphics device away

## Description

### Building blocks

- **`CourseView`** (`run`) — hosts the 3D scene or the simple view, and owns the choice.
- **`viewChoice()`** (`domain`) — pure state machine: `webgpu`, `webgl2` or `simple`, with the reason.
- **`GraphicsProbe`** (`infrastructure`) — tries a WebGPU adapter, then a WebGL2 context, and lets each go.
- **`CourseWorld`** (`world`) — creates Three.js's `WebGPURenderer`. Its WebGL2 backend serves as the
  fallback, so both draw the same scene and materials.
- **`SimpleView`** (`components`) — SVG of the route, elevation, runner, field, ghosts and finish. It is
  built from `Course` and `RaceFrame` and loads no model.
- **`CourseMessage`** (`components`) — one sentence and "Try the course again".

Today `CourseWorld.open()` answers false when the scene cannot start. Three.js picks WebGL2 by itself where WebGPU
is missing. A lost device during a run is not handled yet.

### Choice of view

| From | Event | To |
| --- | --- | --- |
| Start | Setting "Simple view" | `simple`, no model requested |
| Start | WebGPU adapter found | `webgpu` |
| Start | No adapter, WebGL2 works | `webgl2` |
| `webgpu` | Fails to start or is lost | `webgl2` |
| `webgl2` | Lost once | `webgl2` again |
| `webgl2` | Lost twice, or fails to start | `simple` |
| Any | Course files cannot load | `simple` |
| `simple` after a failure | "Try the course again" | Start |

After a loss the simple view shows at once, and the course replaces it when it draws again. A loss is
settled within 5 seconds.

### Interfaces and data

```ts
interface RaceFrame {
  state: RunState; runningMs: number;
  raceMetres: number | null;
  you: FigureState; others: readonly FigureState[];
}
```

`RunEngine.frame(at)` gives the frame for any moment, so a scene can ask for one at each animation frame. Race events join it with
[the race moments](../../racing/build-the-race-moments/README.md).

The same frame feeds both views, so places and gaps cannot differ between them. The view choice is stored
only when the runner picks it in settings.

### Failure handling

- The run engine has no reference to a view. A view that throws is closed by `guard()` (L2-106).
- Three failures in one run stop further automatic tries. The button stays.
- `close()` disposes geometries, textures, render targets and the device, also after a loss.

### Security and privacy

The app never reads the graphics adapter's name into a log. Settings show only "WebGPU", "WebGL2" or
"Simple view".

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-065`](../../../specs/L2.md#l2-065-webgpu-with-webgl2-fallback) | [`L1-016`](../../../specs/L1.md#l1-016-course-production-loading-and-drawing) | **WebGPU with WebGL2 fallback.**<br>**AC1.** Given a browser with WebGPU, when the course opens, then it is drawn with WebGPU.<br>**AC2.** Given WebGPU is absent, fails to start or is lost, when the course opens or is running, then WebGL2 is used, the run continues, and all runners, places and metrics are the same.<br>**AC3.** Given a graphics context lost during a run, when it happens, then the metrics continue without a gap and the course returns or the simple view replaces it within 5 seconds.<br>**AC4.** Given the two renderers, when the review pictures are compared, then the same objects are present in both. |
| [`L2-066`](../../../specs/L2.md#l2-066-simple-view-without-3d) | [`L1-016`](../../../specs/L1.md#l1-016-course-production-loading-and-drawing) | **Simple view without 3D.**<br>**AC1.** Given neither renderer works, or the course files cannot be loaded, when a run is in progress, then a flat view of the route shows the runner, field, ghosts, elevation and finish, and every other feature works.<br>**AC2.** Given the simple view, when it shows because of a failure, then the app says why in one sentence and offers to try the course again.<br>**AC3.** Given settings, when the runner prefers the simple view, then it is used from the start and no course model is requested. |

## Diagrams

### Containers

The app owns the choice of view. The world module can disappear without touching the run. No other
system takes part, so this view also serves as the system context.

![C4 container view for render and fall back](diagrams/c4-container.png)

### Components

`CourseView` swaps the two views. Both read the same frame.

![C4 component view for render and fall back](diagrams/c4-component.png)

### Class structure

`viewChoice()` is a function of the current view and an event. It holds no graphics type.

![Class diagram for render and fall back](diagrams/class-structure.png)

### Behaviour — the graphics device is lost during a run

Metrics never pause. The simple view covers the change (L2-065 AC3).

![Sequence diagram: the graphics device is lost during a run](diagrams/sequence-loss.png)
