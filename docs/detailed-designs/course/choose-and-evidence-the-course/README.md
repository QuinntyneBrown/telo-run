# Choose and evidence the course

## Overview

The course is the heart of the product, and there is only one. It is a real place, so the choice rests on
research that anyone can read again: a scored comparison, a large set of reference images covering the
whole route, and a licence for everything that is used.

The place is not chosen yet (U-03). This design fixes how it is chosen and what evidence it leaves. It
names no place.

Local terms:

- **reference set** — images and links that show the route from many angles
- **manifest** — file that describes each reference: source, author, licence, section and group
- **section** — 500 m of the route

## Description

### Building blocks

- **`docs/course/choice.md`** — comparison of at least 10 places on at least 4 continents, the choice, and
  its case against the two next best.
- **`docs/course/scores.json`** — the scores behind the comparison, so a check can count them.
- **`docs/course/references/manifest.json`** — the reference set.
- **`docs/course/references/images/`** — only files with an accepted licence.
- **`course-choice.check.mjs`** — counts places, continents, criteria, reasons and sources.
- **`references.check.mjs`** — counts groups and sections, checks licences and finds files without entries.
- **`credits.json`** (`run` assets) — built from the manifest and the data sources, and shown by
  **`CreditsPage`**.
- **`CourseFacts`** (`components`) — name, country, route length and climb in race setup, from the course
  file.

### How the choice is made

1. Each place is scored from 1 to 5 on ten criteria: beauty, variety, water, vegetation, light, path
   surface, landmarks, licensed references, map and elevation data, and feasibility in real time.
2. Each score has a reason and a source address.
3. The highest total does not win by itself. The choice also states one route, season and time of day.
4. The route shall close on itself, or be an out-and-back with turning points, so that laps join without
   a break (L2-053).
5. A place with fewer than 100 usable references, or without open map data, is ruled out.

### Interfaces and data

```ts
interface Reference {
  id: string; url: string; author: string;
  licence: { name: string; url: string }; attribution: string | null;
  seenOn: string;                         // ISO date
  section: number;                        // 500 m sections from 1
  direction: number;                      // compass degrees
  groups: readonly ReferenceGroup[];      // terrain, vegetation, water, sky, light, surface, landmarks, details
  atChosenTime: boolean;
  file: string | null;                    // null for a link only
}
```

`absences` in the manifest lists a section without water, sky or a landmark, with a reason. Accepted
licences for files are public domain, CC0, CC BY and CC BY-SA. Everything else is a link.

### Failure handling

- An image without an entry, or with another licence, fails the check, and the change is not published.
- A source that disappears keeps its entry with the date it was seen. A committed file stays valid under
  the licence recorded.
- A section that falls short of 3 images from 2 directions fails, unless `absences` explains it.

### Security and privacy

Images are stored without their location and camera data. Recognisable people are avoided. Images are
evidence in `docs/`, are not part of the app, and are not requested by it.

## Requirements

The feature realizes the level-2 (L2) requirements below. The text is copied from
[`docs/specs/L2.md`](../../../specs/L2.md). [Acceptance tests](acceptance-tests.md) quotes every
acceptance criterion and gives its test design.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-049`](../../../specs/L2.md#l2-049-choosing-the-course-by-research) | [`L1-013`](../../../specs/L1.md) | **Choosing the course by research.** |
| [`L2-050`](../../../specs/L2.md#l2-050-the-reference-set) | [`L1-013`](../../../specs/L1.md) | **The reference set.** |
| [`L2-051`](../../../specs/L2.md#l2-051-sources-and-licences) | [`L1-013`](../../../specs/L1.md) | **Sources and licences.** |

## Diagrams

### System context

The runner reads where the course is in Telo Run. Telo Run cites and credits the reference images.
Telo Run judges the availability of the map and elevation data.

![C4 system context for choose and evidence the course](diagrams/c4-context.png)

### Containers

Evidence lives in the repository. Two checks keep it complete, and the credits reach the app.

![C4 container view for choose and evidence the course](diagrams/c4-container.png)

### Components

Documents are checked by scripts. The app shows only the course facts and the credits.

![C4 component view for choose and evidence the course](diagrams/c4-component.png)

### Class structure

The manifest holds references and absences. A reference may or may not have a file.

![Class diagram for choose and evidence the course](diagrams/class-structure.png)

### Behaviour — a reference is added and credited

A reference without an accepted licence never becomes a file in the repository (L2-051).

![Sequence diagram: a reference is added and credited](diagrams/sequence-evidence.png)
