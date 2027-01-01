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

- **`runners/build.py`** — builds one file for each of eight people named in `cast.py` ([commands](../../../../tools/blender/README.md)).
  Issue 003 builds the run only. The other gaits are still to be added. It starts from a detailed, licensed human base, shapes it into the runner, bakes its sculpted
  detail to normal and occlusion maps, models hair, shoes and kit with thickness and folds, uses 49 bones, or 54 with a tail, and bakes the stride with its cloth. Later it also
  bakes `idle`, `walk`, `jog` and `sprint`. It exports three levels of detail on one armature.
- **`runners/face.py`** — gives each head the shape of a real-looking person, drawn from light-stage scans (ICT-FaceKit), and the shapes
  `blink`, `breathe` and `effort` that the page mixes. Each finger has two bones of its own, and each eye has one.
- **`runners/checks.py`** — fails the build for a hole, a loose part, more than 4 weights, weights that do
  not add up to 1, limbs through the body, or a joint narrower than 70 % of its width at rest.

App side:

- **`gaitFor()`** (`domain`) — picks the gait from speed with a margin, so it does not switch back and
  forth.
- **`cadenceFor()`** (`domain`) — steps a minute from speed and height.
- **`RunnerFigure`** (`world`) — plays and blends the actions by stride phase, not by time. Each look of the field is one of
  the eight built people. `world` picks the person from the look, so `domain` knows nothing of files.
- **`lifeAt()`** (`world`) — how far a runner's eyes are shut, mouth is open and face is strained, and where they look, worked out
  from the strides they have run and who they are. It knows no clock, so a frozen moment always shows the same face.
- **`strandHair()`** (`world`) — grows ribbons of strands from the scalp in the file, thin and broken at the hairline.
- **`FootLock`** (`world`) — records where a foot lands, and bends hip, knee and ankle so it stays there
  until it lifts. It also fits both feet to slope and bend.
- **`RunnerCrowd`** (`world`) — draws up to 15 figures with shared materials and picks detail by distance.
- **`runnerLooks`** (`domain`) — gives each field runner a unique body, skin tone, hair and kit, a phase
  and small differences of posture.
- **`FigurePicker`** (`components`) — the runner's own body, skin tone, hair and kit, in settings.

### Realism

Telo Ride's rider is the least that is accepted, not the target.

- **No joined parts.** Capsules, tubes, balls and metaballs never stand in for a body, not even in concept art.
- **Materials.** Skin, cloth, hair and shoes have their own roughness and normal maps. The close figure adds soft
  light through thin skin and folds that follow the stride. Figures further away drop these first.
- **Shadows.** The sun's shadow map follows the runner closely, so the shadow stays sharp. The near field shares it.
  Figures further away use a cheaper cast shape. Each foot on the ground has a contact shadow. The low tier keeps a
  simple cast shadow of the figure.
