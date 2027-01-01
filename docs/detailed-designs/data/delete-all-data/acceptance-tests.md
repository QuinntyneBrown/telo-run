# Acceptance tests: delete all data

Each scenario shall fail for the expected reason before the code of
[delete all data](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `/settings/data` has no "Delete all my data".

## Test data and page objects

`DataPage`, `HomePage`, `BandPage` and `RunPage`. Data: everything filled, with a remembered device, a
recording and a course cache.

## [L2-085](../../../specs/L2.md#l2-085-delete): Delete

### L2-085 AC1

> Given settings, when the runner deletes all data, then the app says what will be lost, offers an export first and needs a second, deliberate confirmation.

- **Proof:** Playwright — `frontend/e2e/specs/data/delete-all-data.spec.ts`
- **Test:** "deleting takes a deliberate second step"
- **Arrange:** Everything filled.
- **Act:** Open the panel and press the delete button, then tick the box.
- **Assert:** The list names profile, weights, runs, playlist, settings, devices and recordings. "Export first" shows. The button is off until the box is ticked.
- **Failure and recovery:** Leaving the page changes nothing.

### L2-085 AC2

> Given the confirmation, when deletion ends, then every stored item, remembered device and diagnostic recording is gone, and the app opens as for a new runner. Downloaded course files, which hold nothing personal, stay for offline use.

- **Proof:** Playwright — `frontend/e2e/specs/data/delete-all-data.spec.ts`
- **Test:** "afterwards the app is new"
- **Arrange:** The same.
- **Act:** Delete, then reload.
- **Assert:** Home shows the first-run screen. Every area, device and recording is gone, and the course cache is still there.

### L2-085 AC3

> Given a failure during deletion, when it stops, then the app says what remains and offers to try again.

- **Proof:** Playwright — `frontend/e2e/specs/data/delete-all-data.spec.ts`
- **Test:** "a failure says what is left"
- **Arrange:** Deleting `runs` refused once.
- **Act:** Delete, then press "Try again".
- **Assert:** "Your runs are still here" shows.
- **Failure and recovery:** The second try ends at the first-run screen.

### L2-085 AC4

> Given a run in progress, when settings open, then deleting all data is not available, and the reason is stated.

- **Proof:** Playwright — `frontend/e2e/specs/data/delete-all-data.spec.ts`
- **Test:** "it is off during a run"
- **Arrange:** A run in progress in another tab.
- **Act:** Open the data page.
- **Assert:** The button is off with "End the run first".
- **Failure and recovery:** After the run has ended it works.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | A failure lists what remains, in words, with "Try again". | [L2-085 AC3](#l2-085-ac3) |
| F2 | While a run is in progress, here or in another tab, the action is off and says "End the run first". | [L2-085 AC4](#l2-085-ac4) |
| F3 | An open tab that hears of the reset closes its database connection and opens Home. | [F3](#f3) |

### F3

> An open tab that hears of the reset closes its database connection and opens Home.

- **Traces to:** [L2-085](../../../specs/L2.md#l2-085-delete)
- **Proof:** Playwright — `frontend/e2e/specs/data/delete-all-data.spec.ts`
- **Test:** "another open tab starts fresh too"
- **Arrange:** Everything filled. Page two of the same context shows `/progress`.
- **Act:** Delete all data in page one.
- **Assert:** Page two goes to Home with the first-run screen, without a press and without an error. Page one reports nothing left.
- **Failure and recovery:** Add a weight in page two and reload it. The weight is there, so its store works again.
