# Calories

Telo Run estimates calories. Nothing here measures them, and individual results differ. The code is in
[`frontend/projects/domain/src/calories/`](../frontend/projects/domain/src/calories/).

## Which equation applies

| At one moment | Equation |
| --- | --- |
| The belt stands still, or the run is held | Nothing is added |
| No weight is known | Calories are unknown and read "—". No default weight is used |
| A real heart rate of at least 90 bpm, with weight, birth year and sex known | Heart rate |
| Anything else | Speed, incline and weight |

A simulated, lost or doubtful heart rate never counts. When the equation changes during a run, what was already counted stays.

## Speed, incline and weight

These are the metabolic equations of the American College of Sports Medicine (ACSM). `S` is the speed in metres a minute. `G` is
the incline set by the runner, as a fraction: 1 % is 0.01. The course's own hills are not used. The result is in millilitres of
oxygen for each kilogram each minute.

| Speed | Oxygen cost |
| --- | --- |
| Up to 6 km/h | `0.1 S + 1.8 S G + 3.5` |
| From 8 km/h | `0.2 S + 0.9 S G + 3.5` |
| Between | A straight line from one to the other by speed. This blend is ours and avoids a jump |

`kcal a minute = oxygen cost × weight in kg ÷ 1000 × 5`

The result is gross: it includes what the body uses at rest, the 3.5 in each equation.

## Heart rate

These are the equations of Keytel and others. `H` is the heart rate in bpm, `W` the weight in kg and `A` the age in years,
taken as the year of the run less the birth year. A result below 0 counts as 0.

- Male: `(−55.0969 + 0.6309 H + 0.1988 W + 0.2017 A) ÷ 4.184`
- Female: `(−20.4022 + 0.4472 H − 0.1263 W + 0.074 A) ÷ 4.184`

## Worked examples

The unit tests `acsm.spec.ts` and `heart-rate-rate.spec.ts` check the same values, each within 0.01.

| Example | kcal a minute |
| --- | ---: |
| 70 kg, 5 km/h, 0 % | 4.14 |
| 70 kg, 7 km/h, 0 % | 7.35 |
| 70 kg, 10 km/h, 0 % | 12.89 |
| 70 kg, 5 km/h, 5 % | 6.77 |
| 70 kg, 10 km/h, 1 % | 13.42 |
| 150 bpm, 70 kg, 40 years, male | 14.70 |
| 150 bpm, 70 kg, 40 years, female | 9.75 |

## Limits

- The ACSM equations are meant for a steady effort: walking at about 3 to 6 km/h and running from about 8 km/h. Short efforts and
  very high speeds are less certain.
- Holding the handrails lowers the real effort. The app cannot see it.
- The heart rate equations describe the people in one study. Medicines, heat and fitness change a heart rate.
- No value here is medical advice.

## References

- American College of Sports Medicine. *ACSM's Guidelines for Exercise Testing and Prescription*. Wolters Kluwer. Metabolic
  equations for walking and running.
- Keytel LR, Goedecke JH, Noakes TD, Hiiloskorpi H, Laukkanen R, van der Merwe L, Lambert EV. Prediction of energy expenditure
  from heart rate monitoring during submaximal exercise. *Journal of Sports Sciences* 2005; 23(3): 289–297.

The equations were taken from [L2-029](specs/L2.md#l2-029-calories-from-speed-incline-and-weight) and
[L2-030](specs/L2.md#l2-030-calories-from-a-real-heart-rate). They have not been compared with the printed sources in this
step, as [U-07](specs/uncertain-requirements.md) still asks.
