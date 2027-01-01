# Draw the place

## Overview

The course looks and feels like the chosen place at its best time of day: its light, air, water,
plants, ground, landmarks, far scenery and life. "Ten times better than ride-one" is judged by eye, so this
feature also defines the review that compares every stage with the references and with ride-one.

The scene is drawn by the `world` library with Three.js. It reads positions and draws them. It decides
nothing about the race.

Local terms:

- **stage** — state of the scene after one block of work, such as light or water
- **viewpoint** — fixed place, direction, time and seed from which review pictures are taken
- **layer** — part of the scene with its own object and quality settings

## Description

### Building blocks

- **`CourseWorld`** (`world`) — implements `CourseScene`. It builds the layers, updates them each frame and
  disposes of them.
- **`SceneLayer`** (`world`) — interface each layer implements: `load()`, `update()`, `applyTier()`,
  `dispose()`.

| Layer | What it draws | Low tier keeps |
| --- | --- | --- |
| `SunSkyLayer` | Sun at its real place, sky, clouds that agree with the sun, image light | Sky and one light |
| `AirLayer` | Haze that deepens with distance and warms toward the sun | Haze by distance |
| `WaterLayer` | Waves, sky reflection, depth colour, soft shore and foam | Colour, movement, sky reflection |
| `GroundLayer` | Path surface, edges, wear, stones and markings, blended by masks | Same maps at half size |
| `PlantLayer` | At least 5 kinds with 3 variations, instanced, moving in wind | Fewer, no far wind |
| `LandmarkLayer` | Named landmarks | Lower detail |
| `FarLayer` | Scenery to the horizon | Same |
| `LifeLayer` | At least 5 kinds of life on planned paths | Fewer at once |

- **`sunPosition()`** (`domain`) — direction of the sun from latitude, longitude, date and hour.
- **`detailFade()`** (`world`) — fades between levels of detail over 0.4 seconds with a dither pattern.
- **`lifePlan`** (course data) — kind, place, time and path of each living thing. It keeps them off the
  path and leaves no gap above 60 seconds at 10 km/h.
- **`review-shots.mjs`** (`frontend/tools/review/`) — takes pictures at fixed viewpoints, time, seed and
  tier.
- **`docs/course/review/`** — for each stage: pictures beside the reference and ride-one, scores and
  reasons.

### What stands today

Issue [003](../../../issues/003-live-runners-in-the-browser.md) built a first stretch, 1,120 m from Mosjesee to Findeln (metres 8,060 to
9,180 of the lap). `CourseWorld` shows it, and `CourseView` (`world/src/view`) holds the scene.

- **`CourseWorld({ assets, tier, still, seed })`** — `assets` is the address that the folders `place` and
  `runners` are served from, `assets/world` unless told otherwise. `hold(shot)` keeps one shot until
  `hold(null)`.
- **`placeOnStretch()`** — puts a race of any length on the stretch. The stretch repeats, with a cut of the
  camera, until the whole lap is built. The app must not call this the whole lap.
- **Layers** — `Air`, `GroundLayer`, `MeadowLayer`, `TreesLayer`, `StonesLayer`, `WaterLayer`,
  `HousesLayer`, `FarLayer` and `FinishLayer` (`world/src/place`). Ground heights live in textures, and the
  shaders and `heightAt()` read the same numbers, so grass, trees and feet stand on one ground.
- **Trees** — `grown-tree.ts` grows boughs from a seed. The near tree is built from them, and the far pictures are
  drawn from them. A tree between the lens and the followed runner fades out.
- **Credits** — the app must show the line `attribution` of `place.json`.

Birds, animals, people beside the path and a change of light during a run are not built.

### Principles of the picture

- Shadows, indirect light and exposure come from one sun. No layer has its own light.
- Exposure is fixed for the lap. Shade is reached through light, so nothing flickers.
- Textures repeat at sizes that do not divide each other, with large masks over them, so no repeat shows
  within 20 m.
