# Manage the playlist

## Overview

Music comes from YouTube links that the runner pastes. The playlist keeps them in order, with names of the
runner's choosing. It works before a run and in the middle of one. Two entries are there from the start.

Local terms:

- **entry** — one video in the playlist: identifier, name and mark
- **video identifier** — the 11 characters by which YouTube names a video
- **unavailable mark** — note that an entry did not play the last time

## Description

### Building blocks

- **`PlaylistEditor`** (`components`) — list with add, rename, move up, move down, drag, remove and undo.
  It is used on `/music` and inside the run's music panel.
- **`PlaylistStore`** (`run`) — holds the list and saves each change. It keeps the last removed entry for 8
  seconds.
- **`videoIdFrom()`** (`domain`) — takes text and returns an identifier or a reason. It never returns any
  other part of the text.
- **`playlistRules`** (`domain`) — add, rename, move, remove, restore. Each returns a new list or a reason.
- **`FIRST_ENTRIES`** (`domain`) — `xfgZRgPkoME` as "Default video" and `uxzgYztkaB4` as "Video 2".

### Accepted links

`youtube.com`, `www.youtube.com`, `m.youtube.com` and `music.youtube.com` with `/watch?v=`, `/shorts/`,
`/live/` or `/embed/`, and `youtu.be/`. The scheme is optional and other parameters are ignored. The
text is parsed with `URL`, the host is compared with the list, and the identifier is checked against
`^[A-Za-z0-9_-]{11}$`.

### Interfaces and data

```ts
interface PlaylistEntry { id: string; videoId: string; name: string; unavailable: boolean; }
type AddResult =
  | { kind: 'added'; entry: PlaylistEntry }
  | { kind: 'alreadyThere'; entry: PlaylistEntry }
  | { kind: 'refused'; reason: 'notYouTube' | 'noVideo' | 'full' };
```

An empty name becomes "Video n", with the next free number. Names have 1 to 80 characters. The list holds
at most 200 entries. An address is always built from the identifier, never from the pasted text.

### Failure handling

- A refused link keeps the text in the field and says what is accepted.
- A video already there moves focus to its entry.
- A failed save keeps the change on the screen, says it is not stored, and tries again at the next change.
- Removing the playing entry plays the next one. Undo puts it back in its place without playing it.

### Security and privacy

A pasted link is untrusted. Adding one sends no request: no title, picture or check is fetched. Names show
as plain text.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-069`](../../../specs/L2.md#l2-069-managing-the-playlist) | [`L1-017`](../../../specs/L1.md#l1-017-music) | **Managing the playlist.**<br>**AC1.** Given a new runner, when the playlist first shows, then it holds exactly two entries in this order: `https://www.youtube.com/watch?v=xfgZRgPkoME` and `https://www.youtube.com/watch?v=uxzgYztkaB4`, named "Default video" and "Video 2" as in ride-one.<br>**AC2.** Given the playlist, when the runner pastes a link and presses add, then the entry joins the end of the list and can be played at once. A name is optional and is "Video n" when left empty.<br>**AC3.** Given an entry, when the runner renames it, then a name of 1 to 80 characters is accepted and stored.<br>**AC4.** Given entries, when the runner reorders them, then it can be done by move up and move down buttons, by keyboard and by dragging, and the order is kept.<br>**AC5.** Given an entry, when the runner removes it, then it goes at once and undo is offered for 8 seconds. If it was playing, the next entry plays.<br>**AC6.** Given an empty playlist, when it shows, then it explains how to add a link, and offers to restore the two first entries.<br>**AC7.** Given 200 entries, when another is added, then the app says the list is full. |
| [`L2-070`](../../../specs/L2.md#l2-070-accepting-youtube-links) | [`L1-017`](../../../specs/L1.md#l1-017-music) | **Accepting YouTube links.**<br>**AC1.** Given links of the forms `youtube.com/watch?v=`, `youtu.be/`, `youtube.com/shorts/`, `youtube.com/live/`, `youtube.com/embed/`, `m.youtube.com` and `music.youtube.com`, with or without `https://` and other parameters, when one is added, then the 11-character video identifier is taken from it.<br>**AC2.** Given a link to another site, a playlist or channel without a video, or plain text, when it is added, then nothing is stored and the field says what is accepted, keeping what was typed.<br>**AC3.** Given a video already in the list, when it is added again, then the app says so and shows the existing entry.<br>**AC4.** Given a link that contains markup or script, when it is added, then only a valid identifier is ever stored or used in an address.<br>**AC5.** Given a link is added, when it is checked, then no request leaves the device until the runner plays it. |

## Diagrams

### Containers

The playlist is a list on the device. YouTube is not contacted until an entry is played. No other
system takes part, so this view also serves as the system context.

![C4 container view for manage the playlist](diagrams/c4-container.png)

### Components

The store applies pure rules and saves the result.

![C4 component view for manage the playlist](diagrams/c4-component.png)

### Class structure

Every action returns a value, so each reason has its own message.

![Class diagram for manage the playlist](diagrams/class-structure.png)

### Behaviour — a link is pasted

Only the identifier is kept, and nothing leaves the device (L2-070).

![Sequence diagram: a link is pasted](diagrams/sequence-add.png)
