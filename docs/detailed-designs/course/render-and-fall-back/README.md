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
  at: number; state: RunState;
  you: FigureState; others: readonly FigureState[];
  raceMetres: number | null; events: readonly RaceEvent[];
}
```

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
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-065`](../../../specs/L2.md#l2-065-webgpu-with-webgl2-fallback) | [`L1-016`](../../../specs/L1.md) | **WebGPU with WebGL2 fallback.** |
| [`L2-066`](../../../specs/L2.md#l2-066-simple-view-without-3d) | [`L1-016`](../../../specs/L1.md) | **Simple view without 3D.** |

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
