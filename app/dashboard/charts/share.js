/* Dashboard chart part "share": each category's share of the projects and of the disclosed cost, side by side.
 *
 * Form: two split bars on the same 0 to 100 scale, one above the other, so a category's two shares are compared by
 * length against length (easier to read than two rings, where the eye must compare angles), with a list of the three
 * categories beside them that carries every number in words: name, projects, share of projects, disclosed money,
 * share of disclosed money, and how many keep their cost private.
 * Always drawn from d.all, so every category stays visible when one is chosen. A click (or Enter or Space) on a
 * category row, or a click on its segment, calls d.setCat(key); a second click on the chosen one clears it.
 * An undisclosed cost is never counted as zero: it stays out of the money sums and shares and is named in muted text.
 *
 * Contract: window.VDMCharts.share = { draw: function (el, d) }. Safe to call many times.
 */
(function () {
  'use strict';

  function pctOf(a, b) {             // "58%"; a share that rounds to nothing but is not nothing reads "<1%"
    if (!b) return '';
    var r = Math.round(a / b * 100);
    return a > 0 && r === 0 ? '<1%' : r + '%';
  }

  function stats(d) {
    var all = d.all || [], cats = d.cats || [];
    var out = { n: all.length, costN: 0, sum: 0, rows: [] };
    cats.forEach(function (k) {
      var list = all.filter(function (p) { return p.category === k; });
      var costed = list.filter(function (p) { return p.cost !== null && p.cost !== undefined; });
      var s = costed.reduce(function (a, p) { return a + p.cost; }, 0);
      out.rows.push({ key: k, label: d.catLabel(k), n: list.length, costN: costed.length, hidden: list.length - costed.length, sum: s });
      out.costN += costed.length; out.sum += s;
    });
    return out;
  }

  /* the largest by a measure; ties come back together */
  function leaders(rows, f) {
    var best = -1, who = [];
    rows.forEach(function (r) { var v = f(r); if (v > best) { best = v; who = [r]; } else if (v === best) who.push(r); });
    return best > 0 ? who : [];
  }
  function names(list) {
    var l = list.map(function (r) { return r.label; });
    return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
  }

  function sentence(S, d) {
    var f = d.fmt;
    if (!S.n) return 'There are no projects on the list yet.';
    var byN = leaders(S.rows, function (r) { return r.n; }), byM = leaders(S.rows, function (r) { return r.sum; });
    var nText = byN.length === 1
      ? byN[0].label + ' has the most projects (' + pctOf(byN[0].n, S.n) + ')'
      : names(byN) + ' tie for the most projects';
    if (!S.sum) return nText + '; none discloses a cost yet.';
    var mText = pctOf(byM[0].sum, S.sum) + ' of the disclosed cost';
    if (byN.length === 1 && byM.length === 1 && byN[0] === byM[0]) {
      return byN[0].label + ' leads on both: ' + pctOf(byN[0].n, S.n) + ' of the projects and ' + mText + '.';
    }
    var mWho = byM.length === 1 ? byM[0].label + ' holds ' : names(byM) + ' each hold ';
    return nText + '; ' + mWho + mText + '.';
  }

  function bar(kind, S, d) {
    var total = kind === 'n' ? S.n : S.sum, f = d.fmt;
    var segs = S.rows.filter(function (r) { return (kind === 'n' ? r.n : r.sum) > 0; }).map(function (r) {
      var v = kind === 'n' ? r.n : r.sum, w = v / total * 100, on = d.cat === r.key, off = d.cat && !on;
      return '<span class="vc-share-seg vc-share-k-' + r.key + (on ? ' is-on' : '') + (off ? ' is-off' : '') + '" data-cat="' + d.fmt.esc(r.key) +
        '" data-kind="' + kind + '" data-mk style="width:' + w.toFixed(3) + '%"><span class="vc-share-segv">' +
        pctOf(v, total) + '</span></span>';
    }).join('');
    var head = kind === 'n'
      ? '<span class="vc-share-blab">Share of projects</span><span class="vc-share-btot"><b>' + f.int(S.n) + '</b> ' + (S.n === 1 ? 'project' : 'projects') + '</span>'
      : '<span class="vc-share-blab">Share of disclosed cost</span><span class="vc-share-btot">' +
        (S.sum ? '<b class="vc-share-money">' + f.money1(S.sum) + '</b> for ' + f.int(S.costN) + ' of ' + f.int(S.n) : '<span class="vc-share-mute">None disclosed</span>') + '</span>';
    return '<div class="vc-share-b">' +
      '<div class="vc-share-bhead">' + head + '</div>' +
      '<div class="vc-share-track' + (total ? '' : ' is-empty') + '" aria-hidden="true">' + segs + '</div>' +
      '</div>';
  }

  function row(r, S, d) {
    var f = d.fmt, on = d.cat === r.key, off = d.cat && !on;
    var nP = S.n ? pctOf(r.n, S.n) : '', mP = S.sum && r.sum ? pctOf(r.sum, S.sum) : '';
    var label = r.label + ': ' + f.plural(r.n, 'project') + (nP ? ', ' + nP + ' of all projects' : '') + '; ' +
      (!r.n ? 'none on the list' : r.costN ? f.money1(r.sum) + ' disclosed' + (mP ? ', ' + mP + ' of all disclosed cost' : '') : 'no cost disclosed') +
      (r.hidden && r.costN ? ', ' + f.int(r.hidden) + ' not disclosed' : '') + '. ' +
      (on ? 'Shown alone now; press to show every category.' : 'Press to show only ' + r.label + '.');
    var money = r.costN
      ? '<b class="vc-share-money">' + f.money1(r.sum) + '</b><span class="vc-share-pct" data-pk="m-' + r.key + '" hidden>' + (mP || '') + '</span>'
      : '<b class="vc-share-mute">' + (r.n ? 'Not disclosed' : 'None on the list') + '</b><span class="vc-share-pct"></span>';
    var sub = r.costN && r.hidden ? f.int(r.hidden) + ' of ' + f.int(r.n) + ' not disclosed' : r.costN ? 'All disclosed' : '';
    return '<button type="button" class="vc-share-row vc-share-k-' + r.key + (on ? ' is-on' : '') + (off ? ' is-off' : '') + '" data-cat="' + f.esc(r.key) +
      '" data-mk aria-pressed="' + on + '" aria-label="' + f.esc(label) + '">' +
      '<span class="vc-share-name"><i class="vc-share-dot" aria-hidden="true"></i><span>' + f.esc(r.label) + '</span></span>' +
      '<span class="vc-share-cell"><span class="vc-share-fig"><b>' + f.int(r.n) + '</b><span class="vc-share-pct" data-pk="n-' + r.key + '" hidden>' + nP + '</span></span>' +
        '<span class="vc-share-sub">' + (r.n === 1 ? 'project' : 'projects') + '</span></span>' +
      '<span class="vc-share-cell"><span class="vc-share-fig">' + money + '</span><span class="vc-share-sub' + (r.hidden ? ' vc-share-mute' : '') + '">' + sub + '</span></span>' +
      '</button>';
  }

  /* a percentage is written once: inside its segment where it fits, else beside the figure in the list below */
  function fit(el) {
    Array.prototype.forEach.call(el.querySelectorAll('.vc-share-seg'), function (s) {
      var v = s.firstChild; v.style.visibility = '';
      var out = v.scrollWidth + 8 > s.clientWidth, alt = el.querySelector('[data-pk="' + (s.getAttribute('data-kind') === 'n' ? 'n' : 'm') + '-' + s.getAttribute('data-cat') + '"]');
      if (out) v.style.visibility = 'hidden';
      if (alt) alt.hidden = !out;
    });
  }

  function draw(el, d) {
    el.classList.add('vc-share');
    var S = stats(d), f = d.fmt;
    el._vcShare = { d: d, S: S };
    var note = '';
    if (d.cat) {
      var cr = S.rows.filter(function (r) { return r.key === d.cat; })[0];
      if (cr) note = 'Showing only ' + f.esc(cr.label) + '. Press it again to show all.';
    }
    el.innerHTML =
      '<p class="vc-take">' + f.esc(sentence(S, d)) /* site controls: esc */ + '</p>' +   // its parts are numbers and the page's own category names
      '<div class="vc-share-grid">' +
        '<div class="vc-share-bars">' + bar('n', S, d) + bar('m', S, d) + '</div>' +
        '<div class="vc-share-list" role="group" aria-label="Categories: choose one to show only it">' +
          '<div class="vc-share-hrow" aria-hidden="true"><span>Category</span><span>Projects</span><span>Disclosed cost</span></div>' +
          S.rows.map(function (r) { return row(r, S, d); }).join('') +
        '</div>' +
      '</div>' +
      (note ? '<p class="vc-note">' + note + '</p>' : '');
    fit(el);

    if (el._vcShareOn) return;
    el._vcShareOn = true;
    el.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-cat]');
      if (!t || !el.contains(t)) return;
      var st = el._vcShare, k = t.getAttribute('data-cat');
      if (st.d.tip) st.d.tip.hide();
      st.d.setCat(st.d.cat === k ? '' : k);
    });
    // every segment and every row answers a hover or focus with the page's card: what, its figure, its share, detail
    var cur = null;
    function tipFor(t) {
      var st = el._vcShare, g = st.d.fmt, k = t.getAttribute('data-cat'), r = st.S.rows.filter(function (x) { return x.key === k; })[0];
      if (!r) return '';
      var money = t.getAttribute('data-kind') === 'm';
      var mny = function (v) { return '<span style="color:var(--money, #8fcf63)">' + g.money1(v) + '</span>'; };
      var h = '<b>' + g.esc(r.label) + '</b>';
      if (money) h += '<span class="big">' + g.money1(r.sum) + '</span><span class="sh">' + pctOf(r.sum, st.S.sum) + ' of the disclosed cost</span><span class="row"><span>Projects</span><span>' + g.int(r.n) + ', ' + pctOf(r.n, st.S.n) + '</span></span>';
      else h += '<span class="big is-n">' + g.plural(r.n, 'project') + '</span><span class="sh">' + pctOf(r.n, st.S.n) + ' of the projects</span><span class="row"><span>Disclosed cost</span><span>' + (r.costN ? mny(r.sum) + ', ' + pctOf(r.sum, st.S.sum) : 'None') + '</span></span>';
      h += '<span class="row"><span>Disclose a cost</span><span>' + g.int(r.costN) + ' of ' + g.int(r.n) + '</span></span>';
      h += '<span class="src">' + (st.d.cat === k ? 'Select to show every category.' : 'Select to show only ' + g.esc(r.label) + '.') + '</span>';
      return h;
    }
    function show(t) { var st = el._vcShare; if (!st.d.tip) return; var h = tipFor(t); if (!h) return; var b = t.getBoundingClientRect(); cur = t; st.d.tip.show(h, b.left + Math.min(b.width / 2, 200), b.top, t); }
    function hide() { if (cur) { cur = null; var st = el._vcShare; if (st.d.tip) st.d.tip.hide(); } }
    function markOf(t) { var m = t && t.closest && t.closest('[data-cat]'); return m && el.contains(m) ? m : null; }
    el.addEventListener('pointerover', function (e) { var m = markOf(e.target); if (m && m !== cur) show(m); });
    el.addEventListener('pointerout', function (e) { var m = markOf(e.target); if (m && !(e.relatedTarget && m.contains(e.relatedTarget))) hide(); });
    el.addEventListener('focusin', function (e) { var m = markOf(e.target); if (m) show(m); });
    el.addEventListener('focusout', function () { hide(); });
  }

  window.VDMCharts = window.VDMCharts || {};
  window.VDMCharts.share = { draw: draw };
})();
