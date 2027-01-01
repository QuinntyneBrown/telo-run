# Reference pictures

`manifest.json` lists the pictures that show what the [lap](../choice.md) looks like. Each entry gives
its source, author, licence, 500 m section, groups and direction. `images/` holds the pictures that
may be copied here, at most 1280 px wide, without metadata. All the others are links only.

| Field | Meaning |
| --- | --- |
| `section` | 500 m sections, from 1 at the start. The note says so when it was judged from the picture |
| `direction` | Compass degrees. `directionFrom` is `stated`, `estimated` or `none` (a close view) |
| `atChosenTime` | Taken from 07:30 to 10:30 summer time, June to August. The lap starts at 08:00 on 10 July |
| `absences` | What a section does not have, or what could not be found, with the reason |

## What falls short

- Sections 2, 12, 15, 16 and 18 are not seen from two directions. Free and public pictures are rare
  there. Use the [terrain, aerial photo and tree heights](../data.md) for those sections.
- No picture of the Findelbach crossing in section 16 was found.
- No source states a direction. All are estimated from a known peak, a lake or the slopes.
- Two thirds of the morning pictures are close views of plants and ground. Eleven of them come from
  one walk past Leisee, after 10:00, when the sun is higher than on the lap.
- Seasons differ. The entry gives the date. Autumn pictures show the shape of the land, not its colour.

## How licences were read

On 1 January 2027, from each picture's own page at Wikimedia Commons and Flickr, and from the public
interface of iNaturalist, which states a licence for each photo.

Check it with `npm run test:course`.
