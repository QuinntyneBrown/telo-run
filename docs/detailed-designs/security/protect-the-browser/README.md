# Protect the browser

## Overview

The app runs scripts in the runner's browser and takes in text and bytes from outside: Bluetooth frames, device
names, links, imported files and its own old data. This feature limits what the page may load and run, and makes sure
that nothing from outside is ever treated as code.

Local terms:

- **Content Security Policy (CSP)** — header that lists where a page may load each kind of thing from
- **trust boundary** — place where outside data is checked before any other code reads it

## Description

### Building blocks

- **`headers.json`** (`frontend/projects/run/public/`) — the one source of every header. `docs/deployment.md` quotes
  it, and the local server of the tests sends it.
- **`headers.check.mjs`** — compares the file with the rules below and with the built page.
- **`validators`**, **`decodeHeartRate()`**, **`fitProFrames`**, **`videoIdFrom()`**, **`readExport()`**,
  **`checkCourse()`** (`domain`) — one check for each kind of outside data.
- **`plainText()`** (`domain`) — removes control and direction characters and shortens. Device names use a limit of
  40.
- **Lint rules** — forbid `innerHTML`, `outerHTML`, `bypassSecurityTrust…`, `eval`, `new Function` and addresses built
  from raw text.

### Headers

| Header | Value |
| --- | --- |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://www.youtube.com; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self'; worker-src 'self'; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `bluetooth=(self), screen-wake-lock=(self), fullscreen=(self "https://www.youtube-nocookie.com"), camera=(), microphone=(), geolocation=()` |
| `Strict-Transport-Security` | `max-age=31536000` |

Angular adds component styles as `<style>` elements. A static host cannot give each answer a fresh nonce, so styles
need `'unsafe-inline'`. Scripts never have it. ride-one made the same choice in its ADR 0018. All styles still come from
the app's own files. An ADR records the choice, and a hash or nonce replaces it if Angular gains static support.

Critical CSS inlining is off in the build, because it adds an inline script handler. `'wasm-unsafe-eval'` stays only if a
mesh or texture decoder needs it.

### Interfaces and data

Each boundary function has the same shape: bytes or unknown text in, a checked value or a reason out. None throws.

```ts
type Checked<T> = { ok: true; value: T } | { ok: false; reason: string };
```

### Failure handling

- A stored record that fails is set aside and counted. The rest loads, and settings say how many.
- A frame that fails is counted in diagnostics only.
- A policy violation in a test fails it. In the published app it is logged by directive, without the address.

### Security and privacy

What remains: inline styles could be abused only by someone who can already add markup, and no code adds markup from
text. YouTube's script runs in the page after consent, as its API requires.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-089`](../../../specs/L2.md#l2-089-browser-protections) | [`L1-021`](../../../specs/L1.md) | **Browser protections.** |
| [`L2-090`](../../../specs/L2.md#l2-090-untrusted-input) | [`L1-021`](../../../specs/L1.md) | **Untrusted input.** |

## Diagrams

### System context

The runner uses safely Telo Run. Telo Run receives headers from the static host. Telo Run limits
scripts and frames to YouTube.

![C4 system context for protect the browser](diagrams/c4-context.png)

### Containers

The host sends the policy. The browser enforces it, and the app checks what comes in.

![C4 container view for protect the browser](diagrams/c4-container.png)

### Components

Every way in has one checking function. A single file holds the headers.

![C4 component view for protect the browser](diagrams/c4-component.png)

### Class structure

Every boundary returns `Checked<T>`.

![Class diagram for protect the browser](diagrams/class-structure.png)

### Behaviour — a damaged record is set aside

One bad record never hides the rest (L2-090 AC4).

![Sequence diagram: a damaged record is set aside](diagrams/sequence-bad-record.png)
