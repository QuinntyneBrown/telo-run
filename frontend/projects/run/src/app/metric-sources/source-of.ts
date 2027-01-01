/** A number of the run screen that says where it comes from when it is pressed. */
export type Metric =
  | 'place'
  | 'pace'
  | 'left'
  | 'distance'
  | 'heart'
  | 'time'
  | 'average'
  | 'calories'
  | 'steps'
  | 'bandCalories';

export interface Source {
  title: string;
  text: string;
}

const clock = "This device's clock, without the pauses.";
const steps = 'The steps your band counted in this run and your stride.';
const plain: Partial<Record<Metric, Source>> = {
  place: {
    title: 'Place: calculated',
    text: 'From how far everyone has run. The other runners are simulated.',
  },
  pace: {
    title: 'Pace: estimated',
    text: 'From the steps your band counted in the last 20 seconds and your stride.',
  },
  left: { title: 'Distance left: estimated', text: `The whole distance less yours. ${steps}` },
  distance: { title: 'Distance: estimated', text: steps },
  time: { title: 'Time: measured', text: clock },
  average: { title: 'Average pace: estimated', text: `Your time over your distance. ${steps}` },
  calories: {
    title: 'Calories: estimated',
    text: 'The ACSM running equation, with the speed your steps give and your weight. People differ.',
  },
};

/** What is said of one number. The device is "none", "simulated" or the name of the one that measured it. */
export function sourceOf(metric: Metric, device: string): Source {
  const fixed = plain[metric];
  if (fixed) return fixed;
  const name = { heart: 'Heart rate', steps: 'Steps', bandCalories: "Band's calories" }[
    metric as 'heart' | 'steps' | 'bandCalories'
  ];
  if (device === 'none')
    return {
      title: `${name}: none`,
      text: 'No band is giving one now. Nothing is made up for it.',
    };
  if (device === 'simulated')
    return {
      title: `${name}: simulated`,
      text:
        metric === 'heart'
          ? 'The simulated band made it up, for trying things out. It is not your heart.'
          : 'The simulated band made it up, for trying things out.',
    };
  if (metric === 'bandCalories')
    return {
      title: `${name}: estimated`,
      text: `By ${device}, in its own way.`,
    };
  return { title: `${name}: measured`, text: `By ${device}.` };
}
