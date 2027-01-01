# Fit every screen

## Overview

The same app is used on a phone, a tablet on the treadmill, a laptop and a TV. During a run the runner is a metre away
and moving, so figures are large, controls are wide and nothing needs a fine gesture. Everything works by touch and by
keyboard.

Local terms:

- **run layout** — arrangement of the run screen for one class of width and height
- **key figures** — place, gaps, pace and distance left in a race; speed, pace and distance in a free run

## Description

### Building blocks

- **`RunLayout`** (`components`) — CSS grid with named areas: `metrics`, `course`, `speed`, `pause`, `music`, `video`,
  `message` and `panel`. Each has its own area in every layout, so nothing covers another.
- **Design tokens** (`components/src/styles/tokens.scss`) — sizes of figures, text, controls and gaps, set once for each
  class of screen.
- **`Shortcuts`** (`run`) — one list of keys with what they do. Help shows the same list.
- **`FullScreen`** (`api`, `infrastructure`) — enters and leaves, and hides the button where the browser cannot.
- **`PanelStack`** (`run`) — at most one panel is open. Escape closes it and returns focus.

### Layouts

| Class | When | Arrangement |
| --- | --- | --- |
| Phone upright | Width below 576 | One column: key figures, course, speed, pause. Map in one press |
| Phone sideways | Height below 480 | Figures left, course right, pause and speed along the edge |
| Tablet and laptop | 576 to 1919 | Course behind a clear strip of figures, controls below |
| TV | From 1920 | The tablet layout in larger units, with 5 % free at each edge |

### Sizes in a run

| Token | From 768 wide | Below 768 |
| --- | --- | --- |
| Key figure, height of digits | 8 % of the viewport's height | 32 px |
| Other figure, height of digits | 3 % of the viewport's height | 20 px |
| Smallest text | 18 px | 18 px |
| Control | 64 × 64 px | 64 × 64, and 56 × 56 below 576 |
| Space between controls | 8 px | 8 px |

A digit is 0.72 of its font size high in the chosen font, so the font size is the height divided by 0.72. Digits have
one width, and each figure has room for its longest value, so a change moves nothing. On a screen from 1920 wide, text
and controls use a unit of 1 % of the height, with the sizes above as the least.

### Keyboard

| Key | Does |
| --- | --- |
| Up, Down | Speed by 0.1 |
| P | Pause or resume |
| M | Open music |
| Escape | Close the top panel |
| Tab, Enter, Space, arrows | Move, press and choose, as in any page |

P and M can be turned off in settings (WCAG 2.1.4). No key acts while a text field has focus.

### Matching the design

- **`frontend/e2e/parity/cases.json`** — one case for each approved frame, state, size and theme: the Magic Patterns
  frame, the mock file, the app route, its data, and how to hold it still. Built from `docs/designs.md` and the mock
  manifest, and checked against both so that none is missing.
- **`frontend/e2e/parity/references/`** — captures of the approved designs, with the frame, version and hash of each.
- **`parity.spec.ts`** — draws mock and app in the same browser, size, pixel ratio, fonts, clock and language, each
  twice, and compares all pairs. It writes the difference as a picture. `npm run parity -- <screen>` runs one screen.
- **Holding still.** The test hooks freeze time, movement, seed and quality tier, and wait for fonts and pictures.
- **The course picture** starts as a concept from Blender. While it does, the parity cases show that same approved
  picture in the course's place, and the live course is judged beside it by review. Once the app's own frames pass,
  they become the design, and the cases compare the live course.
- **One computer.** Graphics chips round differently, so the live course is compared on one named computer, browser
  and graphics chip. The rest of the screen is compared everywhere.

### Interfaces and data

```ts
interface Shortcut { key: string; label: string; when: 'run' | 'anywhere'; act(): void; isLetter: boolean; }
```

### Failure handling

- Full screen that is refused leaves the page as it was, without a message. Leaving it never touches the run.
- A turned tablet changes only the layout class. No component is made again, so the course, video and run go on.
- On a low screen the course gives up its room first. Figures and pause never do.

### Security and privacy

