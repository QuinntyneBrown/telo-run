import { Injectable } from '@angular/core';

/** Whether the next search lists only supported bands, or every nearby device (L2-006). */
@Injectable({ providedIn: 'root' })
export class BandSearch {
  mode: 'supported' | 'all' = 'supported';
  /** Set to connect a remembered band, and left empty to ask the chooser. */
  remembered = '';
  /** The band last chosen, so that it can be remembered once it answers. */
  chosen: { id: string; name: string } | null = null;
}
