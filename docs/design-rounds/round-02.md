# Design round 2: Full Tilt

1 January 2027. Main focus: redraw the logo and wordmark from new concepts.

> **Superseded on 1 January 2027** by the [approved version](../designs.md#the-approved-version). It took this round's pink block, stronger pink, larger
> chart text, visible figures and wordmark. It did not take the runner logo, the film, or the three changes that the owner
> [has not approved](../designs.md#suggestions-the-owner-has-not-approved).

**Status: ended early.** The owner [ended the design phase](../project-brief.md) before this round was finished.
**It has no score.** No reviewer compared the finished round with rounds 0 and 1, so [round 1](round-01.md) keeps the best score,
83. Only the logo and wordmark were compared blind, and round 2's beat round 1's.

![The race: third of 8, with your place in a pink block below the line](round-2/frames/race-race-tab.jpg)

## The five biggest weaknesses of round 1

Listed before designing.

1. **The logo looked like a golf tee or a flask,** and the heavy T did not belong with the other letters.
2. **Nothing moved.** A running app was shown as still pictures.
3. **Five race figures competed.** Your place did not lead, and a panel on an upright screen hid your pace and heart rate.
4. **Choices were in two places.** Race setup repeated Change, and the menu had five places, three of them bare.
5. **The pink was weak on white** (2.65:1). "Race this run" and "Run again" were hard to tell apart, and chart labels were small.

## What is finished

- **Logo: the runner is the T.** The bar is the shoulders, the stem is a stride and the pink head is you, like your dot in a race. It
  has its own drawing for 20 pixels and below.
- **Wordmark.** One weight, leaning at a runner's angle, with the bar of the T reaching over the e.
- **Your place leads.** One pink block counts 3, 2, 1, then becomes your place and then your result, in the same corner. A free run
  shows its kilometres there.
- **All choices about a race are under Change on Home.** The Race setup page is gone.
- **Three places in the menu instead of five:** Run, Progress and Settings. Band and Music are in Settings.
- **Every figure stays in sight on upright screens** when a panel is open.
- **Stronger pink,** `#ff4272`: 3.35:1 on white, and 4.55:1 behind ink. Chart labels are 17 pixels.
- **"Run again" is gone.** "Race this run" is the one way to race again.

## What is partial

- **Motion.** One four-second film is finished: [the camera behind you](round-2/art/chase-tablet.mp4). It plays in the normal race on
  screens wider than they are tall, and stops on Pause and for reduced motion. The countdown, the finish, ghost races, other
  cameras and upright screens still show still pictures. [moving.py](round-2/art/moving.py) can make the other films.
- **Scoring.** There is no blind review of the whole round and no comparison with similar apps.
- **The course is smaller than in round 1,** because your place is larger. See the table below.

## Logo and wordmark

Eight directions were drawn and tested at 16 pixels, in one colour and on light and dark.

![The eight directions, with their small, one-colour and dark versions](round-2/brand/directions.png)

The first choice, "First to the line", came last in a blind review: it was crowded and looked like a phone company's logo.
The runner was chosen instead and redrawn. Reviewers who had not drawn the marks, and were not told which was which, gave these
points out of 10:

| Blind comparison | Round 1 logo | Round 1 wordmark | Round 2 logo | Round 2 wordmark |
| --- | --: | --: | --: | --: |
| Last review | 5 | 4 | **7** | **7** |

These are not rubric scores. That reviewer's four suggestions were then applied, and the result was not reviewed again: a cleaner
foot, more open legs, a larger head when small, and the same slant as the wordmark. The files are in [brand](round-2/brand/).

![The logo and wordmark](round-2/frames/logo-and-wordmark.jpg)

## Step counts

A press is a tap, click or key. Counted in the clickable design.

| Task | Round 0 | Round 1 | Round 2 |
| --- | --: | --: | --: |
| First visit, start at 5 km/h | 7 | 1 | 1 |
| Come back and start | 1 | 1 | 1 |
| Switch to 10 km and start | 4 | 3 | 3 |
| From the finish, race that run | 4 | 1 | 1 |

Round 2 saves no presses on these tasks.

## Share of the screen given to the course

| Screen | Round 1 | Round 2 |
| --- | --: | --: |
| Tablet, 1194 × 834 | **73%** | 72% |
| TV, 1920 × 1080 | **71%** | 70% |
| Phone, 390 × 844 | **63%** | 58% |
| Phone held sideways, 740 × 360 | **64%** | 60% |
| Small phone, 320 × 640 | **54%** | 46% |
| Upright tablet, 768 × 1024 | 48% | 48% |

## Frames

Every frame is new. Rounds 0 and 1 are unchanged.

| Frame | Contents |
| --- | --- |
| [Round 2 · Full Tilt](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kQvRCS1hsuDiFVv57E6JWx) | The main journey, panels, every screen, phone, night, TV, upright and sideways. The page's own name is still "First to the Line" |
| [Round 2 · Every state](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=r1Q23VVdGXo5aaDh5B3zH6) | The states of Home, Run and Results |
| [Telo Run App · Round 2](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xhK8ZZqfUtVKvc1XkyWTiA) | The clickable app, day and night |
| [Brand and System · Round 2](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=egiJXPxoW5N82VK824s4Xh) | [Logo and wordmark](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=jhNvP7ghoxT7jvNTY4T113), [design system](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=dP2ZHF58FCuvFoDnDSmfcY) |

Screens: [Home](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=cLCPZvz7UvDFCxyn5N2WWw),
[Run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nq4r1DyEsXwhKqX3ycGgK2),
[Results](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=p9Xw4f2VLqdtC6TLtNE7nc),
[Progress](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=cMDzLZyhYRzTpQqU5irbPq),
[Runs and bests](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=cPwPKaSB9QyTT29rUCj7ct),
[Weight](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=n3acfJ4Esj6RFFesAmUWor),
[Music](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=es3Z1Snwc7L7jTL6MRYDyc),
[Band](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=bniRF5qQ3g2cFX4akoZ4u1),
[Settings](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=dRG2nTNztGaQokSH1geaHE),
[Safety and help](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=huaX92sEaHNmXTeyYW9Rhf),
[Privacy](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=a4kzs376Y2deeCmwW2uuq4) and
[Problems](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=pDseBTqfCT4b4HdH7xwp5h).

[Pictures](round-2/frames/) of 44 views are in this repository. [Assets and sources](round-2/README.md).

## How it was checked

With Playwright and axe-core on the final build, on 1 January 2027:

| Check | Result |
| --- | --- |
| 708 views: 118 states by day on a tablet, by night on a phone and a TV, and on sideways, small and upright screens | No accessibility violations, page errors or sideways scrolling |
| 291 behaviour and continuity checks: step counts, focus, Escape, pause, film, panels in every kind of race | Pass |

Not done: a screen reader, a real runner at a metre and a real TV.

## Known faults

- In the camera strip, Close is 56 pixels wide on upright tablets and TVs. Other run controls there are at least 64.
- On a tablet, the last buttons in More are below the fold, and the panel scrolls.
- The pictures still show one short stretch of an invented place.

## Requirements this design would change

The owner approved round 1's [four changes](round-01.md#requirements-this-design-would-change). Round 2 adds three, which **the
owner has not approved**:

| Requirement | Proposed |
| --- | --- |
| [L2-036](../specs/L2.md), [L2-037](../specs/L2.md) and [L2-041](../specs/L2.md) | No Race setup page. Its choices are under Change on Home |
| Main menu | Three places instead of five |
| Distances | One lap is part of 5 km, not a choice of its own |

## Skills

The Magic Patterns `prototype` skill was not run, because the design already existed. Its rule on precise edits was followed.
`inspiration` was not needed, because the logo directions were drawn and tested directly. The skills that import code or export to code
do not apply yet. There is no Magic Patterns skill for branding or accessibility. The repository's implementation skills do not apply to
a design round.
