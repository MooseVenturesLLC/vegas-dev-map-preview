/* Dashboard chart part: sizes (square footage, honestly partial).
 * Registers VDMCharts.sizes = { draw(el, d) } and does nothing else at load. See app/briefs/dashboard-charts.md.
 * Shows: the published total and for how many of how many projects it is published (a coverage bar), then each sized
 * project as a row (name as a project link, a bar, the figure, its source link and date), largest first, then one line
 * on the rest. With no sized project it says so in one line and draws nothing else. Everything is computed from d.
 */
(function () {
  'use strict';
  var LIMIT = 12;   // rows shown before "Show all"; presentation only
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function dateText(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    return m ? MON[+m[2] - 1] + '\u00a0' + (+m[3]) + ', ' + m[1] : '';
  }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  var FB = { nonTourism: ['#1c40b4', '#8ea4f5'], tourism: ['#5ba727', '#8fcf63'], transportation: ['#5de2ef', '#7fe8f2'] };
  function cv(pre, k, i) { return 'var(--' + pre + '-' + k + (FB[k] ? ', ' + FB[k][i] : '') + ')'; }
  /* "square feet of the facility" -> "The facility": the unit is already on the figure */
  function measures(s) {
    s = String(s || '').trim().replace(/^square (feet|foot)\b\s*(,\s*|of\s+)?/i, '');
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  }
  function isUrl(u) { return /^https?:\/\//i.test(String(u || '')); }
  /* "3.4 M sq ft" -> number and unit apart, for the big figure */
  function split(s) { var m = /^([\d.,]+)\s*(.*)$/.exec(s); return m ? { n: m[1], u: m[2] } : { n: s, u: '' }; }

  function draw(el, d) {
    var f = d.fmt, esc = f.esc;
    el.classList.add('vc-sizes');
    var P = d.projects || [], n = P.length;
    var catName = d.cat ? f.esc(d.catLabel(d.cat)) /* site controls: esc */ + ' ' : '';
    var sized = P.filter(function (p) { return typeof p.sqft === 'number' && p.sqft > 0; })
      .sort(function (a, b) { return b.sqft - a.sqft || a.name.localeCompare(b.name); });
    var k = sized.length, rest = n - k;

    if (!k) {
      var elsewhere = d.cat ? (d.all || []).filter(function (p) { return typeof p.sqft === 'number' && p.sqft > 0; }).length : 0;
      el.innerHTML = '<p class="vc-take vc-sizes-none">' +
        (n ? (d.cat ? 'None of the ' + f.plural(n, catName + 'project') + ' has a published square footage yet' +
          (elsewhere ? '; ' + f.int(elsewhere) + ' in other categories ' + (elsewhere === 1 ? 'does' : 'do') + '.' : '.') :
          'No project on today\u2019s list has a published square footage.') : 'No projects are shown.') + '</p>';
      return;
    }

    var total = sized.reduce(function (s, p) { return s + p.sqft; }, 0), top = sized[0], max = top.sqft;

    var take;
    if (k === 1) take = 'Published for one project: ' + esc(top.name) + '.';
    else take = (top.sqft / total >= 0.1 ? esc(top.name) + ' alone is ' + f.share(top.sqft, total) + ' of the published total.' : 'The largest is ' + esc(top.name) + ', ' + f.sqft(top.sqft) + '.');

    var big = split(f.sqft(total));
    var sum = '<div class="vc-sizes-sum"><div class="vc-sizes-sa">' +
      '<p class="vc-sizes-big"><span class="vc-sizes-bn">' + esc(big.n) + '</span>' + (big.u ? '<span class="vc-sizes-bu">' + esc(big.u) + '</span>' : '') + '</p>' +
      '<p class="vc-sizes-bl">published for <b>' + f.int(k) + '</b> of ' + f.plural(n, catName + 'project') + '</p></div><div class="vc-sizes-sb">' +
      '<div class="vc-sizes-cov" role="img" aria-label="' + esc('A size is published for ' + k + ' of ' + n + ' projects, ' + f.share(k, n) + '; ' + rest + ' have none') + '">' +
        '<span class="vc-sizes-cov-a" style="width:' + Math.max(k / n * 100, 1).toFixed(2) + '%"></span></div>' +
      '<p class="vc-sizes-cov-k"><span><i class="vc-sizes-ka"></i>' + f.share(k, n) + ' with a size</span>' +
        (rest ? '<span><i class="vc-sizes-kb"></i>' + f.share(rest, n) + ' without</span>' : '') + '</p>' +
      '</div></div>';

    var showAll = !!el._vcSizesAll, list = showAll ? sized : sized.slice(0, LIMIT);
    var rows = list.map(function (p, i) {
      var x = d.extra && d.extra[p.id] && d.extra[p.id].sqft || {};
      var src = x.source, dt = dateText(x.date), ms = measures(x.measures);
      var w = Math.max(p.sqft / max * 100, 0.6).toFixed(2);
      var srcHtml;
      if (isUrl(src)) srcHtml = '<a class="vc-sizes-sl" href="' + esc(src) + '" target="_blank" rel="noopener"' +
        ' aria-label="' + esc('Source for ' + p.name + ': ' + (host(src) || 'web page') + (dt ? ', published ' + dt : '') + '. Opens in a new tab') + '">Source<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5h5v5M9.5 2.5 3 9"/></svg></a>';
      else srcHtml = src ? '<span class="vc-sizes-sx">' + esc(src) + '</span>' : '<span class="vc-sizes-sx">No source link</span>';
      return '<li class="vc-sizes-row" data-id="' + esc(p.id) + '">' +
        '<span class="vc-sizes-nm"><span class="vc-sizes-rk" aria-hidden="true">' + (i + 1) + '</span><i class="vc-sizes-dot" style="--c:' + cv('c', p.category, 0) + '" aria-hidden="true"></i>' +
          '<span class="vc-sizes-nt"><a href="' + esc(d.link(p.id)) + '" data-id="' + esc(p.id) + '"' +
          ' aria-label="' + esc(p.name + ', ' + f.int(p.sqft) + ' square feet, ' + p.categoryLabel + '. Open on the map') + '">' + (f.name ? f.name(p.name) : esc(p.name)) + '</a>' +
          (ms ? '<small class="vc-sizes-ms">' + esc(ms).replace(/; the source .*$/, '<span class="adm">$&</span>') + '</small>' : '') + '</span></span>' +
        '<span class="vc-sizes-trk" aria-hidden="true"><i style="width:' + w + '%;--t:' + cv('c', p.category, 0) + '"></i></span>' +
        '<b class="vc-sizes-v">' + f.sqft(p.sqft) + '</b>' +
        '<span class="vc-sizes-src adm">' + srcHtml + (dt ? '<small>' + dt + '</small>' : '') + '</span>' +
        '</li>';
    }).join('');

    var more = k > LIMIT ? '<button type="button" class="vc-sizes-more" aria-expanded="' + showAll + '"' +
      ' aria-label="' + (showAll ? 'Show only the ' + LIMIT + ' largest sized projects' : 'Show all ' + k + ' sized projects') + '">' +
      (showAll ? 'Show the ' + LIMIT + ' largest only' : 'Show all ' + f.int(k) + ' sized projects') + '</button>' : '';

    var on = d.flt && d.flt.sized;
    var see = d.filter ? '<button type="button" class="vc-sizes-see" aria-pressed="' + !!on + '">' + (on ? 'Listed in the table below' : 'See ' + (k === 1 ? 'it' : 'these ' + f.int(k)) + ' in the table') + '</button>' : '';
    var restLine = '<p class="vc-sizes-rest"><i aria-hidden="true"></i>' + (rest ?
      'The other ' + f.int(rest) + ' ' + (rest === 1 ? 'has' : 'have') + ' no published size and ' + (rest === 1 ? 'is' : 'are') + ' not in the total.' :
      'Every ' + (catName ? catName + 'project' : 'project') + ' shown has a published size.') + '</p>';

    el.innerHTML = '<p class="vc-take">' + take + '</p>' +
      '<div class="vc-sizes-wrap">' + sum +
        '<div class="vc-sizes-main">' +
          '<div class="vc-sizes-hd" aria-hidden="true"><span>Project</span><span class="vc-sizes-hv">Size</span><span class="vc-sizes-hs adm">Source</span></div>' +
          '<ol class="vc-sizes-list" aria-label="' + esc('Projects with a published size, largest first') + '">' + rows + '</ol>' + more + restLine + see +
        '</div>' +
      '</div>';

    if (!el._vcSizesOn) {
      el._vcSizesOn = true;
      el.addEventListener('click', function (e) {
        var sb = e.target.closest && e.target.closest('.vc-sizes-see');
        if (sb && el._vcSizesD && el._vcSizesD.filter) { el._vcSizesD.filter('sized', 1); return; }
        var b = e.target.closest && e.target.closest('.vc-sizes-more');
        if (!b || !el.contains(b)) return;
        el._vcSizesAll = !el._vcSizesAll;
        draw(el, el._vcSizesD);
        var nb = el.querySelector('.vc-sizes-more'); if (nb) nb.focus();
      });
    }
    el._vcSizesD = d;
  }

  window.VDMCharts = window.VDMCharts || {};
  window.VDMCharts.sizes = { draw: draw };
})();
