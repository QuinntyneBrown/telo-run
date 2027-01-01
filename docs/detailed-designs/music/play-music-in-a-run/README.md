# Play music in a run

## Overview

The runner chooses between YouTube video, YouTube audio with the picture hidden, and no music. During a
run the usual actions take one press and the rest two. Music never touches the run: pausing one does not
pause the other.

One player serves the whole app, so a change of screen or of mode does not interrupt the sound.

Local terms:

- **mode** — video, audio or none
- **player** — YouTube's embedded frame, controlled through its own script
- **music bar** — row on the run screen with play or pause, next and playlist

## Description

### Building blocks

- **`MusicController`** (`run`) — owns the mode, the current entry, repeat and volume. It decides what
  plays next. It is the only caller of `MusicPlayer`.
- **`MusicPlayer`** (`api`) — interface. `YouTubePlayer` (`music`) implements it with YouTube's IFrame
  API, loaded on first use.
- **`PlayerHost`** (`run`) — one element in the app shell that holds the frame for its whole life. CSS
  places it on the run screen, on `/music`, or out of view.
- **`MusicBar`** (`components`) — play or pause, next, and "Playlist", one press each on the run screen.
- **`MusicPanel`** (`components`) — entries, previous, mode, repeat, volume and the playlist editor. It
  opens beside the metrics, never over them.
- **`nextEntry()`** (`domain`) — next entry from the list, the repeat setting and the marks.

### Modes

| Mode | Player | Reachable |
| --- | --- | --- |
| Video | Visible, at least 200 × 200, and 480 × 270 from a width of 992 | Yes, with its own controls |
| Audio | Hidden, with "Playing from YouTube" and a link to the video | Not by keyboard or screen reader |
| Audio, shown | 200 × 200, when `audioPresentation` is `visible` | Yes |
| None | No frame exists | — |

`audioPresentation` is one value in the app's configuration file, `hidden` by default. It is the switch for
the conflict recorded in U-01. Hidden means moved out of view with `inert`, `aria-hidden` and
`tabindex="-1"`. Changing between video and audio only changes the class of the host, so the sound goes on.

The video has an area of its own in the layout. No message, panel, dialog or countdown may use that area:
layout places them elsewhere, and a test checks each state (L2-068 AC3).

### Interfaces and data

`settings` keeps the mode, repeat, volume and last entry. Playback starts only after the runner starts a
run or presses play. Repeat is `all` at first, or `off` or `one`. When the runner leaves the results, the
controller closes the player, which removes the frame.

### Failure handling

Errors, blocked sound and no network belong to
[handle YouTube's limits](../handle-youtubes-limits/README.md). `MusicController` has no reference to
`RunSession`, so no failure of music can reach the run.

### Security and privacy

No YouTube address is contacted before the runner has chosen a mode and accepted the notice (L2-073). The
frame gets only the permissions `autoplay`, `encrypted-media` and `fullscreen`.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-068`](../../../specs/L2.md#l2-068-video-audio-or-none) | [`L1-017`](../../../specs/L1.md) | **Video, audio or none.** U-01 records the conflict between the audio mode and YouTube's policies. |
| [`L2-071`](../../../specs/L2.md#l2-071-music-within-one-or-two-taps) | [`L1-017`](../../../specs/L1.md) | **Music within one or two taps.** |

## Diagrams

### System context

The runner runs to music in Telo Run. Telo Run plays entries through YouTube.

![C4 system context for play music in a run](diagrams/c4-context.png)

### Containers

The app holds one frame from YouTube. The run has no link to it.

![C4 container view for play music in a run](diagrams/c4-container.png)

### Components

The controller decides. The player obeys and reports.

![C4 component view for play music in a run](diagrams/c4-component.png)

### Class structure

`MusicPlayer` hides YouTube, so the controller is tested with a plain fake.

![Class diagram for play music in a run](diagrams/class-structure.png)

### Behaviour — the runner hides the picture in the middle of a run

The same frame goes on, so the sound does not stop (L2-068 AC6).

![Sequence diagram: the runner hides the picture in the middle of a run](diagrams/sequence-mode.png)
