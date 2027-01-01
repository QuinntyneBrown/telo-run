# Acceptance tests: fit every screen

Each scenario shall fail for the expected reason before the code of
[fit every screen](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** at 320 the run screen scrolls sideways.

## Test data and page objects

Every page object, `RunPage` with each panel, and a helper that compares boxes. Widths of 320, 375, 576, 768, 992, 1200
and 1920, and the sizes 667 × 375 and 1194 × 834.

## [L2-098](../../../specs/L2.md#l2-098-layout-at-every-width): Layout at every width

### L2-098 AC1

> Given widths of 320, 375, 576, 768, 992, 1200 and 1920 CSS pixels, when every screen is opened, then nothing is cut off, overlaps or scrolls sideways. Below 576 the layout has a single column.

- **Proof:** Playwright — `frontend/e2e/specs/quality/layout.spec.ts`
- **Test:** "every screen fits every width"
- **Arrange:** Filled data, and each route and run state.
- **Act:** Open each at the seven widths.
- **Assert:** The page's width equals the viewport's, no text is cut, and no two controls overlap. Below 576 there is one column.

### L2-098 AC2

> Given a phone held sideways, 667 by 375, when the run screen shows, then speed, distance, place and pause are visible without scrolling.

- **Proof:** Playwright — `frontend/e2e/specs/quality/layout.spec.ts`
- **Test:** "a phone on its side shows the essentials"
- **Arrange:** 667 × 375, a race.
- **Act:** Read the screen.
- **Assert:** Speed, distance left, place and "Pause run" are inside the viewport. In a free run distance is too.

### L2-098 AC3

> Given a tablet turned during a run, when the layout changes, then it settles within 1 second and nothing in the run changes.

- **Proof:** Playwright — `frontend/e2e/specs/quality/layout.spec.ts`
- **Test:** "turning a tablet changes only the layout"
- **Arrange:** A race at 834 × 1194 with video.
- **Act:** Turn to 1194 × 834 and run the clock 1 second.
- **Assert:** The layout is settled, the time went on, and the player and course elements are the same ones.

### L2-098 AC4

> Given a TV of 1920 by 1080 or wider, when the run screen shows, then text and controls grow with the screen and content keeps 5 % clear of the edges.

- **Proof:** Playwright — `frontend/e2e/specs/quality/layout.spec.ts`
- **Test:** "a TV is larger and keeps its edges free"
- **Arrange:** 1920 × 1080 and 3840 × 2160.
- **Act:** Read boxes and text sizes.
- **Assert:** Text and controls are larger than at 1194 × 834 and grow with the screen. Everything is 5 % away from each edge.

### L2-098 AC5

> Given the runner chooses full screen, when the browser supports it, then the run fills the screen, and leaving it does not affect the run.

- **Proof:** Playwright — `frontend/e2e/specs/quality/layout.spec.ts`
- **Test:** "full screen comes and goes"
- **Arrange:** A run, with full screen available and then missing.
- **Act:** Press "Full screen", then Escape.
- **Assert:** The run fills the screen, then returns, and the time never stopped. Where it is missing there is no button.

## [L2-099](../../../specs/L2.md#l2-099-readable-and-usable-at-running-pace): Readable and usable at running pace

### L2-099 AC1

> Given a run at 768 CSS pixels or wider, when digits are measured, then place, gaps, pace and distance left, or speed, pace and distance in a free run, are at least 8 % of the viewport's height, and all others at least 3 %. Below 768 they are at least 32 and 20 CSS pixels high.

- **Proof:** Playwright — `frontend/e2e/specs/quality/running-pace.spec.ts`
- **Test:** "figures are large enough"
- **Arrange:** A race and a free run at 768, 1194 and 1920, then at 375.
- **Act:** Measure the drawn height of digits.
- **Assert:** From 768, key figures are at least 8 % and others 3 % of the height. Below, at least 32 and 20 pixels.

### L2-099 AC2

> Given a run, when any text shows, then none is smaller than 18 CSS pixels, except inside the YouTube player and map attribution.

- **Proof:** Playwright — `frontend/e2e/specs/quality/running-pace.spec.ts`
- **Test:** "no small text in a run"
- **Arrange:** Each run state and panel.
- **Act:** Read the computed size of every text.
- **Assert:** None is below 18 pixels, apart from the YouTube player and the map's credit.

### L2-099 AC3

> Given controls used in a run, when they are measured, then each is at least 64 by 64 CSS pixels, or 56 by 56 below 576, with at least 8 between them.

- **Proof:** Playwright — `frontend/e2e/specs/quality/running-pace.spec.ts`
- **Test:** "controls are wide and apart"
- **Arrange:** The same, at 320 and 1194.
- **Act:** Read each control's box.
- **Assert:** At least 64 × 64, or 56 × 56 below 576, with at least 8 between any two.

### L2-099 AC4

> Given a run, when controls are used, then none needs a drag, long press, double press, hover or two fingers. Holding a speed button is a convenience only.

- **Proof:** Playwright — `frontend/e2e/specs/quality/running-pace.spec.ts`
- **Test:** "single presses are enough"
- **Arrange:** A race.
- **Act:** Do everything in a run with single clicks only.
- **Assert:** Speed, incline, pause, details, field, map, view, music and end all work.

### L2-099 AC5

> Given 10 people a metre from an 11-inch tablet, when each sees the run screen for 1 second, then at least 9 name the place and the gap. This needs people, and is not verified until it is done.

- **Proof:** Hardware checklist, not verified — `docs/hardware-checks.md`; Documented review — `docs/hardware-checks.md`
- **Test:** "a glance is enough"
- **Arrange:** 10 people, an 11-inch tablet and a still picture of a race, a metre away.
- **Act:** Each sees it for 1 second and says the place and the gap.
- **Assert:** At least 9 name both. Not verified until it is done with people.

### L2-099 AC6

> Given numbers that change, when they update, then they do not move or resize what is around them.

- **Proof:** Playwright — `frontend/e2e/specs/quality/running-pace.spec.ts`
- **Test:** "changing numbers move nothing"
- **Arrange:** A race run from 9:59 to 10:01, pace from 9:59 to 10:01, and place from 10 to 9.
- **Act:** Compare the boxes of the neighbours.
- **Assert:** They are the same.

### L2-099 AC7

> Given a run, when the runner does nothing, then the main metrics, speed control and pause never hide.

- **Proof:** Playwright — `frontend/e2e/specs/quality/running-pace.spec.ts`
- **Test:** "nothing hides by itself"
- **Arrange:** A run.
- **Act:** Run the clock 10 minutes without input.
- **Assert:** Main metrics, speed control and "Pause run" are visible.

## [L2-100](../../../specs/L2.md#l2-100-touch-and-keyboard): Touch and keyboard

### L2-100 AC1

> Given every feature, when only touch or only a keyboard is used, then it can be completed. The browser's own device chooser is outside the app.

- **Proof:** Playwright — `frontend/e2e/specs/quality/keyboard-and-touch.spec.ts`
- **Test:** "each way works alone"
- **Arrange:** The success path of L2-001.
- **Act:** Do it with the keyboard only, then with touch only.
- **Assert:** Both reach the results and the ghost race.

### L2-100 AC2

> Given a run, when the runner presses P or M, then the run pauses or resumes, or music opens, and these letters can be turned off in settings.

- **Proof:** Playwright — `frontend/e2e/specs/quality/keyboard-and-touch.spec.ts`
- **Test:** "letters pause and open music"
- **Arrange:** A run.
- **Act:** Press P, P and M. Then turn letters off in settings and repeat.
- **Assert:** The run pauses, resumes and music opens. Afterwards nothing happens.

### L2-100 AC3

> Given a run, when Escape is pressed, then the top panel closes, and if none is open nothing happens.

- **Proof:** Playwright — `frontend/e2e/specs/quality/keyboard-and-touch.spec.ts`
- **Test:** "Escape closes one panel"
- **Arrange:** The music panel open in a run.
- **Act:** Press Escape twice.
- **Assert:** The first closes it with focus on its button. The second does nothing, and the run goes on.

### L2-100 AC4

> Given a text field has focus, when a shortcut's key is pressed, then it types and does not act.

- **Proof:** Playwright — `frontend/e2e/specs/quality/keyboard-and-touch.spec.ts`
- **Test:** "keys type in a field"
- **Arrange:** The rename field in a run.
- **Act:** Type "Pump M".
- **Assert:** The field holds "Pump M". The run is not paused and no panel opened.

### L2-100 AC5

> Given help, when it opens, then it lists every shortcut.

- **Proof:** Playwright — `frontend/e2e/specs/quality/keyboard-and-touch.spec.ts`
- **Test:** "help lists every key"
- **Arrange:** The help page.
- **Act:** Compare its list with the keys that act in a run.
- **Assert:** Every key in the table is there.

## [L2-114](../../../specs/L2.md#l2-114-visual-parity-with-the-design): Visual parity with the design

### L2-114 AC1

> Given any screen, dialog, notification or state in the approved designs, when the app draws it with the same data, size, theme, fonts and browser, with time and movement held still, then the app, the HTML mock and the approved design have zero differing pixels between them. No mask, resize or tolerance is used, and two captures of each are identical.

- **Proof:** Playwright — `frontend/e2e/parity/parity.spec.ts`
- **Test:** "the app is the design"
- **Arrange:** Every case, with its data, clock and seed held.
- **Act:** Capture design, mock and app twice each.
- **Assert:** Both captures of each are identical. Design, mock and app differ by zero pixels.

### L2-114 AC2

> Given the approved designs, when their frames, states, sizes and themes are listed, then every one has a case, and every screen and state the app can reach has an approved design. A missing case or design is a failure, not an exception.

- **Proof:** Playwright — `frontend/e2e/parity/parity.spec.ts`
- **Test:** "no case is missing"
- **Arrange:** The frames in `docs/designs.md`, the mock manifest and the app's routes and states.
- **Act:** Compare the three lists with the cases.
- **Assert:** Each entry has exactly one case, and no case lacks a design.

### L2-114 AC3

> Given an issue that changes what is seen, when it is marked Completed, then its cases already pass. None is left for the parity check at the end.

- **Proof:** Documented review — the issue's checklist in `docs/issues/`; Playwright — `frontend/e2e/parity/parity.spec.ts`
- **Test:** "parity belongs to the issue"
- **Arrange:** An issue that changes a screen.
- **Act:** Run `npm run parity` for its screens before completing it.
- **Assert:** Zero differences, and the totals are written in the issue.

### L2-114 AC4

> Given the runners and the course, when the app's own frames of every camera shot and run state are put beside the approved pictures in docs/design-rounds/runner-and-cameras, then an independent reviewer scores body, face and hands, cloth, motion, light and framing at least 4 of 5 each, and prefers none of the approved pictures.

- **Proof:** Documented review — `docs/course/review/README.md`
- **Test:** "the live runners reach the approved look"
- **Arrange:** App frames of Chase, Side, Front, Duel, Ground, Sky and Finish on the high tier, and a recording of each.
- **Act:** Put each beside its approved picture or film. A reviewer who did not build them scores both, without being told which is which.
- **Assert:** Each of the six scores is at least 4 of 5, and none is below the approved picture's.

### L2-114 AC5

> Given app frames that pass AC4, when they replace the pictures in the approved designs and the mocks, then AC1 covers the course picture too, at a fixed seed, place, time and quality tier on one named computer. A frame that fails AC4 never becomes the design.

- **Proof:** Playwright — `frontend/e2e/parity/parity.spec.ts`
- **Test:** "the live course matches its own design"
- **Arrange:** The approved app frames, and the named computer.
- **Act:** Draw each shot and run state again.
- **Assert:** Zero differing pixels over the whole screen.

### L2-114 AC6

> Given any difference, when it is repaired, then the app or the mock changes. The approved design and its reference captures never change to make a check pass, except as AC5 allows.

- **Proof:** Documented review — the commit history of `frontend/e2e/parity/references/`
- **Test:** "references are not bent"
- **Arrange:** All changes to references since the design was locked.
- **Act:** Read each commit.
- **Assert:** Each follows a newly approved design or AC5. None was made to pass a check.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | Full screen that is refused leaves the page as it was, without a message. Leaving it never touches the run. | [L2-098 AC5](#l2-098-ac5), [F1](#f1) |
| F2 | A turned tablet changes only the layout class. No component is made again, so the course, video and run go on. | [L2-098 AC3](#l2-098-ac3) |
| F3 | On a low screen the course gives up its room first. Figures and pause never do. | [L2-098 AC2](#l2-098-ac2), [F3](#f3) |

### F1

> Full screen that is refused leaves the page as it was, without a message. Leaving it never touches the run.

- **Traces to:** [L2-098](../../../specs/L2.md#l2-098-layout-at-every-width)
- **Proof:** Playwright — `frontend/e2e/specs/quality/layout.spec.ts`
- **Test:** "a refused full screen changes nothing, and can be tried again"
- **Arrange:** A race at 1 minute. `fullScreen.refuse()` makes `requestFullscreen()` reject with a `TypeError`, as a browser does.
- **Act:** `run.toggleFullScreen()`, then run the clock 5 seconds.
- **Assert:** The boxes of the metrics, course, speed control and "Pause run" are the same as before. The button still reads "Full screen", no message or alert shows, and no error is unhandled. Time and distance went on.
- **Failure and recovery:** `fullScreen.allow()`, then `run.toggleFullScreen()` again. The run fills the screen and the button reads "Leave full screen". Escape brings the page back, and the time never stopped.

### F3

> On a low screen the course gives up its room first. Figures and pause never do.

- **Traces to:** [L2-098](../../../specs/L2.md#l2-098-layout-at-every-width)
- **Proof:** Playwright — `frontend/e2e/specs/quality/layout.spec.ts`
- **Test:** "the course gives up its room first"
- **Arrange:** A race at 1194 × 834.
- **Act:** Lower the height to 600, then to 480.
- **Assert:** At each step the course is less high than before. The key figures stay at least 8 % of the height, "Pause run" stays at least 64 × 64, and all are inside the viewport.
- **Failure and recovery:** Return to 834. The course has its first height again, and the run went on.

## [L2-112](../../../specs/L2.md#l2-112-simple-white-and-free-of-filler): Simple, white and free of filler

### L2-112 AC1

> Given any screen other than a run in progress, when it opens, then it has one main action and at most two other choices besides the main navigation. Everything else opens from a visible control in one tap and closes in one.

- **Proof:** Playwright — `frontend/e2e/specs/quality/fit-every-screen.spec.ts`
- **Test:** "one main action a screen"
- **Arrange:** Each screen outside a run, with typical data.
- **Act:** Count the visible controls in the main area, and open and close each deeper layer.
- **Assert:** One main action and at most two others. Each layer opens in one tap and closes in one.

### L2-112 AC2

> Given any screen, when each word, number, picture and control is listed with its purpose, then each helps the runner at that moment. None is a slogan, a repeated fact, a decorative card or an unneeded caption.

- **Proof:** Documented review — `docs/design-review.md`
- **Test:** "nothing is filler"
- **Arrange:** A picture of every screen.
- **Act:** Write the purpose of each word, number, picture and control.
- **Assert:** Anything without a purpose at that moment is removed, and the screen is reviewed again.

### L2-112 AC3

> Given the light theme, when the computed background, surface and line colours are read, then each neutral has red, green and blue within 4 of each other out of 255, and the page background is #ffffff.

- **Proof:** Playwright — `frontend/e2e/specs/quality/fit-every-screen.spec.ts`
- **Test:** "light neutrals are neutral"
- **Arrange:** Every screen in the light theme.
- **Act:** Read the computed background, surface and line colours.
- **Assert:** The page is #ffffff and each neutral has channels within 4 of each other.

### L2-112 AC4

> Given the Weight screen with two or more weights, when it opens, then the weight chart is the largest thing on it, the total change is its heading, and history and goal are closed until asked for.

- **Proof:** Playwright — `frontend/e2e/specs/quality/fit-every-screen.spec.ts`
- **Test:** "the weight chart is the hero"
- **Arrange:** Twelve weights and a goal.
- **Act:** Open Weight, then History and goal.
- **Assert:** The chart has the largest area and the heading gives the total change. History and goal show only after the tap.

### L2-112 AC5

> Given the run screen, when a race is running, then it shows at most five numbers and the speed on its control, each readable as L2-099 asks. More are one tap deeper.

- **Proof:** Playwright — `frontend/e2e/specs/quality/fit-every-screen.spec.ts`
- **Test:** "five numbers in a race"
- **Arrange:** A race in progress at 320, 1194 and 1920.
- **Act:** Count the visible metrics, then open the details.
- **Assert:** At most five show. The rest appear in the details.
