# Acceptance tests: play music in a run

Each scenario shall fail for the expected reason before the code of
[play music in a run](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** the run screen has no "Next song" button.

## Test data and page objects

`MusicPanel`, `MusicPage`, `YouTubeFrame`, `RunPage` and `ResultsPage`. `YouTubeStub` records commands and the
playback position. Data: `aPlaylist(4)` with the notice accepted.

## [L2-068](../../../specs/L2.md#l2-068-video-audio-or-none): Video, audio or none

### L2-068 AC1

> Given the music panel, when it shows, then it offers YouTube video, YouTube audio with the picture hidden, and no music. A new runner starts with no music until they choose.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "three modes, with none at first"
- **Arrange:** Empty storage.
- **Act:** Open the music panel.
- **Assert:** "YouTube video", "YouTube audio, picture hidden" and "No music" show, and "No music" is chosen. No frame exists.

### L2-068 AC2

> Given YouTube video, when it plays, then its player is visible, at least 200 by 200 CSS pixels, and at least 480 by 270 from a width of 992.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "the video is large enough"
- **Arrange:** Video playing at widths of 320, 991, 992 and 1920.
- **Act:** Read the frame's box.
- **Assert:** At least 200 × 200 below 992 and 480 × 270 from 992.

### L2-068 AC3

> Given YouTube video, when anything else on the screen shows, then nothing lies over any part of the player, including messages, pause, countdown and dialogs.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "nothing lies over the player"
- **Arrange:** Video playing in a race.
- **Act:** Open each panel, dialog, countdown, message and moment in turn, at 375, 768 and 1194.
- **Assert:** Nine points of the frame's box each hit the frame itself, every time.

### L2-068 AC4

> Given YouTube audio, when it plays, then the picture is hidden, the name of the entry and "Playing from YouTube" with a link to the video show, and the player cannot be reached by keyboard or screen reader.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "audio hides the picture from everyone"
- **Arrange:** Audio playing.
- **Act:** Tab through the page and read the accessibility tree.
- **Assert:** The entry's name, "Playing from YouTube" and a link show. The frame is not visible, never gets focus and is not in the tree.

### L2-068 AC5

> Given one configuration value, when it is set to visible audio, then the audio mode shows the player at 200 by 200 pixels instead of hiding it, and all other behaviour is the same.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "one configuration value shows the small player"
- **Arrange:** The configuration file routed with `audioPresentation: "visible"`.
- **Act:** Play in audio mode.
- **Assert:** The frame is visible at 200 × 200. Next, pause and mode behave as before.

### L2-068 AC6

> Given the runner switches between video and audio, when the mode changes, then the sound continues from the same moment within 1 second. Choosing no music stops playback and removes the player.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "a change of mode keeps the sound"
- **Arrange:** Video at 30 seconds.
- **Act:** Switch to audio, then to "No music".
- **Assert:** The stub gets no new load, and its position goes on within 1 second. Then the frame is gone.

### L2-068 AC7

> Given a chosen mode, when the app opens again, then it is remembered, and playback starts only after the runner starts a run or presses play.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "the mode is remembered but waits"
- **Arrange:** Audio mode, then a reload.
- **Act:** Open the app, then start a run.
- **Assert:** The mode is audio, and no YouTube request comes before the start. It plays after Start.

## [L2-071](../../../specs/L2.md#l2-071-music-within-one-or-two-taps): Music within one or two taps

### L2-071 AC1

> Given a run, when the runner wants to play, pause, skip to the next entry or open the playlist, then each takes one press from the run screen.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "the usual actions take one press"
- **Arrange:** A run with music playing.
- **Act:** Press pause, play, next and "Playlist", each once.
- **Assert:** The stub gets pause, play and the next entry, and the panel opens.

### L2-071 AC2

> Given a run, when the runner wants to choose an entry, go back one, change mode, change repeat, change volume, add, rename, reorder or remove, then the control is at most two presses from the run screen, not counting typing.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "everything else takes two"
- **Arrange:** A run with music playing.
- **Act:** For each of choose, previous, mode, repeat, volume, add, rename, reorder and remove, count presses from the run screen.
- **Assert:** Each is reached in at most 2, without counting typing.

### L2-071 AC3

> Given an entry ends, when repeat is off, on for all or on for one, then the next plays and the list stops at its end, the list starts again, or the same entry plays again. The default is all.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "repeat decides what follows"
- **Arrange:** `aPlaylist(3)`, each repeat setting.
- **Act:** Raise "ended" for the last entry.
- **Assert:** Off stops, all starts the first again, one plays the same. A new runner has "all".

### L2-071 AC4

> Given the music panel is open in a run, when it shows, then speed, distance, place and pause stay visible, and the run is not paused.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "the panel leaves the run in view"
- **Arrange:** A race.
- **Act:** Open the panel at 375 and 1194.
- **Assert:** Speed, distance, place and "Pause run" stay visible and uncovered, and the time goes on.

### L2-071 AC5

> Given the runner pauses the run, when music is playing, then it keeps playing, and has its own pause.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "pausing the run leaves the music"
- **Arrange:** A run with music.
- **Act:** Pause the run, then the music.
- **Assert:** The stub still plays after the first press and pauses after the second.
- **Failure and recovery:** Resuming the run does not start the music.

### L2-071 AC6

> Given the runner ends a run and leaves the results, when music is playing, then it stops and the player is removed.

- **Proof:** Playwright — `frontend/e2e/specs/music/play-music-in-a-run.spec.ts`
- **Test:** "leaving the results ends the music"
- **Arrange:** Results with music playing.
- **Act:** Press Home.
- **Assert:** The stub is destroyed and the page has no frame.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | Errors, blocked sound and no network belong to [handle YouTube's limits](../handle-youtubes-limits/README.md). | [L2-072 AC2](../handle-youtubes-limits/acceptance-tests.md#l2-072-ac2), [L2-072 AC4](../handle-youtubes-limits/acceptance-tests.md#l2-072-ac4), [L2-072 AC5](../handle-youtubes-limits/acceptance-tests.md#l2-072-ac5) |
| F2 | `MusicController` has no reference to `RunSession`, so no failure of music can reach the run. | [L2-072 AC6](../handle-youtubes-limits/acceptance-tests.md#l2-072-ac6), [L2-106 AC1](../../quality/explain-and-contain-failures/acceptance-tests.md#l2-106-ac1), [L2-107 AC3](../../platform/structure-the-workspace/acceptance-tests.md#l2-107-ac3) |
