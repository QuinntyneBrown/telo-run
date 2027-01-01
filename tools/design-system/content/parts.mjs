// What the content is written with.
export const escape = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The examples to cut out of the mocks, in order. */
export const requests = [];

/**
 * A part of a mock, as it is there.
 * @param {string} mock For example "pages/home/default"
 * @param {string} selector The first element that matches
 * @param edit What to change:
 *   set: attributes, on: the part inside that gets them, all: every such part, text: another label, keep: only so many children,
 *   drop: parts to leave out, swap: other contents by selector, each: other words for the parts in order,
 *   into: what to add at the end of a part, copy: further parts like one, with these words
 */
export function from(mock, selector, edit) {
  requests.push({ mock, selector, edit });
  return `⟦${requests.length - 1}⟧`;
}
/** The same part in a state that only a pointer or a keyboard brings. */
export const state = (mock, selector, name, edit = {}) =>
  from(mock, selector, { ...edit, set: { ...edit.set, 'data-state': name } });

/** A bad example for which a part is covered. where: the style that places the cover. */
export const over = (under, html, where) => `<div class="ds-over">${under}<div class="ds-over__top" style="${where}">${html}</div></div>`;

const sizes = { phone: [360, 800, 3], tablet: [768, 1024, 4], laptop: [1280, 800, 5], sideways: [667, 375, 6], tv: [1920, 1080, 6] };

/** A whole mock in a window of a fixed size. It follows the theme and cannot be used here, only opened. */
export function frame(mock, size, caption) {
  const [width, height, span] = sizes[size];
  const title = `${caption ?? mock} at ${width} × ${height}`;
  return `<figure class="ds-frame" style="--w: ${width}; --h: ${height}; --span: ${span}"><div class="ds-frame__view"><iframe data-mock="../../mocks/${mock}.html" title="${escape(title)}" loading="lazy" tabindex="-1" inert></iframe></div><figcaption>${caption ? `${caption}. ` : ''}${width} × ${height}. <a href="../../mocks/${mock}.html">Open<span class="sr"> ${mock}</span></a></figcaption></figure>`;
}
export const frames = (...items) => `      <div class="ds-frames">${items.join('\n        ')}</div>`;
/** One mock on a phone, a tablet and a laptop. */
export const sizesOf = (mock) => frames(frame(mock, 'phone'), frame(mock, 'tablet'), frame(mock, 'laptop'));
/** The windows onto a part of a mock, in order. */
export const shots = [];
/**
 * A part of a mock in its place, as a window onto the whole mock. For parts whose size follows the screen.
 * @param {string} selector What the window shows, with 16 px around it
 * @param {keyof typeof sizes} size The screen it is measured on
 */
export function shot(mock, selector, size = 'laptop') {
  const [width, height] = sizes[size];
  from(mock, selector);
  shots.push({ mock, selector, width, height, code: requests.length - 1 });
  return `⟦shot ${shots.length - 1}⟧`;
}
/** The same window as it is on a phone. */
export const onPhone = (figure) => {
  const { mock, selector } = shots[figure.match(/⟦shot (\d+)⟧/)[1]];
  return shot(mock, selector, 'phone');
};
/** Small parts of a run need the run's own sizes around them. */
export const run = (html) => `<div class="run ds-run">${html}</div>`;
/** A part that takes the width it gets. */
export const page = (html) => `<div class="ds-fill">${html}</div>`;
/** Marks a section that does not apply, with the reason. */
export const na = (reason) => ({ na: reason });
