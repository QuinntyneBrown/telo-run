// Acceptance Test
// Traces to: L2-028
// Description: distance and pace read in the chosen units, from the same stored metres
import { distanceText, paceInUnits } from './unit-text';

it('reads kilometres or miles', () => {
  expect(distanceText(5000, 'metric')).toBe('5.00 km');
  expect(distanceText(1609.344 * 3, 'imperial')).toBe('3.00 mi');
  expect(paceInUnits(360, 'metric')).toBe('6:00 /km');
  expect(paceInUnits(360, 'imperial')).toBe('9:39 /mi');
  expect(paceInUnits(null, 'imperial')).toBe('— /mi');
});
