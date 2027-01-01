import { inject, Injectable } from '@angular/core';
import { LOCAL_STORE } from '@telo-run/api';
import { runCalories } from '@telo-run/domain';
import { RunRepositoryOnStore } from '@telo-run/infrastructure';

/**
 * A weight added after the first run also works out that run's calories (L2-074). Later runs keep what they
 * were stored with.
 */
@Injectable({ providedIn: 'root' })
export class FirstCalories {
  private readonly store = inject(LOCAL_STORE);

  async fill(kg: number): Promise<void> {
    const runs = new RunRepositoryOnStore(this.store);
    const all = await runs.summaries();
    const [first] = all;
    if (all.length !== 1 || !first || first.kcal != null) return;
    await runs.update({ ...first, kcal: runCalories(await runs.rows(first.id), kg) });
  }
}
