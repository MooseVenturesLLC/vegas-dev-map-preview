/* Vegas Dev Map dashboard chart part: where the money sits.
 *
 * One plain statement, then the list behind it:
 *   1. The headline: a large share ("36%") and a few words saying it is the share of all disclosed cost that sits in
 *      the five largest projects. Under it ONE bar of the whole disclosed total: the five as five separate segments in
 *      their category colours (rank and figure inside where it fits), then one quiet segment for all the others
 *      together. A thin marker says the cumulative fact a person would ("The top 10 hold 58%"). Under the bar the
 *      five are named on a tidy label row, each a project link with its figure and share.
 *   2. Every project with a disclosed cost, largest first: the top ten show (rank, name as a project link, figure, a
 *      bar in its category colour on one scale). A full-width button opens the rest in place and, after them, the
 *      projects with no disclosed cost by name (muted, no bars), so every project on the list can be found here.
 * Every segment, label and row answers a hover or keyboard focus with the page's hover card (name, cost, share of the
 * total, category, status, expected finish). Projects with no disclosed cost are never zero: they stay out of every
 * sum and share. The cut points (5, 10) are presentation only; every number, name and sentence is computed.
 *
 * Contract: VDMCharts.money.draw(el, d), safe to call many times (see app/briefs/dashboard-charts.md).
 */
