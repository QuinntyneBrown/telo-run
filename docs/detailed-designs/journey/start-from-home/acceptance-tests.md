# Acceptance tests: start from Home

Each scenario shall fail for the expected reason before the code of
[start from Home](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** the spec opens `/` and finds no "Start" button or no countdown.

## Test data and page objects

`HomePage`, `RaceSetupPage`, `RunPage`, `ResultsPage`, `BandPage`, `ProfileForm`, `MusicPanel` and
`SpeedControl`. Data: empty storage, `aProfile()` and `aRun()`. Mocks: test course and `YouTubeStub`.

## [L2-001](../../../specs/L2.md#l2-001-first-run-to-results-to-ghost): First run to results to ghost

### L2-001 AC1

> Given a new runner with no stored data, when the app opens, then one screen shows the course, the safety notice (L2-015) and three ways to start: a walk at 5, a jog at 8 or a run at 10 km/h, with any other console speed one press away. A 5 km race against 7 steady runners is already chosen. The band, music and other races can be reached and none is required. Height and weight are not asked for.

- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "a new runner sees everything needed to start"
- **Arrange:** Empty storage, test course mock.
- **Act:** `home.open()`.
- **Assert:** The course name, safety notice and the starts "Walk 5", "Jog 8" and "Run 10" are visible in one viewport. The race reads "5 km" and "7 steady runners". Another speed, the band, music and other races can be reached, and none is marked required. Nothing asks for height or weight.

### L2-001 AC2

> Given that screen, when the runner presses one of the three starts, then the countdown begins at that speed with no other screen, choice or field.

- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "one press starts a first run"
- **Arrange:** Empty storage.
- **Act:** `home.quickStart('Jog')`.
- **Assert:** `run.countdown.digits` shows "5" and the speed reads 8.0 km/h. The address is `/run`. No dialog or form came between. The same holds for a walk and a run.
- **Failure and recovery:** With another speed chosen, pressing Start before setting it keeps Home open and focuses the speed control with "Set the speed on your console first". Setting a speed and pressing Start again works.

### L2-001 AC3

> Given the simulated band, when the runner chooses to enter height and weight, connects it, sets the console speed, chooses a race, starts a YouTube entry, runs the whole distance and finishes, then each step leads to the next without a dead end and the results open.

- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "the whole path works with the simulated band"
- **Arrange:** Empty storage, `YouTubeStub`, race seed 42.
- **Act:** Fill `ProfileForm`, connect the simulated band on `BandPage`, choose 1 mile on `RaceSetupPage`, start, accept the YouTube notice, play "Default video", and run the clock past the mile.
- **Assert:** Each step shows its next action. `ResultsPage` shows the heading "Results", a place and a finish time.
- **Failure and recovery:** Dropping the band half way shows "Reconnecting" and the same results still open.

### L2-001 AC4

> Given those results, when the runner presses race this run, then the countdown begins at once, with that run as a ghost over the same distance at the same starting speed. Changing the race first is a separate choice.

- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "results lead to a ghost race"
- **Arrange:** `aRun()` of 5 km finished in the test.
- **Act:** `results.raceThisRun()`.
- **Assert:** The countdown shows at once, over 5 km, with that run as the ghost and its starting speed set. Race setup did not open.

### L2-001 AC5

> Given both runs are finished, when the runner opens progress, then both runs appear in the charts and history.

- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "both runs reach progress"
- **Arrange:** Two finished runs from the previous steps.
- **Act:** `home.goTo('Progress')`, then open history.
- **Assert:** The chart table lists both runs in its week, and history lists two rows with their dates.

## [L2-002](../../../specs/L2.md#l2-002-home-and-repeat-runs): Home and repeat runs

### L2-002 AC1

> Given stored profile data, when the app opens, then Home shows start, race, progress, music, band and settings, each reachable in one action.

- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "Home reaches every place in one action"
- **Arrange:** `aProfile()` and no run.
- **Act:** Open Home, then follow each link and return.
- **Assert:** Start, Race, Progress, Music, Band and Settings each open their page heading after one press.

### L2-002 AC2

> Given a finished run exists, when Home opens, then one press begins the countdown with the last race and speed, one press opens race setup to change them, and at most two presses race the last run as a ghost.

- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "one press repeats, two race the last run"
- **Arrange:** `aRun()` and a stored last race at 9.0 km/h.
- **Act:** Press Start in one test, "Change race" in a second, and "Race your last run" then Start in a third.
- **Assert:** The countdown opens at 9.0 km/h, race setup opens with the last choices, and the countdown opens with one ghost.
- **Failure and recovery:** A last run with damaged points leaves "Race your last run" out, and Start still opens the countdown.

### L2-002 AC3

> Given Home, when it shows, then it states the band's connection state in words.

- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "the band's state is in words"
- **Arrange:** `aProfile()`, then the simulated band connected.
- **Act:** Open Home before and after connecting, then `band.dropOut()`.
- **Assert:** The text reads "Band not connected", "Simulated band connected", then "Band reconnecting".

### L2-002 AC4

> Given a runner who skipped the profile, when Home opens, then it offers to add height and weight and nothing else is blocked.

- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "a skipped profile blocks nothing"
- **Arrange:** `aRun()` and no profile.
- **Act:** Open Home.
- **Assert:** "Add height and weight" is offered once. Start, Race, Progress, Music, Band and Settings are enabled.

### L2-002 AC5

> Given an address inside the app that does not exist, when it opens, then the page says so and offers a link to Home.

- **Proof:** Playwright — `frontend/e2e/specs/journey/not-found.spec.ts`
- **Test:** "an unknown address explains itself"
- **Arrange:** Any storage.
- **Act:** Open `/no-such-page`, then press the link.
- **Assert:** The heading reads "Page not found". "Go to Home" opens `/`.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A speed that is not set keeps Start on the screen. Pressing it moves focus to the speed control with "Set the speed on your console first". | [L2-001 AC2](#l2-001-ac2) |
| F2 | Storage that cannot be read gives the new-runner layout and one message (L2-082). A run still starts. | [L2-082 AC5](../../data/store-on-the-device/acceptance-tests.md#l2-082-ac5), [L2-015 AC1](../../run/keep-the-runner-safe/acceptance-tests.md#l2-015-ac1), [F2](#f2) |
| F3 | A failed course picture leaves its text and a flat outline of the route. | [F3](#f3) |
| F4 | A last run that is damaged is left out of "Race your last run". Start still works. | [L2-002 AC2](#l2-002-ac2) |

### F2

> Storage that cannot be read gives the new-runner layout and one message (L2-082). A run still starts.

- **Traces to:** [L2-002](../../../specs/L2.md#l2-002-home-and-repeat-runs)
- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "unreadable storage gives a working first screen"
- **Arrange:** A profile and a finished run, with `faults.storage('all', 'unreadable')`.
- **Act:** Open Home, set 8.0 km/h and press Start.
- **Assert:** The new-runner layout shows with the full safety notice and exactly one message. The countdown opens.
- **Failure and recovery:** After `faults.clear()` and a reload, Home shows the last race, and the message is gone.

### F3

> A failed course picture leaves its text and a flat outline of the route.

- **Traces to:** [L2-001](../../../specs/L2.md#l2-001-first-run-to-results-to-ghost)
- **Proof:** Playwright — `frontend/e2e/specs/journey/start-from-home.spec.ts`
- **Test:** "a missing course picture hides nothing that matters"
- **Arrange:** Empty storage, with the request for the course picture aborted.
- **Act:** Open Home.
- **Assert:** The course name and its description are visible over a flat outline of the route. The safety notice, speed control and Start are in the viewport, and Start works.
- **Failure and recovery:** Let the picture through and reload. It shows.
