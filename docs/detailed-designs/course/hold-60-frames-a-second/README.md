# Hold 60 frames a second

## Overview

Smooth movement matters more than any single effect. The course has four quality tiers, and an automatic
choice that steps down quickly when frames are late and up slowly when there is time to spare.

The target device is a mid-range tablet that is not available to the build (U-09). A build computer that
reaches a multiple of the target is evidence, not proof. The tablet itself is a hardware check.

Local terms:

- **tier** — low, medium, high or ultra
- **frame budget** — 16.7 ms for each frame at 60 frames a second
- **on time** — frame that took at most 20 ms

## Description

### Building blocks

- **`tiers`** (`domain`) — settings of each tier in one table.
- **`TierGovernor`** (`domain`) — reads frame times and says when to step. It holds the rules below.
- **`FrameLoop`** (`world`) — asks for frames, measures them, stops while the page is hidden and hands
  times to the governor.
- **`CourseWorld.applyTier()`** — passes a tier to each layer. New buffers are made before the old ones
  are released, over more than one frame, so no blank frame shows.
- **`frame-counts.check.mjs`** — reads triangles and draw calls each 10 m of the route in each tier.
- **`frame-rate.check.mjs`** — draws a 10-minute race at 1920 by 1200 without a frame limit.

### Tiers

| Setting | Low | Medium | High | Ultra |
| --- | --- | --- | --- | --- |
| Most triangles in a frame | 250,000 | 600,000 | 1,000,000 | 1,500,000 |
| Most draw calls in a frame | 150 | 220 | 300 | 400 |
| Resolution scale, at most | 1.0 | 1.25 | 1.5 | 2.0 |
| Shadows | Blob under figures | One map, 1024 | Three maps, 2048 | Three maps, 4096 |
| Indirect light | Baked | Baked | Baked and screen space | Baked and screen space |
| Plants near the path | 40 % | 70 % | 100 % | 100 % and wider |

Low and ultra limits come from L2-067. The two between are proposals.

`TIER_FACTS` (`world/src/view/tiers.ts`) holds what the scene uses today. Low keeps one real shadow map, sharp
to 20 m, and has no blur, bloom or multisampling. Medium has two maps, high and ultra three. The governor is not
built: `CourseWorld` takes a fixed tier, and `CourseView.scale(share)` draws fewer pixels.

### Governor rules

- Automatic starts at medium. The first 2 seconds after a start or a change do not count.
- When fewer than 95 % of the frames in 3 seconds are on time, it steps down one tier, within 2 seconds.
- When 30 seconds pass with 99 % of frames under 12 ms, it steps up. After a step down it steps up at most
  once more in that run.
- A tier chosen in settings is never changed by the governor. Below low, it offers the simple view.

### Interfaces and data

```ts
class TierGovernor {
  constructor(start: QualityTier, automatic: boolean);
  frame(ms: number, at: number): QualityTier | null;    // a new tier, or null
}
```

The last automatic tier is kept in settings, so the next run starts there.

### Failure handling

- A tier that fails to apply returns to the last one that worked, and the governor stops stepping up.
- Out of memory counts as a context loss ([render and fall back](../render-and-fall-back/README.md)).

### Security and privacy

Frame times stay in memory. They are not logged or sent.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-067`](../../../specs/L2.md#l2-067-60-fps-with-quality-tiers) | [`L1-016`](../../../specs/L1.md#l1-016-course-production-loading-and-drawing) | **60 fps with quality tiers.**<br>**AC1.** Given the course, when quality is set, then there are four tiers, low, medium, high and ultra, and automatic, which is the default.<br>**AC2.** Given the reference tablet of A-12 and automatic quality, when a race with a field of 11 runs for 10 minutes, then the average is at least 60 frames a second, 95 % of frames take at most 20 ms and none takes more than 100 ms. This is measured by the owner.<br>**AC3.** Given the build computer, when the same race is drawn at 1920 by 1200 without a frame limit, then the low tier reaches at least 240 frames a second and the high tier at least 120.<br>**AC4.** Given any place on the route, when a frame is counted, then it has at most 250,000 triangles and 150 draw calls in the low tier, and 1,500,000 triangles and 400 draw calls in ultra.<br>**AC5.** Given automatic quality, when fewer than 95 % of the frames in 3 seconds meet the target, then it steps down one tier within 2 seconds. It steps up only after 30 seconds with time to spare and, after a step down, at most once more in that run.<br>**AC6.** Given a tier change, when it happens, then no blank frame shows and no frame takes longer than 100 ms.<br>**AC7.** Given a hidden tab, when time passes, then no frame is drawn and quality does not change. |

## Diagrams

### Containers

Rules decide in the app. The world module measures and applies. No other system takes part, so this
view also serves as the system context.

![C4 container view for hold 60 frames a second](diagrams/c4-container.png)

### Components

The governor is a pure class fed with frame times.

![C4 component view for hold 60 frames a second](diagrams/c4-component.png)

### Class structure

The governor returns a tier or nothing. It never touches the scene.

![Class diagram for hold 60 frames a second](diagrams/class-structure.png)

### Behaviour — late frames step the tier down

A new tier is ready before the old one leaves (L2-067 AC5, AC6).

![Sequence diagram: late frames step the tier down](diagrams/sequence-step.png)
