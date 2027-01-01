# Hardware checks

Only the owner can do these, with the real Brookstone band, a heart rate monitor, a real tablet or real people. Each
stays **not verified** until the owner reports a result with a date. Until then the app and its documents call the
feature not verified on hardware.

**Before any check done while running:** control the treadmill from its console, with the safety key clipped on. The
app cannot control or stop the belt. Disconnect the band from the FitPro2 phone app first, because a band talks to one
device at a time.

## Band and monitor

| Check | Steps | Expected result | L2 | State |
| --- | --- | --- | --- | --- |
| Find and connect | Open the band screen and press Connect | The chooser lists the band, or "Show every nearby device" does, and it connects within 15 s | L2-006 | not verified |
| Name in the chooser | Note the name the chooser shows | A name is recorded for the facts file | L2-006 | not verified |
| Drop and recover | While connected, walk out of range for a minute, then come back | "Reconnecting", then readings again with no press | L2-008 | not verified |
| Diagnostic recording | Turn recording on, connect, wait a minute, note the value the band shows, save the file | Frames with times and the note are in the file | L2-009 | not verified |
| Standard monitor | Connect a chest strap or similar | Its name and heart rate show, and its battery if it reports one | L2-018 | not verified |
| Live heart rate | Connect, sit, then run, beside a reference monitor | Values arrive and are close to the reference | L2-020, L2-022 | not verified |
| Race on real steps | Start a race, stand still, walk, run, then stop | You stay on the line, move off, pass others, and stop again | L2-115 | not verified |
| Help when silent | Connect with the phone app still holding the band | The app says to disconnect it from the FitPro2 app | L2-021 | not verified |

## FitPro band bytes

The facts come from the [Gadgetbridge protocol page](https://gadgetbridge.org/internals/specifics/fitpro-protocol/) and
its FitPro source, restated in `frontend/projects/domain/src/fitpro/fitpro-facts.ts`. None is verified on the band.

| Check | Chosen interpretation | Expected result | L2 | State |
| --- | --- | --- | --- | --- |
| Service (read from the band on 2027-01-01 with a script, not the app) | `7e400001-b5a4-…`, write `7e400002-b5a3-…`, notify `7e400003-b5a3-…` | The app finds the service | L2-020 | not verified |
| Live heart rate on and off | Group `12`, command `18`, payload `01` or `00` | Readings start and stop | L2-020 | not verified |
| Heart rate value | Group `15`, command `04`, byte 16 on the owner's band; command `0E`, byte 19 on others | Close to a reference monitor | L2-020, L2-022 | not verified |
| Day totals | Group `15`, command `0C`: steps 32-bit at 10, calories 16-bit at 18 | Matches the band's screen | L2-020 | not verified |
| Acknowledgement | `DC 00 05 <group> 01 <received length + 3> 01` | The band keeps sending | L2-017 | not verified |
| Start-up requests | Sent only if the band stays silent. Time and language are never set | A silent band starts sending | L2-020 | not verified |
| Single or continuous reading | Asked again after 30 s of silence | Readings continue through a run | L2-020 | not verified |

## Tablet, running and people

| Check | Steps | Expected result | L2 | State |
| --- | --- | --- | --- | --- |
| Screen stays on | Start a run, switch tab and back, and leave the tablet | The screen does not sleep during the run | L2-095 | not verified |
| Frame rate | Race a field of 11 for 10 minutes on the tablet | 60 frames a second on average, 95 % within 20 ms | L2-067 | not verified |
| Read at a glance | Ten people look at the run screen for 1 s from a metre | At least 9 name the place and the gap | L2-099 | not verified |
| Real run | Set your stride, run 20 minutes, changing pace, and compare the distance with a measured one | The difference is acceptable | L2-110 | not verified |
