# Move the camera

## Overview

The camera decides how the race feels. It follows the runner smoothly, keeps the path ahead in view, and
composes a special view at the start, the final stretch and the finish. The runner can change to a view
from their own eyes or a wide one at any time. With reduced motion it only follows.

Local terms:

- **view** — follow, eyes or wide
- **composed view** — short camera movement for a moment of the race
- **clearance** — smallest distance between the camera and anything solid

## Description

### Building blocks

- **`CameraRig`** (`world`) — owns the camera. It asks the current view for a wish and moves toward it
  with a critically damped spring, so it never overshoots.
- **`cameraWish()`** (`world`) — pure function from the runner's place, the path ahead and the view to a
  position and a target. It is tested without a scene.
- **`CameraClearance`** (`world`) — keeps the wish at least 0.5 m above ground and away from scenery and
  runners. It uses simple shapes from the course file, not the drawn meshes.
- **`ComposedViews`** (`world`) — timed movements for `start`, `finalStretch` and `finish`, each returning
  to the chosen view within 6 seconds.
- **`ViewButtons`** (`components`) — "Follow", "Eyes" and "Wide", one press each. The choice is stored.
- **`MotionPolicy`** (`api`) — says whether motion is reduced
  ([include every runner](../../quality/include-every-runner/README.md)).

| View | Place | Looks at |
| --- | --- | --- |
| Follow | 4.5 m behind, 2.2 m up | 6 m ahead of the runner |
| Eyes | 1.6 m up at the runner, whose figure is hidden | 12 m ahead |
| Wide | 9 m behind, 4 m up and to the side with more room | 4 m ahead |

### The director

**`Director`** and `shotWish()` (`world/src/camera`) are pure and need no scene. `Director` goes from the race and the time in the current shot to the next shot. It
is used until the runner holds a view, and again when they let go. The figures come from
[the camera study](../../../design-rounds/runner-and-cameras/README.md).

| Shot | Place | Looks at | Lens | Used for |
| --- | --- | --- | --- | --- |
| Chase | 3.1 m behind, 0.75 m to the side, 1.2 m up | 5 m ahead | 27 mm | Home shot, at least half the run |
| Side | 4.9 m to the side, 1 m up, moving along | The runner's hips | 42 mm | Steady running, overtakes |
| Front | 4.7 m ahead, 0.85 m to the side, 0.8 m up | The runner's chest | 38 mm | Rivals behind |
| Duel | 2.4 m behind you on the rival's side, 1.5 m up, so you stand near on one side and the rival beyond on the other | Between the two | 27 mm | A rival within 3 seconds |
| Ground | 1.9 m behind, 0.2 m up | 2.5 m ahead | 20 mm | Surges and sprints |
| Sky | 9.5 m behind, 9.5 m to the open side, 7.8 m up | 8.5 m ahead | 30 mm | Climbs and long views |
| Finish | 10.8 m ahead, 1.1 m up | The runner's chest | 68 mm | The last 400 m |

- The next shot is chosen by event first, then by the least recently used. A shot that would be blocked is skipped.
- `clearWish()` steps the camera aside when a runner comes between the lens and the followed runner.
- `CourseWorld` stands the finish gate where the race ends, when that is within 160 m.
- It cuts between shots on opposite sides and glides between near ones. It never cuts within 6 seconds.
- Lens lengths are for a 36 mm wide picture. On a tall phone the camera moves back to keep the same framing.
- Blur comes from the movement of the scene against the followed runner. It is the first effect the lower tiers drop.

### Interfaces and data

```ts
type CameraView = 'follow' | 'eyes' | 'wide';
interface CameraWish { position: Vec3; target: Vec3; fieldOfView: number; }
cameraWish(place: CoursePlace, ahead: CoursePlace, view: CameraView): CameraWish;
```

Under reduced motion `ComposedViews` returns nothing, the spring is replaced by a steady follow along the
path, and there is no bob, shake or zoom (L2-104). Field of view never changes within a shot.

### Failure handling

- With no clear place behind the runner, the camera rises and moves closer instead of passing through.
- A composed view that finds no clearance is skipped.
- After a hidden tab the camera is placed at the wish at once, so it does not race over the course.

### Security and privacy

The camera only reads positions. No device camera is used, and the Permissions Policy denies it.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-059`](../../../specs/L2.md#l2-059-cinematic-camera) | [`L1-014`](../../../specs/L1.md#l1-014-the-courses-look) | **Cinematic camera.**<br>**AC1.** Given a run, when the camera follows the runner, then it moves smoothly, never enters the ground, scenery or a runner, and keeps the runner and the path ahead in view.<br>**AC2.** Given a run, when the runner changes the view, then at least three are offered in one press each: follow, close to the runner's own eyes, and wide.<br>**AC3.** Given the race start, final stretch and finish, when they happen, then the camera moves to a composed view and returns within 6 seconds, without hiding the metrics.<br>**AC4.** Given reduced motion, when the scene is drawn, then L2-104 applies to the camera.<br>**AC5.** Given a run with no shot held, when a rival is within 3 seconds, a climb or long view begins, or the last 400 m starts, then the camera changes to the shot made for it: Duel, Sky or Finish. Otherwise it shares the time between Chase, Side, Front and Ground, holds each for 6 to 20 seconds, and spends at least half the run in Chase.<br>**AC6.** Given any shot, when it is drawn, then the followed runner is not hidden by another runner or scenery for more than 0.5 seconds, head and feet are in the picture except in Front and Duel, and no number covers a runner's body.<br>**AC7.** Given Side, Front or Ground at running speed, when it is drawn on the high tier, then something near the lens passes through the picture, what moves past is blurred, and the followed runner stays sharp. |

## Diagrams

### Containers

The app sends the chosen view and the moments. The world module moves the camera. No other system
takes part, so this view also serves as the system context.

![C4 container view for move the camera](diagrams/c4-container.png)

### Components

Rules for where the camera wants to be are pure. The rig handles smoothness and clearance.

![C4 component view for move the camera](diagrams/c4-component.png)

### Class structure

`CameraRig` combines a wish, a composed view and a clearance.

![Class diagram for move the camera](diagrams/class-structure.png)

### Behaviour — the finish gets a composed view

The view returns within 6 seconds. Reduced motion skips it (L2-059 AC3, AC4).

![Sequence diagram: the finish gets a composed view](diagrams/sequence-moment.png)
