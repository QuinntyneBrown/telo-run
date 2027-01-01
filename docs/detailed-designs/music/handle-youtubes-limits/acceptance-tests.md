# Acceptance tests: handle YouTube's limits

Each scenario shall fail for the expected reason before the code of
[handle YouTube's limits](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** choosing "YouTube video" loads the script with no notice, or shows
nothing.

## Test data and page objects

`MusicPanel`, `YouTubeFrame`, `RunPage` and `PrivacyPage`. `YouTubeStub` raises errors and states. Variants abort
the script, abort the frame, or never answer.

## [L2-072](../../../specs/L2.md#l2-072-when-youtube-cannot-play): When YouTube cannot play

### L2-072 AC1

> Given player errors 100, 101 and 150, when one arrives, then the app says that the video is unavailable or that its owner does not allow it here, marks the entry, and plays the next one that can play.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`
- **Test:** "an unavailable video is skipped and marked"
- **Arrange:** `aPlaylist(3)`, in a run.
- **Act:** Raise 100, 101 and 150 in turn for the first entry.
- **Assert:** "This video is unavailable, or its owner does not allow it here" shows, the entry is marked, and the second plays.
- **Failure and recovery:** When the first plays later, its mark is gone.

### L2-072 AC2

> Given player errors 2, 5 and 153, when one arrives, then the app says that YouTube is unable to play it, and offers try again and skip.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`
- **Test:** "a player error offers two ways on"
- **Arrange:** `aPlaylist(2)`.
- **Act:** Raise 2, 5 and 153, then press "Try again" once and "Skip" once.
- **Assert:** "YouTube cannot play this" shows with both actions. Try again loads the same entry, and Skip plays the next.

### L2-072 AC3

> Given every entry fails, when the list has been tried once, then playback stops with one message instead of looping.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`
- **Test:** "a list that fails stops"
- **Arrange:** `aPlaylist(3)` with error 150 for each.
- **Act:** Play.
- **Assert:** Three loads are recorded and no fourth. One message says that nothing in the list could play.
- **Failure and recovery:** Adding a good link and playing it works.

### L2-072 AC4

> Given no network, a blocked player, or no playback within 10 seconds, when music is chosen, then the app says YouTube cannot be reached and that the run is not affected, and offers to try again.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`
- **Test:** "no reachable YouTube is explained"
- **Arrange:** The script aborted, the frame aborted, and a stub that never answers.
- **Act:** Choose music in a run and run the clock 10 seconds.
- **Assert:** "YouTube cannot be reached. Your run is not affected." shows with "Try again".
- **Failure and recovery:** With the route restored, "Try again" plays.

### L2-072 AC5

> Given the browser blocks sound until the runner acts, when playback does not start, then a play button is shown.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`
- **Test:** "blocked sound gives a play button"
- **Arrange:** A stub that stays in state 5 after play.
- **Act:** Start a run with music on and run the clock 3 seconds.
- **Assert:** "Press play to start the music" shows. Pressing it plays.

### L2-072 AC6

> Given any music failure, when it happens, then the run clock, race, speed control and metrics are unaffected.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`
- **Test:** "no failure touches the run"
- **Arrange:** Each failure above during a race.
- **Act:** Run the clock 30 seconds more.
- **Assert:** Time, distance, places and speed go on, and +0.5 still works.

## [L2-073](../../../specs/L2.md#l2-073-youtubes-terms): YouTube's terms

### L2-073 AC1

> Given the first time the runner chooses a YouTube mode, when the player has not been loaded, then a short notice says that YouTube will receive data under its own terms, links to the YouTube Terms of Service, the Google Privacy Policy and the app's privacy page, says that continuing accepts the YouTube terms, and asks to continue.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`
- **Test:** "the notice comes before the first contact"
- **Arrange:** Empty storage, request log on.
- **Act:** Choose "YouTube audio, picture hidden".
- **Assert:** The notice names YouTube's own terms, has the three links, says that continuing accepts the YouTube terms, and asks. No request was made.
- **Failure and recovery:** "Not now" keeps "No music". Continue loads the script, and a later choice shows no notice.

### L2-073 AC2

> Given the player, when it loads, then it comes from `www.youtube-nocookie.com` through YouTube's own player interface, with a referrer sent as `strict-origin-when-cross-origin`.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`
- **Test:** "the player loads the right way"
- **Arrange:** Notice accepted.
- **Act:** Play an entry and read the requests.
- **Assert:** The script is from `www.youtube.com`, the frame from `www.youtube-nocookie.com`, and both carry the app's origin as referrer.

### L2-073 AC3

> Given the player, when it shows, then its controls, links, branding and advertisements are never hidden, changed or blocked. The hidden audio mode is the one exception, under U-01.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`; Documented review — `docs/youtube-review.md`
- **Test:** "the player is left as it is"
- **Arrange:** Video playing.
- **Act:** Read the frame's parameters, and its box as in the cover test.
- **Assert:** `controls` is 1, and no style, filter or element changes or covers the frame. A reviewer confirms it against the current terms with the real player.

### L2-073 AC4

> Given any YouTube content, when it is used, then the app never downloads, stores or caches it.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`; Documented review — `docs/youtube-review.md`
- **Test:** "nothing of YouTube is kept"
- **Arrange:** The offline build after playing an entry.
- **Act:** List the caches and stores.
- **Assert:** No entry has a YouTube address. A reviewer finds no download path in the code.

### L2-073 AC5

> Given the app, when players are counted, then there is never more than one.

- **Proof:** Playwright — `frontend/e2e/specs/music/handle-youtubes-limits.spec.ts`
- **Test:** "there is never a second player"
- **Arrange:** A run with video.
- **Act:** Change entry, mode and screen ten times.
- **Assert:** The page never has more than one frame.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A script that failed to load is removed, so a second try loads it again. | [L2-072 AC4](#l2-072-ac4) |
| F2 | Every path ends in a message or in playback. | [L2-072 AC1](#l2-072-ac1), [L2-072 AC2](#l2-072-ac2), [L2-072 AC3](#l2-072-ac3), [L2-072 AC4](#l2-072-ac4), [L2-072 AC5](#l2-072-ac5) |
| F3 | None calls the run. | [L2-072 AC6](#l2-072-ac6) |
