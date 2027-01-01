# Hardware checks

Only the owner can do these, with the real Brookstone band, a real tablet or a real runner. Each stays **not verified**
until the owner reports a result with a date. While running, control the treadmill from its console, with the safety key
clipped on. Disconnect the band from the FitPro2 phone app first.

## FitPro band bytes

The facts come from the [Gadgetbridge protocol page](https://gadgetbridge.org/internals/specifics/fitpro-protocol/) and
its FitPro source, restated in `frontend/projects/domain/src/fitpro/fitpro-facts.ts`. None is verified on the band.

| Check | Chosen interpretation | Expected result | L2 | State |
| --- | --- | --- | --- | --- |
| Service | `6e400001-…`, write `6e400002-…`, notify `6e400003-…` | The app finds the service | L2-020 | not verified |
| Live heart rate on and off | Group `12`, command `18`, payload `01` or `00` | Readings start and stop | L2-020 | not verified |
| Heart rate value | Group `15`, command `0E`, unsigned byte 19 | Close to a reference monitor | L2-020, L2-022 | not verified |
| Day totals | Group `15`, command `0C`: steps 32-bit at 10, calories 16-bit at 18 | Matches the band's screen | L2-020 | not verified |
| Acknowledgement | `DC 00 05 <group> 01 <received length + 3> 01` | The band keeps sending | L2-017 | not verified |
| Start-up requests | Sent only if the band stays silent. Time and language are never set | A silent band starts sending | L2-020 | not verified |
