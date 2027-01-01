# Round 0: every state

Every page, dialog, panel and message of Telo Run, with its states. Each name opens the screen in Magic Patterns
(sign-in needed): choose the same name under **state** in its controls. Each section also links a page where all
its states lie side by side, and a picture of them.

| Type | Meaning |
| --- | --- |
| Page | A whole screen |
| Dialog | Asks something and holds the focus until answered |
| Panel | Opens over the course during a run, when asked for. Numbers, speed and pause stay in view |
| Message | Stays on the page until it no longer applies |
| Run message | One at a time, over the course only |
| Confirmation | A short note in the corner, often with Undo |
| Field error | Beside the field, in words |

## Home

16 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=d55LuQwizkQCrZwfcCAos4) · [picture](states/home-setup-results.jpg)

Requirements: L2-002, L2-035, L2-074, L2-096, L2-097, L2-112.

| State | Type | What it shows |
| --- | --- | --- |
| [returning](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Page | One press starts the usual race |
| [new](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Page | First visit: only the console speed is asked |
| [returning-no-profile](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Page | The same as returning. Height and weight wait in Settings |
| [no-speed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Field error | Set a speed above 0 to start. Match it to your console. |
| [height-weight](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Dialog | “Height and weight” |
| [height-weight-imperial](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Dialog | “Height and weight” in feet and pounds |
| [height-weight-more](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Dialog | “Height and weight” with birth year and sex |
| [height-weight-error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Dialog | “Height and weight”: Enter a height from 100 to 250 cm. |
| [profile-saved](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Confirmation | Height and weight saved on this device |
| [recover](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Dialog | “Your run is safe” |
| [loading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Message | The course is loading |
| [offline](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Message | You are offline |
| [course-error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Message | The course did not load |
| [storage-blocked](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Message | Nothing will be kept |
| [update-ready](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Message | A new version is ready |
| [band-dropped](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=kdTvAVEX3FFB66D3B4JWV6) | Message | Band signal lost |

## Race setup

11 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=d55LuQwizkQCrZwfcCAos4) · [picture](states/home-setup-results.jpg)

Requirements: L2-010, L2-036, L2-037, L2-041.

| State | Type | What it shows |
| --- | --- | --- |
| [default](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Page | The last choices in two lines, and Start |
| [distance](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Page | Distance and console speed, one tap deeper |
| [runners](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Page | Who you race, how fast they are and how many, one tap deeper |
| [ghost-chosen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Page | Simulated runners and one past run |
| [no-ghosts](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Message | No past run is this long yet |
| [ghost-damaged](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Message | The run from 17 December cannot be raced |
| [own-distance](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Page | A distance of 7.5 km |
| [own-distance-error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Field error | Enter a distance from 0.5 to 42.2 km. |
| [free-run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Page | No finish and nobody else |
| [no-speed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Field error | Set a speed above 0. Your distance is worked out from it. |
| [loading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=awEwRNUkv7w7LKVUsU9zmz) | Loading | Shapes where the content will be |

## Run

43 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=w2dRx9EUG99DguH5gauvbB) · [picture](states/during-a-run.jpg)

Requirements: L2-010, L2-013, L2-026, L2-027, L2-032, L2-033, L2-034, L2-043, L2-044, L2-045, L2-046, L2-047, L2-066, L2-071, L2-099, L2-112.

| State | Type | What it shows |
| --- | --- | --- |
| [race](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | Five numbers and the place: your place, pace, distance left, heart rate and the gap to the next runner |
| [countdown](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Over the course | Bring the belt up to 10.4 km/h at the console |
| [passed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | You passed Ingrid. The director’s Side shot |
| [split](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Third kilometre 5:52, steady |
| [rival](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Mateo is within reach. The director’s Duel shot, over your shoulder |
| [final-stretch](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Final stretch. The director’s Finish shot: Mateo 0.9 s ahead, the arch 150 m away |
| [finish](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Over the course | The tape: 2nd in 29:04, a personal best, then “Slow the belt at the console” |
| [ghost](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | A past run, dashed and named by date |
| [lap](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Second lap. You know the way now. |
| [free](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | Distance, time, pace and heart rate, each once |
| [paused](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Over the course | Stop the belt at the console. Your race holds until you return. |
| [resuming](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Over the course | Bring the belt up to 10.4 km/h at the console. Countdown again before the race goes on |
| [recovered](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Over the course | Your run is back. Nothing was lost. Start the belt at the console when you are ready. |
| [end-race](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Dialog | “End the race here?” |
| [end-free](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Dialog | “End this run?” |
| [end-short](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Dialog | “Keep this short run?” |
| [leave](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Dialog | “Leave and end this run?” |
| [speed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Panel | “Speed on your console” |
| [field](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Panel | “The whole field” |
| [more](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Panel | “More about this run” |
| [music](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Panel | “Music” |
| [video](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | The YouTube player beside the runner; nothing covers it |
| [music-unavailable](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | “Video 2” is unavailable. Playing the next one. |
| [music-offline](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Panel | “Music”: YouTube cannot be reached |
| [no-band](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Running without a band |
| [band-lost](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Band signal lost. Reconnecting. Your race goes on. |
| [band-back](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Band is back |
| [battery-low](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Your band’s battery is low |
| [simple-view](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | A flat map instead of the 3D course |
| [course-failed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | The course did not load. Your race goes on here. |
| [saves-failing](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Not saving: storage is full. Keep this tab open. |
| [screen-sleep](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Your screen may sleep. Check the device’s sleep setting. |
| [match-console](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Run message | Keep this speed the same as your console’s, so your distance is right. |
| [view-eyes](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | My eyes, held: seen through the runner’s eyes |
| [view-wide](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | Wide, held: seen from the hillside |
| [shot-front](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | The director’s Front shot: you, with Ingrid behind |
| [shot-ground](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | The director’s Ground shot: low behind you, for surges and sprints |
| [shot-sky](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | The director’s Sky shot: the path along the coast, with you, Mateo and Amara |
| [views](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Panel | “Camera”: Automatic, or hold one of eight views |
| [held-side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Page | Side, held by the runner. A pin replaces the eye until they choose Automatic |
| [source-heart](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Panel | “Heart rate: simulated”: what the number is and where it comes from |
| [source-pace](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Panel | “Pace: calculated”: what the number is and where it comes from |
| [source-calories](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=aJVyqww4UTfLXc698zB3BN) | Panel | “Calories: estimated”: what the number is and where it comes from |

## Results

15 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=d55LuQwizkQCrZwfcCAos4) · [picture](states/home-setup-results.jpg)

Requirements: L2-012, L2-031, L2-048.

| State | Type | What it shows |
| --- | --- | --- |
| [race](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Page | Place, one sentence, next step and figures. The field and splits are one tap deeper |
| [not-finished](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Page | Ended early: saved without a place |
| [free-run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Page | A free run, without a place |
| [from-history](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Page | The same page, opened from Runs, with the field, the splits and Delete this run |
| [band-lost](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Message | Your band dropped out twice, for 1:12 in all |
| [mixed-sources](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Message | Two bands were used |
| [no-weight](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Page | No calories, and an offer to add a weight |
| [source](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Dialog | “How calories are estimated” |
| [match-console](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Dialog | “What does your console say?” |
| [match-console-error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Dialog | “What does your console say?”: Enter a distance, for example 5.20. |
| [match-console-check](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Dialog | “What does your console say?”: Is that right? |
| [corrected](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Confirmation | Distance corrected to 5.20 km |
| [not-saved](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Message | This run is not stored yet |
| [loading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Loading | Shapes where the content will be |
| [error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=nkunwuGNhiNzYDi9vcATwL) | Message | Its details could not be read |

## Progress

9 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=mkjg2kSsAugyGicq2bVrzr) · [picture](states/progress-runs-weight.jpg)

Requirements: L2-079, L2-081, L2-112.

| State | Type | What it shows |
| --- | --- | --- |
| [default](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) | Page | Pace over 12 weeks |
| [more](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) | Page | Totals, weight with pace, distance, time, calories and heart rate |
| [table](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) | Page | The same values as a table |
| [one-run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) | Page | One run so far, and what a second will add |
| [empty](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) | Empty | “No runs yet” |
| [real-heart-rate](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) | Page | Heart rate from a real band, marked measured |
| [weight-hidden](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) | Page | Every mention of weight is gone |
| [loading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) | Loading | Shapes where the content will be |
| [error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=t1HLLLJiV5wTWo93ZU44L7) | Message | The charts could not be drawn |

## Runs and bests

9 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=mkjg2kSsAugyGicq2bVrzr) · [picture](states/progress-runs-weight.jpg)

Requirements: L2-078, L2-080.

| State | Type | What it shows |
| --- | --- | --- |
| [default](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) | Page | The newest four runs. Older runs and your bests are one tap deeper |
| [older](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) | Page | Older runs, added below the newest four |
| [bests](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) | Page | Your best times and every race, one tap deeper |
| [empty](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) | Empty | “No runs yet” |
| [deleted](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) | Confirmation | Run from today deleted |
| [many](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) | Page | 1,000 runs: still the newest four first |
| [set-aside](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) | Message | One run could not be read |
| [loading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) | Loading | Shapes where the content will be |
| [error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g2uHJ1YUwgEWn9dPP74YkM) | Message | Your runs could not be read |

## Weight

16 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=mkjg2kSsAugyGicq2bVrzr) · [picture](states/progress-runs-weight.jpg)

Requirements: L2-075, L2-076, L2-112.

| State | Type | What it shows |
| --- | --- | --- |
| [default](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Page | The weight lost and its line |
| [history](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Page | Every weight and the goal, one tap deeper |
| [no-goal](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Page | The same without a goal |
| [one-weight](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Message | A trend needs two weights |
| [empty](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Empty | “No weights yet” |
| [add](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Dialog | “Add a weight” |
| [add-range](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Dialog | “Add a weight”: Enter a weight from 25 to 300 kg. |
| [add-future](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Dialog | “Add a weight”: Choose today or an earlier date. |
| [same-date](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Dialog | “Add a weight”: 28 December already has a weight |
| [edit](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Dialog | “Change this weight” |
| [added](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Confirmation | 78.4 kg saved for today |
| [deleted](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Confirmation | Today’s weight deleted |
| [goal](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Dialog | “Your goal weight” |
| [goal-range](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Dialog | “Your goal weight”: Enter a goal from 25 to 300 kg. |
| [loading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Loading | Shapes where the content will be |
| [error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=uuFo7AxoK5Ntp4YpYh2Pmp) | Message | Your weights could not be read |

## Music

21 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=wqVz5btLDZBmGULkzz88Fg) · [picture](states/music-band.jpg)

Requirements: L2-068, L2-069, L2-070, L2-072, L2-073.

| State | Type | What it shows |
| --- | --- | --- |
| [audio](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Page | Playing, with the picture hidden. The playlist and the way it plays are one tap deeper |
| [video](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Page | Playing, with the player in view |
| [playlist](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Page | Order, rename, remove or add a link, one tap deeper |
| [how](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Page | Audio, video or none, and what follows each entry, one tap deeper |
| [first-time](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Page | No music chosen yet |
| [consent](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Dialog | “Play from YouTube?” |
| [added](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Confirmation | “Long run mix” added |
| [bad-link](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Field error | That is not a link to one video. Paste a link from YouTube, YouTube Music or youtu.be. |
| [duplicate](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Field error | “Video 2” is this video. It is already in your list below. |
| [full](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Field error | Your list is full at 200 entries. Remove one to add another. |
| [rename](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Dialog | “Rename this entry” |
| [rename-error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Dialog | “Rename this entry”: Enter a name of 1 to 80 characters. |
| [removed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Confirmation | “Video 2” removed |
| [empty](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Empty | “Your list is empty” |
| [unavailable](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Message | “Video 2” is unavailable |
| [cannot-play](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Message | YouTube cannot play “Video 2” |
| [all-failed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Message | Nothing in your list can play |
| [offline](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Message | YouTube cannot be reached |
| [sound-blocked](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Message | Your browser is waiting for you |
| [loading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Loading | Shapes where the content will be |
| [error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=qpdLXQiBooe3JNsfDCtASq) | Message | Your playlist could not be read |

## Band

23 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=wqVz5btLDZBmGULkzz88Fg) · [picture](states/music-band.jpg)

Requirements: L2-005, L2-006, L2-008, L2-009, L2-018, L2-021, L2-022, L2-023, L2-024.

| State | Type | What it shows |
| --- | --- | --- |
| [simulated](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Page | Simulated band connected |
| [not-connected](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Page | Not connected |
| [connecting](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Page | Connecting |
| [connected](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Page | Connected |
| [reconnecting](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Reconnecting: The signal dropped |
| [failed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Could not connect: The band did not answer |
| [chooser-closed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Not connected: No band was chosen |
| [not-in-list](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Not connected: Is your band missing from the list? |
| [unsupported-device](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Not connected: That is not a heart rate device Telo Run knows |
| [silent](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Connected, but silent: No heart rate after 60 seconds |
| [remembered](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Not connected: You used Brookstone Band before |
| [forgotten](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Confirmation | Brookstone Band forgotten |
| [battery-low](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Connected: Your band is low |
| [battery-unknown](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Page | Connected: battery not reported |
| [monitor](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Page | Connected to a heart rate monitor |
| [no-skin-contact](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Page | Connected: no skin contact, so no number |
| [recording](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Simulated band connected: The file holds your device’s name and heart rate |
| [recording-note](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Dialog | “Add a note to the recording” |
| [no-bluetooth](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Cannot connect here: This browser cannot connect to Bluetooth devices |
| [iphone-ipad](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Cannot connect here: No browser on iPhone or iPad can connect a band |
| [not-secure](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Cannot connect here: This address is not secure |
| [bluetooth-off](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Message | Cannot connect yet: Bluetooth is off or blocked |
| [loading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=xzwQQiX9odAyWRBbMx6EpL) | Loading | Shapes where the content will be |

## Settings

26 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=iokp6m4iFfkVairVcjbkdt) · [picture](states/settings-help-problems.jpg)

Requirements: L2-028, L2-083, L2-084, L2-085, L2-086, L2-096, L2-097, L2-104.

| State | Type | What it shows |
| --- | --- | --- |
| [default](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Page | Three choices: You, The app and Your data |
| [you](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Page | Height, weight, units and hiding weight |
| [app](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Page | Colours, movement, course quality, shortcuts, offline and help |
| [data](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Page | Export, import and delete |
| [imperial](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Page | Miles, pounds and feet |
| [height-weight](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “Height and weight” |
| [saving](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “Height and weight” while saving |
| [export](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “Export your data”: The file is not encrypted |
| [exported](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Confirmation | Saved telo-run-2026-12-31.json |
| [import](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “Bring in this file?” |
| [import-same-dates](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “Four dates have two weights” |
| [importing](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “Bringing in your data” |
| [imported](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Confirmation | 18 runs and 27 weights added |
| [import-failed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “This file was not used”: It is damaged or not from Telo Run |
| [delete](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “Delete everything on this device?” |
| [delete-confirm](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “This cannot be undone” |
| [deleting](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “This cannot be undone” while deleting |
| [delete-failed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Dialog | “Not everything was deleted”: Your playlist and settings remain |
| [during-run](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Page | Delete waits until the run ends |
| [storage-not-granted](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Message | Your browser may clear it |
| [downloading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Page | Course download, 14 of 32 MB |
| [download-stopped](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Page | Download stopped, with a way to go on |
| [update-ready](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Message | A new version is ready |
| [update-failed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Message | The update did not finish |
| [loading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Loading | Shapes where the content will be |
| [error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=tgTqx3pudnMAzZ556kHQ8j) | Message | Your settings could not be read |

## Safety and help

8 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=gfDqubgiHPDiMQyQK1aR72) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=iokp6m4iFfkVairVcjbkdt) · [picture](states/settings-help-problems.jpg)

Requirements: L2-015, L2-031, L2-091, L2-100.

| State | Type | What it shows |
| --- | --- | --- |
| [safety](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=gfDqubgiHPDiMQyQK1aR72) | Page | The console always wins, and what each source word means |
| [shortcuts](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=gfDqubgiHPDiMQyQK1aR72) | Page | Keys during a run |
| [calories](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=gfDqubgiHPDiMQyQK1aR72) | Page | How calories are estimated, with sources |
| [log](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=gfDqubgiHPDiMQyQK1aR72) | Page | The last problems, without health data |
| [log-copied](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=gfDqubgiHPDiMQyQK1aR72) | Confirmation | Log copied |
| [log-empty](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=gfDqubgiHPDiMQyQK1aR72) | Empty | “Nothing has gone wrong” |
| [loading](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=gfDqubgiHPDiMQyQK1aR72) | Loading | Shapes where the content will be |
| [error](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=gfDqubgiHPDiMQyQK1aR72) | Message | The log could not be read |

## Privacy

1 state · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g3vXWD5EeNmWw2eQ7RW19r) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=iokp6m4iFfkVairVcjbkdt) · [picture](states/settings-help-problems.jpg)

Requirements: L2-088, L2-091.

| State | Type | What it shows |
| --- | --- | --- |
| [default](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=g3vXWD5EeNmWw2eQ7RW19r) | Page | What is kept, what YouTube receives, and your choices |

## Problems

6 states · [screen](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=adykHokLYw6BVkLiFnNPMB) · [all side by side](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=iokp6m4iFfkVairVcjbkdt) · [picture](states/settings-help-problems.jpg)

Requirements: L2-003, L2-035, L2-082.

| State | Type | What it shows |
| --- | --- | --- |
| [not-found](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=adykHokLYw6BVkLiFnNPMB) | Page | The path ends here |
| [unexpected](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=adykHokLYw6BVkLiFnNPMB) | Page | Something broke on this page |
| [run-elsewhere](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=adykHokLYw6BVkLiFnNPMB) | Page | A run is going in another tab |
| [app-too-old](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=adykHokLYw6BVkLiFnNPMB) | Page | This copy of Telo Run is too old |
| [update-data-failed](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=adykHokLYw6BVkLiFnNPMB) | Page | Your data could not be updated |
| [opening](https://www.magicpatterns.com/os/qXJhE5isq9GYVAvjPP1Q6N?file=adykHokLYw6BVkLiFnNPMB) | Page | First visit, still downloading |
