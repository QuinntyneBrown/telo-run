// The rules of L2-107, as functions over files. Each breach names the file, the rule and the reason.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative as nativeRelative } from 'node:path';

/** Which library may import which (docs/detailed-designs/architecture.md). The linter reads the same table. */
export const mayImport = {
  domain: [],
  api: ['domain'],
  components: ['api', 'domain'],
  infrastructure: ['api', 'domain'],
  music: ['api', 'domain'],
  world: ['api', 'domain'],
};

/** Paths are reported with forward slashes on every system, so a check reads the same on Windows. */
const relative = (from, to) => nativeRelative(from, to).replaceAll('\\', '/');
const breach = (file, rule, reason) => ({ file, rule, reason });
export const describeBreaches = (breaches) =>
  breaches.map(({ file, rule, reason }) => `${file}: ${rule}: ${reason}`).join('\n');

export function filesUnder(folder, ending) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(ending))
    .map((entry) => join(entry.parentPath, entry.name));
}

const sources = (root) =>
  filesUnder(root, '.ts').filter((file) => !file.endsWith('.spec.ts') && !file.endsWith('.d.ts'));
const importsOf = (text) =>
  [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g)].map((found) => found[1]);
const withoutComments = (text) =>
  text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');

/** L2-107 AC3: the import table, and a domain without Angular, Three.js or browser interfaces. */
export function importBreaches(projects) {
  const found = [];
  for (const [library, allowed] of Object.entries(mayImport)) {
    for (const file of sources(join(projects, library))) {
      const text = withoutComments(readFileSync(file, 'utf8'));
      const name = relative(projects, file);
      for (const path of importsOf(text)) {
        const other = /^@telo-run\/([^/]+)/.exec(path)?.[1];
        if (other && !allowed.includes(other))
          found.push(breach(name, 'allowed imports', `${library} may not import ${path}`));
        if (library === 'domain' && !path.startsWith('.'))
          found.push(breach(name, 'pure domain', `domain imports nothing, but names ${path}`));
      }
      const browser =
        /\b(window|document|navigator|performance|localStorage|indexedDB|setTimeout|setInterval)\b\s*[.(]|\bMath\.random\b|\bDate\.now\b/.exec(
          text,
        );
      if (library === 'domain' && browser)
        found.push(
          breach(name, 'pure domain', `domain names the browser or chance: ${browser[0]}`),
        );
    }
  }
  return found;
}

/** L2-107 AC4: Web Bluetooth only inside the real device implementations. */
export function bluetoothBreaches(projects) {
  return sources(projects)
    .filter((file) => !relative(projects, file).startsWith('infrastructure/src/bluetooth/'))
    .filter((file) =>
      /navigator\s*(\?\.|\.)\s*bluetooth|['"]bluetooth['"]|\bBluetooth(Device|RemoteGATT\w*|Characteristic\w*|LowEnergy\w*)\b/.test(
        withoutComments(readFileSync(file, 'utf8')),
      ),
    )
    .map((file) =>
      breach(
        relative(projects, file),
        'Web Bluetooth',
        'only infrastructure/src/bluetooth/ may use navigator.bluetooth and its types',
      ),
    );
}

const bem =
  /^([a-z][a-z0-9]*(?:-[a-z0-9]+)*)(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?$/;

/** The classes of the design system, which the app uses as they are. */
const shared = new Set(
  [
    ...readFileSync(
      new URL('../../../docs/design-system/assets/components.css', import.meta.url),
      'utf8',
    )
      .replace(/\/\*.*?\*\//gs, '')
      .matchAll(/\.([a-z][\w-]*)/g),
  ].map((match) => match[1]),
);

/** L2-107 AC2: a folder and three files for each component, BEM names of its own block or the design system, and tokens for values. */
export function componentBreaches(projects) {
  const found = [];
  for (const file of sources(projects)) {
    const text = readFileSync(file, 'utf8');
    if (!/@Component\(/.test(text)) continue;
    const name = relative(projects, file);
    const block = basename(file, '.ts');
    if (basename(dirname(file)) !== block && block !== 'app')
      found.push(breach(name, 'component folder', `expected a folder of its own named ${block}`));
    for (const ending of ['.html', '.scss'])
      if (!existsSync(file.replace(/\.ts$/, ending)))
        found.push(breach(name, 'component files', `${block}${ending} is missing`));
    const template = file.replace(/\.ts$/, '.html');
    if (existsSync(template)) {
      const html = readFileSync(template, 'utf8');
      const names = [
        ...[...html.matchAll(/\sclass="([^"{]*)"/g)].flatMap((match) => match[1].split(/\s+/)),
        ...[...html.matchAll(/\[class\.([\w-]+)\]/g)].map((match) => match[1]),
      ].filter(Boolean);
      for (const used of names)
        if (bem.exec(used)?.[1] !== block && !shared.has(used))
          found.push(
            breach(
              name.replace(/\.ts$/, '.html'),
              'BEM names',
              `.${used} is not in block ${block}`,
            ),
          );
    }
    const style = file.replace(/\.ts$/, '.scss');
    if (existsSync(style)) {
      const css = withoutComments(readFileSync(style, 'utf8')).replace(
        /@(media|container)[^{]*\{/g,
        '{',
      );
      for (const [value] of css.matchAll(
        /#[0-9a-f]{3,8}\b(?=[^{]*;)|\b(?:rgba?|hsla?|oklch)\(|-?\b\d*\.?\d+(?:px|rem|em|pt)\b/gi,
      ))
        found.push(
          breach(
            name.replace(/\.ts$/, '.scss'),
            'design tokens',
            `fixed value ${value}; use a token`,
          ),
        );
    }
  }
  return found;
}

/** L2-107 AC5: each record the designs list, whose slice is built, exists with its four parts. */
export function decisionBreaches(folder, needed) {
  const files = existsSync(folder) ? readdirSync(folder) : [];
  return needed.flatMap((slug) => {
    const file = files.find((name) => new RegExp(`^\\d{4}-${slug}\\.md$`).test(name));
    if (!file)
      return [breach(`docs/adr/NNNN-${slug}.md`, 'decision records', 'the record is missing')];
    const text = readFileSync(join(folder, file), 'utf8');
    return ['**Status:**', '## Context', '## Decision', '## Consequences']
      .filter((part) => !text.includes(part))
      .map((part) => breach(`docs/adr/${file}`, 'decision records', `"${part}" is missing`));
  });
}

/** L2-108 AC2: what the README answers. */
export function readmeBreaches(text) {
  const answers = {
    'what Telo Run is': /treadmill run at home into a race/,
    'how to start it': /npm start/,
    'how to test it': /npm test/,
    'how to build it': /npm run build/,
    'how to use the simulated band': /simulated band/i,
    'which browsers connect to the band': /Chrome or Edge/,
    'that no treadmill is connected': /does not connect to a treadmill/,
    'the licences': /MIT License/,
  };
  return Object.entries(answers)
    .filter(([, pattern]) => !pattern.test(text))
    .map(([answer]) => breach('README.md', 'README', `it does not say ${answer}`));
}
