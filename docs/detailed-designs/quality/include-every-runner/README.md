# Include every runner

## Overview

The app meets WCAG 2.2 at level AA. Runners who cannot see the scene, cannot tell colours apart, use a screen reader or
feel sick from motion get the same race. Accessibility is built into the shared components, so every screen has it.

Local terms:

- **announcer** — one place that speaks to screen readers, and limits how often
- **backing** — panel behind figures that keeps their contrast over the course
- **motion setting** — reduced, full, or the same as the device

## Description

### Building blocks

- **`Announcer`** (`api`, `infrastructure`) — two live regions, one polite and one assertive, and a queue.
  `RaceAnnouncer` (`run`) decides what to say in a run.
- **`CourseDescription`** (`components`) — name of the course view and a text with place, gaps and distance.
- **`FocusKeeper`** (`components`) — moves focus into a dialog or panel, keeps it there, and returns it.
- **`PageTitle`** (`run`) — title for each route. The `h1` gets focus after a change of route.
- **`MotionPolicy`** (`api`, `infrastructure`) — joins the setting with `prefers-reduced-motion`. CSS reads it from
  `data-motion` on the root, and the camera from the service.
- **Colour tokens** — each text colour is paired with the backing it may stand on. `contrast.check` in the browser test
  reads each pair.
- **`docs/accessibility.md`** — every A and AA criterion with a result and evidence for each screen.

### What is announced in a run

| Event | How |
| --- | --- |
| Start, pause, resume, finish | At once |
| Each kilometre or mile | Polite |
| Change of place | Polite, at most once in 10 seconds, newest only |
| Error that needs an action | At once |
| Anything else | Waits for a pause in speech. Figures are never announced by themselves |

### Contrast over the course

Figures stand on a backing with a dark colour at 72 % or more, so white text has at least 4.5 to 1 over any picture
behind it, even pure white. The figure holds without reading the scene. A test measures it at the brightest and darkest
review viewpoints.

### Motion

| With reduced motion | Instead |
| --- | --- |
| Camera sweeps, bob, shake and zoom | Steady follow |
| Slides and parallax | Plain change, or a fade of at most 200 ms |
| Confetti and waves of light | Nothing |
| Full-strength course | The simple view is offered once |

Nothing flashes more than 3 times a second under any setting.

### Interfaces and data

```ts
interface Announcer { say(text: string, urgency: 'now' | 'polite', key?: string): void; }
```

A new text with the same `key` replaces the one that waits, so old places are never read out.

### Failure handling

- A focus target that is gone sends focus to the main heading.
- A browser without `prefers-reduced-motion` counts as full motion, and the setting still works.
- When the scene is lost, the course description goes on, because it reads the race and not the scene.

### Security and privacy

Settings stay on the device. The app does not record that assistive technology is in use.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-101`](../../../specs/L2.md#l2-101-wcag-22-aa) | [`L1-025`](../../../specs/L1.md#l1-025-accessibility) | **WCAG 2.2 AA.**<br>**AC1.** Given every screen and state, when it is checked automatically against WCAG 2.2 A and AA rules, then there is no violation.<br>**AC2.** Given every screen, when it is reviewed by hand with a checklist of all WCAG 2.2 A and AA criteria, then each has a result and evidence in `docs/accessibility.md`, and none fails.<br>**AC3.** Given 200 % zoom and 400 % at 1280 pixels wide, when a screen is used, then all content and features remain, without scrolling in two directions apart from the map and the course.<br>**AC4.** Given text spacing set as WCAG 1.4.12 describes, when a screen shows, then no text is lost.<br>**AC5.** Given the course view, when assistive technology reads it, then it has a name and a text equivalent of place, gaps and distance, and nothing depends on seeing the scene. |
| [`L2-102`](../../../specs/L2.md#l2-102-contrast-and-colour) | [`L1-025`](../../../specs/L1.md#l1-025-accessibility) | **Contrast and colour.**<br>**AC1.** Given text and essential graphics, when contrast is measured, then text has at least 4.5 to 1, large text and controls at least 3 to 1.<br>**AC2.** Given metrics over the course, when contrast is measured at the brightest and darkest of the review viewpoints, then they still have 4.5 to 1, by a backing if needed.<br>**AC3.** Given any state, source, runner or result, when colour marks it, then text, shape or an icon marks it too.<br>**AC4.** Given forced colours or a high contrast setting, when a screen shows, then all controls and focus marks can be seen. |
| [`L2-103`](../../../specs/L2.md#l2-103-focus-and-screen-readers) | [`L1-025`](../../../specs/L1.md#l1-025-accessibility) | **Focus and screen readers.**<br>**AC1.** Given any control, when it gets focus by keyboard, then a focus mark at least 2 CSS pixels thick with 3 to 1 contrast shows and nothing covers it.<br>**AC2.** Given a dialog or panel, when it opens and closes, then focus moves into it and back to where it was. Focus never gets lost.<br>**AC3.** Given a run, when the numbers change, then they are not announced one by one. The start, each kilometre or mile, place changes at most once in 10 seconds, pause, errors and the finish are.<br>**AC4.** Given a message that needs action, when it shows, then it is announced at once. Others wait for a pause.<br>**AC5.** Given each screen, when it opens, then it has its own title, one main heading, landmarks and a language set. |
| [`L2-104`](../../../specs/L2.md#l2-104-reduced-motion) | [`L1-025`](../../../specs/L1.md#l1-025-accessibility) | **Reduced motion.**<br>**AC1.** Given the device asks for reduced motion, when the course is drawn, then there are no camera sweeps, shake, bob or zoom, and the view follows the path steadily.<br>**AC2.** Given reduced motion, when screens change, then slides, parallax, confetti and other decorative movement are replaced by a plain change or a fade of at most 200 ms.<br>**AC3.** Given settings, when the runner chooses reduced, full or same as the device, then it is applied at once and kept.<br>**AC4.** Given reduced motion, when a race runs, then all of its information is still there, and the simple view of L2-066 is offered.<br>**AC5.** Given any motion setting, when a screen shows, then nothing flashes more than 3 times a second. |

## Diagrams

### System context

The runner sees, hears or reads a race in Telo Run. Telo Run follows motion and contrast settings of
the tablet system.

![C4 system context for include every runner](diagrams/c4-context.png)

### Containers

Accessibility lives in shared components and two small services.

![C4 container view for include every runner](diagrams/c4-container.png)

### Components

Components ask the same services, so each rule is in one place.

![C4 component view for include every runner](diagrams/c4-component.png)

### Class structure

The announcer holds at most one waiting text for each key.

![Class diagram for include every runner](diagrams/class-structure.png)

### Behaviour — places change quickly

Only the newest place is spoken, at most once in 10 seconds (L2-103 AC3).

![Sequence diagram: places change quickly](diagrams/sequence-announce.png)
