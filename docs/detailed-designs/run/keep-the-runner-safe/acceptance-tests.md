# Acceptance tests: keep the runner safe

Each scenario shall fail for the expected reason before the code of
[keep the runner safe](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** no text on `/` names the safety key.

## Test data and page objects

`HomePage`, `RunPage`, `ResultsPage`, `HelpPage`, `SettingsPage` and `SafetyNotice`.

## [L2-015](../../../specs/L2.md#l2-015-the-console-and-safety-key-always-win): The console and safety key always win

### L2-015 AC1

> Given a device with no finished run, when the screen with start shows, then a notice beside start says in plain words that the app cannot start, slow or stop the treadmill, that the runner controls it from its console, that the safety key and the console always win, and to clip on the safety key. It needs no extra press.

- **Proof:** Playwright — `frontend/e2e/specs/run/keep-the-runner-safe.spec.ts`; Documented review — `docs/safety-review.md`
- **Test:** "the notice sits beside Start until a run is finished"
- **Arrange:** Empty storage, then `aRun()`.
- **Act:** Open Home and race setup in both states.
- **Assert:** Without a run the full notice is visible beside Start and Start is enabled at once. With a finished run it is gone.
- **Failure and recovery:** With unreadable storage the notice shows. A reviewer confirms the plain wording in the document.

### L2-015 AC2

> Given any run screen, when the runner opens the speed panel, then "Control the treadmill from its console. The safety key and the console always win." is visible.

- **Proof:** Playwright — `frontend/e2e/specs/run/keep-the-runner-safe.spec.ts`
- **Test:** "the speed panel repeats it"
- **Arrange:** A run in progress.
- **Act:** Open the speed panel.
- **Assert:** "Control the treadmill from its console. The safety key and the console always win." is visible.

### L2-015 AC3

> Given help or settings, when the runner opens safety, then the same notice can be read at any time.

- **Proof:** Playwright — `frontend/e2e/specs/run/keep-the-runner-safe.spec.ts`
- **Test:** "it can be read at any time"
- **Arrange:** `aRun()`.
- **Act:** Open Help and choose Safety, then Settings and choose Safety.
- **Assert:** The full notice shows in both.

## [L2-016](../../../specs/L2.md#l2-016-no-treadmill-connection-or-control): No treadmill connection or control

### L2-016 AC1

> Given the app's code, when it is searched, then it holds no treadmill driver, no simulated treadmill, no belt command and no Fitness Machine Service (`0x1826`) request.

- **Proof:** Build check — `frontend/tools/checks/no-treadmill.check.mjs`
- **Test:** "no treadmill code exists"
- **Arrange:** All source files and the built output.
- **Act:** Search for `1826`, `FTMS`, `FitnessMachine`, treadmill drivers and belt commands.
- **Assert:** None is found. A saved bad example makes the check fail.

### L2-016 AC2

> Given any control or message, when its words are reviewed, then none implies that the app moves, slows or stops the belt. Controls say "Pause run" and "End run", never "Stop" alone.

- **Proof:** Playwright — `frontend/e2e/specs/run/keep-the-runner-safe.spec.ts`; Build check — `frontend/tools/checks/safety-words.check.mjs`
- **Test:** "no control claims to stop the belt"
- **Arrange:** Every template and message file.
- **Act:** Search the text, then open each run state in the browser.
- **Assert:** No text says the app stops, slows, moves or sets the belt. No control's name is only "Stop". "Pause run" and "End run" are present.

### L2-016 AC3

> Given the runner pauses, ends or finishes a run, or a countdown begins, when the screen changes, then it says in one short line what to do at the console, for example "Slow the belt at the console".

- **Proof:** Playwright — `frontend/e2e/specs/run/keep-the-runner-safe.spec.ts`
- **Test:** "each change says what to do at the console"
- **Arrange:** A 0.5 km race.
- **Act:** Start, pause, resume, end one run, and finish another.
- **Assert:** The countdown, pause, end and finish each show their line from the table.

### L2-016 AC4

> Given the race calls for more effort, when a message shows, then the app never asks the runner to set a given belt speed and never changes the hand-set speed by itself.

- **Proof:** Playwright — `frontend/e2e/specs/run/keep-the-runner-safe.spec.ts`; Unit test — `frontend/projects/domain/src/run/run-engine.spec.ts`
- **Test:** "the race never sets or asks for a belt speed"
- **Arrange:** A race with a rival 2 seconds ahead.
- **Act:** Run through a pass, the final stretch and the finish without a press.
- **Assert:** The hand-set speed never changes. No message holds a number with km/h, mph or a pace to reach.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | When stored runs cannot be read, the notice shows. | [L2-015 AC1](#l2-015-ac1) |
| F2 | A missing text key fails the build. | [F2](#f2) |

### F2

> A missing text key fails the build.

- **Traces to:** [L2-016](../../../specs/L2.md#l2-016-no-treadmill-connection-or-control)
- **Proof:** Build check — `frontend/tools/checks/safety-words.check.mjs`
- **Test:** "a missing safety text stops the build"
- **Arrange:** An example in which the pause screen asks `safetyText` for a key that is not there, and one in which a key is empty.
- **Act:** Run the build and the check on each.
- **Assert:** Both fail, and the message names the key and the file.
- **Failure and recovery:** With the sentence in place, both pass.
