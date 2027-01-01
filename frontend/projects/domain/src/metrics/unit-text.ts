import type { Units } from '../progress/body-measures';
import { kilometresText, paceText } from './text';

const METRES_A_MILE = 1609.344;

/** A distance with its unit. Stored values stay metric (L2-028). */
export const distanceText = (metres: number, units: Units): string =>
  units === 'metric'
    ? `${kilometresText(metres)} km`
    : // The same two decimals as for kilometres, from a distance in miles.
      `${kilometresText((metres / METRES_A_MILE) * 1000)} mi`;

export const paceInUnits = (secondsPerKm: number | null, units: Units): string => {
  const factor = units === 'metric' ? 1 : METRES_A_MILE / 1000;
  const seconds = secondsPerKm === null ? null : secondsPerKm * factor;
  return `${paceText(seconds)} /${units === 'metric' ? 'km' : 'mi'}`;
};
