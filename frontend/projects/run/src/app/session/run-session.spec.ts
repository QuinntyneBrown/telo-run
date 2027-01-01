// Acceptance Test
// Traces to: L2-088, L2-092, L2-093
// Description: a run reads the clock, feeds the band and keeps nothing running when it is over or closed
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EFFORT_SOURCE, MONOTONIC_CLOCK, SIMULATED_BAND } from '@telo-run/api';
import { ManualClock, SimulatedBand } from '@telo-run/infrastructure';
import { BandMonitor } from './band-monitor';
import { Motion } from './motion';
import { RunEffort } from './run-effort';
import { RunSession } from './run-session';
import { RACE_SEED, RunStarter } from './run-starter';

describe('RunSession', () => {
  const setUp = async (speedKmh: number) => {
    const clock = new ManualClock();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'run', children: [] }]),
        { provide: MONOTONIC_CLOCK, useValue: clock },
        { provide: EFFORT_SOURCE, useExisting: RunEffort },
        {
          provide: SIMULATED_BAND,
          useFactory: (effort: RunEffort) => new SimulatedBand(clock, effort),
          deps: [RunEffort],
        },
        { provide: RACE_SEED, useValue: () => 42 },
        {
          provide: Motion,
          useValue: {
            connected: () => true,
            ready: async () => 'connected',
            speedKmh: () => speedKmh,
            metres: () => null,
            useStride: async () => undefined,
          },
        },
        RunSession,
      ],
    });
    await TestBed.inject(RunStarter).start({ distanceM: 5000, size: 7, level: 'steady' });
    return { clock, effort: TestBed.inject(RunEffort), session: TestBed.inject(RunSession) };
  };

  it('counts down and runs by itself', async () => {
    const { clock, session } = await setUp(10);
    expect(session.snapshot().countdown).toBe(5);
    clock.pass(5000 + 36_000);
    expect(session.snapshot().distanceM).toBeCloseTo(100, 6);
    expect(session.frame().you.metres).toBeCloseTo(100, 6);
  });

  it('gives the simulated band the effort only while the runner moves', async () => {
    const { clock, effort, session } = await setUp(10);
    expect(effort.effort().speedKmh).toBe(0);
    clock.pass(6000);
    expect(effort.effort().speedKmh).toBe(10);
    session.pause();
    expect(effort.effort().speedKmh).toBe(0);
  });

  it('passes the band’s heart rate to the run', async () => {
    const { clock, session } = await setUp(10);
    void TestBed.inject(BandMonitor).connect();
    clock.pass(10_000);
    expect(session.heartRate()).toMatchObject({ kind: 'live', source: 'simulated' });
  });

  it('releases its timer at the finish', async () => {
    const { clock, session } = await setUp(20);
    expect(clock.running).toBe(1);
    clock.pass(16 * 60_000);
    expect(session.snapshot().state).toBe('finished');
    expect(clock.running).toBe(0);
  });

  it('releases its timer and the plan when the screen closes', async () => {
    const { clock, effort } = await setUp(10);
    clock.pass(6000);
    TestBed.resetTestingModule();
    expect(clock.running).toBe(0);
    expect(effort.effort().speedKmh).toBe(0);
  });

  it('runs the same race again, with the same field', async () => {
    const { clock, session } = await setUp(20);
    const names = () => session.frame().others.map(({ name }) => name);
    const before = names();
    clock.pass(16 * 60_000);
    session.again();
    expect(session.snapshot()).toMatchObject({ state: 'countdown', countdown: 5, distanceM: 0 });
    expect(names()).toEqual(before);
    expect(clock.running).toBe(1);
  });
});
