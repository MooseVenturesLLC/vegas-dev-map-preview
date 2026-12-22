/* Vegas Dev Map dashboard chart part: how big the projects are.
 *
 * Cost bands as rows. Each row shows two shares on the same 0 to 100% track, side by side:
 *   the band's share of the projects that disclose a cost (how many projects), and
 *   the band's share of all disclosed money (how much of the money).
 * Both are shares of the same set (projects with a disclosed cost), so the two bars compare honestly: a band with a
 * short first bar and a long second bar is a few projects holding most of the money. The projects with no disclosed
 * cost are a last, muted row with a count and no money; they are left out of every sum and share.
 * The band edges are presentation only. Every number and sentence is computed from what draw() is handed.
 *
 * Contract: VDMCharts.bands.draw(el, d), safe to call many times (see app/briefs/dashboard-charts.md).
 */
(function () {
  'use strict';

  var BANDS = [
    { key: 'xl', lo: 1e9, hi: Infinity, label: '$1 B and over', of: 'of $1 B or more' },
    { key: 'l', lo: 2.5e8, hi: 1e9, label: '$250 M to under $1 B', of: 'of $250 M to under $1 B' },
    { key: 'm', lo: 5e7, hi: 2.5e8, label: '$50 M to under $250 M', of: 'of $50 M to under $250 M' },
    { key: 's', lo: 0, hi: 5e7, label: 'Under $50 M', of: 'under $50 M' }
  ];

  function pctNum(a, b) { return b ? a / b * 100 : 0; }
  function pctText(a, b) {
    if (!b || !a) return '0%';
    var p = a / b * 100;
    if (p < 1) return 'under 1%';
    return Math.round(p) + '%';
  }
  function byCost(a, b) { return b.cost - a.cost || a.name.localeCompare(b.name); }

  function compute(list) {
    var costed = list.filter(function (p) { return p.cost !== null && typeof p.cost === 'number'; });
    var none = list.length - costed.length, total = 0;
    costed.forEach(function (p) { total += p.cost; });
    var rows = BANDS.map(function (b) {
      var ps = costed.filter(function (p) { return p.cost >= b.lo && p.cost < b.hi; }).sort(byCost), s = 0;
      ps.forEach(function (p) { s += p.cost; });
      return { band: b, projects: ps, n: ps.length, sum: s };
    });
    return { rows: rows, costed: costed.length, none: none, total: total, all: list.length };
  }

  function sentence(c, d) {
    var f = d.fmt;
    if (!c.all) return 'No projects are shown.';
    if (!c.costed) return 'None of these ' + f.plural(c.all, 'project') + ' discloses a cost, so there is nothing to split by size.';
    // the band with the largest share of the money; on a tie, the band of the larger projects (listed first)
    var top = c.rows[0];
    c.rows.forEach(function (r) { if (r.sum > top.sum) top = r; });
    // lead with the point: who holds most of the disclosed cost; then how few (or many) of the projects they are
    var one = top.n === 1, all = top.n === c.costed;
    var s = (one ? 'One project ' : f.int(top.n) + ' projects ') + top.band.of + ' ' + (one ? 'holds ' : 'hold ') +
      pctText(top.sum, c.total) + ' of the disclosed cost.';
    if (all) s += ' That is every project with a cost.';
    return s;
  }

  function bar(cls, share, label) {
    return '<span class="vc-bands-track" aria-hidden="true"><span class="vc-bands-fill ' + cls + '" style="width:' +
      (share > 0 ? Math.max(0.6, share).toFixed(2) : 0) + '%"></span></span>' + (label || '');
  }

  /* the hover card, in the page's one order: what it is, its figure, its share, then the detail */
  function tipHtml(r, c, d) {
    var f = d.fmt, e = f.esc;
    if (r === 'none') return '<b>No disclosed cost</b><span class="big is-n">' + e(f.plural(c.none, 'project')) + '</span><span class="sh">' + e(pctText(c.none, c.all)) + ' of the ' + e(f.plural(c.all, 'project')) + '</span>' +
      '<span class="src">Left out of every total and share, never counted as zero.</span>' + (d.filter ? '<span class="src">Select to list them in the table.</span>' : '');
    var h = '<b>' + e(r.band.label) + '</b><span class="big">' + e(f.money1(r.sum) || '$0') + '</span>' +
      '<span class="sh">' + e(pctText(r.sum, c.total)) + ' of the disclosed cost, from ' + e(pctText(r.n, c.costed)) + ' of the projects with a cost</span>' +
      '<span class="row"><span>Projects</span><span>' + e(f.int(r.n)) + '</span></span>';
    if (r.n) h += '<span class="sub">Largest</span>';
    r.projects.slice(0, 3).forEach(function (p) { h += '<span class="row"><span>' + e(p.name) + '</span><span>' + e(f.money1(p.cost)) + '</span></span>'; });
    if (r.n && d.filter) h += '<span class="src">Select to list them in the table.</span>';
    return h;
  }

  function draw(el, d) {
    var f = d.fmt, c = compute(d.projects || []);
    el.classList.add('vc-bands');
    var maxSum = 0; c.rows.forEach(function (r) { if (r.sum > maxSum) maxSum = r.sum; });

    var h = '<p class="vc-take">' + sentence(c, d) + '</p>';   // numbers and the bands' own labels only
    if (c.costed) {
      h += '<div class="vc-bands-grid" role="table" aria-label="Projects and disclosed cost by cost band">' +
        '<div class="vc-bands-head" role="row"><span role="columnheader">Cost band</span>' +
        '<span role="columnheader">Share of the ' + f.esc(f.int(c.costed)) + ' projects with a cost</span>' +
        '<span role="columnheader">Share of the ' + f.esc(f.money1(c.total)) + ' disclosed</span></div>';
      c.rows.forEach(function (r, i) {
        var ps = pctNum(r.n, c.costed), ms = pctNum(r.sum, c.total), big = r.sum === maxSum && r.sum > 0;
        var lg = r.projects[0];
        var aria = r.band.label + ': ' + f.plural(r.n, 'project') + ', ' + pctText(r.n, c.costed) + ' of the projects that disclose a cost; ' +
          f.money1(r.sum) + ', ' + pctText(r.sum, c.total) + ' of the disclosed cost';
        var on = d.flt && d.flt.cost === r.band.key;
        h += '<div class="vc-bands-row' + (big ? ' is-top' : '') + (r.n ? '' : ' is-empty') + (on ? ' is-f' : '') + '" role="row" tabindex="0" data-mk data-i="' + i + '" aria-label="' + f.esc(aria + (d.filter && r.n ? '. List them in the table' : '')) + '">' +
          '<span class="vc-bands-k" role="rowheader"><span class="vc-bands-name">' + f.esc(r.band.label) + '</span>' +
          (lg ? '<span class="vc-bands-lg">Largest: <a href="' + f.esc(d.link(lg.id)) + '" data-id="' + f.esc(lg.id) + '">' + (f.name ? f.name(lg.name) : f.esc(lg.name)) + '</a></span>' : '<span class="vc-bands-lg">No project in this band</span>') +
          '</span>' +
          '<span class="vc-bands-c vc-bands-cnt" role="cell"><span class="vc-bands-m">Projects</span><span class="vc-bands-fig"><b>' + f.esc(f.int(r.n)) + '</b><i>' + f.esc(pctText(r.n, c.costed)) + '</i></span>' + bar('is-count', ps) + '</span>' +
          '<span class="vc-bands-c vc-bands-mon" role="cell"><span class="vc-bands-m">Disclosed cost</span><span class="vc-bands-fig"><b class="vc-bands-money">' + f.esc(f.money1(r.sum) || '$0') + '</b><i>' + f.esc(pctText(r.sum, c.total)) + '</i></span>' + bar('is-money', ms) + '</span>' +
          '</div>';
      });
      h += '</div>';
    }
    if (c.none && c.costed) {   // with no cost at all, the sentence alone says it
      h += '<div class="vc-bands-none' + (d.flt && d.flt.cost === 'none' ? ' is-f' : '') + '" role="row" tabindex="0" data-mk data-i="none" aria-label="' + f.esc(f.plural(c.none, 'project') + ' with no disclosed cost, left out of the shares' + (d.filter ? '. List them in the table' : '')) + '">' +
        '<span class="vc-bands-k"><span class="vc-bands-name">No disclosed cost</span></span>' +
        '<span class="vc-bands-c"><span class="vc-bands-m">Projects</span><span class="vc-bands-fig"><b>' + f.esc(f.int(c.none)) + '</b><i>' + f.esc(pctText(c.none, c.all)) + ' of all ' + f.esc(f.int(c.all)) + '</i></span></span>' +
        '<span class="vc-bands-c"><span class="vc-bands-m">Disclosed cost</span><span class="vc-bands-fig"><b>Not disclosed</b></span></span>' +
        '</div>';
    }
    el.innerHTML = h;
    el._vcBands = { c: c, d: d };

    if (!el._vcBandsOn) {
      el._vcBandsOn = true;
      var cur = null;
      var rowOf = function (t) { var row = t && t.closest && t.closest('.vc-bands-row, .vc-bands-none'); return row && el.contains(row) ? row : null; };
      var show = function (row) {
        var st = el._vcBands, k = row.getAttribute('data-i'), r = k === 'none' ? 'none' : st.c.rows[+k];
        if (!r || !st.d.tip) return;
        var b = row.getBoundingClientRect();
        cur = row; st.d.tip.show(tipHtml(r, st.c, st.d), b.left + Math.min(b.width / 2, 320), b.top + 8, row);
      };
      var hide = function () { if (cur) { cur = null; if (el._vcBands.d.tip) el._vcBands.d.tip.hide(); } };
      el.addEventListener('pointerover', function (e) {
        if (e.target.closest && e.target.closest('[data-id]')) { hide(); return; }   // the screen's own card for a project
        var row = rowOf(e.target); if (row && row !== cur) show(row); else if (!row) hide();
      });
      el.addEventListener('pointerout', function (e) { var row = rowOf(e.target); if (row && !(e.relatedTarget && row.contains(e.relatedTarget) && !(e.relatedTarget.closest && e.relatedTarget.closest('[data-id]')))) hide(); });
      el.addEventListener('focusin', function (e) { var row = e.target.classList && (e.target.classList.contains('vc-bands-row') || e.target.classList.contains('vc-bands-none')) ? e.target : null; if (row) show(row); else hide(); });
      el.addEventListener('focusout', function (e) { if (!el.contains(e.relatedTarget)) hide(); });
      var act = function (row) {
        var st = el._vcBands, k = row.getAttribute('data-i'); if (!st.d.filter) return;
        if (k === 'none') st.d.filter('cost', 'none');
        else if (st.c.rows[+k] && st.c.rows[+k].n) st.d.filter('cost', st.c.rows[+k].band.key);
      };
      el.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) return; var row = rowOf(e.target); if (row) act(row); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { hide(); return; }
        if ((e.key === 'Enter' || e.key === ' ') && rowOf(e.target) === e.target) { e.preventDefault(); act(e.target); }
      });
    }
  }

  window.VDMCharts = window.VDMCharts || {};
  window.VDMCharts.bands = { draw: draw, BANDS: BANDS };   // the band edges, read by the screen to filter its table
})();
