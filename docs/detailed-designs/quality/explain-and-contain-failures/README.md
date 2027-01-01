# Explain and contain failures

## Overview

Things go wrong: a band drops, a file is missing, storage is full. A failure in one part never ends a run or loses data.
The app says what happened, what still works and what to do, in plain words.

Local terms:

- **guard** — wrapper that stops an error at the part where it arose
- **notice** — message that leaves by itself
- **action message** — message that waits, because the runner can do something

## Description

### Building blocks

- **`guard()`** (`run`) — calls a reader of the run, catches what it throws, logs it, and switches the reader off after
  three errors in a row. Every reader of `RunSession` is called through it.
- **`Messages`** (`run`) — holds the messages by key. The same key updates a message instead of adding one.
- **`MessageArea`** (`components`) — shows one message in a run and up to three elsewhere, in its own area of the layout.
- **`failureText`** (`domain`) — one entry for each failure with three parts: what happened, what still works, what to do.
- **`AppErrorHandler`** (`run`) — Angular's `ErrorHandler`, plus `unhandledrejection`. In a run it logs and goes on. Outside
  a run it opens `ErrorPage`.
- **`ErrorPage`** (`run`) — explains, and offers "Reload" and "Go to Home". It needs no store.
- **`LogPage`** (`run`, route `/help/log`) — last 200 errors, with Copy and Clear.
- **`FormErrors`** (`components`) — puts an error at each field and moves focus to the first.

### Who is isolated from whom

| Part | Runs inside | If it fails |
| --- | --- | --- |
| Course view | `guard('scene')` | Simple view |
| Music | Its own controller, no link to the run | Message in the panel |
| Band | Own service. Errors are states | "—" and reconnecting |
| Draft | `guard('draft')` | One message, next try in 5 s |
| Moments, map, announcer | `guard()` each | Left out |
| Charts | `guard()` in `ChartCard` | Sentence and table |

`RunEngine` and `RunSession` import none of these. That is checked by the import rules (L2-107).

### Words

Each text has three short sentences and no code: "The band stopped sending. Your run goes on without heart rate. Move the
band closer, or press Connect band." A notice leaves after 8 seconds or when dismissed. An action message stays until it
is answered or no longer true.

### Interfaces and data

```ts
interface FailureText { happened: string; stillWorks: string; todo: string; action?: ActionName; }
interface Messages { show(key: FailureKey, facts?: Record<string, string>): void; resolve(key: FailureKey): void; }
```

### Failure handling

- An error while showing an error is logged and dropped.
- An error in `RunSession` itself is the worst case. The page then reloads into recovery with a draft at most 5 seconds old
  (L2-035).

### Security and privacy

The log follows [keep data private](../../security/keep-data-private/README.md): names of events, screens and files, never
values. Copy puts it on the clipboard only after a press. Nothing is sent.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-105`](../../../specs/L2.md#l2-105-clear-messages) | [`L1-026`](../../../specs/L1.md) | **Clear messages.** |
| [`L2-106`](../../../specs/L2.md#l2-106-one-failure-never-ends-a-run) | [`L1-026`](../../../specs/L1.md) | **One failure never ends a run.** |

## Diagrams

### Containers

Failures stay in the app. The log is on the device. No other system takes part, so this view also
serves as the system context.

![C4 container view for explain and contain failures](diagrams/c4-container.png)

### Components

The session calls its readers through the guard. Messages have keys, so repeats update.

![C4 component view for explain and contain failures](diagrams/c4-component.png)

### Class structure

A message has a key and three sentences. No message is made from an error's own text.

![Class diagram for explain and contain failures](diagrams/class-structure.png)

### Behaviour — the course and storage fail together

Each failure stops at its own guard. The engine never hears of it (L2-106 AC1).

![Sequence diagram: the course and storage fail together](diagrams/sequence-contain.png)