(function () {
  'use strict';

  var TOP = 5, SHOWN = 10, SPARE = 2;   // a rest of SPARE or fewer is listed with the top instead of behind the button
  var WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

  function pctN(a, b) { return b && a ? a / b * 100 : 0; }
  function pct(a, b) {
    var p = pctN(a, b);
    if (!p) return '0%';
    if (p < 1) return 'under 1%';
    if (p > 99 && a < b) return '99%';
    return Math.round(p) + '%';
  }
  function word(n, f) { return n <= 10 ? WORDS[n] : f.int(n); }
  function byCost(a, b) { return b.cost - a.cost || String(a.name).localeCompare(String(b.name)); }
  function byName(a, b) { return String(a.name).localeCompare(String(b.name)); }
  // a name never breaks at a hyphen between letters, and its last two words stay together (no word alone on a line)
  function nm(p, f) { return f.esc(String(p.name).trim().replace(/(\w)-(\w)/g, '$1\u2011$2').replace(/ - /g, '\u00a0- ').replace(/ (\S+)$/, '\u00a0$1')); }
  function sum(list) { var s = 0; list.forEach(function (p) { s += p.cost; }); return s; }

  function compute(list) {
    var costed = list.filter(function (p) { return typeof p.cost === 'number' && isFinite(p.cost) && p.cost > 0; }).sort(byCost);
    var none = list.filter(function (p) { return costed.indexOf(p) < 0; }).sort(byName);
    var n = costed.length, total = sum(costed);
    var k = Math.min(TOP, n), top = costed.slice(0, k), rest = costed.slice(k);
    var topSum = sum(top), restSum = total - topSum;
    // the two shares are rounded so they add to 100
    var topP = pct(topSum, total), restP = rest.length ? pct(restSum, total) : '';
    if (rest.length && /^\d+%$/.test(topP) && /^\d+%$/.test(restP)) restP = (100 - parseInt(topP, 10)) + '%';
    var cut = n - SHOWN <= SPARE ? n : SHOWN;
    return { all: list.length, costed: costed, none: none, n: n, total: total, k: k, top: top, rest: rest,
      topSum: topSum, restSum: restSum, topP: topP, restP: restP, cut: cut,
      cum: n >= SHOWN + 3 ? { n: SHOWN, p: pct(sum(costed.slice(0, SHOWN)), total), x: pctN(sum(costed.slice(0, SHOWN)), total) } : null };
  }

  /* the headline: one sentence, in the dashboard's one voice (the partner's note 13: no figure larger than the other cards') */
  function headline(c, d) {
    var f = d.fmt, T = '<span class="vc-money-mny">' + f.esc(f.money1(c.total)) + '</span>';
    var of = d.cat ? ' disclosed for ' + f.esc(d.catLabel(d.cat)) : ' disclosed';
    var big, words;
    if (!c.all) return '<p class="vc-take">No projects are shown.</p>';
    if (!c.n) return '<p class="vc-take">None of these ' + f.esc(f.plural(c.all, 'project')) + ' discloses a cost.</p>';
    if (c.n === 1) {
      big = '<span class="vc-money-mny">' + f.esc(f.money1(c.total)) + '</span>';
      words = 'disclosed by one project, the only one' + (d.cat ? ' in ' + f.esc(d.catLabel(d.cat)) : '') + ' that discloses a cost';
    } else if (c.n <= TOP) {
      big = f.esc(pct(c.costed[0].cost, c.total));
      words = 'of the ' + T + of + ' sits in one project, the largest of the ' + word(c.n, f) + ' that disclose a cost';
    } else {
      big = f.esc(c.topP);
      words = 'of the ' + T + of + ' sits in ' + word(TOP, f) + ' of the ' + f.esc(f.int(c.n)) + ' projects that disclose a cost';
    }
    return '<p class="vc-take">' + big + ' ' + words + '.</p>';
  }

  /* the one bar of the whole total; each segment carries text variants, longest first, and shows the first that fits */
  function bar(c, d) {
    var f = d.fmt, h = '<div class="vc-money-bar' + (c.cum ? ' has-cum' : '') + '">';
    if (c.cum) {
      h += '<div class="vc-money-cum" style="--x:' + c.cum.x.toFixed(2) + '%" aria-hidden="true"><span class="vc-money-cuml">The top ' + c.cum.n + ' hold <b>' + f.esc(c.cum.p) + '</b></span></div>';
    }
    h += '<div class="vc-money-segs">';
    c.top.forEach(function (p, i) {
      var s = pct(p.cost, c.total);
      h += '<a class="vc-money-seg k-' + f.esc(p.category) + '" href="' + f.esc(d.link(p.id)) + '" data-id="' + f.esc(p.id) + '" data-vc-m="' + i + '" tabindex="-1"' +
        ' style="flex-grow:' + Math.max(1, Math.round(pctN(p.cost, c.total) * 10)) + '" aria-label="' + f.esc((i + 1) + '. ' + p.name + ', ' + f.money1(p.cost) + ', ' + s + ' of the total') + '">' +
        '<span class="vc-money-v"><b>' + (i + 1) + '</b>' + f.esc(f.money1(p.cost)) + '</span>' +
        '<span class="vc-money-v">' + f.esc(f.money1(p.cost)) + '</span>' +
        '<span class="vc-money-v"><b>' + (i + 1) + '</b></span></a>';
    });
    if (c.rest.length) {
      var lab = 'The other ' + f.int(c.rest.length) + ' projects, ' + c.restP + ' of the total. Show them all in the list';
      h += '<button type="button" class="vc-money-seg is-rest" data-vc-m="rest" style="flex-grow:' + Math.max(1, Math.round(pctN(c.restSum, c.total) * 10)) + '" aria-label="' + f.esc(lab) + '">' +
        '<span class="vc-money-v">The other ' + f.esc(f.int(c.rest.length)) + ' projects <b>' + f.esc(c.restP) + '</b></span>' +
        '<span class="vc-money-v">Other ' + f.esc(f.int(c.rest.length)) + ' <b>' + f.esc(c.restP) + '</b></span>' +
        '<span class="vc-money-v"><b>' + f.esc(c.restP) + '</b></span></button>';
    }
    h += '</div></div>';
    // the label row: the named few
    h += '<ol class="vc-money-five n' + c.top.length + '" aria-label="' + f.esc(c.n > TOP ? 'The ' + TOP + ' largest' : 'Every project with a disclosed cost') + '">';
    c.top.forEach(function (p, i) {
      h += '<li class="vc-money-fv k-' + f.esc(p.category) + '" data-vc-m="' + i + '">' +
        '<span class="vc-money-fr" aria-hidden="true">' + (i + 1) + '</span>' +
        '<a class="vc-money-fn" href="' + f.esc(d.link(p.id)) + '" data-id="' + f.esc(p.id) + '">' + nm(p, f) + '</a>' +
        '<span class="vc-money-ff"><b>' + f.esc(f.money1(p.cost)) + '</b></span></li>';
    });
    return h + '</ol>';
  }

  function row(p, i, max, d) {
    var f = d.fmt, w = max ? Math.max(0.4, p.cost / max * 100) : 0;
    return '<li class="vc-money-row k-' + f.esc(p.category) + '" data-vc-m="' + i + '">' +
      '<span class="vc-money-rank" aria-hidden="true">' + (i + 1) + '</span>' +
      '<span class="vc-money-name"><a href="' + f.esc(d.link(p.id)) + '" data-id="' + f.esc(p.id) + '">' + nm(p, f) + '</a></span>' +
      '<span class="vc-money-fig">' + f.esc(f.money1(p.cost)) + '</span>' +
      '<span class="vc-money-track" aria-hidden="true"><span class="vc-money-fill" style="width:' + w.toFixed(2) + '%"></span></span>' +
      '</li>';
  }
  function rows(list, from, max, d, cls) {
    return '<ol class="vc-money-list' + (list.length > 4 ? ' is-cols' : '') + (cls ? ' ' + cls : '') + '" start="' + (from + 1) + '" style="--rows:' + Math.ceil(list.length / 2) + '">' +
      list.map(function (p, i) { return row(p, from + i, max, d); }).join('') + '</ol>';
  }

  function legend(c, d) {
    var f = d.fmt, seen = {};
    c.costed.forEach(function (p) { seen[p.category] = 1; });
    return (d.cats || []).filter(function (k) { return seen[k]; }).map(function (k) {
      return '<span class="vc-money-lg k-' + f.esc(k) + '"><i></i>' + f.esc(d.catLabel(k)) + '</span>';
    }).join('');
  }

  function noneList(c, d) {
    var f = d.fmt;
    var see = d.filter ? '<button type="button" class="vc-money-see">See them in the table</button>' : '';
    return '<div class="vc-money-nc"><p class="vc-money-nch">No disclosed cost<span>' + f.esc(f.plural(c.none.length, 'project')) + ', not counted in any figure above</span>' + see + '</p>' +
      '<ul class="vc-money-ncl">' + c.none.map(function (p) {
        return '<li><a href="' + f.esc(d.link(p.id)) + '" data-id="' + f.esc(p.id) + '">' + nm(p, f) + '</a></li>';
      }).join('') + '</ul></div>';
  }

  /* the hover card */
  function tipHtml(key, c, d) {
    var f = d.fmt;
    function r(a, b) { return '<span class="row"><span>' + a + '</span><span>' + b + '</span></span>'; }
    if (key === 'rest') {
      var big = c.rest[0];
      return '<b>The other ' + f.esc(f.int(c.rest.length)) + ' projects with a disclosed cost</b><span class="big">' + f.esc(f.money1(c.restSum)) + '</span>' +
        '<span class="sh">' + f.esc(c.restP) + ' of ' + (d.cat ? 'the ' + f.esc(d.catLabel(d.cat)) + ' disclosed cost' : 'all disclosed cost') + '</span>' +
        '<span class="sub">Largest</span>' + r(f.esc(big.name), f.esc(f.money1(big.cost))) +
        '<span class="src">Select to list them all.</span>';
    }
    var p = c.costed[+key];
    if (!p) return '';
    // the page's one card, in its order: the name, the cost, its share, then category, status, finish, area, size
    var done = p.done && p.done.year ? f.esc(p.done.text) : 'To be decided';
    return '<b>' + f.esc(p.name) + '</b><span class="big">' + f.esc(f.money1(p.cost)) + '</span>' +
      '<span class="sh">' + f.esc(pct(p.cost, c.total)) + ' of ' + (d.cat ? 'the ' + f.esc(d.catLabel(d.cat)) + ' disclosed cost' : 'all disclosed cost') + '</span>' +
      r('Category', '<i class="ti" style="background:var(--c-' + f.esc(p.category) + ')"></i>' + f.esc(p.categoryLabel || d.catLabel(p.category))) +
      r('Status', f.esc(p.statusLabel || '')) +
      r('Expected finish', done) +
      (p.area && p.area.label ? r('Area', f.esc(p.area.label)) : '') +
      (typeof p.sqft === 'number' ? r('Published size', f.esc(f.sqft(p.sqft))) : '');
  }

  /* each segment shows the longest of its text variants that fits inside it */
  function fit(el) {
    Array.prototype.forEach.call(el.querySelectorAll('.vc-money-seg'), function (s) {
      var vs = s.querySelectorAll('.vc-money-v'), room = s.clientWidth - 16, pick = -1, i;
      for (i = 0; i < vs.length; i++) vs[i].style.display = 'none';
      for (i = 0; i < vs.length; i++) {
        vs[i].style.display = '';
        if (vs[i].offsetWidth <= room) { pick = i; break; }
        vs[i].style.display = 'none';
      }
      s.classList.toggle('is-bare', pick < 0);
    });
    // the marker's words sit left of its line, or right of it when there is no room on the left
    var cum = el.querySelector('.vc-money-cum'), cl = cum && cum.querySelector('.vc-money-cuml');
    if (cl) { cum.classList.remove('is-flip'); if (cl.getBoundingClientRect().left < el.getBoundingClientRect().left) cum.classList.add('is-flip'); }
  }

  function hot(el, key, on) {
    Array.prototype.forEach.call(el.querySelectorAll('.is-hot'), function (x) { x.classList.remove('is-hot'); });
    if (on && key !== null) Array.prototype.forEach.call(el.querySelectorAll('[data-vc-m="' + key + '"]'), function (x) { x.classList.add('is-hot'); });
  }

  function toggle(el, from) {
    var st = el._vcMoney, closing = !!el._vcMoneyOpen;
    var keep = from === 'more' && closing ? el.querySelector('.vc-money-more') : null, y0 = keep ? keep.getBoundingClientRect().top : 0;
    el._vcMoneyOpen = !closing;
    if (st.d.tip) st.d.tip.hide();
    draw(el, st.d);
    var nb = el.querySelector(from === 'rest' ? '.vc-money-seg.is-rest' : '.vc-money-more');
    if (nb) nb.focus({ preventScroll: true });
    // closing from the foot: the button stays where the visitor's eye is, so the page does not jump
    if (keep) {
      var b = el.querySelector('.vc-money-more');
      if (b) { var dy = b.getBoundingClientRect().top - y0; if (dy) window.scrollBy(0, dy); }
    }
  }

  function draw(el, d) {
    var f = d.fmt, c = compute(d.projects || []), n = c.n;
    var from = n > TOP ? c.k : 0, cut = from ? (n - (from + SHOWN) <= SPARE ? n : from + SHOWN) : c.cut;
    var hidden = (n - cut) + c.none.length, open = !!el._vcMoneyOpen && (hidden > 0 || from > 0);
    el.classList.add('vc-money');

    var h = headline(c, d);
    if (n) {
      var max = c.costed[0].cost;
      h += bar(c, d);
      h += '<div class="vc-money-head"><span class="vc-money-ht">' +
        (n === 1 ? 'The one project with a disclosed cost' : open || !from ? 'Every project with a disclosed cost, largest first' : 'The next ' + word(Math.min(cut, n) - from, f) + ' by disclosed cost') +
        '</span><span class="vc-money-lgs" aria-label="Bar colour is the category">' + legend(c, d) + '</span></div>';
      // closed, the list begins where the label row ends (the five are named there); opened, it is the whole list
      if (open) h += rows(c.costed, 0, max, d, '');
      else h += rows(c.costed.slice(from, cut), from, max, d, '');
    }
    if (open && c.none.length) h += noneList(c, d);
    if (hidden > 0 || open) {
      var parts = [];
      if (n > cut || from) parts.push('all ' + f.int(n) + ' projects with a disclosed cost');
      if (c.none.length) parts.push('the ' + f.int(c.none.length) + ' without');
      var label = open ? 'Show fewer' : 'Show ' + parts.join(', and ');
      if (!open && n <= cut && !from) label = 'Show the ' + f.plural(c.none.length, 'project') + ' with no disclosed cost';
      h += '<button type="button" class="vc-money-more" aria-expanded="' + open + '">' + f.esc(label) + '</button>';
    }
    el.innerHTML = h;
    el._vcMoney = { d: d, c: c };
    fit(el);
    if (document.fonts && document.fonts.status !== 'loaded') {
      var seg = el.querySelector('.vc-money-segs');
      document.fonts.ready.then(function () { if (seg && el.contains(seg)) fit(el); });
    }

    if (!el._vcMoneyOn) {
      el._vcMoneyOn = true;
      el.addEventListener('click', function (e) {
        var sb = e.target.closest && e.target.closest('.vc-money-see');
        if (sb && el._vcMoney.d.filter) { el._vcMoney.d.filter('cost', 'none'); return; }
        var b = e.target.closest && e.target.closest('.vc-money-more, .vc-money-seg.is-rest');
        if (!b || !el.contains(b)) return;
        toggle(el, b.classList.contains('is-rest') ? 'rest' : 'more');
      });
      // the hover card: caught on the way down (capture), so the screen's own card for project links does not replace
      // this fuller one; links keep their click and their data-id
      function mark(e) { var m = e.target.closest && e.target.closest('[data-vc-m]'); return m && el.contains(m) ? m : null; }
      function show(e) {
        var m = mark(e); if (!m) return;
        e.stopPropagation();
        var st = el._vcMoney, key = m.getAttribute('data-vc-m'), html = tipHtml(key, st.c, st.d);
        hot(el, key, true);
        if (!html || !st.d.tip) return;
        var r = m.getBoundingClientRect();   // placed as every card on the page: over the mark's middle, above it
        st.d.tip.show(html, r.left + Math.min(r.width / 2, 160), r.top, m);
      }
      function leave(e) {
        var m = mark(e); if (!m) return;
        e.stopPropagation();
        var to = e.relatedTarget, m2 = to && to.closest ? to.closest('[data-vc-m]') : null;
        if (m2 && m2 === m) return;
        if (m2 && el.contains(m2)) return;   // the next mark's own over event redraws the card
        hot(el, null, false);
        if (el._vcMoney.d.tip) el._vcMoney.d.tip.hide();
      }
      el.addEventListener('pointerover', show, true);
      el.addEventListener('focusin', show, true);
      el.addEventListener('pointerout', leave, true);
      el.addEventListener('focusout', leave, true);
    }
  }

  window.VDMCharts = window.VDMCharts || {};
  window.VDMCharts.money = { draw: draw };
})();
