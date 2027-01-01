# Design scoreboard

Each design round, scored with the [rubric](../research/design-benchmark.md#rubric) by a reviewer who did not make the
design. The target is at least 90, with no line below 80% of its points. A round that adds clutter has failed,
whatever its score.

**The rounds are over.** On 1 January 2027 the owner ended them after round 1, asked for the best design to be locked, and asked for the
app to be built. Round 2 was under way and stopped without a score. The [approved version](#the-approved-version) is round 1 with the finished parts
of round 2 that were clearly better. Every other version is superseded.

**It is not ten times better than similar apps, and it misses the target of 90.** It scores 80. In the same review round 1 got 78 and round 0
got 66.

| Round | Date | Score | Lines below 80% | Design | Pictures |
| --- | --- | --: | --- | --- | --- |
| [Approved](#the-approved-version) | 1 January 2027 | **80**, against 78 for round 1 and 66 for round 0 from the same reviewer | Motion and imagery, logo, wordmark, accessibility | [Approved · Telo Run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=rLVwKzta4JPaxe6UL5oUFA) | [Index](../designs.md), [frames](approved/frames/) |
| [2, Full Tilt](round-02.md) | 1 January 2027 | **Not scored** | Not scored | [Round 2 · Full Tilt](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kQvRCS1hsuDiFVv57E6JWx) | [Record](round-02.md), [frames](round-2/frames/) |
| [1, Straight In](#round-1-straight-in) | 31 December 2026 | **83**, against 75 for round 0 from the same reviewer. An earlier review gave 79 against 71 | Logo, wordmark | [Round 1 · Straight In](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=oWwCzSWgzoXVB31SM2w3t8) | [Record](round-01.md), [frames](round-1/frames/) |
| [0, the baseline](#round-0-the-baseline) | 31 December 2026 | **80**, from an earlier reviewer | Logo, wordmark | [Round 0 · Baseline](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kxYf62tCnztoeJCZ9FkiQ5) | [Frames](round-0/frames/), [states](round-0/states.md) |

For comparison, the best apps in the benchmark are Flighty and Gentler Streak, both with 79. Zwift, the closest product,
has 62.

**Reviewers differ, so compare scores only within one review.** Round 0 got 80, 71, 75 and 66 from four
reviewers, and round 1 got 79, 83 and 78 from three. Every round was therefore scored beside the best version so far.

## The approved version

One fresh reviewer, who had made none of the designs, compared round 1, the approved version and round 0 as designs A, B and C on 1 January 2027. They did
not know which was which. They were about 95% sure that both later versions beat round 0, and only about **60% sure that the approved version beats
round 1**. Two points are within the margin of error.

![The race screen of the approved version](approved/frames/race.jpg)

| Line | Most | Round 0 | Round 1 | Approved | Why |
| --- | --: | --: | --: | --: | --- |
| First value | 10 | 7 | 10 | **10** | One press starts a walk, a jog or a run ([first visit](approved/frames/home-first-visit.jpg)) |
| Coming back | 10 | 8 | 10 | **10** | One press to start, one to race again ([home](approved/frames/home.jpg)) |
| Use while live | 10 | 7 | 7 | **8** | Every figure stays in sight with a panel open ([phone](approved/frames/phone-more.jpg)). No runner has tried it |
| Trust and recovery | 5 | 4 | 4 | **4** | Faults are clear and the race goes on ([band lost](approved/frames/band-lost.jpg)) |
| Hierarchy | 10 | 6 | 8 | **9** | Your place leads ([race](approved/frames/race.jpg)) |
| Typography | 5 | 4 | 4 | **4** | Strong figures, but some grey labels are small ([TV](approved/frames/tv-race.jpg)) |
| Colour | 5 | 4 | 4 | **4** | Pink is you, but it still has several jobs ([results](approved/frames/results.jpg)) |
| Layout and navigation | 5 | 3 | 4 | **4** | Clear, but Settings, Music and Band are plain lists ([settings](approved/frames/settings.jpg)) |
| Motion and imagery | 5 | 3 | 3 | **3** | Nothing moves, and one short stretch of an invented place shows |
| Logo | 10 | 5 | 6 | **7** | Two Ts have a meaning, but are unclear at 16 pixels ([brand sheet](approved/frames/logo-and-wordmark.jpg)) |
| Wordmark | 10 | 5 | 7 | **6** | Slanted letters are close to a sports cliché. **One point below round 1** |
| Accessibility | 10 | 7 | 7 | **7** | Automated checks pass. Nobody has tried a screen reader |
| Originality | 5 | 3 | 4 | **4** | The course's edge is the progress line |
| **Total** | **100** | **66** | **78** | **80** | Allow about five points either way |

After the scores, faults that the reviewer and the last checks found were repaired: labels for the figures above an open panel, a pink block that
stopped short on a TV, a notch in the phone's countdown, controls cut off on a 667 × 375 phone, small or close controls at some widths, and letters clipped at
the baseline. Later, the missing states were drawn: finishing ahead of your last run or behind it, running alone, and every screen in miles, feet and pounds. They
add no presses and take no course from any state above. Neither the repairs nor these states were scored.

### Measured gains

| Measure | Round 0 | Round 1 | Approved |
| --- | --: | --: | --: |
| Presses: first start at 5 km/h | 7 | 1 | 1 |
| Presses: come back and start | 1 | 1 | 1 |
| Presses: switch to 10 km and start | 4 | 3 | 3 |
| Presses: race again from the finish | 4 | 1 | 1 |
| Course in a race, share of a tablet | 57% | **73%** | 72% |
| Course in a race, share of a TV | 50% | **71%** | 69% |
| Course in a race, share of a phone | 47% | **63%** | 58% |
| Course in a race, share of a small phone, 320 × 640 | Not measured | **54%** | 45% |
| Course in a race, share of a sideways phone | Not measured | **64%** | 59% |
| Course in a race, share of an upright tablet | Not measured | 48% | 48% |

**What the approved version gains over round 1** is clarity, not speed: no task takes fewer presses. Your place leads, and pace and heart rate stay in sight when a
panel is open on an upright screen. Your first results, the moving start and the finish follow the approved requirements. **What it costs** is
course: the larger figures take up to 9 points of it on small phones.

The [seven tenfold measures](../research/design-benchmark.md#tenfold-measures) need the real app:

| # | Measure | Target | Approved version |
| --- | --- | --: | --- |
| 1 | Data before the first run | At most 39 MB | Not measurable yet |
| 2 | Decisions before the first run | 1 | Met: the speed |
| 3 | Time to first value | At most 45 s | Not measurable yet |
| 4 | Screens before the first run | 1 | Met |
| 5 | Actions to run again | 1 | Met |
| 6 | Height of the key race figures | At least 8% | Met on tablets and TVs, 8.4% to 13.4%, and sideways phones, 9.1% to 19.8%. **Missed on upright phones:** 4.1% to 7.5% |
| 7 | Numbers shown at once in a race | At most 8 | Met: 7, which are the five race figures, the speed and "of 8" |

The index cannot be worked out until measures 1 and 3 exist, so nobody may claim that the design is ten times better.

### Remaining weaknesses

1. **Nothing moves.** The app has to prove the motion, the sound and the live runners.
2. **The course is a stand-in:** one short stretch of an invented place, always by day.
3. **The brand is ordinary.** The wordmark scored below round 1's, and the small mark can read as "1T".
4. **Nobody has tested it** with a screen reader, while running, at a metre, on a real TV or with the real band.
5. **Settings, Music and Band are plain lists.**
6. **Upright phones** miss the 8% target for figures, and lose the most course.

The [design index](../designs.md#known-faults) lists the smaller faults and the
[suggestions that the owner has not approved](../designs.md#suggestions-the-owner-has-not-approved).

## Round 1: Straight In

Round 1 rethinks the main journey. One press starts a first run at 5, 8 or 10 km/h, and one press races it again. The course
has 73% of a tablet instead of 57%, and panels and messages keep clear of the runners. Only a question
that ends a run opens over them. Round 1 beats round 0 by 8 points, as it did in its first review, so its
[repairs](round-01.md#repairs) did not widen the lead. A [second set of repairs](round-01.md#second-set-of-repairs) came after the score and has not
been scored. **It is not ten times better yet.** The [record of round 1](round-01.md) has the weaknesses, changes, step
counts, checks, faults and next steps.

![The race screen of round 1](round-1/frames/race.jpg)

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

## Round 0: the baseline

Its first reviewer gave round 0 one point more than the best app, which is within the margin of error. **It is not ten times better
yet**, and it misses the target by 10 points.

![The race screen of round 0](round-0/frames/race.jpg)

| Line | Most | Flighty | Gentler Streak | Round 0 | Why |
| --- | --: | --: | --: | --: | --- |
| First value | 10 | 8 | 8 | **9** | No account and Start on the first screen, with one speed to set ([first visit](round-0/frames/home-first-visit.jpg)) |
| Coming back | 10 | 9 | 7 | **9** | One press, but the speed and rivals it will use are hidden ([home](round-0/frames/home.jpg)) |
| Use while live | 10 | 9 | 6 | **8** | Huge figures and buttons. Panels hide the race and some messages cover a rival ([race](round-0/frames/race.jpg)) |
| Trust and recovery | 5 | 4 | 3 | **4** | Faults are explained and runs recovered. Some pictures contradict the results ([band lost](round-0/frames/phone-sideways-band-lost.jpg)) |
| Hierarchy | 10 | 9 | 8 | **8** | One clear idea on calm screens. In a race, five large figures compete ([TV](round-0/frames/race-tv.jpg)) |
| Typography | 5 | 4 | 4 | **4** | Strong figures, small labels ([TV](round-0/frames/race-tv.jpg)) |
| Colour | 5 | 4 | 5 | **4** | Distinctive. Pink has too many jobs ([final stretch](round-0/frames/final-stretch.jpg)) |
| Layout and navigation | 5 | 4 | 4 | **4** | Five clear places. Band and Music each keep a permanent one ([settings](round-0/frames/settings.jpg)) |
| Motion and imagery | 5 | 5 | 5 | **4** | A lovely coast and varied shots. The runners still look like mannequins, and nothing moves ([ground](round-0/frames/shot-ground.jpg)) |
| Logo | 10 | 7 | 9 | **7** | Simple and meaningful, but close to a plain "t" and weak at 16 pixels ([brand sheet](round-0/frames/logo-and-wordmark.jpg)) |
| Wordmark | 10 | 6 | 7 | **7** | Its own letters, but the line reads as a strikethrough ([brand sheet](round-0/frames/logo-and-wordmark.jpg)) |
| Accessibility | 10 | 5 | 8 | **8** | Clean automated and keyboard checks. No screen reader or real user has tried it |
| Originality | 5 | 5 | 5 | **4** | Ghosts, the race director and one line for tape, route and logo ([ghost](round-0/frames/race-ghost.jpg)) |
| **Total** | **100** | **79** | **79** | **80** | Allow about five points either way |

How the score came about:

| Version | Score | What changed before it |
| --- | --: | --- |
| First | 78 | |
| Redrawn | 79 | The owner asked for a simple white look and realistic runners |
| Corrected | 79 | Errors in sample data, framing and the finish screen |
| Repaired, and now kept as the baseline | **80** | Wide pictures, the director's shots, sources one press away, and four simpler screens |

A different reviewer gave the last score, without seeing the earlier ones. Only the line for imagery differs: 4 instead
of 3.

### Frames that were scored

| Screen | In Magic Patterns | Picture |
| --- | --- | --- |
| Home | [Home](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | [Returning](round-0/frames/home.jpg), [first visit](round-0/frames/home-first-visit.jpg), [phone](round-0/frames/phone-home.jpg) |
| Race setup | [Race Setup](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | [Setup](round-0/frames/race-setup.jpg), [distance](round-0/frames/setup-distance.jpg), [runners](round-0/frames/setup-runners.jpg), [phone](round-0/frames/phone-setup.jpg) |
| Run | [Run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | [Countdown](round-0/frames/countdown.jpg), [race](round-0/frames/race.jpg), [ghost](round-0/frames/race-ghost.jpg), [final stretch](round-0/frames/final-stretch.jpg), [finish](round-0/frames/finish.jpg), [free run](round-0/frames/free-run.jpg), [TV](round-0/frames/race-tv.jpg), [phone](round-0/frames/phone-race.jpg), [phone sideways](round-0/frames/phone-sideways-race.jpg), [upright tablet](round-0/frames/tablet-upright-race.jpg) |
| Director's shots | Run, states `passed`, `shot-front`, `rival`, `shot-ground`, `shot-sky`, `final-stretch`, `views` | [Side](round-0/frames/shot-side.jpg), [front](round-0/frames/shot-front.jpg), [duel](round-0/frames/shot-duel.jpg), [ground](round-0/frames/shot-ground.jpg), [sky](round-0/frames/shot-sky.jpg), [finish](round-0/frames/final-stretch.jpg), [finish on TV](round-0/frames/final-stretch-tv.jpg), [camera choice](round-0/frames/cameras.jpg) |
| Sources | Run, states `source-heart`, `source-pace`, `source-calories` | [Heart rate](round-0/frames/source.jpg), [calories on a phone](round-0/frames/phone-sideways-more.jpg) |
| Results | [Results](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | [Tablet](round-0/frames/results.jpg), [phone](round-0/frames/phone-results.jpg) |
| Progress, runs and weight | [Progress](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7), [Runs](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM), [Weight](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | [Progress](round-0/frames/progress.jpg), [runs](round-0/frames/runs.jpg), [weight](round-0/frames/weight.jpg) |
| Music, band and settings | [Music](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq), [Band](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL), [Settings](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | [Music](round-0/frames/music.jpg), [band](round-0/frames/band.jpg), [settings](round-0/frames/settings.jpg) |
| Logo and wordmark | [Logo and Wordmark](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=fKGMZLqSn7EVQSLFeKHhHz) | [Sheet](round-0/frames/logo-and-wordmark.jpg) |
| Design system | [Design System](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g3qRmu9HJdPiJi4cEnz7pT) | [Day](round-0/frames/design-system.jpg), [night](round-0/frames/design-system-night.jpg) |

### Tenfold measures

The [seven measures](../research/design-benchmark.md#tenfold-measures) need the real app. This is what the design shows.

| # | Measure | Target | Round 0 |
| --- | --- | --: | --- |
| 1 | Data before the first run | At most 39 MB | Not measurable yet |
| 2 | Decisions before the first run | 1 | Met: the console speed |
| 3 | Time to first value | At most 45 s | Not measurable yet |
| 4 | Screens before the first run | 1 | Met |
| 5 | Actions to run again | 1 | Met |
| 6 | Height of the key race figures | At least 8% | Met on tablets and TVs: 8.0% to 10.6%. On a sideways phone they are 7.0% to 9.5%, on an upright phone 3.3% to 6.0% |
| 7 | Numbers shown at once in a race | At most 8 | Met: 7, which are the five race numbers, the speed and "of eight" |

The index cannot be worked out until measures 1 and 3 exist.

### Known faults

Later rounds should not copy these:

- **Pictures that contradict the numbers.** The phone results say you passed Mateo, but Mateo is ahead of you. The finish
  shows your time while you are still short of the line. In the Side shot Ingrid is about 2 m behind, and the field
  list says 7 m.
- **Covered runners.** The countdown and the results cover runners. On a sideways phone, the lost-signal message covers
  Mateo's head. In Chase, Mateo hides Amara.
- **Kit that changes.** Your shoes are white from the side and the front, and black from behind.
- **Camera choice** hides the race while you choose, and takes two presses.
- **The explanation of calories** on a sideways phone pushes the calories themselves out of view and adds a second Close.
- **The finish arch** is the right size for 150 m, but easy to miss.
- On the course strip, rivals merge into one white mark.
- While paused, Resume run is offered twice.
- Every picture shows the same gentle stretch of an invented place.

### What to improve next

Advice from before round 1, kept for the record.

Most valuable first. None may add clutter.

1. **Give the course more room:** it has 57% of the tablet and 50% of the TV. Slim the top band and join the gap to the
   controls.
2. **Show the real place,** once it is [chosen](../specs/uncertain-requirements.md#u-03-which-place-the-course-is), with
   different stretches, climbs and changing light.
3. **Draw every picture from the race's numbers,** starting with results, finish and Side.
4. **Keep everything off the runners,** first in the countdown, the results and the lost-signal message.
5. **Make the runners convincing:** faces, hair, cloth, and one kit in every shot.
6. **Redraw the wordmark** so the line does not strike out "te" and the "e" is clear.
7. **Sharpen the logo** and draw its own 16 pixel version.
8. **Keep the race in view** while choosing a camera, with one thin strip.
9. **Keep pink for you:** change the flowers beside the path.
10. **Enlarge labels** on the TV and charts, and show only the nearest rivals on the course strip.
11. **Test it** with a screen reader and with runners at one metre and across a room, and prove the motion in a moving
    prototype.

## How the rounds worked

There are no more rounds. Each one worked on a copy of the one before and left it unchanged, and a reviewer who did not make the design scored every line
from pictures, beside the best version so far.
