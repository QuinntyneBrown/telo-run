// Acceptance Test
// Traces to: L2-074
// Description: a recorded run's calories can be worked out later, from its points and a weight
import { runCalories } from './run-calories';

it('adds each interval at the speed and incline it began with', () => {
  // A minute at 10 km/h and 1 % for 70 kg is 13.42 kcal; the pause after it adds nothing.
  const kcal = runCalories(
    [
      [0, 0, 1000, 2, null, 'none'],
      [60_000, 166_667, 0, 0, null, 'none'],
      [120_000, 166_667, 0, 0, null, 'none'],
    ],
    70,
  );
  expect(kcal).toBeCloseTo(13.42, 2);
});
