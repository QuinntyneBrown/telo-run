# Design round 1: Straight In

31 December 2026. Main focus: rethink the main journey, and remove steps, decisions and fields until first value comes
as fast as possible.

**Decision: round 1 is the best version so far.** The same reviewer gave round 0 71 and round 1 79. It is level with the
best similar app, Flighty (79), and clearly ahead of the closest one, Zwift (62). It is **not ten times better yet**, and it
misses the target of 90.

![The race: third of 8, with Mateo 4.2 seconds ahead and the course above one line](round-1/frames/race.jpg)

## The five biggest weaknesses of round 0

Listed before designing, from its [pictures](round-0/frames/), its score of 80 and similar apps.

1. **Detours on the main journey.** A first start at 5 km/h took seven presses on small buttons. Choosing 10 km took four
   presses and another page. Racing again led through results, the race and setup.
2. **The course was boxed in.** It had 57% of a tablet, 50% of a TV and 47% of a phone, between two dark bars with five
   large numbers.
3. **Our own interface covered the race:** the countdown, the results card, the camera choice and the lost-signal message.
4. **Pink had too many jobs.** Flowers, sunset and buttons hid "pink is you". The runners looked like mannequins, and some
   pictures contradicted the numbers.
5. **The brand was hard to read.** The line struck out "te", and the logo was a smudge at 16 pixels.

Home also hid the speed and rivals that Start would use.

## The idea

**One line.** Above it is the course. Below it is everything that is yours: the next move on Home, the numbers in a race,
the result at the finish. The line is the course seen from the side, and it fills with pink as you run. Home, the run and
the finish are one place, so nothing has to open.

## What changed

- **The speed is the start button.** On a first visit, Walk 5, Jog 8 and Run 10 each start the race. Any other speed is under
  Change, or one press at a time in the countdown.
- **Home says what Start will do:** the distance, the speed and the rivals. Change opens in place.
- **The countdown rolls.** Everybody is already moving towards the line, and the number covers nobody.
- **The finish is the result.** Race this run starts at once, against your ghost.
- **One band of numbers:** place, gap, pace, distance left and heart rate. The course has the rest.
- **Only the nearest rivals** stand on the line. The dots show order, not distance, and the field panel says so.
- **Cameras are one thin strip.** The race goes on behind it.
- **Pausing** turns the course grey and offers one Resume.
- **Messages and panels open beside the runners** on tablets, laptops, TVs and sideways phones.
- **The pictures are new:** clear morning light, white flowers, the approved motion-captured runners, and gaps taken from the
  race's numbers.
- **The run follows day or night.** Round 0's run was always dark.

### Logo and wordmark

Both are redrawn. A road runs away to a pink line, and that is the letter T, the logo and the race. The logo has its own
drawing for 20 pixels and below. The line is above the letters now, so it strikes nothing out and every letter reads at
72 pixels. Each gains one point. Zwift's logo is still stronger.

![The logo and wordmark of round 1](round-1/frames/logo-and-wordmark.jpg)

## Step counts

Counted in the clickable designs. A press is a tap, click or key.

| Task | Round 0 | Round 1 |
| --- | --: | --: |
| First visit, start at 5 km/h | 7 | **1** |
| First visit, start at 8 km/h | 1 | 1 |
| First visit, start at 10 km/h | 5 | **1** |
| Come back and start | 1 | 1 |
| Switch to 10 km and start | 4 | **3** |
| From the finish, race that run | 4 | **1** |
| Choose a camera | 2 | 2 |

## Scores

An independent reviewer scored both rounds together from pictures, without being told which was which. A label on one sheet
gave the order away, so the review was only partly blind. The label has been removed. Afterwards the faults that were
quick to fix were fixed and the reviewer looked again. **The score stayed at 79.** Two small faults found in that second look were
then fixed too, and have not been scored.

