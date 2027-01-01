# Acceptance tests: leave and return safely

Each scenario shall fail for the expected reason before the code of
[leave and return safely](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** browser back leaves `/run` at once, or the second tab still offers
Start.

## Test data and page objects

`RunPage`, `HomePage` and `ConfirmDialog`. Two pages of one browser context stand for two tabs. Data:
`aProfile()`, a free run at 10 km/h.

## [L2-003](../../../specs/L2.md#l2-003-leaving-and-returning-during-a-run): Leaving and returning during a run

### L2-003 AC1

> Given a run in progress, when the runner uses the browser's back action, then the app asks whether to end the run and the run continues until the runner answers.

- **Proof:** Playwright — `frontend/e2e/specs/journey/leave-and-return-safely.spec.ts`
- **Test:** "back asks and the run goes on"
- **Arrange:** A free run, clock at 00:01:00.
- **Act:** `page.goBack()`, `clock.run('00:00:10')`, then "Keep running".
- **Assert:** The dialog asks "End this run?". The elapsed time reads 01:10 behind it. After the answer the address is `/run` and the run continues.
- **Failure and recovery:** In a second test "End run" opens Home, and history holds the run.

### L2-003 AC2

> Given a run in progress, when the runner closes or reloads the tab, then the browser's leave warning is requested.

- **Proof:** Playwright — `frontend/e2e/specs/journey/leave-and-return-safely.spec.ts`
- **Test:** "closing the tab asks for a warning"
- **Arrange:** A free run in progress.
- **Act:** `page.close({ runBeforeUnload: true })` with a `dialog` listener.
- **Assert:** One dialog of type `beforeunload` arrives.
- **Failure and recovery:** After the run has ended, the same close raises no dialog.

### L2-003 AC3

> Given a run in progress in one tab, when the app opens in a second tab, then the second tab says a run is in progress elsewhere and offers no start.

- **Proof:** Playwright — `frontend/e2e/specs/journey/leave-and-return-safely.spec.ts`
- **Test:** "a second tab offers no Start"
- **Arrange:** Page one has a run in progress.
- **Act:** Open Home in page two of the same context.
- **Assert:** Page two reads "A run is in progress in another tab" and has no Start button on Home or race setup.
- **Failure and recovery:** Ending the run in page one brings Start back in page two without a reload.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | "Keep running" or Escape cancels the navigation. The address stays `/run`. | [L2-003 AC1](#l2-003-ac1), [F1](#f1) |
| F2 | "End run" follows the normal ending, so the run is stored before the page changes (L2-034). | [L2-003 AC1](#l2-003-ac1) |
| F3 | A browser without Web Locks returns `unsupported`. The run starts, and the single-tab rule falls back to the `BroadcastChannel` answer of the other tab within 500 ms. | [L2-003 AC3](#l2-003-ac3), [F3](#f3) |
| F4 | The browser decides the wording of its own close warning. The app only requests it. | [L2-003 AC2](#l2-003-ac2) |

### F1

> "Keep running" or Escape cancels the navigation. The address stays `/run`.

- **Traces to:** [L2-003](../../../specs/L2.md#l2-003-leaving-and-returning-during-a-run)
- **Proof:** Playwright — `frontend/e2e/specs/journey/leave-and-return-safely.spec.ts`
- **Test:** "Escape keeps the run and its address"
- **Arrange:** A free run, clock at 00:01:00.
- **Act:** `page.goBack()`, then press Escape.
- **Assert:** The dialog closes, the address is `/run`, and the time and distance go on.
- **Failure and recovery:** Go back again. The dialog asks once more, and "End run" opens Home with the run in the history.

### F3

> A browser without Web Locks returns `unsupported`. The run starts, and the single-tab rule falls back to the `BroadcastChannel` answer of the other tab within 500 ms.

- **Traces to:** [L2-003](../../../specs/L2.md#l2-003-leaving-and-returning-during-a-run)
- **Proof:** Playwright — `frontend/e2e/specs/journey/leave-and-return-safely.spec.ts`
- **Test:** "one run at a time without Web Locks"
- **Arrange:** `navigator.locks` removed in both pages of one context.
- **Act:** Start a run in page one. Open Home in page two and run its clock 500 ms.
- **Assert:** The run starts in page one. Page two reads "A run is in progress in another tab" and has no Start button.
- **Failure and recovery:** End the run in page one. Start comes back in page two without a reload, and a run starts there.
