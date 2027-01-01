# Acceptance tests: animate the runners

Each scenario shall fail for the expected reason before the code of
[animate the runners](README.md) is written. Only AC12 of L2-060 has been written and run. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `runner_checks.py` finds no `runner.glb`.

## Test data and page objects

Unit tests load the built `runner.glb` and step figures along the real course. `SettingsPage` and `RunPage`
in the browser checks of the picker.

## [L2-060](../../../specs/L2.md#l2-060-runner-figures): Runner figures

### L2-060 AC1

> Given the runner's Blender script, when it is run, then it produces one connected, watertight skinned mesh from head to ankles on a humanoid armature, and the script fails if the mesh has a hole or loose part.

- **Proof:** Build check — `frontend/tools/checks/runner-mesh.check.mjs`
- **Test:** "the figure is one watertight skin"
- **Arrange:** The Blender script, and a copy that deletes one face.
- **Act:** Build both.
- **Assert:** The first gives one connected closed mesh from head to ankles on the armature. The second fails and names the hole.

### L2-060 AC2

> Given the mesh, when its vertices are checked, then each has at most 4 bone weights that add up to 1 within 0.01.

- **Proof:** Build check — `frontend/tools/checks/runner-mesh.check.mjs`
- **Test:** "weights are valid"
- **Arrange:** The built file.
- **Act:** Read each vertex.
- **Assert:** At most 4 weights, which add up to 1 within 0.01.

### L2-060 AC3

> Given the kit, when it is seen from the side, then collar, hems, cuffs and sock tops have real thickness, and skin, hair, top, shorts, socks and shoes are marked by vertex colour.

- **Proof:** Documented review — `docs/course/review/README.md`; Build check — `frontend/tools/checks/runner-mesh.check.mjs`
- **Test:** "kit has thickness and regions"
- **Arrange:** The built file and side views.
- **Act:** Count vertex colours and measure the step at each edge.
- **Assert:** Skin, hair, top, shorts, socks and shoes are marked. Collar, hems, cuffs and sock tops stand at least 2 mm off, and a reviewer sees them.

### L2-060 AC4

> Given any frame of any baked animation, when the mesh is checked, then no limb passes through the body and no joint collapses by more than 30 % of its width at rest.

- **Proof:** Build check — `frontend/tools/checks/runner-mesh.check.mjs`
- **Test:** "no pose breaks the body"
- **Arrange:** Every frame of the 5 actions.
- **Act:** Test limbs against the body, and joint widths.
- **Assert:** No limb passes through, and each joint keeps at least 70 % of its width.

### L2-060 AC5

> Given the figure file, when it is loaded, then it has at least two levels of detail on the one armature.

- **Proof:** Build check — `frontend/tools/checks/runner-mesh.check.mjs`
- **Test:** "two levels share one armature"
- **Arrange:** The built file.
- **Act:** List meshes and skins.
- **Assert:** At least two levels of detail use the same bones.

### L2-060 AC6

> Given any human figure in the app, a picture or a stand-in, when its mesh is checked, then it is not made from capsules, tubes, balls, metaballs or separate rigid parts.

- **Proof:** Build check — `frontend/tools/checks/runner-mesh.check.mjs`
- **Test:** "no figure is made of joined parts"
- **Arrange:** The Blender sources of the app figures and of every concept picture.
- **Act:** List the objects, metaballs and loose parts of each figure.
- **Assert:** Each body is one continuous skinned mesh. None comes from a capsule, tube, ball or metaball.

### L2-060 AC7

> Given the close level of detail, when it is reviewed from behind, the side and the front, then shoulder blades, spine, glutes, hamstrings, calves, knees, ankles, separate fingers, ears and a face can be made out, and hair, shoes and clothes are modelled.

