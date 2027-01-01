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
| Runner file, two levels | 1.4 MB |
| **First view, limit 8 MB** | **7.4 MB** |
| **Everything, limit 30 MB** | **At most 30 MB** |

The sizes of parts are targets to work to, not measurements.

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
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-063`](../../../specs/L2.md#l2-063-repeatable-asset-builds) | [`L1-016`](../../../specs/L1.md) | **Repeatable asset builds.** |
| [`L2-064`](../../../specs/L2.md#l2-064-compact-lazy-files) | [`L1-016`](../../../specs/L1.md) | **Compact, lazy files.** |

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
