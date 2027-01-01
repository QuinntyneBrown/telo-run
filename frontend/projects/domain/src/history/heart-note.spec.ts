// Acceptance Test
// Traces to: L2-048
// Description: a run that lost the band, or used several sources, says so in one sentence
import { heartNote } from './heart-note';

const row = (bpm: number | null, source = 'simulated') => ({ bpm, source });

describe('heartNote', () => {
  it('says nothing of one steady source, or of none', () => {
    expect(heartNote([row(null), row(100), row(101)])).toBeNull();
    expect(heartNote([row(null), row(null)])).toBeNull();
  });

  it('says a lost band, and several sources', () => {
    expect(heartNote([row(100), row(null), row(101)])).toBe(
      'Heart rate was lost for part of this run.',
    );
    expect(heartNote([row(100, 'Band 5'), row(101, 'Polar')])).toBe(
      'Heart rate came from more than one source: Band 5 and Polar.',
    );
  });
});
