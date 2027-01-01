/** Which body, skin tone, hair and kit a figure has. Kit 0 is pink, and only the runner wears it. */
export interface RunnerLook {
  body: 0 | 1 | 2 | 3;
  skin: 0 | 1 | 2 | 3 | 4 | 5;
  hair: 0 | 1 | 2 | 3 | 4 | 5;
  kit: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

export const defaultLook: RunnerLook = { body: 0, skin: 4, hair: 0, kit: 0 };
