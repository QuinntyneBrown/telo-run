# Acceptance tests: work offline and update

Each scenario shall fail for the expected reason before the code of
[work offline and update](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** a reload without a network shows the browser's own error page.

## Test data and page objects

Published build, service workers allowed, and the local server with two versions. `context.setOffline(true)` cuts the
network. `SettingsPage`, `HomePage` and `RunPage`.

## [L2-096](../../../specs/L2.md#l2-096-offline-after-the-first-load): Offline after the first load

### L2-096 AC1

> Given the first visit finished and the course was downloaded, when the network is cut and the app is reloaded, then every screen opens, and a whole race with the course, results, history and progress works.

- **Proof:** Playwright — `frontend/e2e/specs/quality/work-offline-and-update.spec.ts`
- **Test:** "everything works without a network"
- **Arrange:** First visit finished and "Ready offline" shown.
- **Act:** Go offline, reload, visit each route, and race 1 km with the course to the results.
- **Assert:** Every page opens, the course view draws, and the run is in history and progress.

### L2-096 AC2

> Given the first screen has loaded, when the app is idle, then the course files are downloaded in the background without slowing input, and settings say "Ready offline" or how much is left.

- **Proof:** Playwright — `frontend/e2e/specs/quality/work-offline-and-update.spec.ts`; Build check — `frontend/tools/checks/offline-download.check.mjs`
- **Test:** "the download is quiet and its state is shown"
- **Arrange:** First visit with the course files held back.
- **Act:** Open settings, let half through, then all.
- **Assert:** "… MB left" falls, then "Ready offline" shows. In the check, presses during the download stay within 200 ms.

### L2-096 AC3

> Given a browser that asks to save data, or a download that was interrupted, when settings open, then the runner is able to start or continue it.

- **Proof:** Playwright — `frontend/e2e/specs/quality/work-offline-and-update.spec.ts`
- **Test:** "the runner can start or continue it"
- **Arrange:** `saveData` on, then a download cut off half way.
- **Act:** Open settings.
- **Assert:** "Download for offline use" shows and nothing was fetched by itself. In the second case "Continue" shows.
- **Failure and recovery:** Continue fetches only the missing files.

### L2-096 AC4

> Given no network, when music is opened, then L2-072 applies and nothing else shows an error.

- **Proof:** Playwright — `frontend/e2e/specs/quality/work-offline-and-update.spec.ts`
- **Test:** "only music mentions the network"
- **Arrange:** Offline.
- **Act:** Visit each route, then choose music.
- **Assert:** No page but the music panel shows a message. It reads "YouTube cannot be reached. Your run is not affected."

### L2-096 AC5

> Given no network, when the band is connected, then it works as with one.

- **Proof:** Playwright — `frontend/e2e/specs/quality/work-offline-and-update.spec.ts`
- **Test:** "the band needs no network"
- **Arrange:** Offline, with the simulated band and then `FakeBluetooth`.
- **Act:** Connect and run 1 minute.
- **Assert:** Heart rate shows as it does online.

## [L2-097](../../../specs/L2.md#l2-097-app-updates): App updates

### L2-097 AC1

> Given a new version is published, when the app is open, then it is fetched in the background and offered with one action. It is never applied during a run.

- **Proof:** Playwright — `frontend/e2e/specs/quality/work-offline-and-update.spec.ts`
- **Test:** "an update waits for the end of a run"
- **Arrange:** Version 1 open in a run, version 2 published on the local server.
- **Act:** Check for updates, run 1 minute, then leave the results.
- **Assert:** Nothing shows in the run. Afterwards "A new version is ready" shows with "Update now", which loads version 2.

### L2-097 AC2

> Given an update, when it is applied, then the app and the course files are from the same version.

- **Proof:** Playwright — `frontend/e2e/specs/quality/work-offline-and-update.spec.ts`
- **Test:** "app and course files belong together"
- **Arrange:** The update above, with one changed course file.
- **Act:** Update and start a run.
- **Assert:** Every course file used carries the hash in version 2's manifest, and only the changed file was downloaded. The old cache is gone.

### L2-097 AC3

> Given an update that fails to download, when the app opens, then the version already on the device works.

- **Proof:** Playwright — `frontend/e2e/specs/quality/work-offline-and-update.spec.ts`
- **Test:** "a failed update leaves the app working"
- **Arrange:** Version 2 with a script that answers 404.
- **Act:** Check for updates, then reload.
- **Assert:** Version 1 opens and a run works. No update is offered.
- **Failure and recovery:** When the script is there, version 2 is offered.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | **The browser asks to save data** (`navigator.connection.saveData`), or the cache is full: nothing is downloaded by itself, and settings offer it. | [L2-096 AC3](#l2-096-ac3), [F1](#f1) |
| F2 | **A download breaks off.** Settings show how much is left and "Continue". | [L2-096 AC3](#l2-096-ac3) |
| F3 | **An update fails to download.** The service worker keeps the version that works. | [L2-097 AC3](#l2-097-ac3) |
| F4 | **No network.** Only the music panel says so (L2-072). | [L2-096 AC4](#l2-096-ac4) |
| F5 | **A broken service worker.** It removes itself, and the app works from the network. | [F5](#f5) |

### F1

> **The browser asks to save data** (`navigator.connection.saveData`), or the cache is full: nothing is downloaded by itself, and settings offer it.

- **Traces to:** [L2-096](../../../specs/L2.md#l2-096-offline-after-the-first-load)
- **Proof:** Playwright — `frontend/e2e/specs/quality/work-offline-and-update.spec.ts`
- **Test:** "a full cache stops the download quietly"
- **Arrange:** A first visit in which the course cache refuses to store after the first file.
- **Act:** Wait for the download to stop, then open settings.
- **Assert:** No further course file is asked for, and no message shows outside settings. Settings show what is left and offer "Continue". A run starts.
- **Failure and recovery:** With room again, press "Continue". Only the missing files are fetched, and "Ready offline" shows.

### F5

> **A broken service worker.** It removes itself, and the app works from the network.

- **Traces to:** [L2-097](../../../specs/L2.md#l2-097-app-updates)
- **Proof:** Playwright — `frontend/e2e/specs/quality/work-offline-and-update.spec.ts`
- **Test:** "a broken service worker steps aside"
- **Arrange:** The app installed with one finished run. The local server then answers 404 for `ngsw.json`.
- **Act:** Check for updates, then reload.
- **Assert:** No service worker is registered. The app opens from the network, a run works, and the finished run is in the history.
- **Failure and recovery:** With `ngsw.json` back, the next visit registers the service worker, and the app opens offline.
