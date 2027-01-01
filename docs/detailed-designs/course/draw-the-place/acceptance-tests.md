# Acceptance tests: draw the place

Each scenario shall fail for the expected reason before the code of
[draw the place](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `review-shots.mjs` finds no viewpoint file.

## Test data and page objects

Review scripts use the real files with seed 42. Unit tests use the chosen place's coordinates, date and
hour, and known sun positions of two other places from a published almanac.

## [L2-054](../../../specs/L2.md#l2-054-better-than-the-reference-course): Better than the reference course

### L2-054 AC1

> Given at least 8 fixed viewpoints spread along the whole route, when a build stage is completed, then a picture from each is saved beside the matching reference and a picture of ride-one's Ibiza Sunset Strip under `docs/course/review/`.

- **Proof:** Documented review — `docs/course/review/README.md`; Build check — `frontend/tools/checks/course-review.check.mjs`
- **Test:** "each stage has its pictures"
- **Arrange:** `viewpoints.json` and a finished stage.
- **Act:** Run the script, then the check.
- **Assert:** At least 8 viewpoints cover each quarter of the route, and each has a picture, its reference and one of Ibiza Sunset Strip.

### L2-054 AC2

> Given each stage, when it is reviewed, then light, atmosphere, water, vegetation, ground, distant scenery, landmarks, life, runners and camera are each scored from 1 to 5 for Telo Run and for ride-one, with a sentence of reason.

- **Proof:** Documented review — `docs/course/review/README.md`; Build check — `frontend/tools/checks/course-review.check.mjs`
- **Test:** "ten categories are scored with reasons"
- **Arrange:** The stage's score file.
- **Act:** Check it, and a reviewer reads it.
- **Assert:** Ten categories have a score from 1 to 5 for both apps and a sentence each.

### L2-054 AC3

> Given the final stage, when scores are compared, then Telo Run has at least 4 in every category and more than ride-one in every category.

- **Proof:** Documented review — `docs/course/review/README.md`; Build check — `frontend/tools/checks/course-review.check.mjs`
- **Test:** "the final stage is better everywhere"
- **Arrange:** The final score file.
- **Act:** Compare scores.
- **Assert:** Telo Run has at least 4 in each and more than ride-one in each.
- **Failure and recovery:** A miss fails the check and names the category.

### L2-054 AC4

> Given a category that falls short, when the review is written, then it names the next improvement, and the stage is repeated.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "a weak category leads to more work"
- **Arrange:** A stage with a score of 3.
- **Act:** The reviewer writes the next improvement, and the stage is repeated.
- **Assert:** The document holds the improvement and a later score for it.

### L2-054 AC5

> Given the pictures, when they are taken, then a script takes them with a fixed place, time, seed and quality tier so that stages can be compared.

- **Proof:** Build check — `frontend/tools/checks/review-shots.check.mjs`
- **Test:** "pictures can be repeated"
- **Arrange:** One viewpoint and the same build.
- **Act:** Take it twice.
- **Assert:** The two pictures differ in at most 0.1 % of their pixels.

## [L2-055](../../../specs/L2.md#l2-055-light-and-atmosphere): Light and atmosphere

### L2-055 AC1

> Given the chosen time of day, when the scene is drawn, then the sun's direction matches its real position for that place, date and hour within 5 degrees.

- **Proof:** Unit test — `frontend/projects/domain/src/course/sun-position.spec.ts`
- **Test:** "the sun stands where it really does"
- **Arrange:** The place, date and hour, plus two known positions.
- **Act:** `sunPosition()`, and the direction of the scene's light.
- **Assert:** Each is within 5 degrees.

### L2-055 AC2

> Given the high tiers, when the scene is drawn, then it has shadows from the sun, indirect light, haze that deepens with distance, and a sky with clouds that agree with the sun.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "high tiers have full light and air"
- **Arrange:** Pictures at high and ultra.
- **Act:** A reviewer checks a list.
- **Assert:** Sun shadows, indirect light, haze by distance, and clouds lit from the sun's side are present.

### L2-055 AC3

> Given the runner moves along the route, when light changes from open to shade, then it does so without visible flicker, and no more than 3 flashes happen in any second.

- **Proof:** Unit test — `frontend/projects/world/src/light/exposure.spec.ts`; Documented review — `docs/course/review/README.md`
- **Test:** "light changes without flicker"
- **Arrange:** A lap at 10 km/h sampled at 30 frames a second.
- **Act:** Measure mean brightness of each frame and count flashes as WCAG defines them.
- **Assert:** No second has more than 3 flashes. A reviewer sees no flicker in the recorded lap.

### L2-055 AC4

> Given any light in the scene, when metrics lie over it, then their contrast still meets L2-102.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "metrics stay readable over the brightest view"
- **Arrange:** Brightest and darkest viewpoints with the run screen on top.
- **Act:** Measure contrast of each metric with its backing.
- **Assert:** Each is at least 4.5 to 1.

## [L2-056](../../../specs/L2.md#l2-056-water): Water

### L2-056 AC1

> Given the chosen place has water, when the scene is drawn, then it moves, reflects the sky and light, changes with depth or viewing angle, and meets the shore without a hard line.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "the water looks alive"
- **Arrange:** The water viewpoints and a 20-second recording.
- **Act:** A reviewer compares them with the references.
- **Assert:** It moves, reflects sky and light, changes with depth or angle, and meets the shore softly.

### L2-056 AC2

> Given the low tier, when water is drawn, then it keeps its colour, movement and reflection of the sky in a cheaper form.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "low-tier water keeps its character"
- **Arrange:** The same viewpoints at low.
- **Act:** A reviewer compares low with high.
- **Assert:** Colour, movement and sky reflection remain.

### L2-056 AC3

> Given a view across the water, when it is compared with the reference at the same place, then the review of L2-054 scores it on its own.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "a view across the water has its own score"
- **Arrange:** One viewpoint across the water beside its reference.
- **Act:** A reviewer scores it alone.
- **Assert:** The score and reason are in the document.

### L2-056 AC4

> Given the chosen place, when its water is listed, then Leisee, Stellisee, Grindjisee, Grünsee and Mosjesee and the Findelbach are in their real places and shapes, with Mosjesee pale turquoise and the other four darker, as the references show.

- **Proof:** Build check — `frontend/tools/checks/landmarks.check.mjs`; Documented review — `docs/course/review/README.md`
- **Test:** "the five lakes are the real ones"
- **Arrange:** The lakes and the stream in the scene, and the map's outlines.
- **Act:** Compare places and outlines, and each lake's colour with its references.
- **Assert:** Each shore is within 10 m of the map, and a reviewer agrees with the colours.

## [L2-057](../../../specs/L2.md#l2-057-vegetation-and-ground): Vegetation and ground

### L2-057 AC1

> Given the reference set, when the plants in the scene are listed, then at least 5 species or types that grow along the real route are present, each with at least 3 variations, placed where the references show them.

- **Proof:** Documented review — `docs/course/review/README.md`; Build check — `frontend/tools/checks/plants.check.mjs`
- **Test:** "real plants stand where they grow"
- **Arrange:** The plant list with its references and the built files.
- **Act:** Count kinds and variations, and compare places with the references.
- **Assert:** At least 5 kinds with 3 variations each, and a reviewer agrees with their places.

### L2-057 AC2

> Given the highest tier, when a view along the route is drawn, then plants near the path are dense enough that no bare ground shows where the references show cover, and they move in the wind.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "cover is dense and moves"
- **Arrange:** Path-side viewpoints at ultra, and a recording.
- **Act:** A reviewer compares cover with the references.
- **Assert:** No bare ground shows where the reference shows cover, and plants move in the wind.

### L2-057 AC3

> Given the path, when it is seen from the runner's height, then its surface, edges, wear, stones or markings match the references, with no visible repeat within 20 m.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "the path matches from the runner's height"
- **Arrange:** Pictures at 1.6 m height each 500 m.
- **Act:** A reviewer compares surface, edges, wear and markings.
- **Assert:** They match, and no repeat shows within 20 m.

### L2-057 AC4

> Given plants or scenery that change detail with distance, when the runner approaches, then the change fades over at least 0.3 seconds instead of popping.

- **Proof:** Build check — `frontend/tools/checks/detail-fade.check.mjs`; Documented review — `docs/course/review/README.md`
- **Test:** "detail changes without popping"
- **Arrange:** The fade length of each layer, and a recorded approach.
- **Act:** Read the values and watch the recording.
- **Assert:** Each fade takes at least 0.3 seconds, and the reviewer sees no pop.

### L2-057 AC5

> Given the plants of the scene, when they are compared with the chosen place, then they include European larch, Swiss stone pine, common juniper, alpenrose and cobweb houseleek, and at least 3 of the meadow flowers that `docs/course/choice.md` names.

- **Proof:** Build check — `frontend/tools/checks/plants.check.mjs`
- **Test:** "the plants are those of the Five Lakes"
- **Arrange:** The plant list of the scene and the plants in `choice.md`.
- **Act:** Compare the two.
- **Assert:** The five named plants and at least 3 of the flowers are present.

## [L2-058](../../../specs/L2.md#l2-058-landmarks-distance-and-life): Landmarks, distance and life

### L2-058 AC1

> Given the landmarks named in `docs/course/choice.md`, when the runner reaches the place each is visible from, then it can be seen in the right direction and proportion.

- **Proof:** Documented review — `docs/course/review/README.md`; Build check — `frontend/tools/checks/landmarks.check.mjs`
- **Test:** "landmarks stand in the right place"
- **Arrange:** Landmarks in `choice.md` with positions, and the built positions.
- **Act:** Compare direction and size from each named viewpoint.
- **Assert:** Direction is within 3 degrees and apparent height within 10 %, and a reviewer recognises each.

### L2-058 AC2

> Given any place on the route, when the view is drawn, then there is scenery out to the horizon, with no visible edge of the world.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "the world has no edge"
- **Arrange:** Views in 8 directions each 500 m.
- **Act:** A reviewer looks for a gap or edge.
- **Assert:** There is scenery to the horizon in all.

### L2-058 AC3

> Given the route, when the runner runs a lap, then at least 5 kinds of life or movement that suit the place, such as birds, boats, people or swaying grass, are seen, with no more than 60 seconds between them at 10 km/h.

- **Proof:** Build check — `frontend/tools/checks/life-plan.check.mjs`; Documented review — `docs/course/review/README.md`
- **Test:** "life is never far away"
- **Arrange:** The life plan and a lap at 10 km/h.
- **Act:** Work out when each is in view.
- **Assert:** At least 5 kinds appear, and no gap is longer than 60 seconds. A reviewer agrees that they suit the place.

### L2-058 AC4

> Given people or animals in the scene, when the runner passes, then none stands in the runner's way or passes through a runner.

- **Proof:** Build check — `frontend/tools/checks/life-plan.check.mjs`
- **Test:** "nobody stands in the way"
- **Arrange:** Paths of people and animals, and the runners' lanes.
- **Act:** Measure the distance between them over the lap.
- **Assert:** It is never below 0.75 m.

### L2-058 AC5

> Given the chosen place, when a lap is run, then the Matterhorn is the tallest thing ahead after Stellisee, the barns of Findeln stand beside the last climb, and the animals shown are ones that `docs/course/choice.md` names.

- **Proof:** Build check — `frontend/tools/checks/landmarks.check.mjs`; Documented review — `docs/course/review/README.md`
- **Test:** "the lap shows its own landmarks and animals"
- **Arrange:** The landmarks and the life plan, with `choice.md`.
- **Act:** Compare them, and look at the views after Stellisee and at Findeln.
- **Assert:** Both landmarks are where the map has them, and every animal is on the list.

## [L2-113](../../../specs/L2.md#l2-113-variety-along-the-run): Variety along the run

### L2-113 AC1

> Given the route, when it is divided by surface, plants, land shape and openness, then any 5 km has at least 4 clearly different stretches, and none lasts longer than 1.5 km without a clear change.

- **Proof:** Build check — `frontend/tools/checks/course-variety.check.mjs`
- **Test:** "the place changes along the route"
- **Arrange:** The course file with its stretches.
- **Act:** Slide a 5 km window along the route, across the lap line too.
- **Assert:** Each window has at least 4 kinds of stretch and none is longer than 1.5 km.

### L2-113 AC2

> Given a run at 10 km/h, when pictures are taken every 60 seconds, then a reviewer can name something new in each that was not in the one before.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "something new every minute"
- **Arrange:** Pictures every 60 seconds at 10 km/h, with a fixed seed.
- **Act:** Compare each with the one before.
- **Assert:** The reviewer names something new in each.

### L2-113 AC3

> Given a climb or descent of 3 % or more, when a runner is on it, then body lean, stride and the camera follow the slope, and the slope can be seen in a picture without a number.

- **Proof:** Unit test — `frontend/projects/world/src/scene/course-world.spec.ts`; Documented review — `docs/course/review/README.md`
- **Test:** "slopes are felt"
- **Arrange:** Figures and the follow camera on a climb, a flat and a descent.
- **Act:** Read lean, stride and camera pitch, and take a picture of each.
- **Assert:** All three follow the slope, and the reviewer tells the pictures apart.

### L2-113 AC4

> Given a run of 20 minutes or longer, when its start and end are compared, then the light has changed visibly, and a second lap differs from the first in light and in life.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "light and life move on"
- **Arrange:** Pictures at the same place on lap 1 and lap 2.
- **Act:** Compare them.
- **Assert:** The light and the birds, boats, animals or people differ.

### L2-113 AC5

> Given five races with the same settings, when their events are listed, then the order of passes and surges differs in each, while each can be repeated from its seed.

- **Proof:** Unit test — `frontend/projects/domain/src/racing/race-field.spec.ts`
- **Test:** "no two races are alike"
- **Arrange:** Five seeds with the same settings, and one seed twice.
- **Act:** Run each race and list passes and surges.
- **Assert:** The five lists differ. The repeated seed gives the same list.

### L2-113 AC6

> Given variety in the scene, when the run screen is compared at any two moments, then no panel or number was added to the screen for it.

- **Proof:** Playwright — `frontend/e2e/specs/course/draw-the-place.spec.ts`
- **Test:** "variety adds nothing to the screen"
- **Arrange:** A race at three points of the route.
- **Act:** List the panels and numbers.
- **Assert:** The lists are the same.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A layer that cannot load is left out, logged and tried once more. Ground and path are required: without them the simple view shows (L2-066). | [L2-066 AC1](../render-and-fall-back/acceptance-tests.md#l2-066-ac1), [F1](#f1) |
| F2 | A layer that throws in `update()` is switched off for the run. The rest is drawn. | [F2](#f2) |

### F1

> A layer that cannot load is left out, logged and tried once more. Ground and path are required: without them the simple view shows (L2-066).

- **Traces to:** [L2-106](../../../specs/L2.md#l2-106-one-failure-never-ends-a-run)
- **Proof:** Unit test — `frontend/projects/world/src/scene/course-world.spec.ts`
- **Test:** "one missing layer does not cost the course"
- **Arrange:** `CourseWorld` with fake layers. The plant layer's `load()` rejects. In a second case the ground layer's does.
- **Act:** Open the scene and draw 10 frames.
- **Assert:** Without plants the scene is ready and every other layer is updated. The plant layer was tried twice and logged. Without ground the scene reports `failed`, which leads to the simple view.
- **Failure and recovery:** When the plant layer's second try succeeds, it is updated from the next frame.

### F2

> A layer that throws in `update()` is switched off for the run. The rest is drawn.

- **Traces to:** [L2-106](../../../specs/L2.md#l2-106-one-failure-never-ends-a-run)
- **Proof:** Unit test — `frontend/projects/world/src/scene/course-world.spec.ts`
- **Test:** "a layer that throws is switched off alone"
- **Arrange:** `CourseWorld` with fake layers, of which the life layer throws in `update()`.
- **Act:** Draw 10 frames.
- **Assert:** The life layer is not called after it threw, one entry is logged, and the other layers are updated in all 10 frames.
- **Failure and recovery:** Close the scene and open one for a new run. The life layer is updated again.
