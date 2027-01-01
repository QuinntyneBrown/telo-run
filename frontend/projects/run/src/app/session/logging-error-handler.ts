import { ErrorHandler, inject, Injectable, Injector } from '@angular/core';
import { LOCAL_STORE } from '@telo-run/api';
import { ErrorLog } from '@telo-run/infrastructure';

/** Every failure of the app also goes to the log on the device, by its kind only (L2-091). */
@Injectable()
export class LoggingErrorHandler extends ErrorHandler {
  // Asked for at the moment of a failure, because the store opens as the app starts.
  private readonly injector = inject(Injector);
  private log: ErrorLog | null = null;

  override handleError(error: unknown): void {
    super.handleError(error);
    try {
      this.log ??= new ErrorLog(this.injector.get(LOCAL_STORE));
      void this.log.failure('app', error);
    } catch {
      // A failure before the store is open is only shown in the console.
    }
  }
}