- Metrics keep their contrast through a backing of their own, not by changing the scene (L2-102).

### The review

At least 8 viewpoints spread over the route are stored in `viewpoints.json`. After each stage the script
takes the pictures. A reviewer scores light, atmosphere, water, vegetation, ground, distant scenery,
landmarks, life, runners and camera from 1 to 5, for Telo Run and for ride-one, each with a reason. The
final stage needs at least 4 in each and more than ride-one in each. A category that falls short names its
next improvement, and the stage is repeated (U-02).

### Interfaces and data

```ts
interface SceneLayer {
  load(files: CourseFiles, tier: QualityTier): Promise<void>;
  update(frame: RaceFrame, camera: Camera, seconds: number): void;
  applyTier(tier: QualityTier): void;
  dispose(): void;
}
```

### Failure handling

- A layer that cannot load is left out, logged and tried once more. Ground and path are required: without
  them the simple view shows (L2-066).
- A layer that throws in `update()` is switched off for the run. The rest is drawn.

### Security and privacy

Models and textures come from the app's origin and are data, not code. Life and landmarks show no real
person or brand.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-054`](../../../specs/L2.md#l2-054-better-than-the-reference-course) | [`L1-014`](../../../specs/L1.md#l1-014-the-courses-look) | **Better than the reference course.** The brief asks for ten times better than ride-one. U-02 says how that is judged.<br>**AC1.** Given at least 8 fixed viewpoints spread along the whole route, when a build stage is completed, then a picture from each is saved beside the matching reference and a picture of ride-one's Ibiza Sunset Strip under `docs/course/review/`.<br>**AC2.** Given each stage, when it is reviewed, then light, atmosphere, water, vegetation, ground, distant scenery, landmarks, life, runners and camera are each scored from 1 to 5 for Telo Run and for ride-one, with a sentence of reason.<br>**AC3.** Given the final stage, when scores are compared, then Telo Run has at least 4 in every category and more than ride-one in every category.<br>**AC4.** Given a category that falls short, when the review is written, then it names the next improvement, and the stage is repeated.<br>**AC5.** Given the pictures, when they are taken, then a script takes them with a fixed place, time, seed and quality tier so that stages can be compared. |
| [`L2-055`](../../../specs/L2.md#l2-055-light-and-atmosphere) | [`L1-014`](../../../specs/L1.md#l1-014-the-courses-look) | **Light and atmosphere.**<br>**AC1.** Given the chosen time of day, when the scene is drawn, then the sun's direction matches its real position for that place, date and hour within 5 degrees.<br>**AC2.** Given the high tiers, when the scene is drawn, then it has shadows from the sun, indirect light, haze that deepens with distance, and a sky with clouds that agree with the sun.<br>**AC3.** Given the runner moves along the route, when light changes from open to shade, then it does so without visible flicker, and no more than 3 flashes happen in any second.<br>**AC4.** Given any light in the scene, when metrics lie over it, then their contrast still meets L2-102. |
| [`L2-056`](../../../specs/L2.md#l2-056-water) | [`L1-014`](../../../specs/L1.md#l1-014-the-courses-look) | **Water.**<br>**AC1.** Given the chosen place has water, when the scene is drawn, then it moves, reflects the sky and light, changes with depth or viewing angle, and meets the shore without a hard line.<br>**AC2.** Given the low tier, when water is drawn, then it keeps its colour, movement and reflection of the sky in a cheaper form.<br>**AC3.** Given a view across the water, when it is compared with the reference at the same place, then the review of L2-054 scores it on its own.<br>**AC4.** Given the chosen place, when its water is listed, then Leisee, Stellisee, Grindjisee, Grünsee and Mosjesee and the Findelbach are in their real places and shapes, with Mosjesee pale turquoise and the other four darker, as the references show. |
| [`L2-057`](../../../specs/L2.md#l2-057-vegetation-and-ground) | [`L1-014`](../../../specs/L1.md#l1-014-the-courses-look) | **Vegetation and ground.**<br>**AC1.** Given the reference set, when the plants in the scene are listed, then at least 5 species or types that grow along the real route are present, each with at least 3 variations, placed where the references show them.<br>**AC2.** Given the highest tier, when a view along the route is drawn, then plants near the path are dense enough that no bare ground shows where the references show cover, and they move in the wind.<br>**AC3.** Given the path, when it is seen from the runner's height, then its surface, edges, wear, stones or markings match the references, with no visible repeat within 20 m.<br>**AC4.** Given plants or scenery that change detail with distance, when the runner approaches, then the change fades over at least 0.3 seconds instead of popping.<br>**AC5.** Given the plants of the scene, when they are compared with the chosen place, then they include European larch, Swiss stone pine, common juniper, alpenrose and cobweb houseleek, and at least 3 of the meadow flowers that `docs/course/choice.md` names. |
| [`L2-058`](../../../specs/L2.md#l2-058-landmarks-distance-and-life) | [`L1-014`](../../../specs/L1.md#l1-014-the-courses-look) | **Landmarks, distance and life.**<br>**AC1.** Given the landmarks named in `docs/course/choice.md`, when the runner reaches the place each is visible from, then it can be seen in the right direction and proportion.<br>**AC2.** Given any place on the route, when the view is drawn, then there is scenery out to the horizon, with no visible edge of the world.<br>**AC3.** Given the route, when the runner runs a lap, then at least 5 kinds of life or movement that suit the place, such as birds, boats, people or swaying grass, are seen, with no more than 60 seconds between them at 10 km/h.<br>**AC4.** Given people or animals in the scene, when the runner passes, then none stands in the runner's way or passes through a runner.<br>**AC5.** Given the chosen place, when a lap is run, then the Matterhorn is the tallest thing ahead after Stellisee, the barns of Findeln stand beside the last climb, and the animals shown are ones that `docs/course/choice.md` names. |
| [`L2-113`](../../../specs/L2.md#l2-113-variety-along-the-run) | [`L1-014`](../../../specs/L1.md#l1-014-the-courses-look) | **Variety along the run.**<br>**AC1.** Given the route, when it is divided by surface, plants, land shape and openness, then any 5 km has at least 4 clearly different stretches, and none lasts longer than 1.5 km without a clear change.<br>**AC2.** Given a run at 10 km/h, when pictures are taken every 60 seconds, then a reviewer can name something new in each that was not in the one before.<br>**AC3.** Given a climb or descent of 3 % or more, when a runner is on it, then body lean, stride and the camera follow the slope, and the slope can be seen in a picture without a number.<br>**AC4.** Given a run of 20 minutes or longer, when its start and end are compared, then the light has changed visibly, and a second lap differs from the first in light and in life.<br>**AC5.** Given five races with the same settings, when their events are listed, then the order of passes and surges differs in each, while each can be repeated from its seed.<br>**AC6.** Given variety in the scene, when the run screen is compared at any two moments, then no panel or number was added to the screen for it. |

## Diagrams

### Containers

Built files reach the world module through the course cache. The review compares pictures in the
repository. No other system takes part, so this view also serves as the system context.

![C4 container view for draw the place](diagrams/c4-container.png)

### Components

`CourseWorld` owns the layers. Each one loads, updates, changes tier and is disposed in the same
way.

![C4 component view for draw the place](diagrams/c4-component.png)

### Class structure

Every layer implements one interface, so tiers and disposal are handled in one place.

![Class diagram for draw the place](diagrams/class-structure.png)

### Behaviour — a stage is reviewed

Pictures are repeatable, so two stages differ only by the work done (L2-054).

![Sequence diagram: a stage is reviewed](diagrams/sequence-stage.png)

### Behaviour — one frame of the course

A failing layer is switched off, and the others go on.

![Sequence diagram: one frame of the course](diagrams/sequence-frame.png)