- **Cost.** The runner seen from close takes the largest share of the figure budget. The quality tiers
  ([Hold 60 frames a second](../hold-60-frames-a-second/README.md)) decide what the rest give up.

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
interface FigureState {
  id: string; name: string;
  metres: number;      // from the start line, below 0 during the run-up
  lane: number;        // 0 is the runner's own, others beside it, never changed in a race
  speedKmh: number;    // 0 while the run is held
  look: RunnerLook; ghost: boolean;
}
```

`domain` gives metres and a lane. `world` holds the course, so it works out the place from them with `positionAt()`. The stride
follows the metres a figure moves, not a clock, so that no foot slides. Kit 0 is pink and only the runner wears it. The field
wears kits 1 to 7.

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
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-060`](../../../specs/L2.md#l2-060-runner-figures) | [`L1-015`](../../../specs/L1.md#l1-015-runners-on-the-course) | **Runner figures.** The approach is that of ride-one's [ADR 0045](https://github.com/QuinntyneBrown/ride-one/blob/main/docs/adr/0045-the-courses-rider-built-in-blender.md).<br>**AC1.** Given the runner's Blender script, when it is run, then it produces one connected, watertight skinned mesh from head to ankles on a humanoid armature, and the script fails if the mesh has a hole or loose part.<br>**AC2.** Given the mesh, when its vertices are checked, then each has at most 4 bone weights that add up to 1 within 0.01.<br>**AC3.** Given the kit, when it is seen from the side, then collar, hems, cuffs and sock tops have real thickness, and skin, hair, top, shorts, socks and shoes are marked by vertex colour.<br>**AC4.** Given any frame of any baked animation, when the mesh is checked, then no limb passes through the body and no joint collapses by more than 30 % of its width at rest.<br>**AC5.** Given the figure file, when it is loaded, then it has at least two levels of detail on the one armature.<br>**AC6.** Given any human figure in the app, a picture or a stand-in, when its mesh is checked, then it is not made from capsules, tubes, balls, metaballs or separate rigid parts.<br>**AC7.** Given the close level of detail, when it is reviewed from behind, the side and the front, then shoulder blades, spine, glutes, hamstrings, calves, knees, ankles, separate fingers, ears and a face can be made out, and hair, shoes and clothes are modelled.<br>**AC8.** Given the close level of detail, when its materials are checked, then skin, cloth, shoes and hair each have their own roughness and normal detail, and cloth folds change through the stride.<br>**AC9.** Given the sun, when any runner moves, then the whole figure casts a sharp moving shadow on the path, shades itself, and has a contact shadow under a foot on the ground. The low tier may use a cheaper shadow but never none.<br>**AC10.** Given renders from behind, the side, the front and the feet, beside Telo Ride's rider and photographs of real runners, when an independent reviewer scores body, face and hands, cloth, motion and shadows from 1 to 5, then each is at least 4 and none is below Telo Ride's.<br>**AC11.** Given a base mesh, motion capture or texture from elsewhere, when it is used, then its source, author and licence are recorded and the licence allows redistribution.<br>**AC12.** Given a runner seen close, when they run, then both eyes blink and look about, the mouth and nostrils breathe with the stride, each finger bends by at least 4 mm at its tip and each wrist by at least 5° as the arms swing, and no two runners hold their hands or move their faces alike. The same moment of the same race always gives the same face. |
| [`L2-061`](../../../specs/L2.md#l2-061-walking-jogging-running-and-sprinting) | [`L1-015`](../../../specs/L1.md#l1-015-runners-on-the-course) | **Walking, jogging, running and sprinting.**<br>**AC1.** Given the figure file, when its animations are listed, then it has walking, jogging, running and sprinting cycles, each loops without a jump, and an idle pose.<br>**AC2.** Given a runner's speed, when a cycle is chosen, then below 6.5 km/h it walks, to 10 it jogs, to 16 it runs and above that it sprints, blending over 0.5 to 1 second and not switching back until speed passes the limit by 0.3 km/h.<br>**AC3.** Given a speed and height, when cadence is worked out, then it rises with speed, falls with height and stays between 90 and 210 steps a minute, and playback follows it.<br>**AC4.** Given a foot on the ground, when it is followed through its contact at any speed from 3 to 20 km/h, then it moves at most 2 cm over the path.<br>**AC5.** Given walking, when a cycle is checked, then one foot is always on the ground. Given jogging, running or sprinting, there is a moment with neither.<br>**AC6.** Given a slope or bend, when a runner is on it, then the feet stay on the surface within 3 cm. |
| [`L2-062`](../../../specs/L2.md#l2-062-a-varied-field) | [`L1-015`](../../../specs/L1.md#l1-015-runners-on-the-course) | **A varied field.**<br>**AC1.** Given a field of 11, when it is made, then no two runners have the same combination of body, skin tone, hair and kit.<br>**AC2.** Given the parts available, when they are counted, then there are at least 4 body shapes across sexes and sizes, 6 skin tones, 6 hair styles and 8 kits.<br>**AC3.** Given a field, when the runners move, then no two start their cycle at the same moment, and small differences in posture or arm swing can be seen.<br>**AC4.** Given kits, when they are checked, then none carries a real brand or logo.<br>**AC5.** Given the runner's own figure, when they open settings, then they are able to choose its body, skin tone, hair and kit, and the choice is kept. |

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
