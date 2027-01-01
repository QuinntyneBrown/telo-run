// Reads the tokens and the rules of the design system's two style sheets.
const withoutComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

export const colourTokens = /^--(palette|color)-/;

/** Every token of :root in order, each with the comment beside it. */
export function readTokens(css) {
  const found = new Map();
  for (const block of css.matchAll(/^(?::root|:root,\n\[data-theme='light'\]) \{\n([\s\S]*?)^\}/gm))
    for (const line of block[1].matchAll(/^ {2}(--[\w-]+): ([^;]+);(?: \/\* (.*?) \*\/)?/gm))
      if (!found.has(line[1])) found.set(line[1], { name: line[1], value: line[2], note: line[3] ?? '' });
  return [...found.values()];
}

/** Every rule after the browser reset, with the classes it names and the media query it stands in. */
export function readRules(css) {
  const rules = [];
  const text = withoutComments(css.slice(css.indexOf('/* Base')));
  const take = (body, media) => {
    for (const [, selector, declarations] of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const name = selector.trim();
      const inside = declarations.trim().split('\n').map((line) => line.trim());
      const lines = `${name.replace(/\s*\n\s*/g, '\n')} {\n${inside.map((line) => `  ${line}`).join('\n')}\n}`;
      rules.push({
        selector: name,
        classes: [...new Set([...name.matchAll(/\.([a-z][\w-]*)/gi)].map((match) => match[1]))],
        text: declarations,
        print: media ? `${media} {\n${lines.replace(/^/gm, '  ')}\n}` : lines,
      });
    }
  };
  let at = 0;
  while (at < text.length) {
    const open = text.indexOf('{', at);
    if (open < 0) break;
    const head = text.slice(at, open).trim();
    let depth = 1;
    let end = open + 1;
    for (; depth; end++) depth += text[end] === '{' ? 1 : text[end] === '}' ? -1 : 0;
    if (head.startsWith('@media')) take(text.slice(open + 1, end - 1), head.replace(/\s+/g, ' '));
    else if (!head.startsWith('@')) take(text.slice(at, end), '');
    at = end;
  }
  return rules;
}

export const rulesFor = (rules, blocks) =>
  rules.filter((rule) => rule.classes.some((name) => blocks.some((block) => block.test(name))));
