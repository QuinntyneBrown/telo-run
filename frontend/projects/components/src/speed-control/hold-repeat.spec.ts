// Acceptance Test
// Traces to: L2-010, L2-088
// Description: a press counts once, a hold repeats 5 times a second, and nothing keeps running afterwards
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MONOTONIC_CLOCK, type MonotonicClock } from '@telo-run/api';
import { HoldRepeat } from './hold-repeat';

// A host for the directive, which lives only in this test.
@Component({
  selector: 'tr-hold-host',
  imports: [HoldRepeat],
  // eslint-disable-next-line @angular-eslint/component-max-inline-declarations
  template: '<button (trHoldRepeat)="steps = steps + 1">+</button>',
})
class Host {
  steps = 0;
}

describe('HoldRepeat', () => {
  const ticks = new Set<() => void>();
  const clock: MonotonicClock = {
    now: () => 0,
    every: (ms, tick) => {
      expect(ms).toBe(200);
      ticks.add(tick);
      return () => ticks.delete(tick);
    },
  };
  const setUp = () => {
    ticks.clear();
    TestBed.configureTestingModule({ providers: [{ provide: MONOTONIC_CLOCK, useValue: clock }] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    const send = (type: string, init: PointerEventInit = {}) =>
      button.dispatchEvent(new PointerEvent(type, { button: 0, ...init }));
    return { fixture, button, send, host: fixture.componentInstance };
  };

  it('counts a mouse or touch press once', () => {
    const { send, host } = setUp();
    send('pointerdown');
    send('pointerup');
    send('click', { detail: 1 });
    expect(host.steps).toBe(1);
  });

  it('counts a press of a key once', () => {
    const { send, host } = setUp();
    send('click', { detail: 0 });
    expect(host.steps).toBe(1);
  });

  it('ignores the other mouse buttons', () => {
    const { send, host } = setUp();
    send('pointerdown', { button: 2 });
    expect(host.steps).toBe(0);
  });

  for (const end of ['pointerup', 'pointercancel', 'pointerleave'])
    it(`repeats until ${end}`, () => {
      const { send, host } = setUp();
      send('pointerdown');
      ticks.forEach((tick) => tick());
      ticks.forEach((tick) => tick());
      expect(host.steps).toBe(3);
      send(end);
      expect(ticks.size).toBe(0);
    });

  it('stops when the button leaves the screen', () => {
    const { send, fixture } = setUp();
    send('pointerdown');
    expect(ticks.size).toBe(1);
    fixture.destroy();
    expect(ticks.size).toBe(0);
  });
});
