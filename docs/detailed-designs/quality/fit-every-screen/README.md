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
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-098`](../../../specs/L2.md#l2-098-layout-at-every-width) | [`L1-024`](../../../specs/L1.md) | **Layout at every width.** |
| [`L2-099`](../../../specs/L2.md#l2-099-readable-and-usable-at-running-pace) | [`L1-024`](../../../specs/L1.md) | **Readable and usable at running pace.** |
| [`L2-100`](../../../specs/L2.md#l2-100-touch-and-keyboard) | [`L1-024`](../../../specs/L1.md) | **Touch and keyboard.** |

## Diagrams

### System context

The runner uses by touch or keyboard Telo Run. Telo Run fits its layout to the tablet system.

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
