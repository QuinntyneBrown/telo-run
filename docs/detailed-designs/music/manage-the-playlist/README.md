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
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-069`](../../../specs/L2.md#l2-069-managing-the-playlist) | [`L1-017`](../../../specs/L1.md) | **Managing the playlist.** |
| [`L2-070`](../../../specs/L2.md#l2-070-accepting-youtube-links) | [`L1-017`](../../../specs/L1.md) | **Accepting YouTube links.** |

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