- **Proof:** Documented review — `docs/course/review/README.md`; Build check — `frontend/tools/checks/runner-mesh.check.mjs`
- **Test:** "the body reads as a person"
- **Arrange:** The close level of detail, lit by a low sun.
- **Act:** Render it from behind, the side and the front.
- **Assert:** A reviewer can point to each body part the criterion names, and hair, shoes and clothes have their own geometry.

### L2-060 AC8

> Given the close level of detail, when its materials are checked, then skin, cloth, shoes and hair each have their own roughness and normal detail, and cloth folds change through the stride.

- **Proof:** Build check — `frontend/tools/checks/runner-mesh.check.mjs`; Documented review — `docs/course/review/README.md`
- **Test:** "each material has its own surface"
- **Arrange:** The built file, and frames a quarter stride apart.
- **Act:** Read each material, and compare the cloth in the frames.
- **Assert:** Skin, cloth, shoes and hair have different roughness and their own normal detail. The folds differ between frames.

### L2-060 AC9

> Given the sun, when any runner moves, then the whole figure casts a sharp moving shadow on the path, shades itself, and has a contact shadow under a foot on the ground. The low tier may use a cheaper shadow but never none.

- **Proof:** Playwright — `frontend/e2e/specs/course/animate-the-runners.spec.ts`; Documented review — `docs/course/review/README.md`
- **Test:** "every runner has a shadow"
- **Arrange:** A field of 8 at a fixed place, hour and seed, in each tier.
- **Act:** Take pictures with shadows on and off.
- **Assert:** Each runner darkens the path along the sun's direction in every tier. The high tiers also show self-shadow and a contact shadow.

### L2-060 AC10

> Given renders from behind, the side, the front and the feet, beside Telo Ride's rider and photographs of real runners, when an independent reviewer scores body, face and hands, cloth, motion and shadows from 1 to 5, then each is at least 4 and none is below Telo Ride's.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "at least as good as Telo Ride"
- **Arrange:** Matching renders of Telo Run, Telo Ride's rider and photographs of runners.
- **Act:** Have a reviewer who did not build the figure score the five categories.
- **Assert:** Each is at least 4 and none is below Telo Ride's. A lower score names the next improvement and repeats the stage.

### L2-060 AC11

> Given a base mesh, motion capture or texture from elsewhere, when it is used, then its source, author and licence are recorded and the licence allows redistribution.

- **Proof:** Build check — `frontend/tools/checks/runner-mesh.check.mjs`
- **Test:** "every source is recorded"
- **Arrange:** `docs/course/sources.md` and the asset folder.
- **Act:** Match each outside base, capture and texture to its record.
- **Assert:** Each has a source, an author and a licence that allows redistribution.

### L2-060 AC12

> Given a runner seen close, when they run, then both eyes blink and look about, the mouth and nostrils breathe with the stride, each finger bends by at least 4 mm at its tip and each wrist by at least 5° as the arms swing, and no two runners hold their hands or move their faces alike. The same moment of the same race always gives the same face.

- **Proof:** Build check — `tools/blender/runners/checks.py`; Unit test — `frontend/projects/world/src/figure/face-life.spec.ts`; Playwright — `frontend/projects/world/page/tests/figures.spec.ts`
- **Test:** "a face lives, and the same moment gives the same face"
- **Arrange:** The eight built files, and one runner on the page of figures.
- **Act:** Read shapes, bones and animation. Follow a face for 200 strides. Draw it with eyes open and shut.
- **Assert:** Every file has the three shapes, bones for eyes and fingers, and fingers that move. Blinks come 3 to 14 strides apart and never for two runners at once throughout. The two pictures differ.

## [L2-061](../../../specs/L2.md#l2-061-walking-jogging-running-and-sprinting): Walking, jogging, running and sprinting

### L2-061 AC1

> Given the figure file, when its animations are listed, then it has walking, jogging, running and sprinting cycles, each loops without a jump, and an idle pose.

