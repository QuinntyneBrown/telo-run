// Acceptance Test
// Traces to: L2-076
// Description: the trend is a seven-day average and the change is newest minus first
import {
  addWeight,
  deleteWeight,
  describeChange,
  describeGoal,
  weightOn,
  weightSummary,
  weightTrend,
} from './weight';

const log = [
  { date: '2026-12-01', kg: 80 },
  { date: '2026-12-04', kg: 79 },
  { date: '2026-12-07', kg: 78 },
];

describe('weight', () => {
  it('averages the weights of the last seven days', () => {
    expect(weightTrend(log).at(-1)).toEqual({ date: '2026-12-07', kg: 79 });
    expect(weightTrend(log)[1]).toEqual({ date: '2026-12-04', kg: 79.5 });
    expect(
      weightTrend([
        { date: '2026-12-01', kg: 80 },
        { date: '2026-12-20', kg: 70 },
      ]).at(-1)?.kg,
    ).toBe(70);
  });

  it('gives the total change and what remains to a goal', () => {
    expect(weightSummary(log, 74)).toEqual({ changeKg: -2, since: '2026-12-01', toGoalKg: 4 });
    expect(weightSummary([log[0]!], 85)).toEqual({ changeKg: null, since: null, toGoalKg: 0 });
    expect(weightSummary([], null)).toEqual({ changeKg: null, since: null, toGoalKg: null });
  });

  it('says it in neutral words', () => {
    expect(describeChange(-3.2, '4 January', 'kg')).toBe('3.2 kg less since 4 January');
    expect(describeChange(1.1, '4 January', 'kg')).toBe('1.1 kg more since 4 January');
    expect(describeChange(0, '4 January', 'kg')).toBe('The same as on 4 January');
    expect(describeGoal(4, 'kg')).toBe('4.0 kg to your goal');
    expect(describeGoal(0, 'kg')).toBe('You are at your goal');
  });

  it('replaces the weight of a day and refuses the future', () => {
    const replaced = addWeight(log, { date: '2026-12-04', kg: 77 }, '2026-12-31');
    expect(replaced.kind === 'added' && replaced.replaced).toBe(true);
    expect(replaced.kind === 'added' && replaced.log.map((entry) => entry.kg)).toEqual([
      80, 77, 78,
    ]);
    expect(addWeight(log, { date: '2027-01-01', kg: 77 }, '2026-12-31')).toEqual({
      kind: 'inTheFuture',
    });
    expect(deleteWeight(log, '2026-12-04')).toHaveLength(2);
  });

  it('gives a run the newest weight on or before its day', () => {
    expect(weightOn(log, '2026-12-05')).toBe(79);
    expect(weightOn(log, '2026-11-30')).toBeNull();
  });
});
