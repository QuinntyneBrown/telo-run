# The export file

One JSON file, `telo-run-YYYY-MM-DD.json`. Above 100 MB it is split into `…-1-of-3.json` and so on, and the import
takes all the parts together. The file is not encrypted and holds personal data.

Remembered devices, diagnostic recordings and the error log are never in it.

| Field | Meaning | Unit |
| --- | --- | --- |
| `format`, `version` | `telo-run`, `1` | |
| `exportedAt` | When it was made | ISO 8601, UTC |
| `exportId`, `part`, `parts` | Which export, and which part of it | |
| `profile` | `heightCm`, `birthYear`, `sex`, `goalKg`, each of which may be `null`. Part 1 only | cm, year, kg |
| `weights[]` | `date`, `kg`. Part 1 only | `YYYY-MM-DD`, kg |
| `playlist[]` | `id`, `videoId`, `name`, `unavailable`. Part 1 only | |
| `settings` | `units`, `music`, `repeat`, `youtubeAccepted`, `motion`, `theme`. Part 1 only | |
| `runs[].id`, `startedAt` | | ISO 8601, UTC |
| `runs[].distanceM`, `runningMs` | Distance, and running time without pauses | metres, milliseconds |
| `runs[].sources` | Where speed and heart rate came from, such as `entered` or `simulated` | |
| `runs[].points` | `fields` names the columns of `rows` | see below |

| Column of a point | Unit |
| --- | --- |
| `elapsedMs` | milliseconds of running |
| `distanceMm` | millimetres |
| `speedCentiKmh` | hundredths of km/h |
| `inclineHalfPercent` | halves of a percent |
| `heartRateBpm` | beats a minute, or `null` |
| `heartRateSource` | `none`, `band`, `monitor` or `simulated` |
