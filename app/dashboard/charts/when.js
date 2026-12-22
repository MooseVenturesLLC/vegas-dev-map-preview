/* Dashboard chart part "when": expected finish by year.
 *
 * One column per year from the earliest to the latest finish year on the whole list (d.all), so the time axis stays
 * true when a category is chosen; a year with none keeps its empty slot. Column height is the year's disclosed cost,
 * stacked by category in the page's order; the number of projects sits above each column, the cost figure too where
 * it fits. "To be decided" (no year) stands apart at the right, muted, drawn on the same scale.
 * An undisclosed cost is never zero: it adds no height and stays out of every sum; those projects still count.
 * Hover or focus on a column shows the screen's hover card (what, its figure, its share, then the detail). A click (or
 * Enter) on a column lists that year's projects in the table at the foot (d.filter, when the screen offers it; else it
 * pins that year in the strip). The strip under the chart names the chosen year's three largest as project links,
 * with one quiet way to see them all in the table; the year filtering the table is marked on its column.
 *
 *   VDMCharts.when.draw(el, d)   (see app/briefs/dashboard-charts.md for d)
 */
(function () {
  'use strict';
  window.VDMCharts = window.VDMCharts || {};

  var TBD = 'tbd';
  var FALL = { nonTourism: '#1c40b4', tourism: '#5ba727', transportation: '#5de2ef' };
  function cvar(c) { return 'var(--c-' + c + (FALL[c] ? ', ' + FALL[c] : '') + ')'; }

  function niceStep(raw) { var p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
  function byCost(a, b) { return (b.cost === null ? -1 : b.cost) - (a.cost === null ? -1 : a.cost) || a.name.localeCompare(b.name); }
  function short(n) { var s = String(n); return '\u2019' + s.slice(-2); }
  function nm(d, t) { return d.fmt.name ? d.fmt.name(t) : d.fmt.esc(t); }
  function pct(a, b) { if (!b || !a) return '0%'; var p = a / b * 100; return p < 1 ? 'under 1%' : Math.round(p) + '%'; }

  function groups(d) {
    var all = d.all || d.projects, P = d.projects, ys = [];
    all.forEach(function (p) { if (p.done && p.done.year) ys.push(p.done.year); });
    var out = [];
    if (ys.length) {
      var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      for (var y = y0; y <= y1; y++) out.push({ key: String(y), label: String(y), year: y, list: [] });
    }
    var tbd = { key: TBD, label: 'To be decided', year: null, list: [], tbd: true };
    P.forEach(function (p) {
      var y = p.done && p.done.year;
      if (!y) { tbd.list.push(p); return; }
      for (var i = 0; i < out.length; i++) if (out[i].year === y) { out[i].list.push(p); return; }
    });
    out.push(tbd);
    out.forEach(function (g) {
      g.n = g.list.length; g.cost = 0; g.costN = 0; g.by = {};
      d.cats.forEach(function (c) { g.by[c] = { n: 0, cost: 0 }; });
      g.list.forEach(function (p) {
        var b = g.by[p.category]; if (b) b.n++;
        if (p.cost !== null && p.cost !== undefined) { g.cost += p.cost; g.costN++; if (b) b.cost += p.cost; }
      });
      g.top = g.list.slice().sort(byCost).slice(0, 3);
    });
    return out;
  }

  function takeText(d, G) {
    var f = d.fmt, P = d.projects, dated = G.filter(function (g) { return !g.tbd && g.n; }), tbd = G[G.length - 1];
    var m = function (n) { return '<span class="vc-when-m">' + f.money1(n) + '</span>'; };
    if (!P.length) return 'No project in this choice.';
    if (!dated.length) return 'None of these ' + f.plural(P.length, 'project') + ' gives a finish year yet.';
    var byN = dated.slice().sort(function (a, b) { return b.n - a.n || a.year - b.year; })[0];
    var costedY = dated.filter(function (g) { return g.cost > 0; });
    if (!costedY.length) return byN.label + ' has the most projects due, ' + f.int(byN.n) + '; none discloses a cost.';
    var byM = costedY.slice().sort(function (a, b) { return b.cost - a.cost || a.year - b.year; })[0];
    if (byM === byN) return byM.label + ' is the busiest year: ' + f.plural(byM.n, 'project') + ', ' + m(byM.cost) + ' disclosed.';
    return byM.label + ' holds the most cost, ' + m(byM.cost) + '; ' + byN.label + ' the most projects, ' + f.int(byN.n) + '.';
  }

  function aria(d, g) {
    var f = d.fmt;
    if (!g.n) return g.label + ': no projects expected to finish. ';
    return g.label + ': ' + f.plural(g.n, 'project') + ', ' + (g.costN ? f.money1(g.cost) + ' disclosed by ' + f.int(g.costN) + ' of them' : 'no cost disclosed') + (d.filter ? '. List them in the table.' : '. Show the largest below the chart.');
  }

  /* the hover card, in the page's one order: what it is, its figure, its share, then the detail */
  function tipHtml(d, g, G) {
    var f = d.fmt, n = d.projects.length, tot = 0;
    G.forEach(function (x) { tot += x.cost; });
    var h = '<b>' + (g.tbd ? 'Finish to be decided' : 'Expected to finish in ' + g.label) + '</b>';
    if (!g.n) return h + '<span class="big is-n">No projects</span><span class="src">No project on the list is expected to finish this year.</span>';
    h += '<span class="big is-n">' + f.plural(g.n, 'project') + '</span><span class="sh">' + pct(g.n, n) + ' of the ' + f.plural(n, 'project') + (g.cost ? '; ' + pct(g.cost, tot) + ' of the disclosed cost' : '') + '</span>';
    h += '<span class="row"><span>Disclosed cost</span><span>' + (g.costN ? f.money1(g.cost) : 'None') + '</span></span>';
    d.cats.forEach(function (c) {   // a row each: the category, how many, their cost, in two straight columns
      var b = g.by[c]; if (!b.n) return;
      h += '<span class="row is-c"><span><i class="ti" style="background:' + cvar(c) + '"></i>' + f.esc(d.catLabel(c)) + '</span><span class="c2"><span>' + f.plural(b.n, 'project') + '</span><span>' + (b.cost ? f.money1(b.cost) : '\u2013') + '</span></span></span>';
    });
    if (g.costN < g.n) h += '<span class="src">' + f.int(g.n - g.costN) + ' of ' + f.int(g.n) + ' do not disclose a cost.</span>';
    h += '<span class="src">' + (d.filter ? 'Select to list them in the table.' : 'Select to name the largest below.') + '</span>';
    return h;
  }

  function detailHtml(d, g) {
    var f = d.fmt;
    var head = '<p class="vc-when-dh"><span class="vc-when-dy">' + (g.tbd ? 'To be decided' : g.label) + '</span>' +
      '<span>' + f.plural(g.n, 'project') + '</span>' +
      (g.n ? (g.costN ? '<span><span class="vc-when-m">' + f.money1(g.cost) + '</span> disclosed by ' + f.int(g.costN) + ' of ' + f.int(g.n) + '</span>' : '<span class="vc-when-mute">No cost disclosed</span>') : '') + '</p>';
    if (!g.n) return head + '<p class="vc-when-none">' + (g.tbd ? 'Every project shown gives a finish year.' : 'No project on the list is expected to finish in ' + g.label + '.') + '</p>';
    var on = d.flt && d.flt.year === g.key;
    var see = d.filter && g.n > g.top.length ? '<button type="button" class="vc-when-see" data-see="' + g.key + '" aria-pressed="' + !!on + '">' + (on ? 'Listed in the table below' : 'See all ' + f.int(g.n) + ' in the table') + '</button>' : '';
    return head + '<ol class="vc-when-top" aria-label="' + f.esc('The largest in ' + (g.tbd ? 'To be decided' : g.label)) + '">' + g.top.map(function (p) {
      return '<li><a href="' + f.esc(d.link(p.id)) + '" data-id="' + f.esc(p.id) + '" aria-label="' + f.esc(p.name + ', ' + p.categoryLabel + ', ' + (p.cost !== null ? d.fmt.money1(p.cost) : 'cost not disclosed') + '. Open on the map') + '">' +
        '<i class="vc-when-dot" style="background:' + cvar(p.category) + '"></i><span class="vc-when-nm">' + nm(d, p.name) + '</span>' +
        (p.cost !== null ? '<em class="vc-when-m">' + f.money1(p.cost) + '</em>' : '<em class="vc-when-mute">Not disclosed</em>') + '</a></li>';
    }).join('') + '</ol>' + see;
  }

  function draw(el, d) {
    el.classList.add('vc-when');
    el._vcWhen = d;
    var f = d.fmt, G = groups(d), cats = d.cats.filter(function (c) { return !d.cat || c === d.cat; });
    var W = el.clientWidth || 600;
    el.classList.toggle('is-narrow', W < 520);
    el.classList.toggle('is-wide', W >= 840);
    var nY = G.length - 1, axisW = W < 480 ? 36 : 44, sepW = W < 480 ? 10 : 20;
    // To be decided gets one and a half slots, and never less than room for its two-line label
    var plotW = W - axisW - sepW, tbdW = Math.round(Math.max(64, plotW * 1.5 / (nY + 1.5))), slotW = nY ? (plotW - tbdW) / nY : 0;
    if (!nY) tbdW = plotW;
    var H = Math.round(Math.max(180, Math.min(260, W * 0.24))), HEAD = slotW >= 52 ? 44 : 28;
    var max = 0; G.forEach(function (g) { if (g.cost > max) max = g.cost; });
    var step = max > 0 ? niceStep(max / 4) : 1, top = max > 0 ? Math.ceil(max / step) * step : 4;
    var showCost = slotW >= 52, showWord = slotW >= 84, yrShort = slotW < 36, yrEvery = slotW < 24 ? 2 : 1, tight = slotW < 22;
    el.classList.toggle('is-tight', tight);

    // the year everything starts on: the one already chosen, else the year with the most money, else the most projects
    var sel = d.flt && d.flt.year ? d.flt.year : el._vcWhenSel, pick = null, fy = d.flt ? d.flt.year : '';
    G.forEach(function (g) { if (g.key === sel) pick = g; });
    if (!pick) {
      var dated = G.filter(function (g) { return !g.tbd && g.n; });
      pick = dated.slice().sort(function (a, b) { return b.cost - a.cost || b.n - a.n || a.year - b.year; })[0] || G[G.length - 1];
    }
    el._vcWhenSel = pick.key;

    var grid = '';
    for (var v = 0; v <= top + step / 2; v += step) {
      grid += '<div class="vc-when-gl' + (v === 0 ? ' is-0' : '') + '" style="bottom:' + (v / top * H).toFixed(1) + 'px"><span>' + (v === 0 ? '$0' : f.money(v)) + '</span></div>';
    }

    function col(g) {
      var h = g.cost > 0 ? Math.max(2, g.cost / top * H) : 0, segs = '';
      if (g.tbd) segs = h ? '<i class="vc-when-seg is-tbd" style="height:' + h.toFixed(1) + 'px"></i>' : '';
      else cats.forEach(function (c) {
        var b = g.by[c]; if (!b.cost) return;
        segs += '<i class="vc-when-seg" style="height:' + Math.max(1, b.cost / top * H).toFixed(1) + 'px;background:' + cvar(c) + '"></i>';
      });
      var lab = '<span class="vc-when-n' + (g.n ? '' : ' is-0') + '">' + f.int(g.n) + (showWord && g.n ? '<small>' + (g.n === 1 ? 'project' : 'projects') + '</small>' : '') + '</span>' +
        (showCost && g.n ? (g.costN ? '<span class="vc-when-c vc-when-m">' + f.money1(g.cost) + '</span>' : '<span class="vc-when-c vc-when-mute">No cost</span>') : '');
      return '<button type="button" class="vc-when-col' + (g.tbd ? ' is-tbd' : '') + (g.n ? '' : ' is-empty') + (g === pick ? ' is-sel' : '') + (fy === g.key ? ' is-f' : '') + '" data-y="' + g.key + '" data-mk aria-pressed="' + (d.filter ? fy === g.key : g === pick) + '" aria-label="' + f.esc(aria(d, g)) + '">' +
        '<span class="vc-when-lab">' + lab + '</span>' +
        '<span class="vc-when-bar" style="height:' + h.toFixed(1) + 'px">' + segs + '</span>' +
        (h || g.tbd ? '' : '<span class="vc-when-stub"></span>') + '</button>';
    }
    function yr(g) {
      var show = g.tbd || (g.year - years[0].year) % yrEvery === 0;
      return '<span class="vc-when-yr' + (g.tbd ? ' is-tbd' : '') + (g === pick ? ' is-sel' : '') + '">' + (g.tbd ? 'To be\u00a0decided' : !show ? '' : yrShort ? short(g.year) : g.label) + '</span>';
    }
    var years = G.slice(0, nY), tb = G[nY];

    var legend = '<p class="vc-when-key">' + cats.map(function (c) { return '<span><i class="vc-when-dot" style="background:' + cvar(c) + '"></i>' + f.esc(d.catLabel(c)) + '</span>'; }).join('') +
      '<span><i class="vc-when-dot is-tbd"></i>To be decided</span>' +
      '<span class="vc-when-how">Height: disclosed cost. Number: projects.</span></p>';


    el.innerHTML = '<p class="vc-take">' + takeText(d, G) + '</p>' +
      '<div class="vc-when-fig" role="group" aria-label="Expected finish by year">' +
        '<div class="vc-when-plot" style="height:' + (H + HEAD) + 'px;padding-left:' + axisW + 'px">' +
          '<div class="vc-when-grid" style="height:' + H + 'px;left:' + axisW + 'px">' + grid + '</div>' +
          '<div class="vc-when-cols">' + years.map(col).join('') + '</div>' +
          '<span class="vc-when-sep" style="width:' + sepW + 'px" aria-hidden="true"></span>' +
          '<div class="vc-when-cols vc-when-tbdc" style="flex:0 0 ' + tbdW + 'px">' + col(tb) + '</div>' +
        '</div>' +
        '<div class="vc-when-axis" aria-hidden="true" style="padding-left:' + axisW + 'px">' +
          '<div class="vc-when-yrs">' + years.map(yr).join('') + '</div><span style="width:' + sepW + 'px;flex:none"></span>' +
          '<div class="vc-when-yrs" style="flex:0 0 ' + tbdW + 'px">' + yr(tb) + '</div>' +
        '</div>' +
      '</div>' + legend +
      '<div class="vc-when-detail" aria-live="polite">' + detailHtml(d, pick) + '</div>';

    // the year columns share the width by slot; the To be decided block takes one and a half
    var cs = el.querySelectorAll('.vc-when-plot > .vc-when-cols, .vc-when-axis > .vc-when-yrs');
    cs[0].style.flex = '1 1 0'; cs[2].style.flex = '1 1 0';
    if (!nY) { cs[0].style.display = 'none'; cs[2].style.display = 'none'; }

    if (!el._vcWhenOn) {
      el._vcWhenOn = true;
      var find = function (e) { var b = e.target.closest && e.target.closest('[data-y]'); return b && el.contains(b) ? b : null; };
      var show = function (e) {
        var b = find(e), dd = el._vcWhen; if (!b || !dd || !dd.tip) return;
        var g = null; groups(dd).forEach(function (x) { if (x.key === b.getAttribute('data-y')) g = x; });
        var bar = b.querySelector('.vc-when-bar'), r = (bar && bar.offsetHeight ? bar : b).getBoundingClientRect();
        if (g) dd.tip.show(tipHtml(dd, g, groups(dd)), r.left + r.width / 2, r.top, b);
      };
      var hide = function (e) { if (find(e) && el._vcWhen && el._vcWhen.tip) el._vcWhen.tip.hide(); };
      el.addEventListener('pointerover', show); el.addEventListener('focusin', show);
      el.addEventListener('pointerout', hide); el.addEventListener('focusout', hide);
      el.addEventListener('click', function (e) {
        var see = e.target.closest && e.target.closest('[data-see]');
        if (see && el._vcWhen && el._vcWhen.filter) { el._vcWhen.filter('year', see.getAttribute('data-see')); return; }
        var b = find(e); if (!b) return;
        if (el._vcWhen && el._vcWhen.filter) { el._vcWhenSel = b.getAttribute('data-y'); el._vcWhen.filter('year', b.getAttribute('data-y')); return; }
        el._vcWhenSel = b.getAttribute('data-y');
        if (el._vcWhen && el._vcWhen.tip) el._vcWhen.tip.hide();
        draw(el, el._vcWhen);
        var nb = el.querySelector('[data-y="' + el._vcWhenSel + '"]'); if (nb) nb.focus({ preventScroll: true });
      });
    }
  }

  VDMCharts.when = { draw: draw };
})();