Nothing here reads or stores personal data. The class of screen is not recorded.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-098`](../../../specs/L2.md#l2-098-layout-at-every-width) | [`L1-024`](../../../specs/L1.md#l1-024-any-screen-at-running-pace) | **Layout at every width.**<br>**AC1.** Given widths of 320, 375, 576, 768, 992, 1200 and 1920 CSS pixels, when every screen is opened, then nothing is cut off, overlaps or scrolls sideways. Below 576 the layout has a single column.<br>**AC2.** Given a phone held sideways, 667 by 375, when the run screen shows, then speed, distance, place and pause are visible without scrolling.<br>**AC3.** Given a tablet turned during a run, when the layout changes, then it settles within 1 second and nothing in the run changes.<br>**AC4.** Given a TV of 1920 by 1080 or wider, when the run screen shows, then text and controls grow with the screen and content keeps 5 % clear of the edges.<br>**AC5.** Given the runner chooses full screen, when the browser supports it, then the run fills the screen, and leaving it does not affect the run. |
| [`L2-099`](../../../specs/L2.md#l2-099-readable-and-usable-at-running-pace) | [`L1-024`](../../../specs/L1.md#l1-024-any-screen-at-running-pace) | **Readable and usable at running pace.**<br>**AC1.** Given a run at 768 CSS pixels or wider, when digits are measured, then place, gaps, pace and distance left, or speed, pace and distance in a free run, are at least 8 % of the viewport's height, and all others at least 3 %. Below 768 they are at least 32 and 20 CSS pixels high.<br>**AC2.** Given a run, when any text shows, then none is smaller than 18 CSS pixels, except inside the YouTube player and map attribution.<br>**AC3.** Given controls used in a run, when they are measured, then each is at least 64 by 64 CSS pixels, or 56 by 56 below 576, with at least 8 between them.<br>**AC4.** Given a run, when controls are used, then none needs a drag, long press, double press, hover or two fingers. Holding a speed button is a convenience only.<br>**AC5.** Given 10 people a metre from an 11-inch tablet, when each sees the run screen for 1 second, then at least 9 name the place and the gap. This needs people, and is not verified until it is done.<br>**AC6.** Given numbers that change, when they update, then they do not move or resize what is around them.<br>**AC7.** Given a run, when the runner does nothing, then the main metrics, speed control and pause never hide. |
| [`L2-100`](../../../specs/L2.md#l2-100-touch-and-keyboard) | [`L1-024`](../../../specs/L1.md#l1-024-any-screen-at-running-pace) | **Touch and keyboard.**<br>**AC1.** Given every feature, when only touch or only a keyboard is used, then it can be completed. The browser's own device chooser is outside the app.<br>**AC2.** Given a run, when the runner presses P or M, then the run pauses or resumes, or music opens, and these letters can be turned off in settings.<br>**AC3.** Given a run, when Escape is pressed, then the top panel closes, and if none is open nothing happens.<br>**AC4.** Given a text field has focus, when a shortcut's key is pressed, then it types and does not act.<br>**AC5.** Given help, when it opens, then it lists every shortcut. |
| [`L2-112`](../../../specs/L2.md#l2-112-simple-white-and-free-of-filler) | [`L1-024`](../../../specs/L1.md#l1-024-any-screen-at-running-pace) | **Simple, white and free of filler.**<br>**AC1.** Given any screen other than a run in progress, when it opens, then it has one main action and at most two other choices besides the main navigation. Everything else opens from a visible control in one tap and closes in one.<br>**AC2.** Given any screen, when each word, number, picture and control is listed with its purpose, then each helps the runner at that moment. None is a slogan, a repeated fact, a decorative card or an unneeded caption.<br>**AC3.** Given the light theme, when the computed background, surface and line colours are read, then each neutral has red, green and blue within 4 of each other out of 255, and the page background is #ffffff.<br>**AC4.** Given the Weight screen with two or more weights, when it opens, then the weight chart is the largest thing on it, the total change is its heading, and history and goal are closed until asked for.<br>**AC5.** Given the run screen, when a race is running, then it shows at most five numbers and the speed on its control, each readable as L2-099 asks. More are one tap deeper. |
| [`L2-114`](../../../specs/L2.md#l2-114-visual-parity-with-the-design) | [`L1-024`](../../../specs/L1.md#l1-024-any-screen-at-running-pace) | **Visual parity with the design.**<br>**AC1.** Given any screen, dialog, notification or state in the approved designs, when the app draws it with the same data, size, theme, fonts and browser, with time and movement held still, then the app, the HTML mock and the approved design have zero differing pixels between them. No mask, resize or tolerance is used, and two captures of each are identical.<br>**AC2.** Given the approved designs, when their frames, states, sizes and themes are listed, then every one has a case, and every screen and state the app can reach has an approved design. A missing case or design is a failure, not an exception.<br>**AC3.** Given an issue that changes what is seen, when it is marked Completed, then its cases already pass. None is left for the parity check at the end.<br>**AC4.** Given the runners and the course, when the app's own frames of every camera shot and run state are put beside the approved pictures in docs/design-rounds/runner-and-cameras, then an independent reviewer scores body, face and hands, cloth, motion, light and framing at least 4 of 5 each, and prefers none of the approved pictures.<br>**AC5.** Given app frames that pass AC4, when they replace the pictures in the approved designs and the mocks, then AC1 covers the course picture too, at a fixed seed, place, time and quality tier on one named computer. A frame that fails AC4 never becomes the design.<br>**AC6.** Given any difference, when it is repaired, then the app or the mock changes. The approved design and its reference captures never change to make a check pass, except as AC5 allows. |

## Diagrams

### System context

The runner touches controls or types in Telo Run. Telo Run fits its layout to the tablet system.

![C4 system context for fit every screen](diagrams/c4-context.png)

### Containers

One set of components serves every screen.

![C4 container view for fit every screen](diagrams/c4-container.png)

### Components

Layout is CSS. Shortcuts and panels are small services.

![C4 component view for fit every screen](diagrams/c4-component.png)

### Class structure

A shortcut is data, so the help page and the key handler cannot differ.

![Class diagram for fit every screen](diagrams/class-structure.png)

### Behaviour — keys during a run

A key types in a field and acts elsewhere (L2-100).

![Sequence diagram: keys during a run](diagrams/sequence-keys.png)
