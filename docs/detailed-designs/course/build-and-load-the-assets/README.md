# Build and load the assets

## Overview

Every model of the course and the runners is made by a script, so it can be rebuilt from a clean
checkout. The files are compact and are fetched only when they are needed. A runner sees the first view of
the course within seconds, and later parts arrive before they are reached.

Local terms:

- **first view** — files needed to draw the start of the course
- **section file** — one GLB file for 500 m of the course
- **asset manifest** — list of every course file with its size, hash and part

## Description

### Building blocks

- **`build.py`** (`tools/blender/`) — builds every file without a window. Planned command:
  `blender --background --python-exit-code 1 --python tools/blender/build.py -- --all`.
- **`sections.py`**, **`plants.py`**, **`landmarks.py`**, **`runner.py`** — one script for each kind of
  asset. Each holds its own seed.
- **`pack.mjs`** (`tools/blender/`) — compresses meshes with meshopt and textures with KTX2, names files by
  their hash and writes the manifest.
- **`asset-budget.check.mjs`** — fails when a size, triangle count or draw call count is above its budget.
- **`CourseAssetStore`** (`infrastructure`) — gives a file from the course cache, or fetches, checks and
  stores it.
- **`CourseLoader`** (`world`) — loads the first view, then each section ahead of the runner, and releases
  sections behind.
- **`LoadingCourse`** (`components`) — real percentage over a picture and outline of the course.

### Budgets

| Part | Transfer size |
| --- | --- |
| World module and Three.js | 0.6 MB |
| Base file: sky, far scenery, water | 2.2 MB |
| First two sections | 3.2 MB |
| Runner file, three levels, for each of eight people | 1.6 to 2.3 MB |
| **First view, limit 8 MB** | **7.4 MB** |
| **Everything, limit 30 MB** | **At most 30 MB** |

The sizes of parts are targets to work to, not measurements.

### What stands today

| Files | Made by | Size |
| --- | --- | --- |
| `frontend/projects/world/assets/runners/*.glb`, eight runners in three levels | [`tools/blender/runners/`](../../../../tools/blender/runners/) | 1.3 to 1.7 MB each |
| `frontend/projects/world/assets/place/`, the stretch and the mountains round it | [`tools/scenery/`](../../../../tools/scenery/) | 4.9 MB |

Both folders hold a `LICENCE.md` with sources. The first view loads the place and the
first of the people, about 6.5 MB with Three.js. The other seven runners arrive behind it, 11 MB more, and a runner whose file
cannot be loaded is left out. Files have no hash in their names yet, and there is no manifest.

### Loading order

1. The world module and first view begin when the runner opens race setup or first uses the speed control
   on Home. They never load with the first screen.
2. A section is requested when the runner is 700 m from it. At 20 km/h that leaves 126 seconds.
3. A section 300 m behind is released, unless the next lap begins within 700 m.
4. The remaining files come in the background for offline use
   ([work offline and update](../../quality/work-offline-and-update/README.md)).

### Interfaces and data

```ts
interface AssetManifest {
  version: string;
  files: readonly { path: string; bytes: number; sha256: string;
                    part: 'firstView' | 'section' | 'runner'; section?: number }[];
}
interface CourseFiles { get(path: string, progress?: (bytes: number) => void): Promise<ArrayBuffer>; }
```

Percentages come from bytes received over bytes listed.

### Failure handling

- A file that fails is tried 3 times, after 1, 3 and 9 seconds. A wrong hash counts as a failure, and the
  copy is removed from the cache.
- A first view that fails gives the simple view (L2-066).
- A later section that fails is drawn as far scenery and plain path, and the run goes on.
- A build that meets a wrong Blender version stops and names the version needed.

### Security and privacy

Files come from the app's origin and are checked against the hash. Decoders are the app's own files. They
use WebAssembly, which the policy allows by its own keyword (L2-089).

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-063`](../../../specs/L2.md#l2-063-repeatable-asset-builds) | [`L1-016`](../../../specs/L1.md#l1-016-course-production-loading-and-drawing) | **Repeatable asset builds.**<br>**AC1.** Given Blender 5.x and the documented command, when it is run from a clean checkout without opening Blender's window, then it builds every course and runner GLB file.<br>**AC2.** Given the same inputs, when the build is run twice, then the two results have the same mesh, material, bone and animation counts, sizes within 0.1 % and vertex positions within 1 mm.<br>**AC3.** Given a built file, when the build ends, then it is checked against the budgets of L2-064 and the build fails when one is exceeded.<br>**AC4.** Given the scripts, when they are read, then no asset depends on a change made by hand that a rebuild would lose. |
| [`L2-064`](../../../specs/L2.md#l2-064-compact-lazy-files) | [`L1-016`](../../../specs/L1.md#l1-016-course-production-loading-and-drawing) | **Compact, lazy files.**<br>**AC1.** Given the published course and runner files, when their transfer sizes are added, then what is needed for the first view is at most 8 MB and everything together at most 30 MB.<br>**AC2.** Given a runner who has not opened race setup or a run, when requests before the offline download of L2-096 are checked, then no course file, runner file or Three.js code has been requested by the first screen.<br>**AC3.** Given a 25 Mbps connection, when a run opens with nothing stored, then the first view of the course shows within 10 seconds, and later sections load before the runner reaches them at 20 km/h.<br>**AC4.** Given loading, when it takes longer than 1 second, then progress is shown with a real percentage, over a picture or outline of the course. |

## Diagrams

### Containers

Files are built from scripts, published as static files and cached by the browser. No other system
takes part, so this view also serves as the system context.

![C4 container view for build and load the assets](diagrams/c4-container.png)

### Components

The loader decides what is needed next. The store decides where it comes from.

![C4 component view for build and load the assets](diagrams/c4-component.png)

### Class structure

The manifest drives loading, checks, percentages and offline downloads.

![Class diagram for build and load the assets](diagrams/class-structure.png)

### Behaviour — the first view loads, then sections follow

Sections arrive before the runner does (L2-064).

![Sequence diagram: the first view loads, then sections follow](diagrams/sequence-load.png)
