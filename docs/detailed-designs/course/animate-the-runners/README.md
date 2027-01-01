# Animate the runners

## Overview

The runner, the field and the ghosts are human figures that walk, jog, run and sprint. They use the
approach of ride-one's rider ([ADR
0045](https://github.com/QuinntyneBrown/ride-one/blob/main/docs/adr/0045-the-courses-rider-built-in-blender.md)):
one connected skinned mesh built by a Blender script, with animation baked into the file and played from
cadence. New here are four gaits, feet that stay on the ground, and a field in which nobody looks alike.

Local terms:

- **gait** — walking, jogging, running or sprinting
- **cadence** — steps a minute
- **contact** — part of a stride when a foot is on the ground
- **foot lock** — correction that holds a foot at its contact point

## Description

### Building blocks

Build side, in `tools/blender/`:

- **`runner.py`** — builds the cage from head to ankles, subdivides it, adds hair, shoes and kit with
  thickness, paints vertex colours, rigs 22 bones, and bakes 5 actions: `idle`, `walk`, `jog`, `run`,
  `sprint`. It exports two levels of detail on one armature.
- **`runner_checks.py`** — fails the build for a hole, a loose part, more than 4 weights, weights that do
  not add up to 1, limbs through the body, or a joint narrower than 70 % of its width at rest.

App side:

- **`gaitFor()`** (`domain`) — picks the gait from speed with a margin, so it does not switch back and
  forth.
- **`cadenceFor()`** (`domain`) — steps a minute from speed and height.
- **`RunnerFigure`** (`world`) — plays and blends the actions by stride phase, not by time.
- **`FootLock`** (`world`) — records where a foot lands, and bends hip, knee and ankle so it stays there
  until it lifts. It also fits both feet to slope and bend.
- **`RunnerCrowd`** (`world`) — draws up to 15 figures with shared materials and picks detail by distance.
- **`runnerLooks`** (`domain`) — gives each field runner a unique body, skin tone, hair and kit, a phase
  and small differences of posture.
- **`FigurePicker`** (`components`) — the runner's own body, skin tone, hair and kit, in settings.

### Rules

| Speed | Gait |
| --- | --- |
| Below 6.5 km/h | Walk |
| 6.5 to 10 | Jog |
| 10 to 16 | Run |
| Above 16 | Sprint |
| 0 | Idle |

A gait changes over 0.7 seconds. It changes back only when speed is 0.3 km/h past the limit.

Cadence is read from a table by speed: 95 steps a minute at 3 km/h, 112 at 5, 126 at 6.5, 150 at 8, 162 at
10, 182 at 16 and 205 at 25, with straight lines between. It is multiplied by the square root of
`175 ÷ height in cm`, then held between 90 and 210. The table is a design choice that suits the look.

A step covers `speed ÷ cadence`. Each action is baked at one step length and scaled at the hip by up to
20 %. The foot lock takes up what remains, so a foot moves at most 2 cm in contact.

### Interfaces and data

```ts
interface RunnerLook { body: 0|1|2|3; skin: 0|1|2|3|4|5; hair: 0|1|2|3|4|5; kit: 0|1|2|3|4|5|6|7; }
interface FigureState { place: CoursePlace; speedKmh: number; phase: number; look: RunnerLook; ghost: boolean; }
```

Four bodies, six skin tones, six hair styles and eight kits give 1,152 looks. The runner's own look is in
`settings`. Height comes from the profile, or 175 cm.

### Failure handling

- A runner file that cannot load sends the run to the simple view (L2-066).
- A look with an unknown part, for example from an import, uses part 0.
- A foot lock that would stretch a leg beyond its length lets go instead.

### Security and privacy

Kits carry no brand or logo. The look says nothing about a real person and stays on the device.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-060`](../../../specs/L2.md#l2-060-runner-figures) | [`L1-015`](../../../specs/L1.md) | **Runner figures.** The approach is that of ride-one's [ADR 0045](https://github.com/QuinntyneBrown/ride-one/blob/main/docs/adr/0045-the-courses-rider-built-in-blender.md). |
| [`L2-061`](../../../specs/L2.md#l2-061-walking-jogging-running-and-sprinting) | [`L1-015`](../../../specs/L1.md) | **Walking, jogging, running and sprinting.** |
| [`L2-062`](../../../specs/L2.md#l2-062-a-varied-field) | [`L1-015`](../../../specs/L1.md) | **A varied field.** |

## Diagrams

### Containers

Blender scripts build the figures once. The world module animates them from speed. No other system
takes part, so this view also serves as the system context.

![C4 container view for animate the runners](diagrams/c4-container.png)

### Components

Choice of gait and cadence is pure. Playback and foot lock belong to the scene.

![C4 component view for animate the runners](diagrams/c4-component.png)

### Class structure

A figure is given a state each frame. It keeps only its phase, gait and foot contacts.

![Class diagram for animate the runners](diagrams/class-structure.png)

### Behaviour — a figure speeds up from a jog to a run

Phase carries over, so the stride never jumps, and the foot in contact stays put (L2-061).

![Sequence diagram: a figure speeds up from a jog to a run](diagrams/sequence-stride.png)
