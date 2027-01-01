export type Units = 'metric' | 'imperial';

const kgPerPound = 0.45359237;
const cmPerInch = 2.54;
export const weightRange = { min: 25, max: 300 };
export const heightRange = { min: 100, max: 250 };

export const kgFromPounds = (pounds: number): number => pounds * kgPerPound;
export const poundsFromKg = (kg: number): number => kg / kgPerPound;

/** Reads a typed number with a decimal comma or point. Anything else gives nothing. */
export function parseDecimal(text: string): number | undefined {
  const typed = text.trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(typed) ? Number(typed) : undefined;
}

const within = (value: number, range: { min: number; max: number }): number | undefined =>
  value >= range.min && value <= range.max ? value : undefined;

/** Kilograms, or nothing when the text is not a weight in range. */
export function readWeight(text: string, units: Units): number | undefined {
  const value = parseDecimal(text);
  if (value === undefined) return undefined;
  return within(units === 'metric' ? value : kgFromPounds(value), weightRange);
}

/** Centimetres from a metric height. Imperial heights use `heightFromImperial`. */
export function readHeight(text: string, units: Units): number | undefined {
  const value = parseDecimal(text);
  if (value === undefined) return undefined;
  return within(units === 'metric' ? value : value * cmPerInch, heightRange);
}

export function heightFromImperial(feet: string, inches: string): number | undefined {
  const ft = parseDecimal(feet);
  const rest = parseDecimal(inches);
  if (ft === undefined || rest === undefined || !Number.isInteger(ft) || rest >= 12)
    return undefined;
  return within((ft * 12 + rest) * cmPerInch, heightRange);
}