- **Proof:** Build check — `frontend/tools/checks/runner-mesh.check.mjs`
- **Test:** "four gaits loop without a jump"
- **Arrange:** The built file.
- **Act:** Compare the first and last frame of each action.
- **Assert:** `walk`, `jog`, `run`, `sprint` and `idle` exist, and no bone differs by more than 0.1 degrees or 1 mm.

### L2-061 AC2

> Given a runner's speed, when a cycle is chosen, then below 6.5 km/h it walks, to 10 it jogs, to 16 it runs and above that it sprints, blending over 0.5 to 1 second and not switching back until speed passes the limit by 0.3 km/h.

- **Proof:** Unit test — `frontend/projects/domain/src/figures/gait-for.spec.ts`; Unit test — `frontend/projects/world/src/figures/runner-figure.spec.ts`
- **Test:** "the gait follows speed with a margin"
- **Arrange:** Speeds rising and falling by 0.1 km/h across each limit.
- **Act:** Choose the gait at each step.
- **Assert:** Walk below 6.5, jog to 10, run to 16, sprint above. It changes back only 0.3 past the limit, and a blend takes 0.5 to 1 second.

### L2-061 AC3

> Given a speed and height, when cadence is worked out, then it rises with speed, falls with height and stays between 90 and 210 steps a minute, and playback follows it.

- **Proof:** Unit test — `frontend/projects/domain/src/figures/cadence-for.spec.ts`
- **Test:** "cadence rises with speed and falls with height"
- **Arrange:** 3 to 25 km/h and heights of 150 to 200 cm.
- **Act:** `cadenceFor()`.
- **Assert:** It never falls with speed, never rises with height, and stays within 90 to 210. Playback takes the same number of steps in a minute.

### L2-061 AC4

> Given a foot on the ground, when it is followed through its contact at any speed from 3 to 20 km/h, then it moves at most 2 cm over the path.

- **Proof:** Unit test — `frontend/projects/world/src/figures/foot-lock.spec.ts`; Documented review — `docs/course/review/README.md`
- **Test:** "feet do not slide"
- **Arrange:** 3 to 20 km/h in steps of 0.5, on the level.
- **Act:** Follow each foot through its contacts for 20 steps.
- **Assert:** It moves at most 2 cm over the path. A reviewer sees no sliding in recordings at 5, 9, 12 and 18 km/h.

### L2-061 AC5

> Given walking, when a cycle is checked, then one foot is always on the ground. Given jogging, running or sprinting, there is a moment with neither.

- **Proof:** Build check — `frontend/tools/checks/runner-mesh.check.mjs`
- **Test:** "walking keeps a foot down and running does not"
- **Arrange:** One cycle of each action.
- **Act:** Read both feet's height each frame.
- **Assert:** Walking always has a foot on the ground. The others have at least one frame with neither.

### L2-061 AC6

> Given a slope or bend, when a runner is on it, then the feet stay on the surface within 3 cm.

- **Proof:** Unit test — `frontend/projects/world/src/figures/foot-lock.spec.ts`
- **Test:** "feet follow slope and bend"
- **Arrange:** The steepest and the sharpest part of the real course.
- **Act:** Follow each contact.
- **Assert:** Each foot stays within 3 cm of the surface.

## [L2-062](../../../specs/L2.md#l2-062-a-varied-field): A varied field

### L2-062 AC1

> Given a field of 11, when it is made, then no two runners have the same combination of body, skin tone, hair and kit.

- **Proof:** Unit test — `frontend/projects/domain/src/figures/runner-looks.spec.ts`
- **Test:** "nobody in the field looks the same"
- **Arrange:** 200 seeds with a field of 11.
- **Act:** Compare looks.
- **Assert:** No two in a field are equal.

### L2-062 AC2

> Given the parts available, when they are counted, then there are at least 4 body shapes across sexes and sizes, 6 skin tones, 6 hair styles and 8 kits.

- **Proof:** Unit test — `frontend/projects/domain/src/figures/runner-looks.spec.ts`
- **Test:** "there are enough parts"
- **Arrange:** The lists of parts and the names of parts in the built file.
- **Act:** Count both.
- **Assert:** At least 4 bodies, 6 skin tones, 6 hair styles and 8 kits, all present in the file.

