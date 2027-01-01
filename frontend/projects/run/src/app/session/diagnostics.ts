import { Injectable } from '@angular/core';
import { DiagnosticRecording } from '@telo-run/domain';

/** The app's one recording of band frames. It is off until the runner turns it on, and stays in memory. */
@Injectable({ providedIn: 'root' })
export class Diagnostics extends DiagnosticRecording {}