| Line | Most | Flighty | Round 0, same reviewer | Round 1 | Why |
| --- | --: | --: | --: | --: | --- |
| First value | 10 | 8 | 8 | **9** | One press starts a run at 5, 8 or 10 km/h ([first visit](round-1/frames/home-first-visit.jpg)) |
| Coming back | 10 | 9 | 8 | **9** | One press, and Home says what it will start. Racing a run again takes one press instead of four ([home](round-1/frames/home.jpg)) |
| Use while live | 10 | 9 | 7 | **8** | Place, gap and figures in one band, and the course has 73% of a tablet. No runner has tried it ([race](round-1/frames/race.jpg)) |
| Trust and recovery | 5 | 4 | 4 | **4** | Faults are clear and the race goes on ([band lost](round-1/frames/band-lost.jpg)) |
| Hierarchy | 10 | 9 | 7 | **8** | One clear focus on Home, countdown and finish ([countdown](round-1/frames/countdown.jpg)) |
| Typography | 5 | 4 | 4 | **4** | Strong figures. Secondary labels are small across a room ([TV](round-1/frames/race-tv.jpg)) |
| Colour | 5 | 4 | 3 | **4** | Pink means you, and rivals match their dots ([field](round-1/frames/field.jpg)) |
| Layout and navigation | 5 | 4 | 4 | **4** | Change opens in place, but Race setup repeats it ([change](round-1/frames/home-change.jpg)) |
| Motion and imagery | 5 | 5 | 4 | **4** | Better runners and finish. Still pictures ([finish](round-1/frames/finish.jpg)) |
| Logo | 10 | 7 | 6 | **7** | Clear at 16 pixels, but it can look like a flask ([brand sheet](round-1/frames/logo-and-wordmark.jpg)) |
| Wordmark | 10 | 6 | 6 | **7** | Every letter reads. The heavy T looks detached ([brand sheet](round-1/frames/logo-and-wordmark.jpg)) |
| Accessibility | 10 | 5 | 7 | **7** | Automated, keyboard and focus checks pass. No screen reader or real user |
| Originality | 5 | 5 | 3 | **4** | The course's edge is also the progress line and the brand ([race](round-1/frames/race.jpg)) |
| **Total** | **100** | **79** | **71** | **79** | Allow about five points either way |

**Why round 0 has 71 here and 80 on its own record:** the earlier score came from another, more generous reviewer. Only scores
from one reviewer can be compared, so the gain is 8 points. It comes from many small gains, not one leap.

Lines below 80% of their points: logo, wordmark and accessibility, each 70%.

### Tenfold measures