### L2-062 AC3

> Given a field, when the runners move, then no two start their cycle at the same moment, and small differences in posture or arm swing can be seen.

- **Proof:** Unit test — `frontend/projects/domain/src/figures/runner-looks.spec.ts`; Documented review — `docs/course/review/README.md`
- **Test:** "the field moves as individuals"
- **Arrange:** A field of 11.
- **Act:** Compare phases, arm swing and posture.
- **Assert:** No two phases are equal. A reviewer sees the differences in a recording.

### L2-062 AC4

> Given kits, when they are checked, then none carries a real brand or logo.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "kits carry no brand"
- **Arrange:** Pictures of the 8 kits, front and back.
- **Act:** A reviewer looks for a real brand or logo.
- **Assert:** None is found.

### L2-062 AC5

> Given the runner's own figure, when they open settings, then they are able to choose its body, skin tone, hair and kit, and the choice is kept.

- **Proof:** Unit test — `frontend/projects/run/src/settings/figure-settings.spec.ts`; Documented review — `docs/course/review/README.md`
- **Test:** "the runner chooses their own figure"
- **Arrange:** Settings over `MemoryStore`.
- **Act:** Choose a body, skin tone, hair and kit, then load again.
- **Assert:** The same look comes back and is the one passed to the scene. A reviewer sees it on the course.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A runner file that cannot load sends the run to the simple view (L2-066). | [L2-066 AC2](../render-and-fall-back/acceptance-tests.md#l2-066-ac2), [F1](#f1) |
| F2 | A look with an unknown part, for example from an import, uses part 0. | [F2](#f2) |
| F3 | A foot lock that would stretch a leg beyond its length lets go instead. | [F3](#f3) |

### F1

> A runner file that cannot load sends the run to the simple view (L2-066).

- **Traces to:** [L2-066](../../../specs/L2.md#l2-066-simple-view-without-3d)
- **Proof:** Playwright — `frontend/e2e/specs/course/animate-the-runners.spec.ts`
- **Test:** "a race goes on without the runner file"
- **Arrange:** `**/runners/*.glb` aborted and the course files served. A 1 km race against 3 runners.
- **Act:** Start the race and run the clock 1 minute.
- **Assert:** The simple view shows the runner and the field, with one sentence that the files could not be loaded. Time, distance and place change.
- **Failure and recovery:** Let the file through and press "Try the course again". The course view returns, and the time never stopped.

### F2

> A look with an unknown part, for example from an import, uses part 0.

- **Traces to:** [L2-062](../../../specs/L2.md#l2-062-a-varied-field)
- **Proof:** Unit test — `frontend/projects/world/src/figures/runner-figure.spec.ts`
- **Test:** "an unknown part becomes part 0"
- **Arrange:** Looks with body 9, skin −1, hair 2.5 or kit 99, each with its other three parts valid.
- **Act:** Build a figure from each.
- **Assert:** The unknown part is 0, the other three are as stored, and nothing is thrown.
- **Failure and recovery:** Give the same figure a valid look. It shows each chosen part.

### F3

> A foot lock that would stretch a leg beyond its length lets go instead.

- **Traces to:** [L2-061](../../../specs/L2.md#l2-061-walking-jogging-running-and-sprinting)
- **Proof:** Unit test — `frontend/projects/world/src/figures/foot-lock.spec.ts`
- **Test:** "a foot lets go before the leg is overstretched"
- **Arrange:** A figure with one foot locked, then moved 1.5 m ahead in one step, as after a hidden tab.
- **Act:** Update the lock frame by frame.
- **Assert:** The lock is released in that frame. The distance from hip to ankle is never above the leg's length, and the foot follows the action instead.
- **Failure and recovery:** At its next landing the foot locks again and stays within 2 cm.
