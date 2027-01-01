# Design round 1: Straight In

31 December 2026. Main focus: rethink the main journey, and remove steps, decisions and fields until first value comes
as fast as possible.

> **Superseded on 1 January 2027** by the [approved version](../designs.md#the-approved-version), which starts from this round. The approved version
> repairs these [known faults](#known-faults): figures hidden by an open panel, End run below the fold, and two buttons that were hard to
> tell apart. The dots still show order, and the pictures still do not move. Removing Race setup remains an
> [open suggestion](../designs.md#suggestions-the-owner-has-not-approved).

**Decision: round 1 is the best version so far.** After its repairs, a fresh reviewer gave round 0 75 and round 1
**83**. Flighty, the best similar app, has 79 and Zwift, the closest one, has 62, both from an earlier reviewer. Round 1 is
**not ten times better yet**, and it misses the target of 90.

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
- **Cameras are one thin strip.** The race goes on behind it. Duel is a deliberate close shot over your shoulder that ends at your
  waist. Every other shot of you shows your shoes.
- **Pausing** turns the course grey and offers one Resume.
- **Messages and panels open beside the runners** on tablets, laptops, TVs and sideways phones. On upright screens a panel
  takes the place of the numbers, below the line. Your place, the gap and the distance left stay in one line,
  and the speed and Pause stay too. Only a question that ends a run opens over the runners.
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

A fresh reviewer, who had not made the design or scored it before, compared both rounds from pictures, as designs K and M, on
31 December 2026 after the [repairs](#repairs). **The review was not fully blind:** the heading on round 0's design
system sheet names its round.

| Line | Most | Flighty | Round 0, same reviewer | Round 1 | Why |
| --- | --: | --: | --: | --: | --- |
| First value | 10 | 8 | 8 | **10** | One press starts a walk, a jog or a run ([first visit](round-1/frames/home-first-visit.jpg)) |
| Coming back | 10 | 9 | 9 | **10** | One press, and Home says what it will start. Racing a run again takes one press instead of four ([home](round-1/frames/home.jpg)) |
| Use while live | 10 | 9 | 8 | **9** | Every figure and control in one band. On upright screens a panel hides the figures. No runner has tried it ([race](round-1/frames/race.jpg)) |
| Trust and recovery | 5 | 4 | 4 | **4** | Faults are clear and the race goes on ([band lost](round-1/frames/band-lost.jpg)) |
| Hierarchy | 10 | 9 | 7 | **8** | One clear order in the countdown. Five race figures still compete ([countdown](round-1/frames/countdown.jpg)) |
| Typography | 5 | 4 | 4 | **4** | Strong figures. Sources and chart labels are small at a metre ([TV](round-1/frames/race-tv.jpg)) |
| Colour | 5 | 4 | 4 | **4** | Pink means you, and rivals match their dots ([field](round-1/frames/field.jpg)) |
| Layout and navigation | 5 | 4 | 4 | **4** | Five clear places, but there is still a second setup page ([race setup](round-1/frames/race-setup.jpg)) |
| Motion and imagery | 5 | 5 | 4 | **4** | A strong finish. Faces and hair look artificial, and the pictures are still ([finish](round-1/frames/finish.jpg)) |
| Logo | 10 | 7 | 6 | **7** | Clear and bold at 16 pixels, but it can look like a golf tee or a flask ([brand sheet](round-1/frames/logo-and-wordmark.jpg)) |
| Wordmark | 10 | 6 | 6 | **7** | Every letter reads. The heavy T sits oddly beside the round letters ([brand sheet](round-1/frames/logo-and-wordmark.jpg)) |
| Accessibility | 10 | 5 | 8 | **8** | Automated, keyboard and focus checks pass. No screen reader or real user |
| Originality | 5 | 5 | 3 | **4** | The course's edge is also the progress line ([race](round-1/frames/race.jpg)) |
| **Total** | **100** | **79** | **75** | **83** | Allow about five points either way |

**The lead did not grow.** The first review of round 1 gave 79 against 71 for round 0. This one gave 83 against 75. Both put round 1
8 points ahead, so the 4 extra points show a more generous reviewer, not a better design. Only scores from one review can be
compared. Flighty's score comes from the [benchmark](../research/design-benchmark.md), so a lead of 4 is within the margin.

Lines below 80% of their points: logo and wordmark, each 70%.

After the scores were given, three faults the reviewer found were fixed: a source label that an open panel pushed out of sight,
panels that did not show they scroll, and a rule in the design system that was no longer true. They have not been scored. Nor has the
[second set of repairs](#second-set-of-repairs), so **the score stays at 83**.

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
upright phone are still only 4.1% to 6.4% of the height. With a panel open, an upright phone keeps 38% for the course, and a
320 pixel phone 34%.

## Frames

Every frame is new. Round 0's are unchanged.

| Frame | Contents |
| --- | --- |
| [Round 1 · Straight In](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=oWwCzSWgzoXVB31SM2w3t8) | The main journey, panels, every screen, phone, night, TV, upright and sideways |
| [Round 1 · Every state](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=q4SRM8c53UtWNB2mxkY2Rq) | 117 states of Home, Run, Results and Race setup |
| [Telo Run App · Round 1 · Straight In](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=ctWciEjojajFyE8dNpDuw4) | The clickable app: 13 screens, 236 states, day and night |
| [Brand and System · Round 1](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=umH9RmQ4YZSP6MxFZcr49D) | [Logo and wordmark](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kgNqmYtNcrK2TNa65AkMB4), [design system](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=cx3fSpgijSVeVX1b53Ak8P) |

| Screen | States | Pictures |
| --- | --: | --- |
| [Home](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=ekTWpGTfWcYoahkPeSk1K6) | 19 | [home](round-1/frames/home.jpg), [home first visit](round-1/frames/home-first-visit.jpg), [home change](round-1/frames/home-change.jpg), [home night](round-1/frames/home-night.jpg), [home tv](round-1/frames/home-tv.jpg), [tablet upright home](round-1/frames/tablet-upright-home.jpg), [phone home](round-1/frames/phone-home.jpg), [phone first visit](round-1/frames/phone-first-visit.jpg), [phone change](round-1/frames/phone-change.jpg), [phone home night](round-1/frames/phone-home-night.jpg), [phone sideways home](round-1/frames/phone-sideways-home.jpg) |
| [Race setup](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=f1bNWKzjPLsqHJjhMgx27Z) | 11 | [race setup](round-1/frames/race-setup.jpg), [setup distance](round-1/frames/setup-distance.jpg) |
| [Run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=sCFcWi8ngqR7rUSg1JPsSa) | 72 | [countdown](round-1/frames/countdown.jpg), [race](round-1/frames/race.jpg), [race ghost](round-1/frames/race-ghost.jpg), [final stretch](round-1/frames/final-stretch.jpg), [finish](round-1/frames/finish.jpg), [free run](round-1/frames/free-run.jpg), [paused](round-1/frames/paused.jpg), [speed](round-1/frames/speed.jpg), [more](round-1/frames/more.jpg), [field](round-1/frames/field.jpg), [cameras](round-1/frames/cameras.jpg), [source](round-1/frames/source.jpg), [band lost](round-1/frames/band-lost.jpg), [shot side](round-1/frames/shot-side.jpg), [shot front](round-1/frames/shot-front.jpg), [shot duel](round-1/frames/shot-duel.jpg), [shot ground](round-1/frames/shot-ground.jpg), [shot sky](round-1/frames/shot-sky.jpg), [race tv](round-1/frames/race-tv.jpg), [final stretch tv](round-1/frames/final-stretch-tv.jpg), [finish tv](round-1/frames/finish-tv.jpg), [tablet upright race](round-1/frames/tablet-upright-race.jpg), [countdown night](round-1/frames/countdown-night.jpg), [race night](round-1/frames/race-night.jpg), [finish night](round-1/frames/finish-night.jpg), [phone countdown](round-1/frames/phone-countdown.jpg), [phone race](round-1/frames/phone-race.jpg), [phone race night](round-1/frames/phone-race-night.jpg), [phone more](round-1/frames/phone-more.jpg), [phone finish](round-1/frames/phone-finish.jpg), [phone sideways race](round-1/frames/phone-sideways-race.jpg), [phone sideways more](round-1/frames/phone-sideways-more.jpg), [phone sideways band lost](round-1/frames/phone-sideways-band-lost.jpg), [phone speed](round-1/frames/phone-speed.jpg), [phone speed night](round-1/frames/phone-speed-night.jpg), [phone more night](round-1/frames/phone-more-night.jpg), [phone ghost](round-1/frames/phone-ghost.jpg), [race ghost night](round-1/frames/race-ghost-night.jpg), [tablet upright more](round-1/frames/tablet-upright-more.jpg), [phone sideways finish](round-1/frames/phone-sideways-finish.jpg), [phone sideways ghost](round-1/frames/phone-sideways-ghost.jpg), [phone sideways cameras](round-1/frames/phone-sideways-cameras.jpg), [race ghost more](round-1/frames/race-ghost-more.jpg), [race ghost more tv](round-1/frames/race-ghost-more-tv.jpg), [race ghost video](round-1/frames/race-ghost-video.jpg), [phone ghost more night](round-1/frames/phone-ghost-more-night.jpg), [phone ghost sky](round-1/frames/phone-ghost-sky.jpg), [tablet upright ghost more](round-1/frames/tablet-upright-ghost-more.jpg), [tablet upright final stretch](round-1/frames/tablet-upright-final-stretch.jpg), [phone final stretch](round-1/frames/phone-final-stretch.jpg), [phone sideways final stretch](round-1/frames/phone-sideways-final-stretch.jpg), [phone video band lost](round-1/frames/phone-video-band-lost.jpg) |
| [Results](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=cN2b31JdiKyxxJVpfuqDdY) | 15 | [results](round-1/frames/results.jpg), [phone results](round-1/frames/phone-results.jpg), [phone results night](round-1/frames/phone-results-night.jpg) |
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
| 1,291 captures: all 236 states on a tablet by day and a phone by night, and the 117 states of the four changed screens at seven more sizes or themes, TV included | No accessibility violations, page errors or sideways scrolling |
| Size of every button and link in the same captures | None under 44 pixels. Run controls are at least 64 on tablets and 56 on phones |
| 17 behaviour checks: step counts, focus, Escape, pause, countdown, camera, speed | Pass |
| 24 panel checks: More, Speed, Field and Music at six sizes, from 320 to 1194 pixels wide | Pass. Each panel stays clear of the runners. Pause, the speed and Close can be pressed while it is open |
| 744 continuity checks: six kinds of race at six sizes, including TV, with More, Speed, Field, Music, cameras, video, pause and End run each opened and closed | Pass. Panels, pause and End run keep the picture, name, place, gap, other numbers, speed and dots. Cameras change only the picture, and a video can hide the name |
| Smallest words in a run | 18 pixels, and 16 in a panel |
| The 79 pictures above | Looked at, and the faults found were fixed |

All of this ran on the final version of the clickable app. Not done: a screen reader, a real runner at a metre, a real TV, and
anything moving.

## Repairs

A check of the first version found faults, which were repaired the same day. Only round 1's own frames and files changed.

| Fault | Repair |
| --- | --- |
| On an upright phone, a panel covered the runners and Pause | It opens below the line, and the speed and Pause stay ([more](round-1/frames/phone-more.jpg), [speed](round-1/frames/phone-speed.jpg), [by night](round-1/frames/phone-more-night.jpg)) |
| The Close button had no space around its word | 16 to 20 pixels each side |
| On the phone's results, the message covered the arch | The arch and you show below it ([results](round-1/frames/phone-results.jpg)) |
| On a sideways phone, a dot touched your shoe | The picture sits higher ([race](round-1/frames/phone-sideways-race.jpg)) |
| The white ghost was faint, and its name was far away | An ink outline, and its name beside it ([day](round-1/frames/race-ghost.jpg), [night](round-1/frames/race-ghost-night.jpg), [phone](round-1/frames/phone-ghost.jpg)) |
| Some links were under 44 pixels | All are at least 44 by 44 |
| The page said that nothing covers a runner | It now names the exception |
| In a panel, a source label could scroll out of sight | The label sits beside its number, and a shadow shows that there is more |

### Second set of repairs

A second check of the pictures found more faults, and repairing them showed one other, in video. All were
repaired the same day, again only in round 1's own frames.

| Fault | Repair |
| --- | --- |
| In a ghost race, opening a panel showed the normal race | The race, the camera and the open panel are kept apart. Nothing you open, hold or pause changes the race ([tablet](round-1/frames/race-ghost-more.jpg), [phone](round-1/frames/phone-ghost-more-night.jpg), [TV](round-1/frames/race-ghost-more-tv.jpg)). A ghost race and a free run have their own picture from every camera ([from above](round-1/frames/phone-ghost-sky.jpg)) |
| Video could not start in a ghost race, and messages covered the player | It starts in any race. Messages stand below the line while it plays ([ghost](round-1/frames/race-ghost-video.jpg), [message](round-1/frames/phone-video-band-lost.jpg)) |
| The finish did not add up | You are 80 metres from the line at 11.2 km/h, 0.9 seconds behind Mateo. That takes 25.7 seconds and ends at 29:04. Mateo is tiring at 10.0 km/h and ends at 29:06. The picture, the field and the results say the same ([final stretch](round-1/frames/final-stretch.jpg), [results](round-1/frames/results.jpg)) |
| The line cut off feet by accident | New pictures and crops for the final stretch, the results, the sideways phone and the small phone ([results](round-1/frames/results.jpg), [sideways cameras](round-1/frames/phone-sideways-cameras.jpg)). Duel stays a close shot on purpose ([Duel](round-1/frames/shot-duel.jpg)) |
| At the finish, your dot covered the flag | The flag stands in from the edge, and you stand past it ([finish](round-1/frames/finish.jpg)) |
| On a TV, the camera, music and More buttons stayed small | They grow with the speed buttons: 93 pixels each ([TV](round-1/frames/race-tv.jpg)) |
| An open panel on an upright screen hid every figure | Place, gap and distance left stay in one line ([more](round-1/frames/phone-more.jpg)) |
| The design system's first rule left out its exception | It names the question that ends a run ([design system](round-1/frames/design-system.jpg)) |

### Skills

| Magic Patterns skill | Used? |
| --- | --- |
| `prototype` | Yes, for its rule on precise edits to an existing design. Its steps for starting a design and for prompting do not apply, because this design exists and each repair was specified |
| `inspiration` | No. It explores new directions, and these were repairs |
| `recreate-as-react`, `recreate-as-raw-html`, `upload-to-magic-patterns` | No. They bring existing code into Magic Patterns, and the app has no code yet |
| `integrate-magic-patterns-design` | No. It brings a design into an app's code |

The file's own guide was followed too. There is no Magic Patterns skill for branding or accessibility. The brand did not change in the
repairs, and accessibility was checked as shown above.

## Requirements this design would change

The owner approved all four on 1 January 2027, and the requirements now say so:

| Requirement | Today | Proposed |
| --- | --- | --- |
| [L2-001](../specs/L2.md#l2-001-first-run-to-results-to-ghost).1 and .2 | Set the speed, then press Start. Height and weight are offered on the first screen | One press does both. Height and weight are offered after the first run |
| [L2-001](../specs/L2.md#l2-001-first-run-to-results-to-ghost).4 | Racing a run opens Race setup first | It goes straight to the countdown |
| [L2-046](../specs/L2.md#l2-046-race-start).1 | The field stands at the line during the countdown | The field is already moving and crosses the line together at zero |
| [L2-047](../specs/L2.md#l2-047-race-finish).1 and .2 | A banner for 5 seconds, then results open | The finish is the result, and details are one press away |

## Known faults

- **On an upright screen, an open panel hides your pace and heart rate** ([more](round-1/frames/phone-more.jpg)). While a video plays, a
  message hides your pace, distance left and heart rate until you answer it.
- Panels scroll on phones. In More, End run is below the fold. It is also one press after Pause.
- The dots look like distances, but show only order.
- On a small sideways phone and on upright screens, the cameras scroll in their strip.
- On a sideways phone and upright screens, a playing video hides the ghost's name. The gap below the line still says it.
- The setup text can end at the fold ([distance](round-1/frames/setup-distance.jpg)).
- "Race this run" and "Run again" are hard to tell apart.
- Race setup repeats most of Change.
- Music and Settings are bare.
- The reviewer finds full stride at "3" odd. It is deliberate, because your belt is already moving, but it needs testing.
- Every picture still shows one short stretch of an invented place, and nothing moves.

## What to do next

1. **Make it move.** One real moving moment, with a version for reduced motion, would prove the idea better than any picture.
2. **Refine the logo and wordmark together:** less flask, more road, and one weight for all letters.
3. **Remove Race setup,** if Change can do its job.
4. **Bring Music, Settings and Progress up to the level of the run.**
5. **Test** with a screen reader, and with people at a metre and across a room.
