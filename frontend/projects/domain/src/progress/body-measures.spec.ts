// Acceptance Test
// Traces to: L2-074
// Description: height and weight are accepted in both unit systems, with a comma or a point
import {
  heightFromImperial,
  parseDecimal,
  poundsFromKg,
  kgFromPounds,
  readHeight,
  readWeight,
} from './body-measures';

describe('body measures', () => {
  it('accepts a decimal comma or point and refuses the rest', () => {
    expect(parseDecimal('72,5')).toBe(72.5);
    expect(parseDecimal(' 72.5 ')).toBe(72.5);
    for (const text of ['', 'abc', '1,2,3', '12kg', '-4', '1e3'])
      expect(parseDecimal(text)).toBeUndefined();
  });

  it('keeps weight in 25 to 300 kg and its imperial equal', () => {
    expect(readWeight('70', 'metric')).toBe(70);
    expect(readWeight('24.9', 'metric')).toBeUndefined();
    expect(readWeight('300', 'metric')).toBe(300);
    expect(readWeight('300.1', 'metric')).toBeUndefined();
    expect(readWeight('154', 'imperial')).toBeCloseTo(69.853, 3);
    expect(readWeight('50', 'imperial')).toBeUndefined();
    expect(poundsFromKg(kgFromPounds(150))).toBeCloseTo(150, 9);
  });

  it('keeps height in 100 to 250 cm, in feet and inches too', () => {
    expect(readHeight('175', 'metric')).toBe(175);
    expect(readHeight('99', 'metric')).toBeUndefined();
    expect(readHeight('251', 'metric')).toBeUndefined();
    expect(heightFromImperial('5', '9')).toBeCloseTo(175.26, 2);
    expect(heightFromImperial('3', '0')).toBeUndefined();
    expect(heightFromImperial('5', '12')).toBeUndefined();
  });
});
