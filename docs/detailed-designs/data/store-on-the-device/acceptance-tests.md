# Acceptance tests: store on the device

Each scenario shall fail for the expected reason before the code of
[store on the device](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** a stored weight is gone after a reload.

## Test data and page objects

`SettingsPage`, `ResultsPage`, `RunPage` and `MessageArea`. `addInitScript` makes `indexedDB.open` fail, or
`put` raise `QuotaExceededError` while a switch is on. Unit tests use `MemoryStore` and a fake that refuses
writes. No unit test opens a database.

## [L2-082](../../../specs/L2.md#l2-082-stored-on-the-device): Stored on the device

### L2-082 AC1

> Given profile, weights, runs, playlist and settings, when they are stored, then they are kept only in the browser's storage on this device.

- **Proof:** Playwright — `frontend/e2e/specs/data/store-on-the-device.spec.ts`; Unit test — `frontend/projects/infrastructure/src/storage/repositories.spec.ts`
- **Test:** "data stays on this device"
- **Arrange:** A profile, weight, run, playlist change and setting.
- **Act:** Reload, then read the request log and cookies.
- **Assert:** All five are back. No request carried data, and there is no cookie or `localStorage` entry.

### L2-082 AC2

> Given the first run or weight is stored, when the browser allows it, then the app asks for storage that the browser does not clear by itself, and settings say whether it was granted.

- **Proof:** Playwright — `frontend/e2e/specs/data/store-on-the-device.spec.ts`; Unit test — `frontend/projects/infrastructure/src/storage/open-store.spec.ts`
- **Test:** "lasting storage is asked for once"
- **Arrange:** `navigator.storage.persist` faked to grant, then to refuse.
- **Act:** Store the first weight, then a second.
- **Assert:** It is asked once. Settings read "Kept until you delete it", or "The browser may clear this data if space runs low".

### L2-082 AC3

> Given an app update that changes the stored form, when it opens, then the data is brought up to date without loss, or left untouched with a clear message if that fails.

- **Proof:** Unit test — `frontend/projects/domain/src/storage/migrations.spec.ts`; Playwright — `frontend/e2e/specs/data/store-on-the-device.spec.ts`
- **Test:** "an update keeps the data"
- **Arrange:** Saved data of each earlier version. In the browser, one migration made to fail.
- **Act:** Migrate, then open the app.
- **Assert:** Every value is as expected in the new form. On failure the old records are unchanged, and "Your data could not be updated. Nothing was changed." shows.
- **Failure and recovery:** After a fixed version loads, the data opens.

### L2-082 AC4

> Given data written by a newer version, when an older version opens it, then it does not change the data and says that the app must be updated.

- **Proof:** Playwright — `frontend/e2e/specs/data/store-on-the-device.spec.ts`; Unit test — `frontend/projects/infrastructure/src/storage/open-store.spec.ts`
- **Test:** "newer data is left alone"
- **Arrange:** A database one version ahead.
- **Act:** Open the app and add a weight.
- **Assert:** "Update the app to use your data" shows. The stored records are byte for byte the same.

### L2-082 AC5

> Given private browsing or blocked storage, when the app opens, then it works for the session and says that nothing will be kept.

- **Proof:** Playwright — `frontend/e2e/specs/data/store-on-the-device.spec.ts`
- **Test:** "blocked storage still allows a run"
- **Arrange:** `indexedDB.open` refuses.
- **Act:** Open, run 2 minutes and see results.
- **Assert:** "Nothing will be kept after you close the app" shows, and everything works until the reload.

## [L2-086](../../../specs/L2.md#l2-086-when-storage-is-full): When storage is full

### L2-086 AC1

> Given a write fails because storage is full, when it is a finished run, then the run stays in memory, the app says it is not stored yet, and offers export, freeing space and trying again.

- **Proof:** Playwright — `frontend/e2e/specs/data/store-on-the-device.spec.ts`; Unit test — `frontend/projects/run/src/run/run-session.spec.ts`
- **Test:** "a finished run that does not fit is not lost"
- **Arrange:** Writes fail from the finish on.
- **Act:** End a run, export it, then let writes work and press "Try again".
- **Assert:** "Not stored yet" shows with three actions. The export holds the run.
- **Failure and recovery:** After the retry the history has the run once.

### L2-086 AC2

> Given a run in progress, when saves fail, then the run continues and a message says so once.

- **Proof:** Playwright — `frontend/e2e/specs/data/store-on-the-device.spec.ts`
- **Test:** "a run goes on when drafts cannot be saved"
- **Arrange:** Writes fail after 1 minute.
- **Act:** Run 5 minutes more.
- **Assert:** One message shows, once. Time and distance go on.
- **Failure and recovery:** When writes work again, a reload offers the run.

### L2-086 AC3

> Given downloaded course files and personal data compete for space, when room is needed, then course files are removed first and no run or weight is ever removed by the app.

- **Proof:** Unit test — `frontend/projects/infrastructure/src/storage/space-maker.spec.ts`; Playwright — `frontend/e2e/specs/data/store-on-the-device.spec.ts`
- **Test:** "course files go first and runs never"
- **Arrange:** A full fake store with runs, weights and a course cache.
- **Act:** Save a run.
- **Assert:** The cache is removed, the run is saved, and the number of runs and weights only grows.
