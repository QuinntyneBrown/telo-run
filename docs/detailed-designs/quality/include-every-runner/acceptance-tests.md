# Acceptance tests: include every runner

Each scenario shall fail for the expected reason before the code of
[include every runner](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `axe` reports a missing heading, or no live region is found.

## Test data and page objects

Every page object. `axe` from `@axe-core/playwright` with the WCAG 2.0, 2.1 and 2.2 A and AA rules. Data fills every screen,
and each state is opened.

## [L2-101](../../../specs/L2.md#l2-101-wcag-22-aa): WCAG 2.2 AA

### L2-101 AC1

> Given every screen and state, when it is checked automatically against WCAG 2.2 A and AA rules, then there is no violation.

- **Proof:** Playwright — `frontend/e2e/specs/quality/accessibility.spec.ts`
- **Test:** "no automatic violation anywhere"
- **Arrange:** Each route, panel, dialog and run state, in the normal and reduced motion settings.
- **Act:** Run `axe`.
- **Assert:** The list of violations is empty for each.

### L2-101 AC2

> Given every screen, when it is reviewed by hand with a checklist of all WCAG 2.2 A and AA criteria, then each has a result and evidence in `docs/accessibility.md`, and none fails.

- **Proof:** Documented review — `docs/accessibility.md`
- **Test:** "every criterion is reviewed by hand"
- **Arrange:** The checklist of all A and AA criteria.
- **Act:** A reviewer uses each screen with a keyboard, VoiceOver and zoom.
- **Assert:** Each criterion has a result and evidence, and none fails.

### L2-101 AC3

> Given 200 % zoom and 400 % at 1280 pixels wide, when a screen is used, then all content and features remain, without scrolling in two directions apart from the map and the course.

- **Proof:** Playwright — `frontend/e2e/specs/quality/accessibility.spec.ts`
- **Test:** "zoom keeps everything"
- **Arrange:** 1280 wide at 200 % and 400 %, which equal 640 and 320 CSS pixels.
- **Act:** Open each screen and use its controls.
- **Assert:** Every control can be reached and the page scrolls in one direction only, apart from the map and the course.

### L2-101 AC4

> Given text spacing set as WCAG 1.4.12 describes, when a screen shows, then no text is lost.

- **Proof:** Playwright — `frontend/e2e/specs/quality/accessibility.spec.ts`
- **Test:** "wider text spacing loses nothing"
- **Arrange:** The spacing of WCAG 1.4.12 added as a style.
- **Act:** Open each screen.
- **Assert:** No text is cut or overlaps.

### L2-101 AC5

> Given the course view, when assistive technology reads it, then it has a name and a text equivalent of place, gaps and distance, and nothing depends on seeing the scene.

- **Proof:** Playwright — `frontend/e2e/specs/quality/accessibility.spec.ts`
- **Test:** "the race can be followed without the picture"
- **Arrange:** A race, with the course and with the simple view.
- **Act:** Read the accessibility tree of the course view.
- **Assert:** It has a name and a text with place, gaps and distance, which changes with the race.

## [L2-102](../../../specs/L2.md#l2-102-contrast-and-colour): Contrast and colour

### L2-102 AC1

> Given text and essential graphics, when contrast is measured, then text has at least 4.5 to 1, large text and controls at least 3 to 1.

- **Proof:** Playwright — `frontend/e2e/specs/quality/contrast.spec.ts`
- **Test:** "text and controls stand out"
- **Arrange:** Each screen and state.
- **Act:** Compute the contrast of each text, icon and control edge.
- **Assert:** At least 4.5 to 1 for text, and 3 to 1 for large text and controls.

### L2-102 AC2

> Given metrics over the course, when contrast is measured at the brightest and darkest of the review viewpoints, then they still have 4.5 to 1, by a backing if needed.

- **Proof:** Playwright — `frontend/e2e/specs/quality/contrast.spec.ts`; Documented review — `docs/course/review/README.md`
- **Test:** "figures stand out over the course"
- **Arrange:** The run screen over a white, a black and the two review pictures.
- **Act:** Measure the pixels behind and in each figure.
- **Assert:** At least 4.5 to 1. The review repeats it on the real scene.

### L2-102 AC3

> Given any state, source, runner or result, when colour marks it, then text, shape or an icon marks it too.

- **Proof:** Playwright — `frontend/e2e/specs/quality/contrast.spec.ts`
- **Test:** "colour is never alone"
- **Arrange:** Band states, sources, kinds of runners and results, in greyscale.
- **Act:** Read text, shape and icon of each.
- **Assert:** Each pair of meanings differs without colour.

### L2-102 AC4

> Given forced colours or a high contrast setting, when a screen shows, then all controls and focus marks can be seen.

- **Proof:** Playwright — `frontend/e2e/specs/quality/contrast.spec.ts`
- **Test:** "forced colours keep controls and focus"
- **Arrange:** `forcedColors: 'active'`.
- **Act:** Tab through Home, the run and settings.
- **Assert:** Each control has a visible edge and each focus mark is seen.

## [L2-103](../../../specs/L2.md#l2-103-focus-and-screen-readers): Focus and screen readers

### L2-103 AC1

> Given any control, when it gets focus by keyboard, then a focus mark at least 2 CSS pixels thick with 3 to 1 contrast shows and nothing covers it.

- **Proof:** Playwright — `frontend/e2e/specs/quality/focus.spec.ts`
- **Test:** "focus is always visible"
- **Arrange:** Each screen.
- **Act:** Tab through it all.
- **Assert:** Each focused control has a mark at least 2 pixels thick with 3 to 1 contrast, and its box is not covered.

### L2-103 AC2

> Given a dialog or panel, when it opens and closes, then focus moves into it and back to where it was. Focus never gets lost.

- **Proof:** Playwright — `frontend/e2e/specs/quality/focus.spec.ts`
- **Test:** "focus goes in and comes back"
- **Arrange:** Each dialog and panel.
- **Act:** Open it with the keyboard, tab past its end, and close it.
- **Assert:** Focus is inside while it is open and then on the control that opened it.
- **Failure and recovery:** When that control is gone, focus is on the main heading.

### L2-103 AC3

> Given a run, when the numbers change, then they are not announced one by one. The start, each kilometre or mile, place changes at most once in 10 seconds, pause, errors and the finish are.

- **Proof:** Playwright — `frontend/e2e/specs/quality/focus.spec.ts`
- **Test:** "only events are spoken"
- **Arrange:** A race with four changes of place in 12 seconds, a split, a pause, a lost band and a finish, with the live regions recorded.
- **Act:** Run through it.
- **Assert:** The start, split, pause, error and finish are spoken. Places come at most once in 10 seconds, with the newest. No changing figure is in a live region.

### L2-103 AC4

> Given a message that needs action, when it shows, then it is announced at once. Others wait for a pause.

- **Proof:** Playwright — `frontend/e2e/specs/quality/focus.spec.ts`
- **Test:** "urgent messages come first"
- **Arrange:** Storage full at the end of a run, and a polite split waiting.
- **Act:** Raise both.
- **Assert:** The error is in the assertive region at once. The split follows in the polite one.

### L2-103 AC5

> Given each screen, when it opens, then it has its own title, one main heading, landmarks and a language set.

- **Proof:** Playwright — `frontend/e2e/specs/quality/focus.spec.ts`; Documented review — `docs/accessibility.md`
- **Test:** "each screen has its structure"
- **Arrange:** Each route.
- **Act:** Read title, headings, landmarks and language.
- **Assert:** The title is unique, there is one `h1`, `main` and `nav` exist, and `lang` is `en`. A reviewer confirms the order with a screen reader.

## [L2-104](../../../specs/L2.md#l2-104-reduced-motion): Reduced motion

### L2-104 AC1

> Given the device asks for reduced motion, when the course is drawn, then there are no camera sweeps, shake, bob or zoom, and the view follows the path steadily.

- **Proof:** Playwright — `frontend/e2e/specs/quality/reduced-motion.spec.ts`; Documented review — `docs/accessibility.md`
- **Test:** "the camera only follows"
- **Arrange:** `reducedMotion: 'reduce'`, a race.
- **Act:** Run through start, final stretch and finish.
- **Assert:** No composed view is named in the course description. A reviewer sees no sweep, bob, shake or zoom on the real course.

### L2-104 AC2

> Given reduced motion, when screens change, then slides, parallax, confetti and other decorative movement are replaced by a plain change or a fade of at most 200 ms.

- **Proof:** Playwright — `frontend/e2e/specs/quality/reduced-motion.spec.ts`
- **Test:** "decoration does not move"
- **Arrange:** The same.
- **Act:** Open panels, change screens and finish.
- **Assert:** No animation or transition runs longer than 200 ms, and none moves an element. There is no confetti.

### L2-104 AC3

> Given settings, when the runner chooses reduced, full or same as the device, then it is applied at once and kept.

- **Proof:** Playwright — `frontend/e2e/specs/quality/reduced-motion.spec.ts`
- **Test:** "the setting acts at once and is kept"
- **Arrange:** The device asks for no preference.
- **Act:** Choose reduced, then full, then same as device, with a reload after each.
- **Assert:** `data-motion` and the camera's behaviour follow at once and after the reload.

### L2-104 AC4

> Given reduced motion, when a race runs, then all of its information is still there, and the simple view of L2-066 is offered.

- **Proof:** Playwright — `frontend/e2e/specs/quality/reduced-motion.spec.ts`
- **Test:** "nothing of the race is lost"
- **Arrange:** The same race with full and reduced motion.
- **Act:** Compare messages, places, gaps and results.
- **Assert:** They are equal, and "Use the simple view" is offered once.

### L2-104 AC5

> Given any motion setting, when a screen shows, then nothing flashes more than 3 times a second.

- **Proof:** Playwright — `frontend/e2e/specs/quality/reduced-motion.spec.ts`; Documented review — `docs/course/review/README.md`
- **Test:** "nothing flashes"
- **Arrange:** Each screen and the finish, at 30 pictures a second.
- **Act:** Count changes of brightness as WCAG defines a flash.
- **Assert:** At most 3 in any second. The review repeats it for the real course.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A focus target that is gone sends focus to the main heading. | [L2-103 AC2](#l2-103-ac2) |
| F2 | A browser without `prefers-reduced-motion` counts as full motion, and the setting still works. | [L2-104 AC3](#l2-104-ac3), [F2](#f2) |
| F3 | When the scene is lost, the course description goes on, because it reads the race and not the scene. | [L2-101 AC5](#l2-101-ac5), [F3](#f3) |

### F2

> A browser without `prefers-reduced-motion` counts as full motion, and the setting still works.

- **Traces to:** [L2-104](../../../specs/L2.md#l2-104-reduced-motion)
- **Proof:** Playwright — `frontend/e2e/specs/quality/reduced-motion.spec.ts`
- **Test:** "the setting works where the browser has no preference"
- **Arrange:** `matchMedia` answers as for an unknown feature when asked for `prefers-reduced-motion`.
- **Act:** Open the app, then choose reduced motion in settings.
- **Assert:** `data-motion` reads full at first, without an error, and reduced at once after the choice.
- **Failure and recovery:** Choose "Same as device" and reload. It reads full again.

### F3

> When the scene is lost, the course description goes on, because it reads the race and not the scene.

- **Traces to:** [L2-101](../../../specs/L2.md#l2-101-wcag-22-aa)
- **Proof:** Playwright — `frontend/e2e/specs/quality/accessibility.spec.ts`
- **Test:** "the description goes on without the scene"
- **Arrange:** A race on the course view at 1 minute.
- **Act:** Lose the graphics context twice, then run the clock until a place changes.
- **Assert:** The course view still has its name, and its text gives the new place, gaps and distance.
- **Failure and recovery:** Press "Try the course again". The course view returns, and the text goes on from the same race.
