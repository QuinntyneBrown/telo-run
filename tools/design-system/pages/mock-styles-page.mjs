/** What a mock is drawn with. */
export class MockStylesPage {
  constructor(page) {
    this.page = page;
  }

  async open(path, theme = 'light') {
    await this.page.goto(`/docs/mocks/${path}.html?theme=${theme}&chrome=0`);
    await this.page.evaluate(() => document.fonts.ready);
  }

  /** Every style sheet of the page with those it imports, as paths inside docs/. */
  sheets() {
    return this.page.evaluate(() => {
      const found = [];
      const visit = (sheet) => {
        found.push(new URL(sheet.href).pathname.replace('/docs/', ''));
        for (const rule of sheet.cssRules) if (rule instanceof CSSImportRule) visit(rule.styleSheet);
      };
      for (const sheet of document.styleSheets) if (sheet.href) visit(sheet);
      return found;
    });
  }

  fonts() {
    return this.page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .map((entry) => new URL(entry.name).pathname.replace('/docs/', ''))
        .filter((path) => path.endsWith('.woff2')),
    );
  }

  /** The contrast between two tokens as the browser draws them. */
  contrast(fg, bg) {
    return this.page.evaluate(
      ([fg, bg]) => {
        const light = (token) => {
          const probe = document.body.appendChild(document.createElement('i'));
          probe.style.color = `var(${token})`;
          const [r, g, b] = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number);
          probe.remove();
          const part = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
          return 0.2126 * part(r) + 0.7152 * part(g) + 0.0722 * part(b) + 0.05;
        };
        const [a, b] = [light(fg), light(bg)];
        return Math.max(a, b) / Math.min(a, b);
      },
      [fg, bg],
    );
  }
}
