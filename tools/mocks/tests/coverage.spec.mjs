import { expect, mocks, manifest, readDoc, test } from './fixtures.mjs';

const designScreens = {
  Home: 'run',
  'Race setup': 'setup',
  Run: 'race',
  Results: 'results',
  Progress: 'progress',
  'Runs and bests': 'runs',
  Weight: 'weight',
  Music: 'music',
  Band: 'band',
  Settings: 'settings',
  'Safety and help': 'help',
  Privacy: 'privacy',
  Problems: 'problem',
};

test('every state of the approved design has exactly one mock', async () => {
  const text = await readDoc('design-rounds/approved/states.md');
  const approved = text
    .split(/^## /m)
    .slice(1)
    .flatMap((section) => {
      const screen =
        designScreens[
          section
            .split('\n')[0]
            .replace(/\s*\(.*$/, '')
            .trim()
        ];
      return screen
        ? [...section.matchAll(/^.*`.*$/gm)].flatMap((line) =>
            [...line[0].matchAll(/`([^`]+)`/g)].map((name) => `${screen}/${name[1]}`),
          )
        : [];
    });
  expect(new Set(approved).size).toBe(407);
  expect(mocks.map((mock) => mock.design).sort()).toEqual([...new Set(approved)].sort());
});

test('every requirement that a mock names exists', async () => {
  const requirements = new Set(
    [...(await readDoc('specs/L2.md')).matchAll(/^#+ (L2-\d{3})/gm)].map((heading) => heading[1]),
  );
  const unknown = manifest.screens.flatMap((screen) =>
    screen.requirements.filter((id) => !requirements.has(id)).map((id) => `${screen.id} ${id}`),
  );
  expect(unknown).toEqual([]);
});

test('every state left out has a reason', () => {
  const empty = manifest.screens.flatMap((screen) =>
    Object.entries(screen.not_applicable)
      .filter(([state, reason]) => reason.length < 20 || screen.states.includes(state))
      .map(([state]) => `${screen.id} ${state}`),
  );
  expect(empty).toEqual([]);
});

test('the gallery opens every mock', async ({ gallery }) => {
  await gallery.open();
  const states = new Set(await gallery.states());
  expect(mocks.map((mock) => mock.path).filter((path) => !states.has(path))).toEqual([]);
});
