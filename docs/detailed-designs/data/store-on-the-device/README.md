# Store on the device

## Overview

Everything the runner enters or runs stays in the browser on their device. This feature is the layer that
keeps it: one database, checked on the way in and out, brought up to date when the app changes, and honest
when the browser cannot or will not keep it.

Local terms:

- **area** — object store of the database, holding one kind of record
- **schema version** — number of the stored form
- **persistent storage** — browser promise not to clear data by itself

## Description

### Building blocks

- **`LocalStore`** (`api`) — `read()`, `list()` and `transact()`. Nothing above it names IndexedDB.
- **`IndexedDbStore`** (`infrastructure`) — the database `telo-run`, one area for each kind of record.
- **`MemoryStore`** (`infrastructure`) — the same interface in memory. It serves private browsing and every
  unit test.
- **`openStore()`** (`infrastructure`) — tries IndexedDB, runs migrations and returns a store with a status.
- **`migrations`** (`domain`) — ordered list of pure functions from one version to the next.
- **`validators`** (`domain`) — one for each area. A record that fails is set aside and counted.
- **`StorageHealth`** (`run`) — status shown in settings: persistent or not, room left, what could not be
  read.
- **Repositories** (`infrastructure`) — the only callers of `LocalStore`.

### Opening

| Found | Result |
| --- | --- |
| No database | Created at the current version |
| Older version | Copied, migrated and checked, then used |
| Migration fails | Left untouched. The app works in memory and says so |
| Newer version | Left untouched. "Update the app to use your data" |
| IndexedDB blocked | `MemoryStore`, and "Nothing will be kept after you close the app" |

A migration writes into new areas and changes the version in the last step, all in one transaction. A failure
therefore leaves the old form whole.

### When space runs out

1. `transact()` fails with `QuotaExceededError` and returns `full`.
2. `SpaceMaker` removes the course cache and tries the write once more.
3. A finished run that still does not fit stays in memory. Results say "Not stored yet" and offer export,
   freeing space and trying again.
4. A run in progress goes on. One message says it cannot be recovered after a reload.

The app never removes a run or a weight to make room.

### Interfaces and data

```ts
type SaveResult = { kind: 'saved' } | { kind: 'full' } | { kind: 'failed'; reason: string };
interface StoreStatus {
  mode: 'device' | 'memory'; persistent: boolean | null;
  trouble: 'none' | 'migrationFailed' | 'newerData' | 'blocked'; setAside: number;
}
```

`navigator.storage.persist()` is asked for once, after the first run or weight is stored.

### Failure handling

A record set aside is copied to the `log` area by its key and reason only, and stays where it is. The rest
loads. A closed database connection is opened again on the next call.

### Security and privacy

The database belongs to the app's origin. The browser does not encrypt it, and the privacy page says so. No
copy goes to `localStorage`, cookies or a server.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-082`](../../../specs/L2.md#l2-082-stored-on-the-device) | [`L1-020`](../../../specs/L1.md#l1-020-the-runners-data) | **Stored on the device.**<br>**AC1.** Given profile, weights, runs, playlist and settings, when they are stored, then they are kept only in the browser's storage on this device.<br>**AC2.** Given the first run or weight is stored, when the browser allows it, then the app asks for storage that the browser does not clear by itself, and settings say whether it was granted.<br>**AC3.** Given an app update that changes the stored form, when it opens, then the data is brought up to date without loss, or left untouched with a clear message if that fails.<br>**AC4.** Given data written by a newer version, when an older version opens it, then it does not change the data and says that the app must be updated.<br>**AC5.** Given private browsing or blocked storage, when the app opens, then it works for the session and says that nothing will be kept. |
| [`L2-086`](../../../specs/L2.md#l2-086-when-storage-is-full) | [`L1-020`](../../../specs/L1.md#l1-020-the-runners-data) | **When storage is full.**<br>**AC1.** Given a write fails because storage is full, when it is a finished run, then the run stays in memory, the app says it is not stored yet, and offers export, freeing space and trying again.<br>**AC2.** Given a run in progress, when saves fail, then the run continues and a message says so once.<br>**AC3.** Given downloaded course files and personal data compete for space, when room is needed, then course files are removed first and no run or weight is ever removed by the app. |

## Diagrams

### System context

The runner keeps data by using Telo Run. Telo Run stores data on the tablet system.

![C4 system context for store on the device](diagrams/c4-context.png)

### Containers

One database holds the data. The course cache is separate, because it can be removed.

![C4 container view for store on the device](diagrams/c4-container.png)

### Components

Repositories depend on an interface with two implementations.

![C4 component view for store on the device](diagrams/c4-component.png)

### Class structure

Data access sits behind `LocalStore`. A backend, if one is ever added, would sit behind the
repositories.

![Class diagram for store on the device](diagrams/class-structure.png)

### Behaviour — the app opens its data

Each ending leaves the runner's data untouched or whole (L2-082).

![Sequence diagram: the app opens its data](diagrams/sequence-open.png)

### Behaviour — a finished run does not fit

Course files go first. The run is never lost (L2-086).

![Sequence diagram: a finished run does not fit](diagrams/sequence-full.png)
