/** docs/mocks/index.html, where every mock starts. */
export class GalleryPage {
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/docs/mocks/index.html');
  }

  /** The states in the gallery, as "pages/home/default". */
  async states() {
    const addresses = await this.page
      .locator('a[href$=".html"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    return addresses.map((address) =>
      decodeURIComponent(address)
        .replace(/^\.\//, '')
        .replace(/\.html$/, ''),
    );
  }
}
