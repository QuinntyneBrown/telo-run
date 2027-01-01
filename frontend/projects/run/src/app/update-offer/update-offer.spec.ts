// Acceptance Test
// Traces to: L2-097
// Description: a downloaded update is offered with one action, and applied only when chosen
import { TestBed } from '@angular/core/testing';
import { SwUpdate } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { PAGE_RELOAD, UpdateOffer } from './update-offer';

it('offers a ready update and applies it on one press', async () => {
  const versions = new Subject<{ type: string }>();
  const done: string[] = [];
  TestBed.configureTestingModule({
    providers: [
      {
        provide: SwUpdate,
        useValue: {
          versionUpdates: versions,
          activateUpdate: async () => void done.push('activated'),
        },
      },
      { provide: PAGE_RELOAD, useValue: () => done.push('reloaded') },
    ],
  });
  const fixture = TestBed.createComponent(UpdateOffer);
  await fixture.whenStable();
  const host = fixture.nativeElement as HTMLElement;
  versions.next({ type: 'VERSION_DETECTED' });
  versions.next({ type: 'VERSION_INSTALLATION_FAILED' });
  await fixture.whenStable();
  expect(host.querySelector('button')).toBeNull();
  versions.next({ type: 'VERSION_READY' });
  await fixture.whenStable();
  expect(done).toEqual([]);
  host.querySelector('button')!.click();
  await fixture.whenStable();
  expect(done).toEqual(['activated', 'reloaded']);
});
