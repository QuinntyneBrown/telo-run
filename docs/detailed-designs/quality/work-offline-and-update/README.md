# Work offline and update

## Overview

A treadmill often stands where the network is weak. After the first visit the whole app works without one, apart from
YouTube. New versions arrive in the background and are applied only when the runner agrees, never in the middle of a run.

Local terms:

- **app shell** — HTML, scripts, styles and fonts of one version
- **ready offline** — app shell and every course file are on the device
- **version** — name shared by the app shell and its asset manifest

## Description

### Building blocks

- **Angular service worker** — `ngsw-config.json` has one group, the app shell with every lazy part, loaded at
  installation. Course files and YouTube are not in it.
- **`CourseAssetStore`** (`infrastructure`) — keeps course files in `telo-run-course-<version>`
  ([build and load the assets](../../course/build-and-load-the-assets/README.md)).
- **`OfflineDownloader`** (`infrastructure`) — after the first screen and 3 quiet seconds, fetches missing course files
  one at a time. It waits while a run needs a section.
- **`OfflineCard`** (`components`) — in settings: "Ready offline", or how much is left, with "Download" or "Continue".
- **`AppUpdates`** (`run`) — listens to the service worker, and offers "Update now".
- **`RunActivity`** (`api`) — holds an update back while a run is in progress.

### Updating

1. The service worker finds a version and downloads its shell beside the old one.
2. `AppUpdates` shows "A new version is ready" outside a run.
3. "Update now" activates it and reloads. The new shell names its own course cache.
4. Files whose hash did not change are copied from the old cache. The rest is downloaded, then the old cache is removed.

The shell holds the asset manifest, so the app and its course files always belong to one version. Until the new course
files are there, the first run downloads them, or uses the simple view without a network.

### Interfaces and data

```ts
interface OfflineStatus { state: 'ready' | 'downloading' | 'waiting' | 'interrupted'; bytesLeft: number; }
interface AppUpdates { readonly offered: Signal<boolean>; apply(): Promise<void>; }
```

The state is worked out from the cache and the manifest when the app opens, so an interrupted download goes on from the
files that are missing.

### Failure handling

- **The browser asks to save data** (`navigator.connection.saveData`), or the cache is full: nothing is downloaded by
  itself, and settings offer it.
- **A download breaks off.** Settings show how much is left and "Continue".
- **An update fails to download.** The service worker keeps the version that works.
- **No network.** Only the music panel says so (L2-072).
- **A broken service worker.** It removes itself, and the app works from the network.

### Security and privacy

Cached files hold nothing personal. They are checked against their hash before use.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-096`](../../../specs/L2.md#l2-096-offline-after-the-first-load) | [`L1-023`](../../../specs/L1.md#l1-023-offline-use) | **Offline after the first load.**<br>**AC1.** Given the first visit finished and the course was downloaded, when the network is cut and the app is reloaded, then every screen opens, and a whole race with the course, results, history and progress works.<br>**AC2.** Given the first screen has loaded, when the app is idle, then the course files are downloaded in the background without slowing input, and settings say "Ready offline" or how much is left.<br>**AC3.** Given a browser that asks to save data, or a download that was interrupted, when settings open, then the runner is able to start or continue it.<br>**AC4.** Given no network, when music is opened, then L2-072 applies and nothing else shows an error.<br>**AC5.** Given no network, when the band is connected, then it works as with one. |
| [`L2-097`](../../../specs/L2.md#l2-097-app-updates) | [`L1-023`](../../../specs/L1.md#l1-023-offline-use) | **App updates.**<br>**AC1.** Given a new version is published, when the app is open, then it is fetched in the background and offered with one action. It is never applied during a run.<br>**AC2.** Given an update, when it is applied, then the app and the course files are from the same version.<br>**AC3.** Given an update that fails to download, when the app opens, then the version already on the device works. |

## Diagrams

### System context

The runner runs without a network in Telo Run. Telo Run checks for new versions at the static host.

![C4 system context for work offline and update](diagrams/c4-context.png)

### Containers

The service worker keeps the shell. The app keeps the course files.

![C4 container view for work offline and update](diagrams/c4-container.png)

### Components

Shell and course are kept apart but named by the same version.

![C4 component view for work offline and update](diagrams/c4-component.png)

### Class structure

Offline state is worked out from files, not remembered.

![Class diagram for work offline and update](diagrams/class-structure.png)

### Behaviour — the course is stored for later

The download keeps out of the way and goes on where it stopped (L2-096).

![Sequence diagram: the course is stored for later](diagrams/sequence-download.png)

### Behaviour — a new version arrives during a run

It waits for the end of the run (L2-097 AC1).

![Sequence diagram: a new version arrives during a run](diagrams/sequence-update.png)
