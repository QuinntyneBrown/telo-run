# Acceptance tests: manage the playlist

Each scenario shall fail for the expected reason before the code of
[manage the playlist](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `/music` has no playlist.

## Test data and page objects

`MusicPage` and `PlaylistEditor`. Data: empty storage, `aPlaylist(5)` and `aPlaylist(200)`. Mocks: any
request to a YouTube origin fails the test.

## [L2-069](../../../specs/L2.md#l2-069-managing-the-playlist): Managing the playlist

### L2-069 AC1

> Given a new runner, when the playlist first shows, then it holds exactly two entries in this order: `https://www.youtube.com/watch?v=xfgZRgPkoME` and `https://www.youtube.com/watch?v=uxzgYztkaB4`, named "Default video" and "Video 2" as in ride-one.

- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`
- **Test:** "the first two entries are ride-one's"
- **Arrange:** Empty storage.
- **Act:** Open `/music`.
- **Assert:** Exactly two entries show in order: "Default video" and "Video 2", with links to `xfgZRgPkoME` and `uxzgYztkaB4`.

### L2-069 AC2

> Given the playlist, when the runner pastes a link and presses add, then the entry joins the end of the list and can be played at once. A name is optional and is "Video n" when left empty.

- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`
- **Test:** "a pasted link can be played at once"
- **Arrange:** Empty storage and `YouTubeStub`.
- **Act:** Add `https://youtu.be/dQw4w9WgXcQ` without a name, then play it.
- **Assert:** "Video 3" is last, and the stub is asked for `dQw4w9WgXcQ`.

### L2-069 AC3

> Given an entry, when the runner renames it, then a name of 1 to 80 characters is accepted and stored.

- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`; Unit test — `frontend/projects/domain/src/music/playlist-rules.spec.ts`
- **Test:** "names have 1 to 80 characters"
- **Arrange:** `aPlaylist(2)`.
- **Act:** Rename to 80 characters, to 81 and to nothing.
- **Assert:** 80 is stored and shown after a reload. The others are refused with "Use 1 to 80 characters", and the text stays in the field.

### L2-069 AC4

> Given entries, when the runner reorders them, then it can be done by move up and move down buttons, by keyboard and by dragging, and the order is kept.

- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`
- **Test:** "order changes by button, keyboard and dragging"
- **Arrange:** `aPlaylist(5)`.
- **Act:** Move the third up with its button, down with the keyboard, then drag it to the top. Reload.
- **Assert:** The order after each step is as expected, is announced, and is kept.

### L2-069 AC5

> Given an entry, when the runner removes it, then it goes at once and undo is offered for 8 seconds. If it was playing, the next entry plays.

- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`
- **Test:** "a removal can be undone for eight seconds"
- **Arrange:** `aPlaylist(3)` with the second playing.
- **Act:** Remove it, press Undo at 7 seconds, remove it again and run the clock 9 seconds.
- **Assert:** It goes at once and the third plays. Undo puts it back second. After 8 seconds Undo is gone.

### L2-069 AC6

> Given an empty playlist, when it shows, then it explains how to add a link, and offers to restore the two first entries.

- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`
- **Test:** "an empty list explains itself"
- **Arrange:** `aPlaylist(1)`.
- **Act:** Remove it.
- **Assert:** "Paste a YouTube link to add music" and "Restore the first two entries" show.
- **Failure and recovery:** Restoring brings both back.

### L2-069 AC7

> Given 200 entries, when another is added, then the app says the list is full.

- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`; Unit test — `frontend/projects/domain/src/music/playlist-rules.spec.ts`
- **Test:** "the list holds 200"
- **Arrange:** `aPlaylist(200)`.
- **Act:** Add another.
- **Assert:** "The list is full at 200" shows, the text stays and nothing is added.
- **Failure and recovery:** After one is removed the add works.

## [L2-070](../../../specs/L2.md#l2-070-accepting-youtube-links): Accepting YouTube links

### L2-070 AC1

> Given links of the forms `youtube.com/watch?v=`, `youtu.be/`, `youtube.com/shorts/`, `youtube.com/live/`, `youtube.com/embed/`, `m.youtube.com` and `music.youtube.com`, with or without `https://` and other parameters, when one is added, then the 11-character video identifier is taken from it.

- **Proof:** Unit test — `frontend/projects/domain/src/music/video-id-from.spec.ts`
- **Test:** "every YouTube form is understood"
- **Arrange:** The seven forms, with and without `https://`, extra parameters and capital letters in the host.
- **Act:** `videoIdFrom()`.
- **Assert:** Each gives the same 11 characters.

### L2-070 AC2

> Given a link to another site, a playlist or channel without a video, or plain text, when it is added, then nothing is stored and the field says what is accepted, keeping what was typed.

- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`; Unit test — `frontend/projects/domain/src/music/video-id-from.spec.ts`
- **Test:** "other text is refused and kept"
- **Arrange:** `https://vimeo.com/1`, `youtube.com/playlist?list=PL1`, `youtube.com/@name`, `youtube.com.evil.test/watch?v=dQw4w9WgXcQ` and "my song".
- **Act:** Add each.
- **Assert:** Nothing is stored. "Paste a link to one YouTube video" shows, and the text stays.

### L2-070 AC3

> Given a video already in the list, when it is added again, then the app says so and shows the existing entry.

- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`
- **Test:** "a second copy points to the first"
- **Arrange:** A list with `dQw4w9WgXcQ`.
- **Act:** Add it in another form.
- **Assert:** "Already in the list" shows, focus is on that entry, and the count is unchanged.

### L2-070 AC4

> Given a link that contains markup or script, when it is added, then only a valid identifier is ever stored or used in an address.

- **Proof:** Unit test — `frontend/projects/domain/src/music/video-id-from.spec.ts`; Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`
- **Test:** "markup never gets through"
- **Arrange:** Links with `<script>`, quotes and `javascript:` in each part.
- **Act:** Parse each and add one as a name.
- **Assert:** The result is a valid identifier or a reason. The name shows as text, and no script runs.

### L2-070 AC5

> Given a link is added, when it is checked, then no request leaves the device until the runner plays it.

- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`
- **Test:** "adding asks nothing of the network"
- **Arrange:** Empty storage, request log on.
- **Act:** Add three links.
- **Assert:** No request is made.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A refused link keeps the text in the field and says what is accepted. | [L2-070 AC2](#l2-070-ac2) |
| F2 | A video already there moves focus to its entry. | [L2-070 AC3](#l2-070-ac3) |
| F3 | A failed save keeps the change on the screen, says it is not stored, and tries again at the next change. | [F3](#f3) |
| F4 | Removing the playing entry plays the next one. Undo puts it back in its place without playing it. | [L2-069 AC5](#l2-069-ac5), [F4](#f4) |

### F3

> A failed save keeps the change on the screen, says it is not stored, and tries again at the next change.

- **Traces to:** [L2-069](../../../specs/L2.md#l2-069-managing-the-playlist)
- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`
- **Test:** "a change that cannot be saved is kept and tried again"
- **Arrange:** `aPlaylist(2)` and `faults.storage('playlist', 'refused')`.
- **Act:** Rename the first entry to "Warm up".
- **Assert:** The list reads "Warm up", and a message says that the change is not stored.
- **Failure and recovery:** After `faults.clear()`, rename the second entry. The message goes, and both new names are there after a reload.

### F4

> Removing the playing entry plays the next one. Undo puts it back in its place without playing it.

- **Traces to:** [L2-069](../../../specs/L2.md#l2-069-managing-the-playlist)
- **Proof:** Playwright — `frontend/e2e/specs/music/manage-the-playlist.spec.ts`
- **Test:** "Undo brings an entry back without playing it"
- **Arrange:** `aPlaylist(3)` with the first entry playing.
- **Act:** Remove it, then press Undo.
- **Assert:** The second entry plays after the removal. After Undo the first is at the top again, the second still plays, and the stub got no further load.
- **Failure and recovery:** Press play on the first entry. It plays.
