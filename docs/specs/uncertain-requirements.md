# Uncertain requirements

These points are open because the brief conflicts with other evidence, leaves something out, or
depends on hardware or work that does not exist yet. None of them blocks the build. Each gives the
choice made for now, so that work can go on, and what would settle it. When one is settled, update the
requirements it names and delete its entry.

Checked on 2026-12-31.

## U-01: YouTube audio with the picture hidden
**Affects:** [L2-068](L2.md#l2-068-video-audio-or-none), [L2-073](L2.md#l2-073-youtubes-terms)

- **Conflict:** the brief asks for "YouTube audio with the picture hidden" and also to "follow the
  YouTube player's terms". YouTube's [developer policies](https://developers.google.com/youtube/terms/developer-policies)
  forbid separating the audio of a video and playing it from a player that is not displayed. Its
  [required minimum functionality](https://developers.google.com/youtube/terms/required-minimum-functionality)
  asks for a player of at least 200 by 200 pixels with nothing over it. Both cannot be met.
- **For now:** the audio mode hides the picture, because the brief asks for exactly that. The same
  owner accepted this risk for ride-one in its
  [ADR 0050](https://github.com/QuinntyneBrown/ride-one/blob/main/docs/adr/0050-intensity-and-the-sound-of-a-ride-in-ibiza.md).
  It is never the default. One configuration value shows a small player instead.
- **Risk:** YouTube is able to refuse to play in the app, in both modes.
- **To settle:** the owner accepts the risk for Telo Run, or chooses the visible player. Record it in an
  ADR before the app is published.

## U-02: "Ten times better" than ride-one
**Affects:** [L2-054](L2.md#l2-054-better-than-the-reference-course), [L2-004](L2.md#l2-004-quicker-and-clearer-than-the-nearest-app)

- **Open:** the brief's goal for the course has no measure. The
  [design benchmark](../research/design-benchmark.md#tenfold-measures) measures the app as a whole against
  Zwift, and [L2-004](L2.md#l2-004-quicker-and-clearer-than-the-nearest-app) uses it. It does not judge the course's looks.
- **For now:** ten categories are scored from 1 to 5 beside the references and ride-one. Telo Run needs at
  least 4 in each and more than ride-one in each. The scores are judgements with reasons, not
  measurements.
- **To settle:** the owner looks at the final review and agrees or names what falls short.

## U-03: Which place the course is
**Affects:** [L2-049](L2.md#l2-049-choosing-the-course-by-research), [L2-050](L2.md#l2-050-the-reference-set), [L2-052](L2.md#l2-052-real-route-and-elevation), [L2-056](L2.md#l2-056-water), [L2-057](L2.md#l2-057-vegetation-and-ground), [L2-058](L2.md#l2-058-landmarks-distance-and-life)

- **Open:** the place, route length, lap, water, plants and landmarks are unknown until the research is
  done. The requirements state what any choice must meet.
- **For now:** no place is assumed. One lap is whatever length the chosen real route has.
- **To settle:** complete `docs/course/choice.md`, then add the place's own details to these requirements.

## U-04: The FitPro band's bytes
**Affects:** [L2-020](L2.md#l2-020-fitpro-band-driver), [L2-023](L2.md#l2-023-band-battery), [L2-022](L2.md#l2-022-valid-and-stale-heart-rate), [L2-006](L2.md#l2-006-finding-and-connecting-a-device)

The band's model is unknown and it is not available. The facts come from Gadgetbridge's
[constants](https://codeberg.org/Freeyourgadget/Gadgetbridge/src/branch/master/app/src/main/java/nodomain/freeyourgadget/gadgetbridge/devices/fitpro/FitProConstants.java)
and [device support](https://codeberg.org/Freeyourgadget/Gadgetbridge/src/branch/master/app/src/main/java/nodomain/freeyourgadget/gadgetbridge/service/devices/fitpro/FitProDeviceSupport.java).

| Point | Evidence | For now |
| --- | --- | --- |
| Service | The source gives `6e400001-…` as a characteristic. It is the usual service of this UART family. | Use it as the service |
| Starting live heart rate | Group `12` and command `18` are documented as on and off. The payload is not. | `01` on, `00` off, as other commands do |
| Stopping it | No stop is sent by the source | Send the off form |
| Heart rate value | The source reads it at offset 19. Its two sample frames then give 71 and 83 bpm. | Offset 19, unsigned |
| Continuous or single reading | Not documented. The source treats it as a test. | Ask again after 30 seconds of silence |
| Steps and calories | Day totals at offsets 10 and 18, logged but not used by the source | As documented, for display only |
| Acknowledgement | The source answers heart rate frames with a `DC` frame. Its length rule is unclear. | Follow the source's rule, and record whether the band needs it |
| Pairing | A list of start-up frames, partly unexplained | Send the documented list only if the band stays silent without it |
| Battery | The source uses the standard Battery Service | The same, or "Battery not reported" |
| Name in the chooser | Not found | Search by service, then offer every nearby device |

- **To settle:** the owner makes a diagnostic recording with the real band.

## U-05: Standard heart rate monitors
**Affects:** [L2-018](L2.md#l2-018-standard-heart-rate-monitors), [L2-006](L2.md#l2-006-finding-and-connecting-a-device)

- **Conflict:** the brief says "also support the standard Heart Rate Service (0x180D)". The owner's later
  device decisions and the README's feature list name only the Brookstone band. The decisions replace the
  brief only where it describes a treadmill connection, so this request still stands.
- **For now:** standard monitors stay in scope as a second source, after the band. No simulated monitor is
  needed, because the simulated band covers every feature.
- **To settle:** the owner keeps or drops them. Dropping them removes [L2-018](L2.md#l2-018-standard-heart-rate-monitors) and the
  criteria elsewhere that name a standard monitor.

## U-06: Distance and results from a hand-set speed
**Affects:** [L2-010](L2.md#l2-010-setting-the-console-speed-by-hand), [L2-011](L2.md#l2-011-pace-and-distance-from-the-set-speed), [L2-012](L2.md#l2-012-matching-the-consoles-distance), [L2-080](L2.md#l2-080-best-efforts-and-race-results), [L2-047](L2.md#l2-047-race-finish)

- **Open:** without a treadmill connection, distance, pace, race places and best efforts are only as good as
  the speed the runner sets. A change made late at the console, or a belt stopped without a pause, makes them
  wrong, and the app cannot detect it.
- **For now:** the values are labelled, the controls are large and quick, and the runner is reminded to match
  the console. Afterwards the runner is able to correct the distance to match it. A race's place stays as it
  was raced.
- **To settle:** the owner tries a real run and says whether the correction is enough.

## U-07: Age and sex for calories from heart rate
**Affects:** [L2-030](L2.md#l2-030-calories-from-a-real-heart-rate), [L2-074](L2.md#l2-074-height-and-weight-on-first-use)

- **Open:** the brief collects height and weight only. The published heart rate equations also need age
  and sex, and offer only male and female.
- **For now:** both are optional, with the reason given. Without them the ACSM equations are used. The
  coefficients were checked against secondary copies of Keytel and others (2005), *Journal of Sports
  Sciences* 23(3), 289–297 ([record](https://pubmed.ncbi.nlm.nih.gov/15966347/)), and not against the
  paper itself.
- **To settle:** check the paper when `docs/calories.md` is written. The owner is able to drop this
  equation if they prefer not to ask.

## U-08: The brief still describes a treadmill connection
**Affects:** [L2-016](L2.md#l2-016-no-treadmill-connection-or-control), [L2-010](L2.md#l2-010-setting-the-console-speed-by-hand)

- **Conflict:** the brief asks for FTMS and Echelon Stride support, a simulated treadmill and belt safety
  rules. The owner has since decided, in [AGENTS.md](../../AGENTS.md#devices), that the app does not connect to
  a treadmill, because the Echelon Stride enforces security that prevents it.
- **For now:** the later decision wins. [brief-coverage.md](brief-coverage.md) marks each statement it
  replaces. The brief itself is unchanged, since it is the owner's document.
- **To settle:** the owner updates the brief, and these files follow in the same change.

## U-09: Frame rate on a real tablet
**Affects:** [L2-067](L2.md#l2-067-60-fps-with-quality-tiers)

- **Open:** the brief names no tablet, and none is available to the build.
- **For now:** a reference class is assumed (A-12), and a build computer with a graphics card must reach a
  multiple of the target. That is evidence, not proof.
- **To settle:** the owner measures a 10-minute race on their tablet.

## U-10: Every metric at once, or at most eight numbers
**Affects:** [L2-026](L2.md#l2-026-live-metrics), [L2-043](L2.md#l2-043-position-and-gaps), [L2-004](L2.md#l2-004-quicker-and-clearer-than-the-nearest-app)

- **Conflict:** the brief asks for live speed, pace, distance, calories and heart rate, with position, gaps
  and the field "without clutter". The design benchmark allows at most 8 numbers in a race.
- **For now:** a free run shows all six metrics. A race shows eight numbers, with calories and distance run
  one press away and distance left in view.
- **To settle:** the owner agrees when the screens are designed.
