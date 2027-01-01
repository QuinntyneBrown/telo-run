# Delete all data

## Overview

The runner can remove everything the app knows about them. Because this cannot be undone, the app offers an
export first and asks for a second, deliberate step.

Local terms:

- **personal data** — every area of the database
- **deliberate step** — ticking "I understand this cannot be undone" before the delete button works

## Description

### Building blocks

- **`DeleteAllPanel`** (`components`) — lists what goes, offers "Export first", then the tick box and "Delete all
  my data".
- **`DataEraser`** (`infrastructure`) — closes and deletes the database, forgets devices where the browser can, and
  reports what is left.
- **`AppReset`** (`run`) — tells other tabs over a `BroadcastChannel`, clears stores in memory, withdraws the
  YouTube consent, closes the player and opens Home as for a new runner.

### What goes and what stays

| Goes | Stays |
| --- | --- |
| Profile, weights, goal, runs and points, draft | Course cache, which holds nothing personal |
| Playlist, settings, consent | App shell files |
| Remembered devices, recordings, error log | |

Where the browser has `BluetoothDevice.forget()`, the browser's own permission goes too. Elsewhere the page says
how to remove it in the browser's settings.

### Interfaces and data

```ts
type EraseResult = { kind: 'done' } | { kind: 'partly'; left: readonly StoreArea[] };
```

The eraser first empties every area in one transaction, then deletes the database. If the deletion is blocked by
another tab, the data is already gone.

### Failure handling

- A failure lists what remains, in words, with "Try again".
- While a run is in progress, here or in another tab, the action is off and says "End the run first".
- An open tab that hears of the reset closes its database connection and opens Home.

### Security and privacy

Deleting reaches only this browser. Files the runner exported are theirs to remove, and the panel says so.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-085`](../../../specs/L2.md#l2-085-delete) | [`L1-020`](../../../specs/L1.md) | **Delete.** |

## Diagrams

### Containers

One press in settings leads to an empty database. Course files stay for offline use. No other system
takes part, so this view also serves as the system context.

![C4 container view for delete all data](diagrams/c4-container.png)

### Components

The eraser works on the store. The reset clears what is in memory.

![C4 component view for delete all data](diagrams/c4-component.png)

### Class structure

The result says what is left, so a message can name it.

![Class diagram for delete all data](diagrams/class-structure.png)

### Behaviour — the runner deletes everything

The button works only after a deliberate step (L2-085).

![Sequence diagram: the runner deletes everything](diagrams/sequence-delete.png)
