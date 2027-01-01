# Handle YouTube's limits

## Overview

YouTube is the only other party the app ever contacts, and only when the runner asks for it. This feature
asks first, keeps to the player's terms, and deals with the ways playback can fail: a video that is gone, an
owner who does not allow it here, no network, or a browser that blocks sound.

Playing audio with the picture hidden conflicts with YouTube's policies (U-01). The owner asked for it and
accepted the risk in ride-one. It is never the default, and one value turns it off. The owner's decision for
Telo Run belongs in an ADR before the app is published.

Local terms:

- **notice** — text shown before the first contact with YouTube
- **failed round** — every entry tried once without playing

## Description

### Building blocks

- **`YouTubeNotice`** (`components`) — says that YouTube receives data under its own terms, links to the
  YouTube Terms of Service, the Google Privacy Policy and the app's privacy page, says that going on
  accepts the YouTube terms, and asks.
- **`YouTubeConsent`** (`run`) — remembers the answer in `settings`. `YouTubePlayer` refuses to load without
  it.
- **`YouTubePlayer`** (`music`) — loads `https://www.youtube.com/iframe_api` once, and creates the frame
  with the host `https://www.youtube-nocookie.com`.
- **`playerFailure()`** (`domain`) — turns an error code or a timeout into a kind of failure.
- **`FailureRound`** (`domain`) — counts entries that failed since the last that played, and stops after
  one round.
- **`MusicMessage`** (`components`) — one message in the music panel, with its action. A mark in the music
  bar shows that there is one.

### Failures

| Cause | Kind | What happens |
| --- | --- | --- |
| 100, 101, 150 | Unavailable here | The entry is marked and the next one plays |
| 2, 5, 153 | YouTube cannot play it | "Try again" and "Skip" |
| Script or frame blocked, no network, or no playback within 10 seconds | Not reachable | "YouTube cannot be reached. Your run is not affected." and "Try again" |
| Sound blocked until an action | Needs a press | A play button |
| A failed round | All failed | Playback stops with one message |

An entry's mark is cleared when it plays. A blocked start is seen when the player reports state −1 or 5 for 3
seconds after `playVideo()`.

### Keeping to the terms

- The page sends its origin as referrer, by the policy `strict-origin-when-cross-origin`. Without it the
  player answers with error 153.
- The player's controls, links, brand and advertisements are never hidden, covered or changed. The hidden
  audio mode is the one exception.
- Nothing from YouTube is downloaded, stored or cached. The service worker ignores its addresses.
- One player exists at most. `PlayerHost` removes one before it accepts another.

### Interfaces and data

```ts
type PlayerFailure = 'unavailable' | 'cannotPlay' | 'unreachable' | 'needsPress';
interface PlayerEvent { entry: string; kind: 'playing' | 'ended' | PlayerFailure; }
```

`settings.youtubeAccepted` holds the date of the answer. "Withdraw" in settings clears it, closes the player
and sets the mode to none.

### Failure handling

A script that failed to load is removed, so a second try loads it again. Every path ends in a message or in
playback. None calls the run.

### Security and privacy

The Content Security Policy allows the script from `www.youtube.com` and the frame from
`www.youtube-nocookie.com`, and nothing else from outside (L2-089). The app sends no body value, name or
identifier to either.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-072`](../../../specs/L2.md#l2-072-when-youtube-cannot-play) | [`L1-017`](../../../specs/L1.md) | **When YouTube cannot play.** |
| [`L2-073`](../../../specs/L2.md#l2-073-youtubes-terms) | [`L1-017`](../../../specs/L1.md) | **YouTube's terms.** |

## Diagrams

### System context

The runner accepts the notice and plays music in Telo Run. Telo Run loads the player from YouTube.

![C4 system context for handle YouTube's limits](diagrams/c4-context.png)

### Containers

Consent is stored on the device. Without it no address of YouTube is contacted.

![C4 container view for handle YouTube's limits](diagrams/c4-container.png)

### Components

Codes become kinds in one function. The round keeps a broken list from looping.

![C4 component view for handle YouTube's limits](diagrams/c4-component.png)

### Class structure

A failure is data. The controller chooses what to do for each kind.

![Class diagram for handle YouTube's limits](diagrams/class-structure.png)

### Behaviour — the first choice of music asks, then a video fails

Nothing loads before the answer. A missing video is skipped (L2-072, L2-073).

![Sequence diagram: the first choice of music asks, then a video fails](diagrams/sequence-first.png)