Measured on the built design. The [seven measures](../research/design-benchmark.md#tenfold-measures) need the real app before
the index can be worked out.

| # | Measure | Target | Round 0 | Round 1 |
| --- | --- | --: | --: | --: |
| 1 | Data before the first run | At most 39 MB | Needs the app | Needs the app |
| 2 | Decisions before the first run | 1 | 1 | 1 |
| 3 | Time to first value | At most 45 s | Needs the app | Needs the app |
| 4 | Screens before the first run | 1 | 1 | 1 |
| 5 | Actions to run again | 1 | 1 | 1 |
| 6 | Smallest key race figure, tablet and TV | At least 8% | 8.0% | 8.4% |
| 7 | Numbers shown at once in a race | At most 8 | 7 | 7 |

| Share of the screen given to the course | Round 0 | Round 1 |
| --- | --: | --: |
| Tablet, 1194 × 834 | 57% | **73%** |
| TV, 1920 × 1080 | 50% | **71%** |
| Phone, 390 × 844 | 47% | **63%** |

In round 1 a laptop gives it 73%, a sideways phone 64%, a 320 pixel phone 54% and an upright tablet 48%. Key figures on an
upright phone are still only 4.1% to 6.4% of the height.

## Frames

Every frame is new. Round 0's are unchanged.

| Frame | Contents |
| --- | --- |
| [Round 1 · Straight In](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=oWwCzSWgzoXVB31SM2w3t8) | The main journey, panels, every screen, phone, night, TV, upright and sideways |
| [Round 1 · Every state](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=q4SRM8c53UtWNB2mxkY2Rq) | 90 states of Home, Run, Results and Race setup |
| [Telo Run App · Round 1 · Straight In](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=ctWciEjojajFyE8dNpDuw4) | The clickable app: 13 screens, 209 states, day and night |
| [Brand and System · Round 1](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=umH9RmQ4YZSP6MxFZcr49D) | [Logo and wordmark](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kgNqmYtNcrK2TNa65AkMB4), [design system](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=cx3fSpgijSVeVX1b53Ak8P) |

| Screen | States | Pictures |
| --- | --: | --- |
| [Home](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=ekTWpGTfWcYoahkPeSk1K6) | 19 | [home](round-1/frames/home.jpg), [home first visit](round-1/frames/home-first-visit.jpg), [home change](round-1/frames/home-change.jpg), [home night](round-1/frames/home-night.jpg), [home tv](round-1/frames/home-tv.jpg), [tablet upright home](round-1/frames/tablet-upright-home.jpg), [phone home](round-1/frames/phone-home.jpg), [phone first visit](round-1/frames/phone-first-visit.jpg), [phone change](round-1/frames/phone-change.jpg), [phone home night](round-1/frames/phone-home-night.jpg), [phone sideways home](round-1/frames/phone-sideways-home.jpg) |
| [Race setup](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=f1bNWKzjPLsqHJjhMgx27Z) | 11 | [race setup](round-1/frames/race-setup.jpg), [setup distance](round-1/frames/setup-distance.jpg) |
| [Run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=sCFcWi8ngqR7rUSg1JPsSa) | 45 | [countdown](round-1/frames/countdown.jpg), [race](round-1/frames/race.jpg), [race ghost](round-1/frames/race-ghost.jpg), [final stretch](round-1/frames/final-stretch.jpg), [finish](round-1/frames/finish.jpg), [free run](round-1/frames/free-run.jpg), [paused](round-1/frames/paused.jpg), [speed](round-1/frames/speed.jpg), [more](round-1/frames/more.jpg), [field](round-1/frames/field.jpg), [cameras](round-1/frames/cameras.jpg), [source](round-1/frames/source.jpg), [band lost](round-1/frames/band-lost.jpg), [shot side](round-1/frames/shot-side.jpg), [shot front](round-1/frames/shot-front.jpg), [shot duel](round-1/frames/shot-duel.jpg), [shot ground](round-1/frames/shot-ground.jpg), [shot sky](round-1/frames/shot-sky.jpg), [race tv](round-1/frames/race-tv.jpg), [final stretch tv](round-1/frames/final-stretch-tv.jpg), [finish tv](round-1/frames/finish-tv.jpg), [tablet upright race](round-1/frames/tablet-upright-race.jpg), [countdown night](round-1/frames/countdown-night.jpg), [race night](round-1/frames/race-night.jpg), [finish night](round-1/frames/finish-night.jpg), [phone countdown](round-1/frames/phone-countdown.jpg), [phone race](round-1/frames/phone-race.jpg), [phone race night](round-1/frames/phone-race-night.jpg), [phone more](round-1/frames/phone-more.jpg), [phone finish](round-1/frames/phone-finish.jpg), [phone sideways race](round-1/frames/phone-sideways-race.jpg), [phone sideways more](round-1/frames/phone-sideways-more.jpg), [phone sideways band lost](round-1/frames/phone-sideways-band-lost.jpg) |
| [Results](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=cN2b31JdiKyxxJVpfuqDdY) | 15 | [results](round-1/frames/results.jpg), [phone results](round-1/frames/phone-results.jpg) |
| [Progress](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=hFX5MegMwu1PeLxjzqvmXA) | 9 | [progress](round-1/frames/progress.jpg), [progress night](round-1/frames/progress-night.jpg) |
| [Runs and bests](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kHzCFpt2nKv9gMTNx93NkS) | 9 | [runs](round-1/frames/runs.jpg) |
| [Weight](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=f4kkkFZC3SbXRPj6Z6ZCri) | 16 | [weight](round-1/frames/weight.jpg), [phone weight](round-1/frames/phone-weight.jpg) |
| [Music](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=htPu7G6QSxfivCccZZZtUX) | 21 | [music](round-1/frames/music.jpg) |
| [Band](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=e2WeaCVWFPefr4vp8DSv6A) | 23 | [band](round-1/frames/band.jpg) |
| [Settings](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=h8uvCkFBQFftqWDL2yRwWJ) | 26 | [settings](round-1/frames/settings.jpg) |
| [Safety and help](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=dSKDR71Z9vaNKMsLnfjzSy) | 8 | In Magic Patterns |
| [Privacy](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=actWWL5wQypEyAH4wzUxdb) | 1 | In Magic Patterns |
| [Problems](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=pC3YHLpPcRadmCMfhX7rV5) | 6 | In Magic Patterns |

Also: [logo and wordmark](round-1/frames/logo-and-wordmark.jpg), [design system by day](round-1/frames/design-system.jpg) and
[by night](round-1/frames/design-system-night.jpg). [Assets and sources](round-1/README.md).

## How it was checked

With Playwright and axe-core on the built design, on 31 December 2026:

| Check | Result |
| --- | --- |
| 958 captures: all 209 states on a tablet by day and a phone by night, and the 90 states of the four changed screens at six more sizes or themes | No accessibility violations, page errors or sideways scrolling |
| Small targets in the same captures | Run controls are at least 64 pixels on tablets and 56 on phones. A few text links are under 44 pixels high, as in round 0: legal links in Music, links on problem pages, distances in Runs and bests |
| 17 behaviour checks: step counts, focus, Escape, pause, countdown, camera, speed | Pass |
| Smallest words in a run | 18 pixels |
| The 56 pictures above | Looked at, and the faults found were fixed |

The run's panels and final stretch changed slightly after the 958 captures. Those two states were captured again at every size and
passed. Not done: a screen reader, a real runner at a metre, a real TV, and anything moving.

## Requirements this design would change

The requirements are not edited here. Each needs the owner's approval before building:

| Requirement | Today | Proposed |
| --- | --- | --- |
| [L2-001](../specs/L2.md#l2-001-first-run-to-results-to-ghost).1 and .2 | Set the speed, then press Start. Height and weight are offered on the first screen | One press does both. Height and weight are offered after the first run |
| [L2-001](../specs/L2.md#l2-001-first-run-to-results-to-ghost).4 | Racing a run opens Race setup first | It goes straight to the countdown |
| [L2-046](../specs/L2.md#l2-046-race-start).1 | The field stands at the line during the countdown | The field is already moving and crosses the line together at zero |
| [L2-047](../specs/L2.md#l2-047-race-finish).1 and .2 | A banner for 5 seconds, then results open | The finish is the result, and details are one press away |

## Known faults

- On an upright phone, an open panel still covers the runners ([more](round-1/frames/phone-more.jpg)).
- On a sideways phone, a dot touches your shoe.
- The white ghost is faint on pale gravel, and its label is far from it ([ghost](round-1/frames/race-ghost.jpg)).
- On the phone's results, the belt message covers part of the arch.
- Race setup repeats most of Change.
- Music and Settings are bare.
- The reviewer finds full stride at "3" odd. It is deliberate, because your belt is already moving, but it needs testing.
- Every picture still shows one short stretch of an invented place, and nothing moves.

## What to do next

1. **Make it move.** One real moving moment, with a version for reduced motion, would prove the idea better than any picture.
2. **Refine the logo and wordmark together:** less flask, more road, and one weight for all letters.
3. **Remove Race setup,** if Change can do its job.
4. **Make the ghost unmistakable,** with its name beside it.
5. **Keep runners visible behind panels on phones.**
6. **Bring Music, Settings and Progress up to the level of the run.**
7. **Test** with a screen reader, and with people at a metre and across a room.
