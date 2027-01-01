/* ds.js: behaviour of the design system's own pages. No dependencies. From the extracting-design-systems skill.
   - theme toggle (kept; ?theme= forces). The skill's "t" shortcut is left out: WCAG 2.1.4
   - mocks in frames follow the theme and are drawn to fit
   - the numbers of an anatomy stand beside the picture, with a line to their part
   - [data-token] cells show the resolved value for the current theme
   - [data-contrast="--fg|--bg"] shows the live WCAG ratio and pass/fail
   - .ds-copy buttons copy a token name or value
   - .ds-motion-demo buttons replay a transition
   - current-page highlighting in the sidebar */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function theme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function apply(next, persist) {
    root.dataset.theme = next;
    if (persist) store('ds-theme', next);
    document.querySelectorAll('.ds-theme-toggle').forEach(function (b) {
      b.setAttribute('aria-pressed', next === 'dark');
    });
    frames();
    refresh();
  }

  function resolve(name, scope) {
    var value = getComputedStyle(scope || root).getPropertyValue(name).trim();
    return value;
  }

  function parseColor(text) {
    var probe = document.createElement('span');
    probe.style.color = text;
    document.body.appendChild(probe);
    var rgb = getComputedStyle(probe).color;
    probe.remove();
    var m = rgb.match(/[\d.]+/g);
    if (!m) return null;
    return { r: +m[0], g: +m[1], b: +m[2], a: m.length > 3 ? +m[3] : 1 };
  }
  function luminance(c) {
    function ch(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
  }
  function composite(fg, bg) {
    return { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 };
  }
  function ratio(fgText, bgText) {
    var fg = parseColor(fgText), bg = parseColor(bgText);
    if (!fg || !bg) return null;
    if (bg.a < 1) bg = composite(bg, { r: 255, g: 255, b: 255, a: 1 });
    fg = composite(fg, bg);
    var l1 = luminance(fg), l2 = luminance(bg);
    var light = Math.max(l1, l2), dark = Math.min(l1, l2);
    return (light + 0.05) / (dark + 0.05);
  }

  function refresh() {
    document.querySelectorAll('[data-token]').forEach(function (el) {
      var scope = el.closest('[data-theme]') || root;
      var value = resolve(el.getAttribute('data-token'), scope);
      if (el.hasAttribute('data-swatch')) { el.style.setProperty('--swatch', value); el.setAttribute('title', value); }
      else el.textContent = value || '(unset)';
    });
    document.querySelectorAll('[data-contrast]').forEach(function (el) {
      var parts = el.getAttribute('data-contrast').split('|');
      var scope = el.closest('[data-theme]') || root;
      var fg = resolve(parts[0], scope), bg = resolve(parts[1], scope);
      var min = parseFloat(el.getAttribute('data-min') || '4.5');
      var r = ratio(fg, bg);
      if (r === null) { el.textContent = 'n/a'; return; }
      el.textContent = r.toFixed(2) + ':1';
      el.setAttribute('data-pass', r >= min ? 'true' : 'false');
      el.setAttribute('title', (r >= min ? 'Passes' : 'Fails') + ' the ' + min + ':1 minimum');
      var pair = el.closest('.ds-pair');
      if (pair) { pair.style.setProperty('--pair-fg', fg); pair.style.setProperty('--pair-bg', bg); }
    });
  }

  /* Mocks in frames -------------------------------------------------------- */
  function frames() {
    document.querySelectorAll('iframe[data-mock]').forEach(function (frame) {
      var scope = frame.closest('[data-theme]');
      var url = frame.getAttribute('data-mock') + '?chrome=0&theme=' + (scope === root ? theme() : scope.dataset.theme);
      if (frame.getAttribute('src') !== url) frame.setAttribute('src', url);
    });
  }
  // Some mocks open with the focus on a control. A picture in a frame must not take it from this page.
  var last = null;
  addEventListener('focusin', function (event) { last = event.target; });
  addEventListener('blur', function () {
    // The frame counts as focused only after this event
    setTimeout(function () {
      if (!document.activeElement || document.activeElement.tagName !== 'IFRAME') return;
      if (last && last.isConnected && last !== document.body) { last.focus({ preventScroll: true }); return; }
      document.body.tabIndex = -1;
      document.body.focus({ preventScroll: true });
      document.body.removeAttribute('tabindex');
    });
  });
  var fit = new ResizeObserver(function (entries) {
    entries.forEach(function (entry) {
      var width = parseFloat(getComputedStyle(entry.target).getPropertyValue('--w'));
      entry.target.style.setProperty('--scale', entry.contentRect.width / width);
    });
  });
  document.querySelectorAll('.ds-frame__view').forEach(function (view) { fit.observe(view); });

  /* Anatomy: the numbers stand beside the picture, never on it, with a line to their part ------------- */
  var SIZE = 24, GAP = 6;
  function beside(figure, parts) {
    var base = figure.getBoundingClientRect();
    var picture = figure.querySelector('.telo').getBoundingClientRect();
    var x0 = picture.left - base.left + figure.scrollLeft - figure.clientLeft, y0 = picture.top - base.top - figure.clientTop;
    var x1 = x0 + picture.width, y1 = y0 + picture.height;
    var taken = [], lines = '';
    figure.querySelectorAll('.ds-callout').forEach(function (number, index) {
      var part = parts(index, picture);
      number.hidden = !part;
      if (!part) return;
      var box = {
        left: Math.min(x1, Math.max(x0, x0 + part.left)), right: Math.min(x1, Math.max(x0, x0 + part.right)),
        top: Math.min(y1, Math.max(y0, y0 + part.top)), bottom: Math.min(y1, Math.max(y0, y0 + part.bottom))
      };
      var middle = [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
      var best = null;
      [
        [x0 - GAP - SIZE, null, [box.left, middle[1]]], [x1 + GAP, null, [box.right, middle[1]]],
        [null, y0 - GAP - SIZE, [middle[0], box.top]], [null, y1 + GAP, [middle[0], box.bottom]]
      ].forEach(function (side) {
        for (var step = 0; step < 24; step++) {
          var shift = (step % 2 ? 1 : -1) * Math.ceil(step / 2) * (SIZE + 3);
          var left = side[0] === null ? side[2][0] - SIZE / 2 + shift : side[0];
          var top = side[1] === null ? side[2][1] - SIZE / 2 + shift : side[1];
          if (left < 1 || top < 1 || left + SIZE > figure.scrollWidth - 1 || top + SIZE > figure.clientHeight - 1) continue;
          if (taken.some(function (at) { return Math.abs(at[0] - left) < SIZE + 2 && Math.abs(at[1] - top) < SIZE + 2; })) continue;
          // The shortest line wins, because it covers least
          var cost = Math.hypot(left + SIZE / 2 - side[2][0], top + SIZE / 2 - side[2][1]);
          if (!best || cost < best.cost) best = { cost: cost, left: left, top: top, end: side[2] };
        }
      });
      if (!best) { number.hidden = true; return; }
      taken.push([best.left, best.top]);
      number.style.left = best.left + 'px';
      number.style.top = best.top + 'px';
      lines += '<line x1="' + (best.left + SIZE / 2) + '" y1="' + (best.top + SIZE / 2) + '" x2="' + best.end[0] + '" y2="' + best.end[1] + '"/><circle cx="' + best.end[0] + '" cy="' + best.end[1] + '" r="3"/>';
    });
    var drawing = figure.querySelector('.ds-leaders');
    if (!drawing) {
      drawing = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      drawing.setAttribute('class', 'ds-leaders');
      drawing.setAttribute('aria-hidden', 'true');
      figure.insertBefore(drawing, figure.querySelector('.ds-callout'));
    }
    drawing.innerHTML = lines;
  }
  function callouts() {
    document.querySelectorAll('.ds-anatomy').forEach(function (anatomy) {
      var items = anatomy.querySelectorAll('.ds-anatomy__list li');
      anatomy.querySelectorAll('.ds-anatomy__figure').forEach(function (figure) {
        if (!figure.offsetParent) return;
        var shot = figure.querySelector('[data-parts]');
        var boxes = shot && JSON.parse(shot.dataset.parts);
        beside(figure, function (index, picture) {
          if (boxes) {
            var at = boxes[index];
            if (at[0] === at[2] || at[1] === at[3]) return null;
            return { left: at[0] / 100 * picture.width, top: at[1] / 100 * picture.height, right: at[2] / 100 * picture.width, bottom: at[3] / 100 * picture.height };
          }
          var part = figure.querySelector(items[index].dataset.part);
          var box = part && part.getBoundingClientRect();
          if (!box || !box.width) return null;
          return { left: box.left - picture.left, top: box.top - picture.top, right: box.right - picture.left, bottom: box.bottom - picture.top };
        });
      });
    });
  }
  /* What scrolls can be reached with the keyboard, and only while it scrolls */
  function scrollers() {
    document.querySelectorAll('.ds-anatomy__figure, .ds-themes > [data-theme], .ds-example__canvas, .ds-table-wrap, .ds-matrix, pre').forEach(function (part) {
      if (part.scrollWidth > part.clientWidth + 1 || part.scrollHeight > part.clientHeight + 1) part.tabIndex = 0;
      else part.removeAttribute('tabindex');
    });
  }
  function measure() { callouts(); scrollers(); }
  addEventListener('resize', measure);
  addEventListener('load', measure);
  // A part that moves in is measured again where it ends
  addEventListener('animationend', measure, true);
  document.addEventListener('toggle', scrollers, true);
  if (document.fonts) document.fonts.ready.then(measure);

  var requested = params.get('theme');
  apply(requested === 'dark' || requested === 'light' ? requested : (read('ds-theme') || theme()), false);

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest('.ds-theme-toggle');
    if (toggle) { apply(theme() === 'dark' ? 'light' : 'dark', true); return; }
    var copy = event.target.closest('.ds-copy');
    if (copy) {
      var text = copy.getAttribute('data-copy') || copy.previousElementSibling && copy.previousElementSibling.textContent || '';
      if (navigator.clipboard) navigator.clipboard.writeText(text.trim());
      var original = copy.textContent; copy.textContent = 'Copied';
      setTimeout(function () { copy.textContent = original; }, 1200);
      return;
    }
    var run = event.target.closest('[data-motion-run]');
    if (run) {
      var demo = run.closest('.ds-motion-demo');
      demo.dataset.run = 'false';
      requestAnimationFrame(function () { requestAnimationFrame(function () { demo.dataset.run = 'true'; }); });
    }
  });

  // On narrow screens collapse nav groups except the one holding the current page.
  if (matchMedia('(max-width: 63.99rem)').matches) {
    document.querySelectorAll('.ds-nav details').forEach(function (d) { d.open = false; });
  }
  var here = location.pathname.split('/').pop();
  document.querySelectorAll('.ds-nav a[href]').forEach(function (a) {
    var target = a.getAttribute('href').split('/').pop().split('#')[0];
    if (target && target === here) {
      a.setAttribute('aria-current', 'page');
      var group = a.closest('details'); if (group) group.open = true;
    }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh); else refresh();
})();
