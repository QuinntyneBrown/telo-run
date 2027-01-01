import type { EnvironmentProviders, Provider } from '@angular/core';

/** The published app has no test hooks. The `e2e` build replaces this file with provide-test-hooks.e2e.ts. */
export function provideTestHooks(): (Provider | EnvironmentProviders)[] {
  return [];
}
