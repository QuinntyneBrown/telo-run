import { Injectable } from '@angular/core';

/** Whether the next search lists only supported bands, or every nearby device (L2-006). */
@Injectable({ providedIn: 'root' })
export class BandSearch {
  mode: 'supported' | 'all' = 'supported';
}
