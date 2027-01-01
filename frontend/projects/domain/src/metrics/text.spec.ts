// Acceptance Test
// Traces to: L2-026, L2-047
// Description: how times, paces, distances and places read
import { clockText, finishText, kilometresText, paceText, placeSuffix } from './text';

describe('metric texts', () => {
  it('reads time as minutes and seconds, with hours when needed', () => {
    expect([0, 59_999, 1_744_000, 3_723_000].map(clockText)).toEqual([
      '0:00',
      '0:59',
      '29:04',
      '1:02:03',
    ]);
  });

  it('reads a finish to a tenth of a second (L2-047 AC1)', () => {
    expect([1636.3636, 59.96, 3600].map(finishText)).toEqual(['27:16.4', '1:00.0', '1:00:00.0']);
  });

  it('reads pace, and a dash when there is none (L2-026 AC4, AC6)', () => {
    expect([360, 346.15, 359.7, null].map(paceText)).toEqual(['6:00', '5:46', '6:00', '—']);
  });

  it('reads kilometres to a hundredth', () => {
    expect([5000, 1840, 4].map(kilometresText)).toEqual(['5.00', '1.84', '0.00']);
  });

  it('reads places', () => {
    expect([1, 2, 3, 4, 11, 12, 13].map(placeSuffix)).toEqual([
      'st',
      'nd',
      'rd',
      'th',
      'th',
      'th',
      'th',
    ]);
  });
});
