/* mock.js: the little that a still page cannot do alone. No framework, no build step, no network.
   - Theme: ?theme=light|dark, the mock bar, the theme choice in Settings, or the device's own. It is kept from page to page.
   - ?chrome=0 hides the mock bar.
   - data-go on a control opens another mock. data-escape on <body> is where Escape leads.
   - Dialogs keep the focus inside, and closing one gives the focus back to the control that opened it.
   - Switches turn on and off, charts fit their width, and a moving camera holds still for reduced motion.
   Without JavaScript every mock still shows its state, and every link works. */
(function () {
  'use strict';
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  function keep(name, value) {
    try {
      if (value === undefined) return sessionStorage.getItem(name);
      if (value === null) sessionStorage.removeItem(name);
      else sessionStorage.setItem(name, value);
    } catch (e) {
      /* Storage is blocked: nothing is kept between pages */
    }
    return null;
  }

  /* Theme ------------------------------------------------------------------ */
  function setTheme(theme) {
    root.dataset.theme = theme;
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.textContent = theme === 'dark' ? 'Show by day' : 'Show at night';
    });
    document.querySelectorAll('[data-theme-choice]').forEach(function (radio) {
      radio.checked = radio.value === (theme === 'dark' ? 'night' : 'same');
    });
  }
  var asked = params.get('theme') || keep('mock-theme');
  var device = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  setTheme(asked === 'dark' || asked === 'light' ? asked : device);
  function chooseTheme(theme) {
    keep('mock-theme', theme);
    setTheme(theme);
  }

  if (params.get('chrome') === '0') root.dataset.chrome = 'off';

  /* From mock to mock ------------------------------------------------------ */
  function nameOf(element) {
    return (element.getAttribute('aria-label') || element.textContent).replace(/[\d.,:−—-]+/g, '#').replace(/\s+/g, ' ').trim();
  }
  function address(target) {
    var url = new URL(target, location.href);
    if (params.has('theme')) url.searchParams.set('theme', root.dataset.theme);
    if (params.has('chrome')) url.searchParams.set('chrome', params.get('chrome'));
    return url;
  }
  function folderOf(path) {
    return path.slice(0, path.lastIndexOf('/'));
  }
  function go(target, opener) {
    var url = address(target);
    var came = JSON.parse(keep('mock-opener') || 'null');
    if (opener) keep('mock-opener', JSON.stringify({ name: nameOf(opener), opened: url.pathname, from: location.pathname }));
    else if (came && came.opened === location.pathname && folderOf(came.from) === folderOf(url.pathname) && /\/(default|miles)\.html$/.test(url.pathname)) {
      // Closing leads to the screen's plain state. You came from another one, so go back there.
      url.pathname = came.from;
    }
    location.href = url.href;
  }

  document.addEventListener('click', function (event) {
    var control = event.target.closest('a[href], button, input');
    if (!control) return;
    if (control.matches('[data-theme-toggle]')) chooseTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    else if (control.matches('[role="switch"]')) turn(control);
    else if (control.matches('[data-go]') && control.getAttribute('aria-disabled') !== 'true') go(control.dataset.go, inside(control) ? null : control);
    else if (control.matches('a[href]') && !/^(#|https?:)/.test(control.getAttribute('href')) && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      go(control.getAttribute('href'));
    }
  });
  document.addEventListener('change', function (event) {
    if (event.target.matches('[data-theme-choice]')) {
      chooseTheme(event.target.value === 'night' ? 'dark' : event.target.value === 'same' ? device : 'light');
      event.target.checked = true;
    }
  });
  function turn(control) {
    var on = control.getAttribute('aria-checked') !== 'true';
    control.setAttribute('aria-checked', String(on));
    var word = control.querySelector('.toggle__track');
    if (word) word.textContent = on ? 'On' : 'Off';
  }

  /* Dialogs, panels and the focus ------------------------------------------ */
  var dialog = document.querySelector('.dialog');
  function inside(element) {
    return !!element.closest('.dialog, .sheet, .ask, .toasts');
  }
  var start = document.querySelector('[autofocus]');
  if (start && document.activeElement !== start) start.focus({ preventScroll: true });

  var opener = keep('mock-opener');
  if (opener) {
    opener = JSON.parse(opener);
    if (location.pathname !== opener.opened) {
      keep('mock-opener', null);
      var back = Array.from(document.querySelectorAll('.telo button, .telo a, .telo input')).find(function (element) {
        return !inside(element) && nameOf(element) === opener.name;
      });
      if (back && !start) back.focus({ preventScroll: true });
    }
  }

  document.addEventListener('keydown', function (event) {
    if (event.target.closest && event.target.closest('.mock-bar')) return;
    if (event.key === 'Escape' && document.body.dataset.escape) go(document.body.dataset.escape);
    if (event.key !== 'Tab' || !dialog) return;
    var stops = Array.from(dialog.querySelectorAll('button:not([disabled]), input, a[href], select, [tabindex="0"]')).filter(function (element) {
      return element.type !== 'radio' || element.checked;
    });
    if (!stops.length) return event.preventDefault();
    var first = stops[0];
    var last = stops[stops.length - 1];
    var at = document.activeElement;
    if (event.shiftKey && (at === first || at === dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && at === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* Reduced motion: the camera stays behind you ------------------------------ */
  var scene = document.querySelector('[data-still-class]');
  if (scene && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    scene.className = scene.dataset.stillClass;
    scene.setAttribute('aria-label', scene.dataset.stillLabel);
    scene.querySelectorAll('.ghostname').forEach(function (name) {
      name.remove();
    });
  }

  /* Charts are drawn to their width, so their letters never shrink ------------ */
  var LANE = 150;
  var BETWEEN = 58;
  function escapeText(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }
  function drawChart(plot, chart, width, chosen) {
    var left = width < 500 ? 48 : 62;
    var right = width < 500 ? 88 : 108;
    var step = (width - left - right) / chart.labels.length;
    var half = Math.min(11, step * 0.36);
    var lane = chart.bare ? 300 : LANE;
    var height = chart.lanes.length * lane + (chart.lanes.length - 1) * BETWEEN + 66;
    var last = chart.labels.length - 1;
    function x(index) {
      return left + step * (index + 0.5);
    }
    function y(item, row, value) {
      var low = Math.min.apply(null, item.ticks);
      var share = (value - low) / (Math.max.apply(null, item.ticks) - low);
      return 30 + row * (lane + BETWEEN) + (item.flip ? share : 1 - share) * lane;
    }
    var svg = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="group" aria-label="' + escapeText(chart.title + '. ' + chart.says) + '">';
    chart.lanes.forEach(function (item, row) {
      var colour = 'var(--chart-' + item.color + ')';
      var foot = 30 + row * (lane + BETWEEN) + lane;
      var points = item.data.map(function (value, index) {
        return value === null ? null : [x(index), y(item, row, value)];
      });
      svg += '<g>';
      if (!chart.bare) {
        svg += '<text x="0" y="' + (14 + row * (lane + BETWEEN)) + '" style="fill: var(--fg); font-weight: 650">' + escapeText(item.name);
        svg += '<tspan style="fill: var(--muted); font-weight: 450">, ' + escapeText(item.axis) + '</tspan></text>';
      }
      item.ticks.forEach(function (tick, index) {
        var at = y(item, row, tick);
        svg += '<g><path d="M' + left + ' ' + at + 'H' + (width - right) + '" stroke="var(--line)"></path>';
        svg += '<text x="' + (left - 10) + '" y="' + (at + 5) + '" text-anchor="end">' + escapeText(item.tickText[index]) + '</text></g>';
      });
      if (item.goal) {
        var goal = y(item, row, item.goal.value);
        svg += '<g><path d="M' + left + ' ' + goal + 'H' + (width - right) + '" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="6 4"></path>';
        svg += '<text x="' + (width - right + 8) + '" y="' + (goal + 5) + '">' + escapeText(item.goal.label) + '</text></g>';
      }
      if (item.kind === 'bars') {
        points.forEach(function (point, index) {
          if (!point) return;
          svg += '<path d="M' + (point[0] - half) + ' ' + foot + 'V' + (point[1] + 4) + 'q0-4 4-4h' + (half * 2 - 8) + 'q4 0 4 4V' + foot + 'z" fill="' + colour;
          svg += '" opacity="' + (chosen === null || chosen === index ? 1 : 0.45) + '"></path>';
        });
      } else {
        var line = '';
        points.forEach(function (point, index) {
          if (point) line += (index && points[index - 1] ? 'L' : 'M') + point[0] + ' ' + point[1];
        });
        svg += '<path d="' + line + '" fill="none" stroke="' + colour + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></path>';
        points.forEach(function (point, index) {
          if (!point || (index !== last && index !== chosen)) return;
          svg += '<circle cx="' + point[0] + '" cy="' + point[1] + '" r="7" fill="' + colour + '" stroke="var(--surface)" stroke-width="2"></circle>';
        });
      }
      if (points[last]) svg += '<text class="chart__end" x="' + (x(last) + 13) + '" y="' + (points[last][1] + 5) + '">' + escapeText(item.text[last]) + '</text>';
      svg += '</g>';
    });
    chart.labels.forEach(function (label, index) {
      if (index % (width < 420 ? 4 : 3) === 0) svg += '<text x="' + x(index) + '" y="' + (height - 8) + '" text-anchor="middle">' + escapeText(label) + '</text>';
    });
    chart.labels.forEach(function (label, index) {
      var says = chart.lanes.map(function (item) {
        return item.name + ' ' + item.text[index];
      });
      svg += '<rect class="chart__hit" tabindex="0" role="img" aria-label="' + escapeText('Week of ' + label + ': ' + says.join(', ')) + '" x="' + (x(index) - step / 2);
      svg += '" y="20" width="' + step + '" height="' + (height - 50) + '"></rect>';
    });
    svg += '</svg>';
    plot.innerHTML = svg;
    return x;
  }
  document.querySelectorAll('[data-chart]').forEach(function (plot) {
    var chart = JSON.parse(plot.dataset.chart);
    var width = 0;
    var x;
    function fit() {
      var now = Math.max(260, plot.clientWidth);
      if (!plot.clientWidth || now === width) return;
      width = now;
      x = drawChart(plot, chart, width, null);
    }
    fit();
    new ResizeObserver(fit).observe(plot);
    function show(index) {
      var tip = plot.querySelector('.chart__tip');
      if (tip) tip.remove();
      if (index === null) return;
      tip = document.createElement('div');
      tip.className = 'chart__tip num';
      tip.style.left = 'clamp(110px, ' + (x(index) / width) * 100 + '%, calc(100% - 110px))';
      tip.style.top = '30px';
      var values = chart.lanes.map(function (item) {
        return item.text[index];
      });
      tip.textContent = chart.labels[index] + ': ' + values.join(' · ');
      plot.append(tip);
    }
    function weekOf(event) {
      var weeks = Array.from(plot.querySelectorAll('.chart__hit'));
      return weeks.indexOf(event.target);
    }
    plot.addEventListener('focusin', function (event) {
      show(weekOf(event));
    });
    plot.addEventListener('mouseover', function (event) {
      if (weekOf(event) >= 0) show(weekOf(event));
    });
    plot.addEventListener('focusout', function () {
      show(null);
    });
    plot.addEventListener('mouseleave', function () {
      show(null);
    });
  });
})();
