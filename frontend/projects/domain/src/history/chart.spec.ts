// Acceptance Test
// Traces to: L2-079
// Description: few round ticks that fit the width, and a neutral sentence for each chart
import { axisTicks, chartSentence } from './chart';

describe('chart helpers', () => {
  it('gives few round ticks that cover the values', () => {
    expect(axisTicks(0, 47, 500)).toEqual([0, 10, 20, 30, 40, 50]);
    expect(axisTicks(0, 47, 150)).toEqual([0, 25, 50]);
    expect(axisTicks(72.4, 74.1, 500)).toEqual([72, 72.5, 73, 73.5, 74, 74.5]);
    expect(axisTicks(5, 5, 300)).toEqual([4, 4.5, 5, 5.5, 6]);
    for (const width of [120, 320, 900])
      expect(axisTicks(0, 12345, width).length).toBeLessThanOrEqual(width / 60 + 1);
  });

  it('sums a chart up in one neutral sentence, without a drawing', () => {
    const show = (value: number) => `${value} km`;
    expect(chartSentence('Distance', [5, null, 10], show)).toBe(
      'Distance: 2 values, from 5 km to 10 km, the latest 10 km.',
    );
    expect(chartSentence('Distance', [null, 4], show)).toBe('Distance: one value, 4 km.');
    expect(chartSentence('Distance', [null], show)).toBe('Distance: nothing in this range yet.');
  });
});
