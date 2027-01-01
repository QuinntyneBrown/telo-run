# Choose and evidence the course

## Overview

The course is the heart of the product, and there is only one. It is a real place, so the choice rests on
research that anyone can read again: a scored comparison, a large set of reference images covering the
whole route, and a licence for everything that is used.

The place is the [Five Lakes lap above Zermatt](../../../course/choice.md). This design fixes how it was chosen and what
evidence it leaves.

Local terms:

- **reference set** — images and links that show the route from many angles
- **manifest** — file that describes each reference: source, author, licence, section and group
- **section** — 500 m of the route

## Description

### Building blocks

- **`docs/course/choice.md`** — comparison of at least 10 places on at least 4 continents, the choice, and
  its case against the two next best.
- **`docs/course/scores.json`** — the scores behind the comparison, so a check can count them.
- **`docs/course/views.json`** — peaks and lakes in view from each 500 m, worked out from the terrain.
- **`docs/course/references/manifest.json`** — the reference set.
- **`docs/course/references/images/`** — only files with an accepted licence.
- **`course-choice.check.mjs`** (`tools/course/`) — counts places, continents, criteria, reasons and sources, and tests the
  route's climbs and views.
- **`references.check.mjs`** (`tools/course/`) — counts groups and sections, checks licences and finds files without entries.
- **`credits.json`** (`run` assets) — built from the manifest and the data sources, and shown by
  **`CreditsPage`**.
- **`CourseFacts`** (`components`) — name, country, route length and climb in race setup, from the course
  file.

### How the choice is made

1. Each place is scored from 1 to 5 on ten criteria: beauty, variety, water, vegetation, light, path
   surface, landmarks, licensed references, map and elevation data, and feasibility in real time.
2. Each score has a reason and a source address.
3. The views of the three best are listed in the order a runner meets them, in both directions. A route without
   real climbs, descents and mountains in view is ruled out.
4. The highest total does not win by itself. The choice also states one route, season and time of day.
5. The route shall close on itself, or be an out-and-back with turning points, so that laps join without
   a break (L2-053).
6. A place with fewer than 100 usable references, or without open map data, is ruled out.

### Interfaces and data

```ts
interface Reference {
  id: string; url: string; author: string;
  licence: { name: string; url: string }; attribution: string | null;
  seenOn: string;                         // ISO date
  section: number;                        // 500 m sections from 1
  direction: number | null;               // compass degrees; null for a close view
  directionFrom: 'stated' | 'estimated' | 'none';
  groups: readonly ReferenceGroup[];      // terrain, vegetation, water, sky, light, surface, landmarks, details
  atChosenTime: boolean;
  file: string | null;                    // null for a link only
  shows: string; taken: string | null; note: string;
}
```

`absences` in the manifest lists a section without water, sky or a landmark, or short of `images` or
`directions`, with a reason. The check passes such a section and names it, and L2-050 AC2 stays unmet
there. Accepted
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
[`docs/specs/L2.md`](../../../specs/L2.md), which states each requirement by its acceptance criteria (AC).
[Acceptance tests](acceptance-tests.md) gives the test design for each criterion.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| [`L2-049`](../../../specs/L2.md#l2-049-choosing-the-course-by-research) | [`L1-013`](../../../specs/L1.md#l1-013-the-course-and-its-evidence) | **Choosing the course by research.**<br>**AC1.** Given `docs/course/choice.md`, when it is read, then it compares at least 10 real places on at least 4 continents by beauty, variety along the route, water, vegetation, light, path surface, landmarks, freely licensed references, map and elevation data, and feasibility in real time, each scored from 1 to 5 with a reason and a source.<br>**AC2.** Given the comparison, when the choice is stated, then it names one place, one route, one season and time of day, and justifies them against the two next best.<br>**AC3.** Given the app, when its courses are counted, then there is exactly one, and no screen offers a choice of course.<br>**AC4.** Given the chosen place, when it shows in race setup, then its name, country, route length and climb are given.<br>**AC5.** Given the chosen route, when its elevation is read, then any 5 km of it has at least one climb and one descent of 30 m or more each, and mountains are in view from at least half of its 500 m sections.<br>**AC6.** Given each of the three best candidates, when `docs/course/choice.md` is read, then it lists the views in the order a runner meets them in each direction, with the distance, what comes into view and a source, and says which direction is better. |
| [`L2-050`](../../../specs/L2.md#l2-050-the-reference-set) | [`L1-013`](../../../specs/L1.md#l1-013-the-course-and-its-evidence) | **The reference set.**<br>**AC1.** Given `docs/course/references/`, when its manifest is checked, then it lists at least 100 images, with at least 5 in each of these groups: terrain, vegetation, water, sky, light, path surface, landmarks, small details.<br>**AC2.** Given the route is divided into 500 m sections, when the manifest is checked, then each section has at least 3 images from at least 2 directions.<br>**AC3.** Given the chosen time of day, when the manifest is checked, then at least 20 images show it.<br>**AC4.** Given a place with no water, sky or landmark in a section, when the section is checked, then the manifest says so instead of leaving a gap. |
| [`L2-051`](../../../specs/L2.md#l2-051-sources-and-licences) | [`L1-013`](../../../specs/L1.md#l1-013-the-course-and-its-evidence) | **Sources and licences.**<br>**AC1.** Given every image in the manifest, when it is checked, then it has a source address, author, licence name and licence address, the date it was seen, the route section and the group.<br>**AC2.** Given an image file in the repository, when it is checked, then its licence is public domain, CC0, CC BY or CC BY-SA, and the manifest gives the attribution it requires. Every other image is a link only.<br>**AC3.** Given an image file without a manifest entry, when the check runs, then it fails.<br>**AC4.** Given course data, models, textures or fonts from others, when the app's credits open, then each is listed with its author and licence. |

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
