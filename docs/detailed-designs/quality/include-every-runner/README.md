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
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-101`](../../../specs/L2.md#l2-101-wcag-22-aa) | [`L1-025`](../../../specs/L1.md) | **WCAG 2.2 AA.** |
| [`L2-102`](../../../specs/L2.md#l2-102-contrast-and-colour) | [`L1-025`](../../../specs/L1.md) | **Contrast and colour.** |
| [`L2-103`](../../../specs/L2.md#l2-103-focus-and-screen-readers) | [`L1-025`](../../../specs/L1.md) | **Focus and screen readers.** |
| [`L2-104`](../../../specs/L2.md#l2-104-reduced-motion) | [`L1-025`](../../../specs/L1.md) | **Reduced motion.** |

## Diagrams

### System context

The runner uses with any ability Telo Run. Telo Run follows motion and contrast settings of the
tablet system.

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
