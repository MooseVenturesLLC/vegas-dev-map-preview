/* Vegas Dev Map dashboard: its own screen, one long page that sums up every project.
 *
 * Reads the map's own project list (VDMData.load(), app/data/projects.json) and two small files:
 *   app/data/history.json        one row per dated, real observation of the whole list
 *   app/data/project-extra.json  facts the list lacks (square footage), each with its source and date
 * Nothing is invented and nothing about the data is typed in: every figure, date and source on the page is computed
 * from these files. An undisclosed cost is left out of every total, median and ranking (never counted as zero) and
 * takes no area in the money picture; a missing size is left out; a project with no year is "To be decided"; the
 * over-time chart draws only the rows that exist, a long stretch with no reading is drawn as a gap, and a measure
 * with fewer than two dated readings draws no line and says so.
 *
 * The screen: one fixed header (brand, the sections, the way back), the opening (headline, the category choice, one
 * band of headline figures), then the sections. Four chart parts are built beside this file (charts/when.js,
 * bands.js, share.js, sizes.js, the contract in app/briefs/dashboard-charts.md); this file mounts them with
 * VDMCharts.<part>.draw(el, d) and redraws them on a category change and a width change.
 *
 * Two ways to open it:
 *   on its own, at app/dashboard/ ("Back to the map" is an ordinary link to ../site/);
 *   as a layer over the live map (app/ui/ui.js opens it in a frame as index.html?layer=1). Then nothing here leaves the
 *   page: "Back to the map", the logo and Escape ask the map to close the layer; a project asks the map to close the
 *   layer and open that project; a place button asks the map to go to that place. The messages are
 *   { vdmDash: 'close' | 'open' | 'jump' | 'ready', id } posted to the map page (same origin only).
 *
 * The valley picture (assets/valley.jpg) is our own map, taken with tools/shot.py from
 *   app/dashboard/test/bounds.html?w=1600&h=1000  (app/site/index.html?shot=1&ui=0#v=-115.1398,36.1699,10 in a fixed
 *   1600 by 1000 frame, so the picture tool's resize does not move the camera)
 * At that view the map is flat and north up and the world frame is linear in longitude and latitude, so a place sits
 * on the picture at a straight-line position between the frame's edges, read from the map's own camera with
 * VDM.ctx.map.unproject() at the frame's corners in the same run (printed by the test page):
 *   top left (-115.6889021662194, 36.44785205373382), bottom right (-114.59069783378057, 35.891947946266185)
 *
 * Switches (testing and pictures only):
 *   ?cat=<nonTourism|tourism|transportation>   the category filter (also written to the address when chosen)
 *   ?area=<strip|downtown|central|henderson|nlv|west|south|jean|boulder|mesquite|laughlin>   the table's area filter
 *   ?st=<construction|planned>   the table's status tab        ?measure=<count|cost|sqft>   the chart's measure
 *   ?history=<file> / ?extra=<file>   read from app/dashboard/test/<file> (a bar on the page says it is test data)
 *   ?view=kpis|time|map|area|cat|status|tl|money|top|bands|table   show only that element   ?hot=<n>   chart tooltip
 *   ?sort=<name|cat|status|cost|done|area>&dir=<asc|desc>   ?q=<text>   ?scroll=<px> or ?scroll=<section id>
 *   ?motion=1   play the entrance in a test browser too (on this page, or on the map page for the layer)
 *   ?layer=1   the page is the map's layer (set by app/ui/ui.js; on its own, outside a frame, it changes nothing)
 */
(function () {
  'use strict';

  var Q = new URLSearchParams(location.search);
  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };
  /* THE ADMIN SIDE (the partner's note 15, 2026-12-22): sources and notes on method show only in dev mode, the switch
     behind the map's logo. They wear the class 'adm', which dashboard.css hides until <html> carries 'is-admin'. Read at
     load and each time the map shows this layer again. Hidden, not locked: the figures' files stay as they are. */
  function admin() { try { return !!(window.VDMSite && VDMSite.dev && VDMSite.dev()); } catch (e) { return false; } }
  function adminMark() { document.documentElement.classList.toggle('is-admin', admin()); }
  adminMark();
  var CATS = (window.VDMSite && VDMSite.order()) /* site controls */ || ['nonTourism', 'tourism', 'transportation'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_L = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  var MINUS = '\u2212';
  var PIC = { w: -115.6889021662194, e: -114.59069783378057, n: 36.44785205373382, s: 35.891947946266185 };
  var LAYER = Q.get('layer') === '1' && window.parent && window.parent !== window;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* -------------------------------------------------------------- small helpers */
  /* the last two words of a line of text held together, so the last word never stands alone */
  function nw(h) { return String(h).replace(/ (\S+)$/, '\u00a0$1'); }
  /* a name in HTML: escaped, and never broken at a hyphen between letters ("Mixed-Use" stays whole) */
  function nm(s) { return esc(String(s).replace(/ (\S+)$/, '\u00a0$1')).replace(/(\S*\w-\w\S*)/g, '<span class="nb">$1</span>'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function int(n) { return Math.round(n).toLocaleString('en-US'); }
  /* money, one rule for the whole dashboard, changes included: at most three significant digits, millions and thousands
     whole from 10 up ($420 M, $157 M, $81 M, $2.5 M, $27.5 B) and never a trailing ".0"; money1 is the same but keeps one decimal for billions, so $3.0 B and $2.1 B line up.
     Every figure of money on the page (and in the chart parts, through d.fmt) comes from these two. */
  function money(n) {
    if (n === null || n === undefined || !isFinite(n)) return '';
    var U = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']], neg = n < 0, a = Math.abs(n);
    for (var i = 0; i < U.length; i++) {
      if (a < U[i][0] * 0.9995) continue;
      var x = a / U[i][0], r = x >= (i ? 9.95 : 99.95) ? Math.round(x) : Math.round(x * 10) / 10;   // $81 M, $2.5 M, $27.5 B; the 0.9995 above rolls $999.7 M up to $1 B
      return (neg ? '-' : '') + '$' + (r % 1 === 0 ? r.toFixed(0) : r.toFixed(1)) + '\u00a0' + U[i][1];
    }
    return (neg ? '-' : '') + '$' + Math.round(a).toLocaleString('en-US');
  }
  function money1(n) {
    if (n !== null && n !== undefined && Math.abs(n) >= 0.9995e9 && Math.abs(n) < 99.95e9) return (n < 0 ? '-' : '') + '$' + (Math.round(Math.abs(n) / 1e8) / 10).toFixed(1) + '\u00a0B';
    return money(n);
  }
  function sqft(n) {
    function d(x) { var r = Math.round(x * 10) / 10; return r % 1 === 0 ? r.toFixed(0) : r.toFixed(1); }
    if (n >= 1e6) return d(n / 1e6) + '\u00a0M sq\u00a0ft';
    if (n >= 1e3) return Math.round(n / 1e3) + '\u00a0K sq\u00a0ft';
    return int(n) + '\u00a0sq\u00a0ft';
  }
  function pct(d, base) { if (!base) return ''; var p = d / base * 100, r = Math.abs(p) < 10 ? Math.round(p * 10) / 10 : Math.round(p); return (r > 0 ? '+' : r < 0 ? MINUS : '') + Math.abs(r) + '%'; }
  function share(a, b) { return b ? Math.round(a / b * 100) + '%' : ''; }
  function signed(d, f) { return d === 0 ? 'No change' : (d > 0 ? '+' : MINUS) + f(Math.abs(d)); }
  function safeName(s) { return s && /^[a-z0-9][a-z0-9._-]*\.json$/i.test(s) ? s : null; }
  function day(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; }
  function dateText(t) { var d = new Date(t); return MONTHS[d.getUTCMonth()] + '\u00a0' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }
  function getJSON(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); }); }
  function svg(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function niceStep(raw) { var p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
  function mapLink(id) { return '../site/?sel=' + encodeURIComponent(id); }
  function catLabel(k) { return VDMData.CATEGORIES[k] ? VDMData.CATEGORIES[k].label : ''; }
  function plural(n, one, many) { return int(n) + '\u00a0' + (n === 1 ? one : (many || one + 's')); }
  function sum(list) { return list.reduce(function (s, p) { return s + p.cost; }, 0); }
  function costed(list) { return list.filter(function (p) { return p.cost !== null; }); }
  function byCost(a, b) { return (b.cost === null ? -1 : b.cost) - (a.cost === null ? -1 : a.cost) || a.name.localeCompare(b.name); }
  function onResize(el, fn) { var w = el.clientWidth; window.addEventListener('resize', function () { if (el.clientWidth !== w) { w = el.clientWidth; fn(); } }); }
  function median(vals) { if (!vals.length) return null; var v = vals.slice().sort(function (a, b) { return a - b; }), m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; }
  function pcw(v, max) { return max > 0 ? Math.max(v > 0 ? 1.5 : 0, v / max * 100).toFixed(1) + '%' : '0%'; }
  function sqftSum(list) { return list.reduce(function (a, p) { return a + p.sqft; }, 0); }
  var ARROW = { up: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 11l4-4 2.5 2.5L13 6M10 6h3v3"/></svg>', down: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5l4 4 2.5-2.5L13 10M10 10h3V7"/></svg>', flat: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10"/></svg>' };
  function dir(d) { return d > 0 ? 'up' : d < 0 ? 'down' : 'flat'; }
  /* a change: sign, arrow and colour together, never colour alone */
  function badge(d, f, base) { return '<span class="bdg ' + dir(d) + '">' + ARROW[dir(d)] + signed(d, f) + (d && base ? ' <span>' + pct(d, base) + '</span>' : '') + '</span>'; }

  /* -------------------------------------------------------------- what each project's completion means */
  /* The feed gives years, quarters, seasons, months and "TBD". Group by the year written in the text; no year is TBD. */
  function completion(text) {
    var t = String(text || '').trim(), m = /\b(20\d{2})\b/.exec(t);
    if (!m) return { year: null, key: Infinity, text: t || 'TBD' };
    var y = +m[1], s = t.toLowerCase(), sub = 0, q = /\bq([1-4])\b/.exec(s);
    if (q) sub = +q[1] * 3;
    else { for (var i = 0; i < 12; i++) if (s.indexOf(MONTHS_L[i]) >= 0) { sub = i + 1; break; } }
    if (!sub) { if (/spring/.test(s)) sub = 5; else if (/summer/.test(s)) sub = 8; else if (/fall|autumn/.test(s)) sub = 11; else if (/winter/.test(s)) sub = 12; }
    return { year: y, key: y * 100 + sub, text: t };
  }

  /* -------------------------------------------------------------- areas */
  /* Each project is put in ONE area by its point on the map (the record's longitude and latitude), tested in this order;
     the first rule that fits wins. These are areas drawn for this summary, not city limits. A project that is a line
     (a pipeline, a rail line, a bus route, a power line) counts where its map point sits. */
  function km(p, lng, lat) { var dx = (p.lng - lng) * 111.32 * Math.cos(lat * Math.PI / 180), dz = (p.lat - lat) * 110.57; return Math.sqrt(dx * dx + dz * dz); }
  var AREAS = [
    { key: 'mesquite', label: 'Mesquite', rule: 'within 20 km of the center of Mesquite', test: function (p) { return km(p, -114.0672, 36.8055) <= 20; } },
    { key: 'laughlin', label: 'Laughlin', rule: 'within 20 km of the center of Laughlin', test: function (p) { return km(p, -114.573, 35.1678) <= 20; } },
    { key: 'boulder', label: 'Boulder City', rule: 'within 8 km of the center of Boulder City', test: function (p) { return km(p, -114.8358, 35.978) <= 8; } },
    { key: 'jean', label: 'Jean and the far south', rule: 'south of latitude 35.85, along the I-15 toward Jean', test: function (p) { return p.lat < 35.85; } },
    { key: 'strip', label: 'The Strip corridor', rule: 'Las Vegas Boulevard from Sahara Avenue to the south end of the airport, with the convention center and the resorts just west of the I-15 (longitude 115.205 to 115.145 west, latitude 36.065 to 36.147 north)', test: function (p) { return p.lng >= -115.205 && p.lng <= -115.145 && p.lat >= 36.065 && p.lat <= 36.147; } },
    { key: 'downtown', label: 'Downtown', rule: 'within 2.5 km of Fremont Street at Las Vegas Boulevard', test: function (p) { return km(p, -115.1446, 36.1707) <= 2.5; } },
    { key: 'nlv', label: 'North Las Vegas', rule: 'north of latitude 36.19 and east of longitude 115.175 west; Nellis Air Force Base and the Apex pipeline count here', test: function (p) { return p.lat >= 36.19 && p.lng > -115.175; } },
    { key: 'west', label: 'Summerlin and the west', rule: 'west of longitude 115.205 west, from the southwest up to the northwest', test: function (p) { return p.lng < -115.205; } },
    { key: 'henderson', label: 'Henderson', rule: 'south of latitude 36.075 and east of longitude 115.145 west', test: function (p) { return p.lat < 36.075 && p.lng > -115.145; } },
    { key: 'south', label: 'South of the Strip', rule: 'the rest of the valley south of latitude 36.065, along Las Vegas Boulevard', test: function (p) { return p.lat < 36.065; } },
    { key: 'central', label: 'Central and east Las Vegas', rule: 'everything else in the valley: UNLV and Maryland Parkway, the east side and the near north', test: function () { return true; } }
  ];
  var AREA_BY = {}; AREAS.forEach(function (a) { AREA_BY[a.key] = a; });
  var AREA_ORDER = ['strip', 'downtown', 'central', 'henderson', 'nlv', 'west', 'south', 'jean', 'boulder', 'mesquite', 'laughlin'];
  function areaOf(p) { for (var i = 0; i < AREAS.length; i++) if (AREAS[i].test(p)) return AREAS[i]; return AREA_BY.central; }

  /* -------------------------------------------------------------- load */
  var histName = safeName(Q.get('history')), extraName = safeName(Q.get('extra'));
  var HIST_URL = histName ? 'test/' + histName : '../data/history.json';
  var EXTRA_URL = extraName ? 'test/' + extraName : '../data/project-extra.json';
  if (histName || extraName) {
    var tb = $('testbar'); tb.hidden = false;
    tb.textContent = 'Test data: ' + [histName && 'history from test/' + histName, extraName && 'project facts from test/' + extraName].filter(Boolean).join(', ') + '. These figures are not the published ones.';
  }
  var VIEW = Q.get('view'), VIEWS = { kpis: 'kpis', time: 'time', map: 'map', area: 'area', cat: 'bycat', status: 'bystatus', tl: 'tl', done: 'tl', money: 'moneyc', bands: 'bands', table: 'all' };
  if (LAYER) document.documentElement.classList.add('is-layer');

  Promise.all([
    VDMData.load(),
    getJSON(HIST_URL).catch(function () { return null; }),
    getJSON(EXTRA_URL).catch(function () { return {}; })
  ]).then(function (r) { build(r[0], r[1], r[2] || {}); })
    .catch(function (e) {
      if (window.console) console.error(String(e && e.stack || e).replace(/\n/g, ' | '));
      var b = $('body'); if (b) { b.hidden = false; $('ov-lead').textContent = 'The project list could not be loaded. Please try again in a moment.'; }
    });

  /* -------------------------------------------------------------- state */
  var D, BYID = {};
  var S = { cat: CATS.indexOf(Q.get('cat')) >= 0 ? Q.get('cat') : '' };
  /* has the list moved since the newest dated reading? Then the list wins for "now" */
  function nowMoved() { var H = D.history, L = H[H.length - 1], N = D.now; return !!L && (L.count !== N.count || L.costCount !== N.costCount || L.costSum !== N.costSum); }
  function hasChange() { return D.history.length >= 2 || nowMoved(); }
  function shown() { return D.projects.filter(function (p) { return !S.cat || p.category === S.cat; }); }

  function build(data, hist, extra) {
    var projects = data.projects.map(function (p) {
      var x = extra && extra[p.id], sf = x && x.sqft && typeof x.sqft.value === 'number' && x.sqft.value > 0 ? x.sqft.value : null;
      var px = (p.lng - PIC.w) / (PIC.e - PIC.w), py = (PIC.n - p.lat) / (PIC.n - PIC.s);
      var sl = String(p.statusLabel || '');   // one spelling of a status everywhere: sentence case
      return Object.assign({}, p, { statusLabel: sl.charAt(0) + sl.slice(1).toLowerCase(), done: completion(p.completion), sqft: sf, px: px, py: py, area: areaOf(p) });
    });
    var allC = costed(projects);
    // "now" always comes from the list itself; history.json is only for the past and the change
    D = { projects: projects, n: projects.length, history: cleanHistory(hist), extra: extra || {}, now: { count: projects.length, costCount: allC.length, costSum: sum(allC), sqftCount: 0, sqftSum: 0 } };
    projects.forEach(function (p) { BYID[p.id] = p; });
    if (VIEWS[VIEW]) {
      var el = $(VIEWS[VIEW]), sec = el.closest('.sec');
      document.body.classList.add('only'); el.classList.add('is-only'); if (sec) sec.classList.add('is-only-sec');
    }
    $('body').hidden = false;
    catsInit(); pinsInit(); timeInit(); tableInit(); partsInit(); tocInit(); layerInit();
    pileInit(); tipDelegate($('body')); roveInit($('body')); sparkInit($('body')); filterClickInit();
    render();
    $('body').setAttribute('aria-busy', 'false');
    document.documentElement.setAttribute('data-ready', '1');
    var land = LAYER ? null : TOC.find(location.hash);
    if (land && land.i > 0) { if (!PICTURE) document.documentElement.classList.remove('is-pre', 'is-play'); }   // a section far down is simply there, no entrance to fight the landing
    else entranceStart();
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add('is-live'); }); });
    var sc = Q.get('scroll');
    var se = sc && $(sc) ? ($(sc).closest('.sec') || $(sc)) : null;   // the window itself is scrolled (scrollIntoView left some pictures blank)
    if (se) window.scrollTo(0, Math.max(0, se.getBoundingClientRect().top + window.pageYOffset - hdrBottom() - 16)); else if (+sc > 0) window.scrollTo(0, +sc);
    else if (land) TOC.land(land);
  }

  function render() {
    catsDraw(); overview(); pinsDraw(); fitStage(); placesDraw(); areaDraw(); statusDraw(); rowsDraw(); howDraw();
    partsDraw(); timeDraw();
    $('time-filter').hidden = !S.cat;
    $('dots').classList.toggle('has-cat', !!S.cat);   // the chosen category's dots at full strength, as on the map
    var chip = $('catchip');
    chip.hidden = !S.cat;
    document.documentElement.classList.toggle('has-cat', !!S.cat);
    if (S.cat) chip.innerHTML = '<i class="dot" style="--c:var(--c-' + S.cat + ')"></i>' + esc(catLabel(S.cat)) + ' only<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg><span class="sr">. Show every category</span>';
  }

  /* choose a category ('' shows all); the address keeps it */
  function setCat(c) {
    c = CATS.indexOf(c) >= 0 ? c : '';
    if (c === S.cat) return;
    S.cat = c;
    var u = new URL(location.href);
    if (S.cat) u.searchParams.set('cat', S.cat); else u.searchParams.delete('cat');
    history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    hideTip(); pickClose(); render();
  }

  function cleanHistory(h) {
    if (!Array.isArray(h)) return [];
    return h.map(function (r) {
      return { t: day(r.date), date: r.date, count: +r.count, costCount: +r.costCount || 0, costSum: +r.costSum || 0, sqftCount: +r.sqftCount || 0, sqftSum: +r.sqftSum || 0, source: String(r.source || '') };
    }).filter(function (r) { return isFinite(r.t) && isFinite(r.count); }).sort(function (a, b) { return a.t - b.t; });
  }

  /* ---------------------------------------------------- the category choice: one control in the opening */
  var ICON = { nonTourism: 'icon-non-tourism.svg', tourism: 'icon-tourism.svg', transportation: 'icon-transportation.svg' };
  function catsInit() {
    $('cats').addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (b) setCat(b.getAttribute('data-cat')); });
    $('catchip').addEventListener('click', function () { setCat(''); });
  }
  function catsDraw() {
    $('cats').innerHTML = '<button type="button" class="cat-b is-all" data-cat="" aria-pressed="' + !S.cat + '">All <b>' + D.n + '</b></button>' + CATS.map(function (k) {
      var n = D.projects.filter(function (p) { return p.category === k; }).length;
      return '<button type="button" class="cat-b" data-cat="' + k + '" aria-pressed="' + (S.cat === k) + '" aria-label="' + esc(catLabel(k) + ', ' + plural(n, 'project') + '. Show only this category') + '">' +
        '<span class="cat-mark" style="--c:var(--c-' + k + ')"><img src="../ui/assets/' + ICON[k] + '" alt=""></span>' + esc(catLabel(k)) /* site controls: esc */ + ' <b>' + n + '</b></button>';
    }).join('');
  }

  /* ---------------------------------------------------- the opening: headline, the total and the headline figures */
  function nextYear() { var H = D.history, L = H[H.length - 1]; return (L ? new Date(L.t).getUTCFullYear() : new Date().getUTCFullYear()) + 1; }
  function overview() {
    var P = shown(), n = P.length, cs = costed(P), total = sum(cs), H = D.history, F = H[0], L = H[H.length - 1];
    $('ov-date').textContent = L ? 'As of ' + dateText(L.t).replace('\u00a0', ' ') : '';
    $('ov-lead').textContent = (S.cat ? int(n) + ' ' + catLabel(S.cat) + ' projects' : int(n) + ' projects across Southern Nevada') + ', under construction or planned.';

    // the hero: the total disclosed cost, its change since the first reading and its line; with a category, its share
    var chg = '', note = '', N = D.now, two = F && hasChange();
    if (S.cat) {
      var allSum = D.now.costSum;
      if (allSum > 0) chg = '<p class="hero-sh"><b>' + share(total, allSum) + '</b>of the ' + money1(allSum) + ' disclosed by all projects</p>' +
        '<div class="split hero-shb" role="img" aria-label="' + esc(catLabel(S.cat) + ': ' + share(total, allSum) + ' of all disclosed cost') + '"><span class="a" style="flex:' + total + '"></span><span class="b" style="flex:' + (allSum - total) + '"></span></div>';
      // the three categories' disclosed cost on one scale, the chosen one marked
      var cs3 = CATS.map(function (k) { return { k: k, v: sum(costed(D.projects.filter(function (p) { return p.category === k; }))) }; }), m3 = Math.max.apply(null, cs3.map(function (c) { return c.v; })) || 1;
      if (allSum > 0) chg += '<div class="hero-cats" role="list" aria-label="Disclosed cost by category">' + cs3.map(function (c) {
        return '<button type="button" class="hc' + (c.k === S.cat ? ' is-on' : '') + '" role="listitem" data-tk="hcat:' + c.k + '" data-mk aria-pressed="' + (c.k === S.cat) + '" aria-label="' + esc(catLabel(c.k) + ': ' + (c.v ? money1(c.v) : 'no disclosed cost') + '. ' + (c.k === S.cat ? 'Show every category' : 'Show only this category')) + '"><span class="hc-n"><i class="dot" style="--c:var(--c-' + c.k + ')"></i>' + esc(catLabel(c.k)) + '</span>' +
          '<span class="hc-t"><i style="width:' + pcw(c.v, m3) + '"></i></span><b>' + (c.v ? money1(c.v) : '<span class="nd">None</span>') + '</b></button>';
      }).join('') + '</div>';
    }
    else if (two) chg = '<p class="chgline">' + badge(N.costSum - F.costSum, money1, F.costSum) + '<span>since ' + dateText(F.t) + '</span></p>' + spark('cost', 'hero-spark');
    else if (L) note = 'Changes will show as the list is updated.';
    // with every category shown, the three categories' disclosed cost fill the card's middle (real figures, no gap)
    if (!S.cat && D.now.costSum > 0) {
      var c3 = CATS.map(function (k) { return { k: k, v: sum(costed(D.projects.filter(function (p) { return p.category === k; }))) }; }), mx3 = Math.max.apply(null, c3.map(function (c) { return c.v; })) || 1;
      chg += '<div class="hero-cats is-all" role="list" aria-label="Disclosed cost by category">' + c3.map(function (c) {
        return '<button type="button" class="hc" role="listitem" data-tk="hcat:' + c.k + '" data-mk aria-label="' + esc(catLabel(c.k) + ': ' + (c.v ? money1(c.v) + ', ' + share(c.v, D.now.costSum) + ' of all disclosed cost' : 'no disclosed cost') + '. Show only this category') + '">' +
          '<span class="hc-n"><i class="dot" style="--c:var(--c-' + c.k + ')"></i>' + esc(catLabel(c.k)) + '</span>' +
          '<span class="hc-t"><i style="width:' + pcw(c.v, mx3) + '"></i></span><b>' + (c.v ? money1(c.v) : '<span class="nd">None</span>') + '</b></button>';
      }).join('') + '</div>';
    }
    // how many disclose a cost: a split bar (solid: disclosed; ring: not disclosed); the one honest line stays here
    var nd = n - cs.length;
    $('total').innerHTML = '<p class="hero-k">Total disclosed cost' + (S.cat ? ', ' + esc(catLabel(S.cat)) : '') + '</p><p class="hero-v">' + money1(total) + '</p>' + chg +
      (note ? '<p class="hero-n">' + esc(note) + '</p>' : '') +
      '<div class="hero-d"><p class="hero-dl"><span><b>' + cs.length + '</b> disclose a cost</span><span><b>' + nd + '</b> do not</span></p>' +
      '<div class="split" role="group" aria-label="' + cs.length + ' of ' + n + ' projects disclose a cost, ' + nd + ' do not">' +
        (cs.length ? '<button type="button" class="a' + (FL.cost === 'has' ? ' is-f' : '') + '" style="flex:' + cs.length + '" data-tk="dis:has" data-sf="cost:has" aria-label="' + esc(plural(cs.length, 'project') + ' disclose a cost. List them in the table') + '"></button>' : '') +
        (nd ? '<button type="button" class="b' + (FL.cost === 'none' ? ' is-f' : '') + '" style="flex:' + nd + '" data-tk="dis:none" data-sf="cost:none" aria-label="' + esc(plural(nd, 'project') + ' do not disclose a cost. List them in the table') + '"></button>' : '') + '</div>' +
      '<p class="hero-n">' + (nd ? 'Undisclosed costs are left out, never counted as zero.' : 'Every project shown discloses its cost.') + '</p></div>';

    function st(k) { var l = P.filter(function (p) { return p.status === k; }), c = costed(l); return { n: l.length, c: c.length, sum: sum(c) }; }
    var uc = st('construction'), pl = st('planned'), med = median(cs.map(function (p) { return p.cost; }));
    var Y = nextYear(), dated = P.filter(function (p) { return p.done.year; }), soon = dated.filter(function (p) { return p.done.year <= Y; });
    var sized = P.filter(function (p) { return p.sqft !== null; });
    // every figure card: its name, its figure, one small picture from the same data, one short line; the pictures sit
    // at the same height in every card so a row ends together
    function card(k, v, pic, f, top, cls) {
      return '<div class="kpi' + (cls ? ' ' + cls : '') + '"><div class="kpi-top"><p class="kpi-k">' + k + '</p>' + (top || '') + '</div><p class="kpi-v">' + v + '</p>' +
        '<div class="kpi-pic">' + (pic || '') + '</div>' + (f ? '<p class="kpi-f">' + f + '</p>' : '') + '</div>';
    }
    function of() { return '<small>\u00a0of ' + int(n) + '</small>'; }

    // projects: the count's line over time (the whole list only: history is not kept by category), else its share of the list
    var pPic, pTop = '', pF;
    if (S.cat) { pPic = cover(n, D.n, 'cov:cat'); pF = 'of ' + D.n + ' on the map'; }
    else { pPic = two ? spark('count', 'kpi-spark') : ''; if (two) { pTop = badge(N.count - F.count, int); pF = 'since ' + dateText(F.t); } else pF = 'On the map today'; }

    // under construction against planned: one card, one split bar
    function half(o, k, lab, cls) {
      return '<div class="st-h' + (cls ? ' ' + cls : '') + '"><p class="kpi-k"><i class="g' + (k === 'planned' ? ' is-planned' : '') + '"></i>' + lab + '</p><p class="kpi-v">' + int(o.n) + of() + '</p>' +
        '<p class="kpi-f">' + (o.c ? '<span class="mny">' + money1(o.sum) + '</span> disclosed' : '<span class="nd">No cost disclosed</span>') + '</p></div>';
    }
    var stCard = '<div class="kpi wide kpi-st"><div class="st-2">' + half(uc, 'construction', 'Under construction') + half(pl, 'planned', 'Planned', 'is-r') + '</div>' +
      '<div class="kpi-pic">' + (n ? '<div class="st-bar" role="group" aria-label="' + esc(int(uc.n) + ' under construction, ' + share(uc.n, n) + '; ' + int(pl.n) + ' planned, ' + share(pl.n, n)) + '">' +
        (uc.n ? '<button type="button" class="a' + (R.st === 'construction' ? ' is-f' : '') + '" style="flex:' + uc.n + ' 1 0" data-tk="st:construction" data-sf="status:construction" aria-label="' + esc(int(uc.n) + ' under construction, ' + share(uc.n, n) + '. List them in the table') + '">' + (uc.n / n >= 0.08 ? share(uc.n, n) : '') + '</button>' : '') +
        (pl.n ? '<button type="button" class="b' + (R.st === 'planned' ? ' is-f' : '') + '" style="flex:' + pl.n + ' 1 0" data-tk="st:planned" data-sf="status:planned" aria-label="' + esc(int(pl.n) + ' planned, ' + share(pl.n, n) + '. List them in the table') + '">' + (pl.n / n >= 0.08 ? share(pl.n, n) : '') + '</button>' : '') + '</div>' : '') + '</div></div>';

    var sq = sized.length
      ? card('Square footage', sqft(sqftSum(sized)), sizedPic(sized, n), 'Published for ' + sized.length + ' of ' + n)
      : (function () {
        // with a category chosen, the absence is that category's, not the list's
        var other = S.cat ? D.projects.filter(function (p) { return p.sqft !== null; }).length : 0;
        // said calmly in words, with no empty bar
        var line = S.cat ? nw('No size is published for these ' + n + '.' + (other ? ' The ' + other + ' published ' + (other === 1 ? 'is' : 'are') + ' in other categories.' : ''))
          : nw('No project on today\u2019s list has a published size.');
        return card('Square footage', '<span class="sm-v">' + (S.cat ? 'None published' : sqNone().v) + '</span>', '<p class="kpi-none">' + esc(line) + '</p>', '', '', 'is-none');
      })();

    $('kpis').innerHTML =
      card('Projects', int(n), pPic, pF, pTop) + stCard +
      card('Typical disclosed cost', med !== null ? '<span class="mny">' + money1(med) + '</span>' : '<span class="nd">None</span>', costStrip(cs, med), cs.length ? 'Median of ' + plural(cs.length, 'cost') : '') +
      card('Expected by the end of ' + Y, int(soon.length) + of(), yearCols(P, Y), '<span class="nd">' + (n - dated.length) + ' to be decided</span>') +
      sq;
  }
  /* a share of a whole as a thin bar: k filled of n */
  function cover(k, n, tk) {
    return '<div class="cov"' + (tk ? ' tabindex="0" data-tk="' + tk + '" data-mk' : '') + ' role="img" aria-label="' + k + ' of ' + n + '"><i style="width:' + (n ? Math.max(k ? 1 : 0, k / n * 100).toFixed(2) : 0) + '%"></i></div>';
  }
  /* the projects with a published size as one bar (each its own segment, by size; hover names it), then how many of the
     list have one; a click on the coverage lists them in the table */
  function sizedPic(sized, n) {
    var tot = sqftSum(sized), L = sized.slice().sort(function (a, b) { return b.sqft - a.sqft; });
    return '<div class="szb" data-rove role="group" aria-label="' + esc('Projects with a published size, largest first') + '">' + L.map(function (p, i) {
      return '<a class="szb-s" href="' + mapLink(p.id) + '" data-id="' + esc(p.id) + '" data-mk data-ri tabindex="' + (i ? -1 : 0) + '" style="flex:' + p.sqft + ' 1 0;--c:var(--c-' + p.category + ')" aria-label="' + esc(p.name + ', ' + sqft(p.sqft) + '. Open on the map') + '"></a>';
    }).join('') + '</div>' +
      '<button type="button" class="cov is-btn' + (FL.sized ? ' is-f' : '') + '" data-tk="cov:sized" data-sf="sized:1" aria-label="' + esc('A size is published for ' + sized.length + ' of ' + n + ' projects. List them in the table') + '"><i style="width:' + Math.max(1, sized.length / n * 100).toFixed(2) + '%"></i></button>';
  }
  /* every disclosed cost as a dot on one line (a log scale, so a $3 M and a $3 B project both show), the median marked;
     each dot is its project (hover names it, a click opens it on the map; the arrow keys walk them) */
  function costStrip(cs, med) {
    var v = cs.filter(function (p) { return p.cost > 0; }).sort(function (a, b) { return a.cost - b.cost || a.name.localeCompare(b.name); });
    if (v.length < 2) return '';
    var mn = v[0].cost, mx = v[v.length - 1].cost, lo = Math.log(mn), span = Math.log(mx) - lo || 1;
    var x = function (c) { return ((Math.log(c) - lo) / span * 100).toFixed(2) + '%'; };
    return '<div class="cstrip">' +
      '<div class="cstrip-l" data-rove role="group" aria-label="' + esc('Disclosed costs from ' + money(mn) + ' to ' + money(mx) + ', median ' + money1(med) + '. Use the arrow keys to read each') + '">' +
      v.map(function (p, i) { return '<a class="cs-d" href="' + mapLink(p.id) + '" data-id="' + esc(p.id) + '" data-mk data-ri tabindex="' + (i ? -1 : 0) + '" style="left:' + x(p.cost) + '" aria-label="' + esc(p.name + ', ' + money1(p.cost) + '. Open on the map') + '"></a>'; }).join('') +
      '<b style="left:' + x(med) + '" data-tk="median" aria-hidden="true"></b></div>' +
      '<p class="cstrip-k"><span>' + money(mn) + '</span><span>' + money(mx) + '</span></p></div>';
  }
  /* projects by expected finish year as tiny columns, the years up to Y bright, then To be decided apart and muted;
     each column answers a hover and lists its projects in the table on a click */
  function yearCols(P, Y) {
    var ys = D.projects.map(function (p) { return p.done.year; }).filter(Boolean);
    if (!ys.length) return '';
    var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), cols = [], tbd = P.filter(function (p) { return !p.done.year; }).length, mx = tbd;
    for (var y = y0; y <= y1; y++) { var c = P.filter(function (p) { return p.done.year === y; }).length; cols.push({ y: y, n: c }); if (c > mx) mx = c; }
    mx = mx || 1;
    var first = true;
    function bar(key, c, cls, lab) {
      var t = first ? 0 : -1; first = false;
      return '<button type="button" class="yc ' + cls + (FL.year === key ? ' is-f' : '') + '" data-tk="yr:' + key + '" data-sf="year:' + key + '" data-ri tabindex="' + t + '" aria-label="' + esc(lab + ': ' + plural(c, 'project') + '. List them in the table') + '"><i style="height:' + (c ? Math.max(6, c / mx * 100) : 0).toFixed(1) + '%"></i></button>';
    }
    return '<div class="ycols" data-rove role="group" aria-label="Projects by expected finish year">' +
      '<div class="ycols-c"><div class="ycols-b">' + cols.map(function (c) { return bar(String(c.y), c.n, c.y <= Y ? 'is-soon' : '', String(c.y)); }).join('') + '</div>' +
      '<p class="ycols-k"><span>' + y0 + '</span><span>' + y1 + '</span></p></div>' +
      '<div class="ycols-c is-t"><div class="ycols-b">' + bar('tbd', tbd, 'is-tbd', 'To be decided') + '</div><p class="ycols-k"><span>TBD</span></p></div></div>';
  }

  /* the hover card of each mark this file draws, by its data-tk: "kind:value" */
  function screenTip(tk) {
    var i = tk.indexOf(':'), k = i < 0 ? tk : tk.slice(0, i), v = i < 0 ? '' : tk.slice(i + 1), P = shown(), n = P.length, cs = costed(P), tot = sum(cs);
    var act = 'Select to list them in the table.';
    function grp(title, l, base, baseWord, extra) {
      var c = costed(l), s = sum(c);
      return tipCard({ t: title, v: plural(l.length, 'project'), k: 'n', s: base ? share(l.length, base) + ' of ' + baseWord : '',
        rows: [['Disclosed cost', c.length ? '<span class="mny">' + money1(s) + '</span>' + (tot ? ', ' + share(s, tot) : '') : '<span class="nd">None</span>'],
          ['Disclose a cost', c.length + ' of ' + l.length]].concat(extra || []), note: act });
    }
    if (k === 'st') { var sl = P.filter(function (p) { return p.status === v; }); return grp(v === 'planned' ? 'Planned' : 'Under construction', sl, n, 'the ' + plural(n, 'project')); }
    if (k === 'dis') {
      if (v === 'has') return tipCard({ t: 'Disclose a cost', v: plural(cs.length, 'project'), k: 'n', s: share(cs.length, n) + ' of the ' + plural(n, 'project'), rows: [['Together', '<span class="mny">' + money1(tot) + '</span>']], note: act });
      return tipCard({ t: 'Do not disclose a cost', v: plural(n - cs.length, 'project'), k: 'n', s: share(n - cs.length, n) + ' of the ' + plural(n, 'project'), note: ['Left out of every total, never counted as zero.', act] });
    }
    if (k === 'yr') {
      var yl = P.filter(function (p) { return v === 'tbd' ? !p.done.year : p.done.year === +v; });
      return grp(v === 'tbd' ? 'Finish to be decided' : 'Expected to finish in ' + v, yl, n, 'the ' + plural(n, 'project'));
    }
    if (k === 'hcat') {
      var cl = D.projects.filter(function (p) { return p.category === v; }), cc = costed(cl), csum = sum(cc);
      return tipCard({ t: esc(catLabel(v)), v: csum ? money1(csum) : 'No disclosed cost', k: csum ? 'm' : 'nd', s: csum ? share(csum, D.now.costSum) + ' of all disclosed cost' : '',
        rows: [['Projects', int(cl.length)], ['Disclose a cost', cc.length + ' of ' + cl.length]], note: S.cat === v ? 'Select to show every category.' : 'Select to show only ' + esc(catLabel(v)) + '.' });
    }
    if (k === 'cov') {
      if (v === 'sized') { var sz = P.filter(function (p) { return p.sqft !== null; }); return tipCard({ t: 'A published size', v: sz.length + ' of ' + plural(n, 'project'), k: 'n', s: share(sz.length, n) + ' of the list', rows: [['Together', sqft(sqftSum(sz))]], note: ['The other ' + (n - sz.length) + ' have no published size and are not in the total.', act] }); }
      return tipCard({ t: esc(catLabel(S.cat)), v: plural(n, 'project'), k: 'n', s: share(n, D.n) + ' of the ' + D.n + ' on the map' });
    }
    if (k === 'median') { var med = median(cs.map(function (p) { return p.cost; })); return tipCard({ t: 'Typical disclosed cost', v: money1(med), s: 'The median: half of the ' + cs.length + ' disclosed costs are above it, half below' }); }
    if (k === 'area') {
      var al = P.filter(function (p) { return p.area.key === v; }), top = al.slice().sort(byCost)[0];
      return grp(esc(AREA_BY[v].label), al, n, 'the ' + plural(n, 'project'), top && top.cost !== null ? [['Largest', esc(top.name)]] : []);
    }
    if (k === 'mix') {
      var pr = v.split(':'), ml = P.filter(function (p) { return p.status === pr[0] && p.category === pr[1]; }), stn = P.filter(function (p) { return p.status === pr[0]; }).length;
      return tipCard({ t: (pr[0] === 'planned' ? 'Planned' : 'Under construction') + ', ' + esc(catLabel(pr[1])), v: plural(ml.length, 'project'), k: 'n', s: share(ml.length, stn) + ' of the ' + stn + ' ' + (pr[0] === 'planned' ? 'planned' : 'under construction'),
        rows: [['Disclosed cost', costed(ml).length ? '<span class="mny">' + money1(sum(costed(ml))) + '</span>' : '<span class="nd">None</span>']] });
    }
    if (k === 'stm') {   // the status card's split bars: a status's share of the projects or of the money
      var q = v.split(':'), l2 = P.filter(function (p) { return p.status === q[1]; }), c2 = costed(l2), s2 = sum(c2), nm = q[1] === 'planned' ? 'Planned' : 'Under construction';
      if (q[0] === 'm') return tipCard({ t: nm, v: money1(s2), s: share(s2, tot) + ' of the ' + money1(tot) + ' disclosed', rows: [['Projects', int(l2.length)], ['Disclose a cost', c2.length + ' of ' + l2.length]], note: act });
      return grp(nm, l2, n, 'the ' + plural(n, 'project'));
    }
    return '';
  }

  /* ---------------------------------------------------- the chart parts (charts/*.js), mounted here */
  var PARTS = [['when', 'tl-cols'], ['money', 'money-body'], ['bands', 'bands-body'], ['share', 'cat-body'], ['sizes', 'time-sizes']];
  function partD() {
    return {
      projects: shown(), all: D.projects, cat: S.cat, extra: D.extra, cats: CATS.slice(), catLabel: catLabel,
      fmt: { money: money, money1: money1, sqft: sqft, int: int, plural: plural, share: share, esc: esc, name: nm },
      link: mapLink, tip: { show: showTip, hide: hideTip }, setCat: setCat,
      // added in round 11, optional for a part: filter the table at the foot to a slice (kind: 'year' with a year or
      // 'tbd', 'cost' with a band key or 'none', 'sized', 'area', 'status'); a second call with the same slice takes it
      // off. d.flt says what is filtering now, so a part can mark that slice. d.fmt.name(text): a name in HTML that
      // never breaks at a hyphen between letters.
      filter: filterSet, flt: { year: FL.year, cost: FL.cost, sized: FL.sized, area: FL.area, status: R.st }
    };
  }
  function partDraw(name, id) {
    var el = $(id);
    if (!el || !window.VDMCharts || !VDMCharts[name]) return;
    try { VDMCharts[name].draw(el, partD()); } catch (e) { if (window.console) console.error('chart part ' + name + ': ' + (e && e.message)); }
  }
  function partsDraw() { PARTS.forEach(function (p) { partDraw(p[0], p[1]); }); }
  function partsInit() {
    PARTS.forEach(function (p) { var el = $(p[1]); if (!el) return; onResize(el, function () { partDraw(p[0], p[1]); }); });
  }

  /* ---------------------------------------------------- the dots on the valley: the map's own drawing, one size */
  function pinsInit() {
    var box = $('dots'), h = '';
    // a fixed stacking order where dots pile up: planned under, under construction above, larger costs on top
    var list = D.projects.filter(function (p) { return p.px >= 0 && p.px <= 1 && p.py >= 0 && p.py <= 1; }).sort(function (a, b) {
      var sa = a.status === 'construction' ? 1 : 0, sb = b.status === 'construction' ? 1 : 0;
      return sa - sb || (a.cost === null ? -1 : a.cost) - (b.cost === null ? -1 : b.cost);
    });
    list.forEach(function (p) {
      h += '<a class="pin' + (p.status === 'planned' ? ' is-planned' : '') + '" href="' + mapLink(p.id) + '" data-id="' + esc(p.id) + '" style="left:' + (p.px * 100).toFixed(3) + '%;top:' + (p.py * 100).toFixed(3) + '%;--c:var(--c-' + p.category + ')"' +
        ' aria-label="' + esc(p.name + ', ' + p.categoryLabel + ', ' + p.statusLabel + ', ' + (p.cost !== null ? money1(p.cost) : 'cost not disclosed') + '. Open on the map') + '"><i></i></a>';
    });
    box.innerHTML = h;
    // the hover card of a dot comes from the page's one delegate (tipDelegate), as every project's does
    if (window.ResizeObserver) new ResizeObserver(function () { requestAnimationFrame(function () { fitStage(); placesDraw(); }); }).observe($('frame'));
    else onResize($('frame'), function () { fitStage(); placesDraw(); });
  }
  /* the picture always covers its frame: wide enough for the frame's width (the valley across 56 percent of the picture)
     and for its height (96 percent of the picture's height at most; 93 on a phone, where dashboard.css also moves it a
     little so the picture's own printed corner stays out of sight) */
  function fitStage() {
    var f = $('frame'), w = f.clientWidth, h = f.clientHeight; if (!w) return;
    $('stage').style.width = Math.ceil(Math.max(w / 0.56, h * 1.6 / (window.innerWidth < 600 ? 0.93 : 0.96))) + 'px';
  }
  /* a project's card: its name, its cost, its share of all disclosed cost, then category, status, finish, area, size */
  function projTip(p) {
    return tipCard({ t: esc(p.name), v: p.cost !== null ? money1(p.cost) : 'Cost not disclosed', k: p.cost !== null ? 'm' : 'nd',
      s: p.cost !== null && D.now.costSum ? (p.cost / D.now.costSum < 0.005 ? 'Under 1%' : share(p.cost, D.now.costSum)) + ' of all disclosed cost' : '',
      rows: [['Category', esc(p.categoryLabel), 'var(--c-' + p.category + ')'], ['Status', esc(p.statusLabel)], ['Expected finish', p.done.year ? esc(p.done.text) : 'To be decided'], ['Area', esc(p.area.label)]]
        .concat(p.sqft !== null ? [['Published size', sqft(p.sqft)]] : []) });
  }
  /* ---------------------------------------------------- piles: several dots under one finger or pointer */
  /* The map's own way (app/ui/ui.js, pileAt and openPick; the owner chose plain dots over numbered ones): every dot stays
     a dot, and a press where several share a spot opens a short list of exactly those projects, each a full-size row that
     opens the project on the map. What answers is always the dot nearest to the press, never the one drawn on top, so
     every dot in the picture can be reached at any size. A dot by itself answers as before: a click opens it on the map;
     on a touch screen the first tap shows its card and the second opens it. */
  var PK = { ids: null, key: '', x: 0, y: 0, armed: '' };
  var REACH = { touch: 20, mouse: 13 }, PILE = { touch: 16, mouse: 8 };   // px from the press: how far a dot still answers, and how close dots count as one pile (the map's own numbers)
  function pinEl(id) { return $('dots').querySelector('.pin[data-id="' + CSS.escape(id) + '"]'); }
  /* the projects under a press, the nearest first when alone; several in the page's one order: under construction, then planned, by name */
  function pileAt(x, y, touch) {
    var k = touch ? 'touch' : 'mouse', st = $('stage').getBoundingClientRect(), fr = $('frame').getBoundingClientRect(), near = [];
    D.projects.forEach(function (p) {
      if (S.cat && p.category !== S.cat) return;
      var px = st.left + p.px * st.width, py = st.top + p.py * st.height;
      if (px < fr.left || px > fr.right || py < fr.top || py > fr.bottom) return;
      var d = Math.hypot(px - x, py - y); if (d <= REACH[k]) near.push([d, p]);
    });
    if (!near.length) return [];
    near.sort(function (a, b) { return a[0] - b[0]; });
    var out = near.filter(function (n, i) { return !i || n[0] <= PILE[k]; }).map(function (n) { return n[1]; });
    return out.sort(function (a, b) { return (a.status === 'construction' ? 0 : 1) - (b.status === 'construction' ? 0 : 1) || a.name.localeCompare(b.name); }).map(function (p) { return p.id; });
  }
  function litPins(ids) { Array.prototype.forEach.call($('dots').querySelectorAll('.is-lit'), function (a) { a.classList.remove('is-lit'); }); (ids || []).forEach(function (i) { var a = pinEl(i); if (a) a.classList.add('is-lit'); }); }
  /* the pointer over a pile: how many, and the first of them by name (a click lists them all) */
  function pileTip(ids) {
    var N = 6, L = ids.slice(0, N).map(function (i) { return BYID[i]; });
    return tipCard({ t: ids.length + ' projects here', rows: L.map(function (p) { return ['<i class="ti" style="background:var(--c-' + p.category + ')"></i>' + esc(p.name), p.cost !== null ? '<span class="mny">' + money1(p.cost) + '</span>' : 'Not disclosed']; }),
      note: ids.length > N ? 'And ' + (ids.length - N) + ' more. Click to list them all.' : 'Click to choose one.' });
  }
  function pickClose(back) {
    if (!PK.ids) return; PK.ids = null; litPins(); $('pick').hidden = true; $('pick').innerHTML = '';
    if (back) { var a = $('frame'); a.setAttribute('tabindex', '-1'); a.focus({ preventScroll: true }); }
  }
  function pickOpen(ids, x, y) {
    var el = $('pick'), touch = TIP.touch; TIP.touch = false; hideTip(true); TIP.touch = touch; PK.key = '';
    el.innerHTML = '<div class="pick-h"><span>' + ids.length + ' projects here</span><button type="button" class="pick-x" aria-label="Close the list"><svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></div><ul>' + ids.map(function (i) {
      var p = BYID[i];
      return '<li><a href="' + mapLink(p.id) + '" aria-label="' + esc(p.name + ', ' + p.statusLabel + ', ' + (p.cost !== null ? money1(p.cost) : 'cost not disclosed') + '. Open on the map') + '"><i class="dot" style="--c:var(--c-' + p.category + ')"></i><span><b>' + nm(p.name) + '</b><small>' + esc(p.statusLabel) + ' \u00b7 ' + (p.cost !== null ? money1(p.cost) : 'Cost\u00a0not\u00a0disclosed') + '</small></span></a></li>';
    }).join('') + '</ul>';
    PK.ids = ids; litPins(ids); el.setAttribute('aria-label', ids.length + ' projects here'); el.hidden = false; el.scrollTop = 0;
    // beside the press: under it or over it, whichever has the room, inside the window and clear of the header; it scrolls with the page
    var W = document.documentElement.clientWidth, H = document.documentElement.clientHeight, top0 = hdrBottom() + 8, below = H - 8 - (y + 18), above = y - 18 - top0;
    el.style.maxHeight = Math.max(180, Math.min(380, Math.max(below, above))) + 'px';
    var w = el.offsetWidth, h = el.offsetHeight, up = h > below && above > below;
    var l = Math.max(8, Math.min(W - 8 - w, x - w / 2)), t = Math.max(top0, Math.min(H - 8 - h, up ? y - 18 - h : y + 18));
    el.style.left = Math.round(l + window.pageXOffset) + 'px'; el.style.top = Math.round(t + window.pageYOffset) + 'px';
    el.focus({ preventScroll: true });
  }
  function pileInit() {
    var fr = $('frame'), el = $('pick');
    function over(e) {
      if (e.pointerType !== 'mouse' || PK.ids) return;
      var ids = pileAt(e.clientX, e.clientY, false), key = ids.join();
      if (key === PK.key) return;
      PK.key = key; fr.style.cursor = ids.length ? 'pointer' : ''; litPins(ids.length > 1 ? ids : []);
      if (!ids.length) hideTip(); else if (ids.length === 1) tipAt(pinEl(ids[0]), projTip(BYID[ids[0]])); else showTip(pileTip(ids), e.clientX, e.clientY - 6, null);
    }
    fr.addEventListener('pointermove', over); fr.addEventListener('pointerenter', over);
    fr.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; PK.key = ''; if (!PK.ids) litPins(); hideTip(); });
    fr.addEventListener('click', function (e) {
      if (!e.detail) return;   // the keyboard on a dot: every dot is its own stop and opens itself
      var touch = TIP.touch, ids = pileAt(e.clientX, e.clientY, touch), id = ids[0], armed = PK.armed; PK.armed = '';
      if (!ids.length) { if (e.target.closest('.pin')) e.preventDefault(); return; }
      if (ids.length > 1) { e.preventDefault(); pickOpen(ids, e.clientX, e.clientY); return; }
      if (touch && armed !== id) { e.preventDefault(); PK.armed = id; tipAt(pinEl(id), projTip(BYID[id])); return; }
      var a = e.target.closest('.pin'); if (a && a.getAttribute('data-id') === id) return;   // the dot's own link does it
      e.preventDefault(); pinEl(id).click();
    });
    el.addEventListener('click', function (e) { if (e.target.closest('.pick-x')) pickClose(true); });
    // a press anywhere else, Escape, a change of the window's width and leaving for the map close the list
    document.addEventListener('pointerdown', function (e) { if (PK.ids && !el.contains(e.target)) pickClose(); if (!fr.contains(e.target)) PK.armed = ''; }, { capture: true, passive: true });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && PK.ids) { e.preventDefault(); e.stopPropagation(); pickClose(true); } }, true);
    onResize(document.documentElement, function () { pickClose(); });
    window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.vdmDash === 'hidden') pickClose(); });
  }
  function pinsDraw() {
    Array.prototype.forEach.call($('dots').children, function (a) {
      var p = BYID[a.getAttribute('data-id')], dim = S.cat && p.category !== S.cat;
      a.classList.toggle('is-dim', !!dim); a.tabIndex = dim ? -1 : 0; a.setAttribute('aria-hidden', dim ? 'true' : 'false');
    });
  }

  /* ---------------------------------------------------- the place buttons (the map's own) and the projects outside the picture */
  /* The map's places, read from app/ui/ui.js (JUMPS, by id). The Strip counts the projects inside the Guide's own box
     (2203 m east or west and 4107 m north or south of 36.115, -115.1725, the area the Strip view shows); the towns count
     the projects in their area. They sit in a row under the picture, so they cover no dot. */
  var JUMPS = [
    { id: 'strip', label: 'The Strip', v: '-115.1712,36.1128,14.3,62,80', test: function (p) { return Math.abs((p.lng + 115.1725) * 89900) <= 2203 && Math.abs((p.lat - 36.115) * 111000) <= 4107; } },
    { id: 'boulder', label: 'Boulder City', v: '-114.8358,35.978,13,,0', test: function (p) { return p.area.key === 'boulder'; } },
    { id: 'mesquite', label: 'Mesquite', v: '-114.0672,36.8055,12.6,,0', test: function (p) { return p.area.key === 'mesquite'; } },
    { id: 'laughlin', label: 'Laughlin', v: '-114.573,35.1678,12.6,,0', test: function (p) { return p.area.key === 'laughlin'; } }
  ];
  function placesDraw() {
    var P = shown();
    $('jumps').innerHTML = JUMPS.map(function (j) {
      var n = P.filter(j.test).length;
      return '<a class="jb" href="../site/#v=' + j.v + '" data-jump="' + j.id + '" aria-label="Open the map at ' + j.label + ', ' + plural(n, 'project') + '">' + j.label + ' <b>' + n + '</b></a>';
    }).join('');
    $('mkey').innerHTML = CATS.map(function (k) { return '<span><i class="dot" style="--c:var(--c-' + k + ')"></i>' + esc(catLabel(k)) /* site controls: esc */ + ' ' + P.filter(function (p) { return p.category === k; }).length + '</span>'; }).join('');
    $('map-sub').textContent = 'Select a dot to open it on the map. Where dots share a spot, choose from a list.';
    // the projects whose dots fall outside the visible picture, named so none is dropped silently
    var fr = $('frame').getBoundingClientRect(), st = $('stage').getBoundingClientRect();
    if (!fr.width || !st.width) return;
    var vis = { l: Math.max(fr.left, st.left), r: Math.min(fr.right, st.right), t: Math.max(fr.top, st.top), b: Math.min(fr.bottom, st.bottom) };
    var out = {}, n = 0;
    P.forEach(function (p) {
      var x = st.left + p.px * st.width, y = st.top + p.py * st.height;
      if (x >= vis.l + 4 && x <= vis.r - 4 && y >= vis.t + 4 && y <= vis.b - 4) return;
      var pl = p.area.label; out[pl] = (out[pl] || 0) + 1; n++;
    });
    var parts = Object.keys(out).sort(function (a, b) { return out[b] - out[a] || a.localeCompare(b); }).map(function (k) { return k + '\u00a0' + out[k]; });
    $('outside').textContent = n ? 'Outside the picture: ' + (parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0]) + '.' : '';
  }

  /* ---------------------------------------------------- bars for groups: a count bar and a disclosed cost bar */
  function groupRows(groups) {
    var maxN = Math.max.apply(null, groups.map(function (g) { return g.list.length; }).concat(1));
    var maxC = Math.max.apply(null, groups.map(function (g) { return sum(costed(g.list)); }).concat(1));
    return groups.map(function (g) {
      var n = g.list.length, cs = costed(g.list), c = sum(cs);
      return { g: g, n: n, cs: cs, c: c, wn: pcw(n, maxN), wc: pcw(c, maxC) };
    });
  }
  function barCells(r) {
    return '<span class="bm"><span class="trk"><i style="width:' + r.wn + '"></i></span><b>' + r.n + '</b></span>' +
      (r.cs.length ? '<span class="bm is-c"><span class="trk"><i style="width:' + r.wc + '"></i></span><b>' + money1(r.c) + '<small>' + r.cs.length + ' of ' + r.n + ' disclose</small></b></span>'
        : '<span class="bm is-c is-none"><span class="trk"></span><b><span class="nd">Not disclosed</span>' + (r.n ? '<small>none of ' + r.n + ' disclose</small>' : '') + '</b></span>');
  }

  /* ---------------------------------------------------- by area, largest first */
  var FL = { area: AREA_BY[Q.get('area')] ? Q.get('area') : '', year: '', cost: '', sized: false };
  function areaDraw() {
    var P = shown();
    var groups = AREA_ORDER.map(function (k) { var a = AREA_BY[k]; return { key: k, label: a.label, list: P.filter(function (p) { return p.area.key === k; }) }; })
      .sort(function (a, b) { return b.list.length - a.list.length || sum(costed(b.list)) - sum(costed(a.list)); });
    var rows = groupRows(groups);
    var lead = rows[0];
    $('area-sub').textContent = lead && lead.n ? nw(lead.g.label + ' has the most, ' + lead.n + ' of ' + P.length + '. Select an area to list its projects.') : 'Select an area to list its projects.';
    $('area-body').innerHTML = '<div class="bh" aria-hidden="true"><span>Area</span><span>Projects</span><span>Disclosed cost</span></div>' + rows.map(function (r) {
      var top = r.g.list.slice().sort(byCost)[0];
      return '<button type="button" class="brow' + (FL.area === r.g.key ? ' is-on' : '') + '" data-area="' + r.g.key + '" data-tk="area:' + r.g.key + '" data-mk' + (r.n ? '' : ' disabled') + ' aria-pressed="' + (FL.area === r.g.key) + '"' +
        ' aria-label="' + esc(r.g.label + ': ' + plural(r.n, 'project') + (r.cs.length ? ', ' + money1(r.c) + ' disclosed by ' + r.cs.length : ', no disclosed cost') + '. List them in the table') + '">' +
        '<span class="bl">' + esc(r.g.label) + (top && top.cost !== null ? '<small>Largest: ' + nm(top.name) + '</small>' : r.n ? '<small>No cost disclosed</small>' : '<small>No projects</small>') + '</span>' + barCells(r) + '</button>';
    }).join('');
  }

  /* ---------------------------------------------------- by status (the category share is the share part) */
  /* Built as the category card beside it is (charts/share.*): a sentence, the same two split bars (share of the projects,
     share of the disclosed cost), a list with the figures in words, then how each category splits. */
  function statusDraw() {
    var P = shown(), n = P.length, cs = costed(P), tot = sum(cs);
    var SR = ['construction', 'planned'].map(function (k) {
      var l = P.filter(function (p) { return p.status === k; }), c = costed(l);
      var lb = VDMData.STATUSES[k].label; return { k: k, label: lb.charAt(0) + lb.slice(1).toLowerCase(), n: l.length, c: c.length, sum: sum(c) };
    });
    // the sentence: under construction first, always (the partner's note 11): its share of the projects, then of the disclosed cost
    var take, uc = SR[0], all = uc.n === n ? uc : SR[1];
    if (!n) take = 'No project in this choice.';
    else if (all.n === n) take = 'All are ' + all.label.toLowerCase() + (tot ? '.' : '; none discloses a cost.');
    else take = share(uc.n, n) + ' are under construction' + (!tot ? '; none discloses a cost.' : uc.sum ? ', with ' + share(uc.sum, tot) + ' of the disclosed cost.' : ', with none of the disclosed cost.');
    function bar(kind) {
      var total = kind === 'n' ? n : tot;
      var segs = SR.filter(function (r) { return (kind === 'n' ? r.n : r.sum) > 0; }).map(function (r) {
        var v = kind === 'n' ? r.n : r.sum;
        return '<button type="button" class="ss-seg is-' + r.k + (R.st === r.k ? ' is-f' : '') + '" style="flex:' + v + ' 1 0" data-tk="stm:' + kind + ':' + r.k + '" data-sf="status:' + r.k + '" aria-label="' + esc(r.label + ': ' + share(v, total) + (kind === 'n' ? ' of the projects' : ' of the disclosed cost') + '. List them in the table') + '"><span>' + share(v, total) + '</span></button>';
      }).join('');
      var head = kind === 'n'
        ? '<span class="lab">Share of projects</span><span class="tot"><b>' + int(n) + '</b> ' + (n === 1 ? 'project' : 'projects') + '</span>'
        : '<span class="lab">Share of disclosed cost</span><span class="tot">' + (tot ? '<b class="mny">' + money1(tot) + '</b> for ' + cs.length + ' of ' + n : '<span class="nd">None disclosed</span>') + '</span>';
      return '<div class="ss-b"><div class="ss-bh">' + head + '</div><div class="ss-track' + (total ? '' : ' is-empty') + '">' + segs + '</div></div>';
    }
    // each status row: its count and disclosed cost (the shares are in the bars above), then which categories it holds
    var list = '<div class="ss-list" role="table" aria-label="Projects and disclosed cost by status">' +
      '<div class="ss-hrow" role="row"><span role="columnheader">Status</span><span role="columnheader">Projects</span><span role="columnheader">Disclosed cost</span></div>' +
      SR.map(function (r) {
        var hid = r.n - r.c, l = P.filter(function (p) { return p.status === r.k; });
        var mix = (S.cat ? [S.cat] : CATS).map(function (k) { return { k: k, n: l.filter(function (p) { return p.category === k; }).length }; }).filter(function (x) { return x.n; });
        return '<div class="ss-row' + (R.st === r.k ? ' is-f' : '') + '" role="row" data-tk="st:' + r.k + '" data-sf="status:' + r.k + '" data-mk tabindex="0" aria-label="' + esc(r.label + ': ' + plural(r.n, 'project') + (r.c ? ', ' + money1(r.sum) + ' disclosed' : ', no cost disclosed') + '. List them in the table') + '"><span class="ss-name" role="rowheader"><i class="g' + (r.k === 'planned' ? ' is-planned' : '') + '"></i>' + r.label + '</span>' +
          '<span class="ss-cell" role="cell"><span class="ss-fig"><b>' + int(r.n) + '</b></span><span class="ss-sub">' + (r.n === 1 ? 'project' : 'projects') + '</span></span>' +
          '<span class="ss-cell" role="cell">' + (r.c
            ? '<span class="ss-fig"><b class="mny">' + money1(r.sum) + '</b></span><span class="ss-sub">' + (hid ? hid + ' of ' + r.n + ' not disclosed' : 'All disclosed') + '</span>'
            : '<span class="ss-fig"><b class="nd">Not disclosed</b></span><span class="ss-sub"></span>') + '</span>' +
          (mix.length ? '<span class="ss-mix" role="cell"><span class="ss-mixbar" aria-hidden="true">' + mix.map(function (x) { return '<i style="flex:' + x.n + ' 1 0;background:var(--c-' + x.k + ')" data-tk="mix:' + r.k + ':' + x.k + '"></i>'; }).join('') + '</span>' +
            '<span class="ss-mixk">' + mix.map(function (x) { return '<span><i class="dot" style="--c:var(--c-' + x.k + ')"></i>' + x.n + ' ' + esc(catLabel(x.k)) + '</span>'; }).join('') + '</span></span>' : '') +
          '</div>';
      }).join('') + '</div>';
    $('status-body').innerHTML = '<p class="take">' + take + '</p><div class="ss-bars">' + bar('n') + bar('m') + '</div>' + list;
  }

  /* ---------------------------------------------------- 2. over time: the three measures on one time axis, one at a time */
  var T = { hot: -1, pts: [], m: ['count', 'cost', 'sqft'].indexOf(Q.get('measure')) >= 0 ? Q.get('measure') : 'cost' };
  var MEAS = {
    count: { title: 'Projects on the list', tab: 'Projects', val: function (r) { return r.count; }, fmt: int, axis: int },
    cost: { title: 'Disclosed cost', tab: 'Total disclosed cost', val: function (r) { return r.costCount > 0 ? r.costSum : null; }, fmt: money1, axis: function (v) { return v === 0 ? '$0' : money(v); }, sub: function (r) { return r.costCount; }, subTitle: 'Projects disclosing a cost' },
    sqft: { title: 'Square footage', tab: 'Square footage', val: function (r) { return r.sqftCount > 0 ? r.sqftSum : null; }, fmt: sqft, axis: function (v) { return v === 0 ? '0' : v >= 1e6 ? (Math.round(v / 1e5) / 10) + ' M' : Math.round(v / 1e3) + ' K'; }, sub: function (r) { return r.sqftCount || ''; }, subTitle: 'Projects with a published size' }
  };
  function sqRows() { return D.history.filter(function (r) { return r.sqftCount > 0; }); }
  /* sizes make a line only once their readings are two weeks apart: closer ones share one mark on an empty chart */
  function sqLine() { var q = sqRows(); return q.length > 1 && q[q.length - 1].t - q[0].t >= 14 * 864e5; }
  /* no project on today's list has a size: one wording everywhere, true whether or not a dated reading counted sizes */
  function sqNone() {
    var SQ = sqRows();
    return SQ.length
      ? { v: 'None today', s: 'No project on today\u2019s list has a published size. Sizes were counted in the dated readings from ' + dateText(SQ[0].t) + '.', note: 'No project on today\u2019s list has a published size.' }
      : { v: 'Not collected yet', s: 'No project\u2019s size has been collected so far.', note: 'No project\u2019s size has been collected yet.' };
  }
  function timeInit() {
    var c = $('charts');
    onResize(c, timeDraw);
    c.addEventListener('keydown', function (e) {
      var n = T.pts.length; if (!n) return;
      var i = T.hot < 0 ? n - 1 : T.hot;
      if (e.key === 'ArrowLeft') i = Math.max(0, i - 1); else if (e.key === 'ArrowRight') i = Math.min(n - 1, i + 1);
      else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = n - 1;
      else if (e.key === 'Escape') { if (T.hot >= 0) { hotSet(-1); e.preventDefault(); e.stopPropagation(); } return; } else return;
      e.preventDefault(); hotSet(i);
    });
    c.addEventListener('focus', function () { if (T.pts.length && T.hot < 0) hotSet(T.pts.length - 1); });
    c.addEventListener('blur', function () { hotSet(-1); });
    c.addEventListener('pointermove', function (e) {
      if (!T.pts.length || !T.svg) return;
      var r = T.svg.getBoundingClientRect(), x = e.clientX - r.left, best = -1, bd = Infinity;
      T.pts.forEach(function (p, i) { var d = Math.abs(p.x - x); if (d < bd) { bd = d; best = i; } });
      hotSet(bd < 60 ? best : -1);
    });
    c.addEventListener('pointerleave', function () { if (document.activeElement !== c) hotSet(-1); });
    var tabs = $('mtabs');
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; T.m = b.getAttribute('data-m'); timeDraw(); });
    tabs.addEventListener('keydown', function (e) {
      var keys = ['count', 'cost', 'sqft'], i = keys.indexOf(T.m);
      if (e.key === 'ArrowRight') i = (i + 1) % 3; else if (e.key === 'ArrowLeft') i = (i + 2) % 3; else return;
      e.preventDefault(); T.m = keys[i]; timeDraw(); var b = tabs.querySelector('[data-m="' + T.m + '"]'); if (b) b.focus();
    });
  }
  /* a small line of a measure in its tab, so all three can be seen before choosing one */
  function spark(k, cls) {
    var H = D.history, m = MEAS[k], pts = [], N = D.now;
    H.forEach(function (r) { var v = m.val(r); if (v !== null) pts.push({ t: r.t, v: v }); });
    // today's list as the last point, when it has moved since the newest reading
    if (k !== 'sqft' && nowMoved()) pts.push({ t: Math.max(H[H.length - 1].t + 864e5, Date.now()), v: m.val(N) });
    if (pts.length < 2) return '';
    var w = cls ? 300 : 112, h = cls ? 44 : 40, t0 = pts[0].t, t1 = pts[pts.length - 1].t, mn = Math.min.apply(null, pts.map(function (p) { return p.v; })), mx = Math.max.apply(null, pts.map(function (p) { return p.v; }));
    var lo = mn - (mx - mn) * 0.15, hi = mx + (mx - mn) * 0.15; if (hi === lo) { hi = mx + 1; lo = mx - 1; }
    var xy = pts.map(function (p) { return [((p.t - t0) / ((t1 - t0) || 1) * (w - 6) + 3).toFixed(1), (h - 4 - (p.v - lo) / (hi - lo) * (h - 8)).toFixed(1)]; });
    var last = xy[xy.length - 1];
    var sv = '<svg class="spark' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M' + xy.map(function (p) { return p.join(','); }).join('L') + '" vector-effect="non-scaling-stroke"/><circle cx="' + last[0] + '" cy="' + last[1] + '" r="3"/></svg>';
    if (!cls) return sv;
    // the opening's lines answer a hover: the reading nearest the pointer, marked by a dot (arrow keys when focused)
    SPK[k] = pts.map(function (p, i) { return { t: p.t, v: p.v, fx: +xy[i][0] / w, fy: +xy[i][1] / h, now: i === pts.length - 1 && k !== 'sqft' && nowMoved() }; });
    return '<div class="sparkw ' + cls + '-w" data-spark="' + k + '" data-mk tabindex="0" role="img" aria-label="' + esc(MEAS[k].title + ' over time. Use the left and right arrow keys to read each reading') + '">' + sv + '<i class="spark-hot" hidden></i></div>';
  }
  var SPK = {};
  function sparkTip(k, i) {
    var L = SPK[k]; if (!L || !L.length) return '';
    if (i < 0 || i >= L.length) i = L.length - 1;
    var p = L[i], f = L[0], m = MEAS[k];
    return tipCard({ t: p.now ? 'Today\u2019s list' : dateText(p.t), v: m.fmt(p.v), k: k === 'cost' ? 'm' : 'n', s: m.title,
      rows: i > 0 ? [['Since ' + dateText(f.t), signed(p.v - f.v, m.fmt)]] : [], note: i === 0 ? 'The first dated reading.' : '' });
  }
  function sparkHot(w, i) {
    var k = w.getAttribute('data-spark'), L = SPK[k], dot = w.querySelector('.spark-hot'); if (!L || !dot) return;
    if (i < 0) { dot.hidden = true; return; }
    var r = w.getBoundingClientRect(), p = L[i];
    w._i = i; dot.hidden = false; dot.style.left = (p.fx * 100).toFixed(2) + '%'; dot.style.top = (p.fy * 100).toFixed(2) + '%';
    showTip(sparkTip(k, i), r.left + p.fx * r.width, r.top + p.fy * r.height - 4, w);
  }
  function sparkInit(root) {
    root.addEventListener('pointermove', function (e) {
      var w = e.target.closest && e.target.closest('.sparkw'); if (!w) return;
      var L = SPK[w.getAttribute('data-spark')]; if (!L) return;
      var r = w.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, best = 0;
      L.forEach(function (p, i) { if (Math.abs(p.fx - fx) < Math.abs(L[best].fx - fx)) best = i; });
      if (w._i !== best || TIP.el !== w) sparkHot(w, best);
    });
    root.addEventListener('pointerleave', function (e) { var w = e.target; if (w === TIP.el && w.classList && w.classList.contains('sparkw') && !TIP.touch) { sparkHot(w, -1); w._i = -1; hideTip(); } }, true);
    root.addEventListener('focusin', function (e) { var w = e.target; if (w.classList && w.classList.contains('sparkw')) { var L = SPK[w.getAttribute('data-spark')]; if (L) sparkHot(w, L.length - 1); } });
    root.addEventListener('focusout', function (e) { var w = e.target; if (w.classList && w.classList.contains('sparkw')) { sparkHot(w, -1); w._i = -1; } });
    root.addEventListener('keydown', function (e) {
      var w = e.target; if (!w.classList || !w.classList.contains('sparkw')) return;
      var L = SPK[w.getAttribute('data-spark')], i = w._i >= 0 ? w._i : L.length - 1;
      if (e.key === 'ArrowLeft') i = Math.max(0, i - 1); else if (e.key === 'ArrowRight') i = Math.min(L.length - 1, i + 1); else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = L.length - 1; else return;
      e.preventDefault(); sparkHot(w, i);
    });
  }
  function tabsDraw() {
    var H = D.history, F = H[0], L = H[H.length - 1], N = D.now, two = hasChange(), sized = D.projects.filter(function (p) { return p.sqft !== null; });
    function tab(k, v, s, vcls, sp) {
      return '<button type="button" role="tab" class="mtab" data-m="' + k + '" id="mt-' + k + '" aria-controls="time-panel" aria-selected="' + (T.m === k) + '" tabindex="' + (T.m === k ? 0 : -1) + '">' +
        '<span class="mtab-k">' + MEAS[k].tab + '</span><span class="mtab-v' + (vcls ? ' ' + vcls : '') + '">' + v + '</span><span class="mtab-s">' + s + '</span>' + (sp || '') + '</button>';
    }
    var since = two ? '<span>since ' + dateText(F.t) + '</span>' : '';
    var sqV, sqS, sqCls = '';
    // now comes from today's list and its file of sizes, never from a reading
    if (sized.length) { sqV = sqft(sqftSum(sized)); sqS = 'Published for ' + sized.length + ' of ' + D.n + ' projects'; }
    else { sqV = sqNone().v; sqS = sqRows().length ? 'None on today\u2019s list has a published size' : 'No project\u2019s size collected so far'; sqCls = 'sm'; }
    $('mtabs').innerHTML = !L ? '' :
      tab('count', int(N.count), two ? badge(N.count - F.count, int) + since : 'On ' + dateText(L.t), '', spark('count')) +
      tab('cost', money1(N.costSum), two ? badge(N.costSum - F.costSum, money1, F.costSum) + since : 'On ' + dateText(L.t), 'mny', spark('cost')) +
      tab('sqft', sqV, sqS, sqCls, (sqLine() && spark('sqft')) || '<span class="spark-n">' + (sized.length ? 'Lists the ' + sized.length + ' projects with a size' : 'Nothing to list yet') + '</span>');
  }

  function timeDraw() {
    var H = D.history, box = $('charts'), side = $('chg'), m = MEAS[T.m], sz = $('time-sizes');
    box.innerHTML = ''; T.pts = []; T.svg = null; T.hot = -1; hideTip();
    box.removeAttribute('tabindex'); box.removeAttribute('role'); box.removeAttribute('aria-label');
    box.hidden = false;
    $('time-sub').innerHTML = leadSentence();
    tabsDraw();
    $('time-panel').setAttribute('aria-labelledby', 'mt-' + T.m);
    var sized = D.projects.filter(function (p) { return p.sqft !== null; }), SQ = sqRows();
    // square footage: the list of sized projects shows under the line, or in its place while there is no line
    sz.hidden = T.m !== 'sqft' || !window.VDMCharts || !VDMCharts.sizes;
    if (!sz.hidden) partDraw('sizes', 'time-sizes');
    if (!H.length) { box.innerHTML = '<div class="empty-m"><div><b>No history yet</b>The list has not been recorded on a date yet.</div></div>'; side.innerHTML = ''; timeTable(); return; }
    if (T.m === 'sqft' && !sqLine()) {
      var msg;
      if (SQ.length) msg = '<b>No line over time yet</b>' + nw('Sizes were first counted on ' + dateText(SQ[0].t) + '. The line starts once there is a later reading to compare.');
      else if (sized.length) msg = '<b>No line over time yet</b>' + nw('No dated reading has counted sizes yet.');
      else msg = '<b>Not collected yet</b>' + nw('No project\u2019s size has been collected so far.');
      box.innerHTML = '<div class="nochart"><div>' + msg + '</div></div>';
      side.innerHTML = sideHtml(H); timeTable();
      return;
    }

    var W = Math.max(280, box.clientWidth), phone = W < 560;
    var vals = H.map(function (r) { return m.val(r); }), have = vals.filter(function (v) { return v !== null; });
    var vmax = Math.max.apply(null, have), step = niceStep((vmax || 1) / 4), top = Math.max(step, Math.ceil(vmax * 1.1 / step) * step);
    var ticks = []; for (var v = 0; v <= top + step / 2; v += step) ticks.push(v);
    var lw = Math.max.apply(null, ticks.map(function (v) { return m.axis(v).length; })) * 7.4 + 14;
    var rpad = phone ? 14 : 28, y0 = 36, ch = phone ? 210 : 300, y1 = y0 + ch, subH = m.sub ? 50 : 0, Ht = y1 + 28 + subH;
    var t0 = H[0].t, t1 = H[H.length - 1].t, one = t0 === t1, span = one ? 120 * 864e5 : t1 - t0, d0 = t0 - (one ? span / 2 : span * 0.04), d1 = t1 + (one ? span / 2 : span * 0.04);
    var X = function (t) { return lw + (t - d0) / (d1 - d0) * (W - lw - rpad); };
    var Y = function (v) { return y1 - v / top * (y1 - y0); };

    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + Ht, width: W, height: Ht, 'aria-hidden': 'true', focusable: 'false' });
    var defs = svg('defs', {}, s), gr = svg('linearGradient', { id: 'fillg', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    svg('stop', { offset: '0%', 'stop-color': '#8fcf63', 'stop-opacity': 0.34 }, gr); svg('stop', { offset: '100%', 'stop-color': '#8fcf63', 'stop-opacity': 0.02 }, gr);

    // stretches with no reading: much longer than the usual spacing between readings
    var iv = []; for (var i = 1; i < H.length; i++) iv.push(H[i].t - H[i - 1].t);
    var med = iv.slice().sort(function (a, b) { return a - b; })[Math.floor(iv.length / 2)] || 0;
    var isGap = function (i) { return i > 0 && (H[i].t - H[i - 1].t) > Math.max(90 * 864e5, 3 * med); };
    for (i = 1; i < H.length; i++) if (isGap(i)) {
      var ga = X(H[i - 1].t), gb = X(H[i].t), mo = Math.round((H[i].t - H[i - 1].t) / (30.44 * 864e5));
      svg('rect', { class: 'gapband', x: ga + 10, y: y0 - 8, width: Math.max(0, gb - ga - 20), height: y1 - y0 + 8, rx: 8 }, s);
      svg('text', { class: 'gapt', x: (ga + gb) / 2, y: y0 + 10, 'text-anchor': 'middle' }, s).textContent = gb - ga > 170 ? 'No reading for ' + mo + ' months' : 'No reading';
    }

    ticks.forEach(function (v) {
      var yy = Math.round(Y(v)) + 0.5;
      svg('line', { class: v === 0 ? 'base' : 'gl', x1: lw, x2: W - rpad + 6, y1: yy, y2: yy }, s);
      svg('text', { class: 'ax', x: lw - 10, y: yy + 4, 'text-anchor': 'end' }, s).textContent = m.axis(v);
    });

    // a soft fill under each unbroken run of readings; a run narrower than a few pixels gets none (no thin sliver)
    var runs = [], cur = null;
    for (i = 1; i < H.length; i++) {
      if (vals[i - 1] !== null && vals[i] !== null && !isGap(i)) { if (!cur) { cur = [i - 1]; runs.push(cur); } cur.push(i); } else cur = null;
    }
    runs.forEach(function (r) {
      var xa = X(H[r[0]].t), xb = X(H[r[r.length - 1]].t);
      if (xb - xa < 16) return;
      svg('path', { class: 'area', d: 'M' + r.map(function (k) { return X(H[k].t) + ',' + Y(vals[k]); }).join('L') + 'L' + xb + ',' + y1 + 'L' + xa + ',' + y1 + 'Z', fill: 'url(#fillg)' }, s);
    });
    for (i = 1; i < H.length; i++) {
      if (vals[i - 1] === null || vals[i] === null) continue;
      svg('line', { class: 'ln' + (isGap(i) ? ' gap' : ''), x1: X(H[i - 1].t), y1: Y(vals[i - 1]), x2: X(H[i].t), y2: Y(vals[i]) }, s);
    }
    // a mark on a reading unless a newer mark already sits within a few pixels (they would collide); the newest always
    var drawn = [], keep = {}, lastX = Infinity, gapW = phone ? 56 : 64, newest = -1;
    for (i = H.length - 1; i >= 0; i--) if (vals[i] !== null) { newest = i; break; }
    for (i = H.length - 1; i >= 0; i--) {
      if (vals[i] === null) continue;
      var x = X(H[i].t), yy = Y(vals[i]);
      if (H.length > 40 && i !== newest) continue;
      if (drawn.some(function (d) { return Math.abs(d.x - x) < 11 && Math.abs(d.y - yy) < 11; })) continue;
      drawn.push({ x: x, y: yy, i: i });
      // its value above it where there is room for the words (always the newest)
      if ((H.length <= 12 || i === newest || i === 0) && lastX - x >= gapW) { keep[i] = 1; lastX = x; }
    }
    // every reading belongs to the mark drawn for it, or to the newer mark it was merged into (named in its card)
    var marks = drawn.slice().reverse();
    for (i = 0; i < H.length; i++) {
      if (vals[i] === null) continue;
      var xi = X(H[i].t), yi = Y(vals[i]), own = null;
      marks.forEach(function (d) { if (d.i === i) own = d; });
      if (!own) marks.forEach(function (d) { if (!own && d.i > i && Math.abs(d.x - xi) < 11 && Math.abs(d.y - yi) < 11) own = d; });
      if (own) (own.rs = own.rs || []).push(i);
    }
    drawn.reverse().forEach(function (d) {
      var isN = d.i === newest, endA = isN && !one;
      svg('circle', { class: 'pt' + (isN ? ' is-last' : ''), cx: d.x, cy: d.y, r: isN ? 5.5 : 4.5 }, s);
      if (keep[d.i]) svg('text', { class: 'lbl' + (isN ? ' is-last' : ''), x: d.x, y: d.y - 14, 'text-anchor': endA ? 'end' : 'middle', dx: endA ? 8 : 0 }, s).textContent = m.fmt(vals[d.i]);
    });
    var shared = marks.filter(function (d) { return d.rs && d.rs.length > 1; });
    var shareNote = shared.length ? shared.map(function (d) { return d.rs.map(function (k) { return dateText(H[k].t); }).join(' and ').replace(/, (\d{4}) and (\w+\u00a0\d+), \1$/, ' and $2, $1'); }).join('; ') + (shared.length === 1 ? ' share ' + (shared[0].i === newest ? 'the last mark' : 'one mark') : ' share marks') + ' (too close to draw apart).' : '';
    if (m.sub) {
      var ys = y1 + 72, lx = Infinity;
      svg('text', { class: 'lbl-k', x: lw, y: y1 + 52 }, s).textContent = m.subTitle;
      for (i = H.length - 1; i >= 0; i--) {
        var xx = X(H[i].t), sv = m.sub(H[i]);
        if (sv === '' || lx - xx < 24) continue;
        svg('text', { class: 'lbl-s', x: xx, y: ys, 'text-anchor': 'middle' }, s).textContent = sv;
        lx = xx;
      }
    }

    // dates on the axis: real dates, spaced by time
    timeTicks(d0, d1, W - lw - rpad, H).forEach(function (tk) {
      var x = X(tk.t); if (x < lw - 1 || x > W - rpad + 1) return;
      svg('text', { class: 'ax', x: x, y: y1 + 22, 'text-anchor': 'middle' }, s).textContent = tk.label;
    });
    // every reading's date, marked as a small tick on the axis line
    H.forEach(function (r) { var x = X(r.t); svg('line', { class: 'tk', x1: x, x2: x, y1: y1 + 1, y2: y1 + 5 }, s); });

    T.xh = svg('line', { class: 'xh', x1: 0, x2: 0, y1: y0 - 6, y2: y1, visibility: 'hidden' }, s);
    T.hotc = svg('circle', { class: 'hot', cx: 0, cy: 0, r: 7, visibility: 'hidden' }, s);
    T.Y = Y; T.svg = s; T.y0 = y0;
    // what a hover or the arrow keys read: one stop per drawn mark, a merged mark naming every reading it holds
    marks.forEach(function (d) { T.pts.push({ x: d.x, r: H[d.i], rs: (d.rs || [d.i]).map(function (k) { return H[k]; }) }); });
    H.forEach(function (r, k) { if (vals[k] === null) T.pts.push({ x: X(r.t), r: r, rs: [r] }); });
    T.pts.sort(function (a, b) { return a.x - b.x; });
    box.appendChild(s);
    // readings too close to draw apart share a mark: said in a few computed words under the chart
    if (shareNote) { var mn = document.createElement('p'); mn.className = 'mnote'; mn.textContent = nw(shareNote); box.appendChild(mn); }
    box.tabIndex = 0; box.setAttribute('role', 'img');
    box.setAttribute('aria-label', m.title + '. ' + summary(H) + (shareNote ? ' ' + shareNote : '') + ' Use the left and right arrow keys to read each date.');
    side.innerHTML = sideHtml(H);
    timeTable();
    if (Q.get('hot') !== null) hotSet(Math.max(0, Math.min(T.pts.length - 1, +Q.get('hot') || 0)));
  }

  function countPhrase(H) {
    var c = H.map(function (r) { return r.count; }).concat(D.now.count), F = c[0], L = D.now.count, mn = Math.min.apply(null, c), mx = Math.max.apply(null, c);
    if (L === F) return mn < F ? 'the list dipped to ' + mn + ' and is back at ' + L : mx > F ? 'the list rose to ' + mx + ' and is back at ' + L : 'the list held at ' + L;
    return 'the list went from ' + F + ' to ' + L;
  }
  /* the card's first line says what the tabs do not: how many dated readings there are and over what stretch */
  function leadSentence() {
    var H = D.history, F = H[0], L = H[H.length - 1];
    if (!H.length) return 'No dated readings yet.';
    if (H.length === 1) return 'Tracking began on ' + dateText(F.t) + '.';
    return nw('<b>' + H.length + ' dated readings</b> of the list, ' + dateText(F.t) + ' to ' + dateText(L.t) + '. Choose a measure to see it over time.');
  }
  /* a reading's source, shown cleanly: a web address becomes a short link (its site and the reading's date), a file
     path in brackets is left out, the rest of the words stay; short: only the part before the first semicolon */
  function srcHtml(r, short) {
    var t = String(r.source || '');
    // in the hover card: the source alone, its dates written as everywhere else; the table under the chart keeps it whole
    if (short) t = t.replace(/ ; .*$/, '').replace(/: .*$/, '').replace(/\d{4}-\d{2}-\d{2}/g, function (d) { return dateText(d).replace(/ /g, '\u00a0'); });
    t = nw(t);
    t = t.replace(/\s*\([^()]*\/[^()]*\.[a-z0-9]+\)/gi, '');
    var out = '', last = 0, re = /https?:\/\/[^\s;,)]+/g, mm;
    function tx(x) { return esc(x).replace(/(\d{4}-\d{2}-\d{2})/g, '<span class="nb">$1</span>'); }   // a date never breaks at its hyphens
    while ((mm = re.exec(t))) {
      out += tx(t.slice(last, mm.index));
      out += short ? esc(host(mm[0])) : '<a href="' + esc(mm[0]) + '" target="_blank" rel="noopener">' + esc(host(mm[0])) + ', ' + dateText(r.t) + '</a>';
      last = mm.index + mm[0].length;
    }
    return out + tx(t.slice(last));
  }

  function timeTicks(d0, d1, width, H) {
    var maxN = Math.max(2, Math.floor(width / 84)), days = (d1 - d0) / 864e5, steps = [1, 2, 3, 6, 12, 24, 60, 120], st = 120;
    if (days < 40) return H.map(function (r) { return { t: r.t, label: dateText(r.t) }; });
    for (var i = 0; i < steps.length; i++) if (days / 30.44 / steps[i] <= maxN) { st = steps[i]; break; }
    var a = new Date(d0), y = a.getUTCFullYear(), mo = a.getUTCMonth() + 1, out = [];
    if (mo > 11) { mo = 0; y++; }
    for (var k = 0; k < 600; k++) {
      var t = Date.UTC(y, mo, 1);
      if (t > d1) break;
      var ok = st >= 12 ? (mo === 0 && y % (st / 12) === 0) : (mo % st === 0);
      if (ok && t >= d0) out.push({ t: t, label: st >= 12 ? String(y) : MONTHS[mo] + (mo === 0 || out.length === 0 ? ' ' + y : '') });
      mo++; if (mo > 11) { mo = 0; y++; }
    }
    return out;
  }

  function chgDd(d, f, base) {
    if (!d) return '<dd class="flat"><span>' + ARROW.flat + 'No change</span></dd>';
    return '<dd class="' + dir(d) + '"><span>' + ARROW[dir(d)] + signed(d, f) + '</span>' + (base ? '<small>' + pct(d, base) + '</small>' : '') + '</dd>';
  }
  function chgBlock(title, A, B) {
    return '<div><h3>' + title + '</h3><dl class="chg">' +
      '<dt>Projects<small>' + A.count + ' to ' + B.count + '</small></dt>' + chgDd(B.count - A.count, int) +
      '<dt>Disclosed cost<small>' + money1(A.costSum) + ' to ' + money1(B.costSum) + '</small></dt>' + chgDd(B.costSum - A.costSum, money1, A.costSum) +
      '<dt>Disclosing a cost<small>' + A.costCount + ' to ' + B.costCount + ' projects</small></dt>' + chgDd(B.costCount - A.costCount, int) +
      '</dl></div>';
  }
  function sideHtml(H) {
    var L = H[H.length - 1], F = H[0], N = D.now, moved = nowMoved();
    if (!moved && H.length === 1) return '<div><h3>' + dateText(L.t) + '</h3><p class="lead-s">Tracking began on this date.</p></div>';
    var h = chgBlock('Since ' + dateText(F.t) + ', the first reading', F, N);
    if (moved && H.length > 1) h += chgBlock('Since ' + dateText(L.t) + ', the newest reading', L, N);
    else if (!moved && H.length > 2) h += chgBlock('Since ' + dateText(H[H.length - 2].t) + ', the reading before', H[H.length - 2], N);
    return h;
  }
  function summary(H) {
    var F = H[0], N = D.now;
    return H.length + (H.length === 1 ? ' reading. ' : ' readings. ') + dateText(F.t) + ': ' + F.count + ' projects, ' + money1(F.costSum) + ' disclosed by ' + F.costCount + '. ' +
      'Today: ' + N.count + ' projects, ' + money1(N.costSum) + ' disclosed by ' + N.costCount + '.';
  }
  function hotSet(i) {
    T.hot = i;
    if (!T.svg) return;
    if (i < 0 || !T.pts[i]) { T.xh.setAttribute('visibility', 'hidden'); T.hotc.setAttribute('visibility', 'hidden'); hideTip(); return; }
    var p = T.pts[i], r = p.r, v = MEAS[T.m].val(r);
    T.xh.setAttribute('x1', p.x); T.xh.setAttribute('x2', p.x); T.xh.setAttribute('visibility', 'visible');
    if (v === null) T.hotc.setAttribute('visibility', 'hidden'); else { T.hotc.setAttribute('cx', p.x); T.hotc.setAttribute('cy', T.Y(v)); T.hotc.setAttribute('visibility', 'visible'); }
    var b = T.svg.getBoundingClientRect(), m = MEAS[T.m];
    // the reading's card: its date, the measure's figure, what that figure is of, then the other measures
    var fig = v === null ? (T.m === 'sqft' ? 'Not counted' : 'None') : m.fmt(v);
    var of = T.m === 'cost' ? (r.costCount ? 'Disclosed by ' + r.costCount + ' of ' + r.count + ' projects' : '') : T.m === 'sqft' ? (r.sqftCount ? 'Published for ' + r.sqftCount + ' of ' + r.count + ' projects' : '') : 'Projects on the list';
    var rows = [];
    if (T.m !== 'count') rows.push(['Projects', int(r.count)]);
    if (T.m !== 'cost') rows.push(['Disclosed cost', r.costCount ? '<span class="mny">' + money1(r.costSum) + '</span>' : 'None']);
    rows.push(['Disclosing a cost', String(r.costCount)]);
    if (T.m !== 'sqft') rows.push(['Square footage', r.sqftCount ? sqft(r.sqftSum) : 'Not counted']);
    var notes = [];
    (p.rs || []).forEach(function (o) { if (o !== r) notes.push('Shares this mark with the reading of ' + dateText(o.t).replace(/ /g, '\u00a0') + ': ' + int(o.count) + ' projects, ' + (o.costCount ? money1(o.costSum) + ' disclosed by ' + o.costCount : 'no cost disclosed') + '.'); });
    if (r.source && admin()) notes.push('Source: ' + srcHtml(r, true));
    showTip(tipCard({ t: dateText(r.t), v: fig, k: v === null ? 'nd' : T.m === 'cost' ? 'm' : 'n', s: of, rows: rows, note: notes }), b.left + p.x, b.top + T.y0 + 20, null);
  }
  function timeTable() {
    var el = $('time-table'), open = el.open, H = D.history;
    var h = '<summary><svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>Every reading and its source (' + H.length + ')</summary>' +
      '<div class="tv-wrap"><table><thead><tr><th>Date</th><th class="num">Projects</th><th class="num">Disclosed cost</th><th class="num">With a cost</th><th class="num">Square footage</th><th>Source</th></tr></thead><tbody>';
    H.slice().reverse().forEach(function (r) {
      h += '<tr><td>' + dateText(r.t) + '</td><td class="num">' + int(r.count) + '</td><td class="num">' + (r.costCount ? money1(r.costSum) : 'None') + '</td><td class="num">' + r.costCount + '</td><td class="num">' + (r.sqftCount ? sqft(r.sqftSum) + ' (' + r.sqftCount + ')' : 'Not counted') + '</td><td>' + srcHtml(r) + '</td></tr>';
    });
    el.innerHTML = h + '</tbody></table></div>';
    el.open = open;
  }

  /* ---------------------------------------------------- the one hover card: shows at once, no delay */
  /* Every drawn mark on the page answers with this one card, on hover and on keyboard focus, in one order: what it is
     (the title), its figure, its share, then the detail. It is never cut by the window's edge, goes on leave and on
     scroll, and the mark it belongs to carries .is-hot while it shows. On a touch screen a tap shows it and keeps it
     (the pointer-out a finger sends is ignored), a tap elsewhere or a scroll dismisses it; a mark that acts on a click
     (a filter, a dot that opens the map) acts on the second tap of the same mark, so the first tap only shows. */
  var TIP = { el: null, touch: false, armed: null };
  function showTip(html, x, y, el) {
    var t = $('tip'); t.innerHTML = html; t.hidden = false; tipHyphen(t); tipGlue(t);
    var w = t.offsetWidth, h = t.offsetHeight, vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    var left = x + 14; if (left + w > vw - 8) left = x - 14 - w; if (left < 8) left = 8; if (left + w > vw - 8) left = Math.max(8, vw - 8 - w);
    var top = y - h - 12; if (top < hdrBottom() + 4) top = y + 18; if (top + h > vh - 8) top = Math.max(8, vh - 8 - h);
    t.style.left = Math.round(left) + 'px'; t.style.top = Math.round(top) + 'px';
    if (el !== undefined && el !== TIP.el) { if (TIP.el) TIP.el.classList.remove('is-hot'); TIP.el = el || null; if (TIP.el) TIP.el.classList.add('is-hot'); }
  }
  /* a hyphened word ("One-Third", "Mixed-Use") is never cut at its hyphen */
  function tipHyphen(t) {
    var w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT), ns = [], n;
    while ((n = w.nextNode())) if (/\S-\S/.test(n.data)) ns.push(n);
    ns.forEach(function (x) {
      var f = document.createDocumentFragment();
      x.data.split(/(\S+-\S+)/).forEach(function (s, i) { if (!s) return; if (i % 2) { var b = document.createElement('span'); b.className = 'nb'; b.textContent = s; f.appendChild(b); } else f.appendChild(document.createTextNode(s)); });
      x.parentNode.replaceChild(f, x);
    });
  }
  /* No line of any card ends on a single word: in every block of the card (its title, figure, share, each label and
     value, each note), whatever chart wrote it, the last two words are held together by a no-break space. The card's
     CSS balances its lines as well. */
  function tipGlue(t) {
    var all = [t].concat(Array.prototype.slice.call(t.querySelectorAll('*')));
    all.forEach(function (el) {
      if (el !== t && getComputedStyle(el).display === 'inline') return;
      // the text of this block only: not of a block inside it
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
        for (var a = n.parentNode; a && a !== el; a = a.parentNode) if (getComputedStyle(a).display !== 'inline') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      } }), ns = [], n;
      while ((n = w.nextNode())) ns.push(n);
      // from the end: skip the last word, then turn the first ordinary space before it into a no-break space
      var seen = false;
      for (var i = ns.length - 1; i >= 0; i--) {
        var d = ns[i].data;
        for (var j = d.length - 1; j >= 0; j--) {
          var c = d.charAt(j);
          if (c === '\u00a0') { if (seen) return; continue; }   // the last two are already together
          if (/\s/.test(c)) { if (seen) { ns[i].data = d.slice(0, j) + '\u00a0' + d.slice(j + 1); return; } }
          else seen = true;
        }
      }
    });
  }
  /* soft: a pointer-out or blur; ignored while a tap has pinned the card */
  function hideTip(force) {
    if (TIP.touch && force !== true) return;
    var t = $('tip'); if (t) t.hidden = true;
    if (TIP.el) { TIP.el.classList.remove('is-hot'); TIP.el = null; }
  }
  /* one card's markup: o = { t: title, v: figure, k: 'm' money (default) | 'n' a count | 'nd' an absence, s: share,
     rows: [[label, value, colour]], note: text or [texts] }; every value already safe HTML */
  function tipCard(o) {
    var h = '<b>' + o.t + '</b>';
    if (o.v) h += '<span class="big' + (o.k === 'n' ? ' is-n' : o.k === 'nd' ? ' nd' : '') + '">' + o.v + '</span>';
    function keep(t) { return /[>;]$/.test(t) ? t : nw(t); }   // the last two words together, where no tag ends the text
    if (o.s) h += '<span class="sh">' + keep(o.s) + '</span>';
    (o.rows || []).forEach(function (r) { h += '<span class="row"><span>' + r[0] + '</span><span>' + (r[2] ? '<i class="ti" style="background:' + r[2] + '"></i>' : '') + r[1] + '</span></span>'; });   // the colour mark stands by its value, so every label starts at the same edge
    [].concat(o.note || []).forEach(function (n) { if (n) h += '<span class="src">' + keep(n) + '</span>'; });
    return h;
  }
  function tipAt(el, html) { var r = el.getBoundingClientRect(); showTip(html, r.left + Math.min(r.width / 2, 160), r.top, el); }
  /* the touch rules and the scroll, for the whole page */
  function tipGlobalInit() {
    document.addEventListener('pointerdown', function (e) {
      TIP.touch = e.pointerType === 'touch' || e.pointerType === 'pen';
      var m = e.target.closest && e.target.closest('[data-tk],[data-id],[data-mk]');
      if (!TIP.touch || !m || m !== TIP.el) { var was = TIP.touch; TIP.touch = false; hideTip(true); TIP.touch = was; }
      if (!m || m !== TIP.armed) TIP.armed = null;
    }, { capture: true, passive: true });
    document.addEventListener('keydown', function (e) { TIP.touch = false; if (e.key === 'Escape' && !$('tip').hidden) hideTip(true); }, true);
    document.addEventListener('click', function (e) {
      if (!TIP.touch) return;
      var m = e.target.closest && e.target.closest('[data-tk],[data-mk],.pin,.vc-cstrip a');
      if (!m || !(m.matches('button, a, [role="button"]') || m.hasAttribute('data-sf'))) return;
      if (m.closest('#all, #frame')) return;   // the dots have their own rule (pileInit)
      if (TIP.armed === m) { TIP.armed = null; return; }   // the second tap acts
      TIP.armed = m; e.preventDefault(); e.stopPropagation();
    }, true);
    window.addEventListener('scroll', function () { if (!$('tip').hidden) { TIP.touch = false; hideTip(true); } }, { passive: true });
  }
  tipGlobalInit();

  /* the screen's own marks: a project (data-id) anywhere above the table, and the marks this file draws (data-tk) */
  function tipDelegate(root) {
    function markOf(t) { var m = t && t.closest && t.closest('[data-tk],[data-id]'); return m && root.contains(m) && !m.closest('#all') ? m : null; }
    function on(e) {
      var m = markOf(e.target); if (!m || m === TIP.el || (e.type === 'pointerover' && m.classList.contains('pin'))) return;
      var html = m.hasAttribute('data-tk') ? screenTip(m.getAttribute('data-tk')) : BYID[m.getAttribute('data-id')] ? projTip(BYID[m.getAttribute('data-id')]) : '';
      if (html) tipAt(m, html);
    }
    function off(e) { var m = markOf(e.target); if (!m || (e.type === 'pointerout' && m.classList.contains('pin'))) return; if (e.relatedTarget && m.contains(e.relatedTarget)) return; if (m === TIP.el) hideTip(); }
    root.addEventListener('pointerover', on); root.addEventListener('focusin', on);
    root.addEventListener('pointerout', off); root.addEventListener('focusout', off);
  }
  /* arrow keys walk a row of small marks (one tab stop for the row): the container carries data-rove */
  function roveInit(root) {
    root.addEventListener('keydown', function (e) {
      var box = e.target.closest && e.target.closest('[data-rove]'); if (!box) return;
      var items = Array.prototype.slice.call(box.querySelectorAll('[data-ri]')), i = items.indexOf(e.target); if (i < 0) return;
      var j = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? Math.min(items.length - 1, i + 1) : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? Math.max(0, i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : -1;
      if (j < 0) return;
      e.preventDefault(); items[i].tabIndex = -1; items[j].tabIndex = 0; items[j].focus();
    });
  }

  /* ---------------------------------------------------- every project: all of them, on the page */
  var R = { q: Q.get('q') || '', k: 'name', dir: 'asc', open: '', st: ['construction', 'planned'].indexOf(Q.get('st')) >= 0 ? Q.get('st') : '' };
  if (['name', 'cat', 'status', 'cost', 'done', 'area'].indexOf(Q.get('sort')) >= 0) { R.k = Q.get('sort'); R.dir = Q.get('dir') === 'desc' ? 'desc' : Q.get('dir') === 'asc' ? 'asc' : (R.k === 'cost' ? 'desc' : 'asc'); }

  function tableInit() {
    var q = $('q'); q.value = R.q;
    q.addEventListener('input', function () { R.q = q.value; R.open = ''; rowsDraw(); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Escape' && q.value) { q.value = ''; R.q = ''; rowsDraw(); e.preventDefault(); } });
    Array.prototype.forEach.call(document.querySelectorAll('#tbl th[data-k]'), function (th) {
      th.querySelector('button').addEventListener('click', function () {
        var k = th.getAttribute('data-k');
        if (R.k === k) R.dir = R.dir === 'asc' ? 'desc' : 'asc'; else { R.k = k; R.dir = k === 'cost' ? 'desc' : 'asc'; }
        rowsDraw();
      });
    });
    $('sortm').addEventListener('change', function () { var v = this.value.split(':'); R.k = v[0]; R.dir = v[1]; rowsDraw(); });
    $('stabs').addEventListener('click', function (e) { var b = e.target.closest('[data-st]'); if (!b) return; R.st = b.getAttribute('data-st'); R.open = ''; marksDraw(); });
    $('qf-nocost').addEventListener('click', function () { filterSet('cost', 'none', false); });
    // a row opens in place (its chevron, or a click anywhere on it but a link); its name still opens it on the map
    $('rows').addEventListener('click', function (e) {
      if (e.target.closest('a') || e.target.closest('.xrow')) return;
      var tr = e.target.closest('tr[data-row]'); if (!tr) return;
      var id = tr.getAttribute('data-row'), was = R.open === id;
      // the row clicked stays where it is on screen while a detail above it closes: its top is measured before and after
      // the redraw and the page is moved by the difference at once (no animation), in the same frame
      var y0 = tr.getBoundingClientRect().top;
      R.open = was ? '' : id; rowsDraw();
      var nr = $('rows').querySelector('tr[data-row="' + CSS.escape(id) + '"]'), dy = nr ? nr.getBoundingClientRect().top - y0 : 0;
      if (Math.abs(dy) >= 0.5) window.scrollTo({ top: (window.pageYOffset || document.documentElement.scrollTop) + dy, behavior: 'instant' });
      var nb = $('rows').querySelector('tr[data-row="' + CSS.escape(id) + '"] .xb'); if (nb && e.target.closest('.xb')) nb.focus({ preventScroll: true });
    });
    // a picture that does not come keeps its frame and says so, so nothing jumps
    $('rows').addEventListener('error', function (e) { var f = e.target.closest && e.target.closest('.xd-pic'); if (f) f.classList.add('is-err'); }, true);
    $('rows').addEventListener('load', function (e) { var f = e.target.closest && e.target.closest('.xd-pic'); if (f) f.classList.add('is-in'); }, true);
    $('area-body').addEventListener('click', function (e) {
      var b = e.target.closest('[data-area]'); if (!b) return;
      filterSet('area', b.getAttribute('data-area'));
    });
    $('fchips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-clear]'); if (!b) return;
      var k = b.getAttribute('data-clear');
      if (k === 'all') { FL.area = FL.year = FL.cost = ''; FL.sized = false; R.st = ''; R.open = ''; if (S.cat) { setCat(''); } else marksDraw(); }
      else if (k === 'cat') setCat('');
      else { if (k === 'sized') FL.sized = false; else if (k === 'status') R.st = ''; else FL[k] = ''; R.open = ''; marksDraw(); }
      var c = $('fchips').querySelector('[data-clear]'); (c || $('all-n')).focus({ preventScroll: true });
    });
  }

  /* ---------------------------------------------------- slices that filter the table */
  /* A click (or Enter) on a slice of any chart filters the table at the foot to exactly those projects, scrolls to it
     and names the filter in a chip: an area, a finish year (or To be decided), a cost band (or no disclosed cost), a
     status, the projects with a published size. A category filters the whole page (its own control). Filters combine;
     a second click on the same slice takes it off. The slice that is filtering is marked on its chart (.is-f). */
  function bandOf(v) { var B = window.VDMCharts && VDMCharts.bands && VDMCharts.bands.BANDS || []; for (var i = 0; i < B.length; i++) if (B[i].key === v) return B[i]; return null; }
  function costLabel(v) { if (v === 'none') return 'No disclosed cost'; if (v === 'has') return 'Cost disclosed'; var b = bandOf(v); return b ? 'Cost ' + b.label.replace(/^Under/, 'under') : v; }
  function passes(p) {
    if (FL.area && p.area.key !== FL.area) return false;
    if (FL.year && (FL.year === 'tbd' ? p.done.year : p.done.year !== +FL.year)) return false;
    if (FL.sized && p.sqft === null) return false;
    if (FL.cost) {
      if (FL.cost === 'none') { if (p.cost !== null) return false; }
      else if (FL.cost === 'has') { if (p.cost === null) return false; }
      else { var b = bandOf(FL.cost); if (!b || p.cost === null || p.cost < b.lo || p.cost >= b.hi) return false; }
    }
    return true;
  }
  /* everything that marks a filtering slice, drawn again */
  function marksDraw() { overview(); areaDraw(); statusDraw(); partsDraw(); rowsDraw(); }
  function filterSet(kind, val, go) {
    var on;
    if (kind === 'status') { R.st = R.st === val ? '' : val; on = !!R.st; }
    else if (kind === 'sized') { FL.sized = !FL.sized; on = FL.sized; }
    else if (FL.hasOwnProperty(kind)) { FL[kind] = FL[kind] === String(val) ? '' : String(val); on = !!FL[kind]; }
    else return;
    R.open = ''; TIP.touch = false; hideTip(true);
    marksDraw();
    if (on && go !== false) {
      var sec = $('all').closest('.sec') || $('all');
      sec.scrollIntoView({ block: 'start', behavior: RM.matches ? 'auto' : 'smooth' });
      try { $('all-n').focus({ preventScroll: true }); } catch (e) { /* old browsers */ }
    }
  }
  function filterClickInit() {
    var main = $('body');
    main.addEventListener('click', function (e) {
      var m = e.target.closest && e.target.closest('[data-sf]'); if (!m || !main.contains(m)) return;
      var v = m.getAttribute('data-sf'), i = v.indexOf(':');
      e.preventDefault(); filterSet(v.slice(0, i), v.slice(i + 1));
    });
    main.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var m = e.target; if (!m.hasAttribute || !m.hasAttribute('data-sf') || /^(BUTTON|A)$/.test(m.tagName)) return;
      e.preventDefault(); m.click();
    });
    main.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.hc[data-tk]'); if (!b) return;
      var k = b.getAttribute('data-tk').split(':')[1]; setCat(S.cat === k ? '' : k);
    });
  }
  function cmp(a, b) {
    var k = R.k, d = R.dir === 'asc' ? 1 : -1, r = 0;
    if (k === 'cost') { if (a.cost === null && b.cost === null) r = 0; else if (a.cost === null) return 1; else if (b.cost === null) return -1; else r = (a.cost - b.cost) * d; }
    else if (k === 'done') { if (a.done.key === Infinity && b.done.key === Infinity) r = 0; else if (a.done.key === Infinity) return 1; else if (b.done.key === Infinity) return -1; else r = (a.done.key - b.done.key) * d; }
    else if (k === 'cat') r = ((VDMData.CATEGORIES[a.category] || {}).order - (VDMData.CATEGORIES[b.category] || {}).order) * d;
    else if (k === 'status') r = ((VDMData.STATUSES[a.status] || {}).order - (VDMData.STATUSES[b.status] || {}).order) * d;
    else if (k === 'area') r = a.area.label.localeCompare(b.area.label) * d;
    else r = a.name.localeCompare(b.name) * d;
    return r || a.name.localeCompare(b.name);
  }
  function hl(name, q) {
    if (!q) return nm(name); var i = name.toLowerCase().indexOf(q); if (i < 0) return nm(name);
    return esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + q.length)) + '</mark>' + esc(name.slice(i + q.length));
  }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  /* a row opened in place: the description, the project's own picture (asked for only now, in a fixed frame), its
     published size and that size's source, the full location, and the way to the map */
  function rowDetail(p) {
    var x = D.extra[p.id] && D.extra[p.id].sqft, ph = p.photos && p.photos[0];
    var facts = [['Location', p.location ? esc(p.location) : '<span class="nd">No location given</span>'],
      ['Expected finish', p.done.year ? esc(p.done.text) : '<span class="nd">To be decided</span>'],
      ['Cost', p.cost !== null ? '<span class="mny">' + money1(p.cost) + '</span>' : '<span class="nd">Not disclosed</span>']];
    if (p.sqft !== null) facts.push(['Published size', sqft(p.sqft) + (x && /^https?:\/\//i.test(x.source || '') ? ' <a class="xd-src adm" href="' + esc(x.source) + '" target="_blank" rel="noopener">' + esc(host(x.source) || 'Source') + (x.date ? ', ' + dateText(day(x.date)) : '') + '</a>' : '')]);
    return '<tr class="xrow" id="xd-' + esc(p.id) + '"><td colspan="7"><div class="xd' + (ph ? ' has-pic' : '') + '">' +
      (ph ? '<figure class="xd-pic"><span class="xd-msg">Loading the picture</span><img src="' + esc(ph) + '" alt="' + esc(p.name) + '" decoding="async" width="320" height="200"><span class="xd-err">The picture could not be loaded</span></figure>' : '') +
      '<div class="xd-b"><p class="xd-desc">' + (p.description ? esc(p.description) : '<span class="nd">No description given.</span>') + '</p>' +
      '<dl class="xd-f">' + facts.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl>' +
      '<a class="xd-go" href="' + mapLink(p.id) + '" data-id="' + esc(p.id) + '">Open on the map<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></a></div>' +
      '</div></td></tr>';
  }
  function rowsDraw() {
    var q = R.q.trim().toLowerCase();
    var base = shown().filter(passes);
    function found(p) { return !q || (p.name + ' ' + p.statusLabel + ' ' + p.categoryLabel + ' ' + p.location + ' ' + p.area.label + ' ' + p.description).toLowerCase().indexOf(q) >= 0; }
    var match = base.filter(found);
    var list = match.filter(function (p) { return !R.st || p.status === R.st; }).sort(cmp);
    if (R.open && !list.some(function (p) { return p.id === R.open; })) R.open = '';
    $('stabs').innerHTML = [['', 'All'], ['construction', 'Under construction'], ['planned', 'Planned']].map(function (t) {
      var n = t[0] ? match.filter(function (p) { return p.status === t[0]; }).length : match.length;
      return '<button type="button" data-st="' + t[0] + '" aria-pressed="' + (R.st === t[0]) + '">' + t[1] + ' <b>' + n + '</b></button>';
    }).join('');
    // the quick filter's count: what it would list with every other filter that is on (search and status included)
    var fc = FL.cost; FL.cost = 'none';
    var nd = shown().filter(passes).filter(function (p) { return found(p) && (!R.st || p.status === R.st); }).length, qf = $('qf-nocost');
    FL.cost = fc;
    qf.setAttribute('aria-pressed', String(FL.cost === 'none')); qf.innerHTML = 'Cost not disclosed <b>' + nd + '</b>'; qf.hidden = !nd && FL.cost !== 'none';
    $('rows').innerHTML = list.map(function (p) {
      var open = R.open === p.id, inName = !q || (p.name + ' ' + p.statusLabel + ' ' + p.categoryLabel + ' ' + p.location + ' ' + p.area.label).toLowerCase().indexOf(q) >= 0;
      return '<tr data-row="' + esc(p.id) + '"' + (open ? ' class="is-open"' : '') + '><td><a href="' + mapLink(p.id) + '" data-id="' + esc(p.id) + '">' + nw(hl(p.name, q)) + '</a>' + (inName ? '' : '<small class="dm">Found in its description</small>') + '</td>' +
        '<td><span class="cat"><i class="dot" style="--c:var(--c-' + p.category + ')"></i>' + esc(p.categoryLabel) + '</span><span class="st-m">&ensp;' + esc(p.statusLabel) + '</span></td>' +
        '<td><span class="st"><i class="g' + (p.status === 'planned' ? ' is-planned' : '') + '"></i>' + esc(p.statusLabel) + '</span></td>' +
        '<td class="num">' + (p.cost !== null ? money1(p.cost) : '<span class="nd">Not disclosed</span>') + '</td>' +
        '<td>' + (p.done.year ? esc(p.done.text) : '<span class="nd">To be decided</span>') + '</td>' +
        '<td class="loc"><span>' + esc(p.area.label) + '</span>' + (p.location ? '<small>' + nw(esc(p.location)) + '</small>' : '<small class="nd">No location given</small>') + '</td>' +
        '<td class="xc"><button type="button" class="xb" aria-expanded="' + open + '" aria-controls="xd-' + esc(p.id) + '" aria-label="' + esc((open ? 'Close the details of ' : 'Open the details of ') + p.name) + '"><svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button></td></tr>' +
        (open ? rowDetail(p) : '');
    }).join('');
    $('empty').hidden = list.length > 0;
    // a chip for each filter on the table, and Clear all when there is more than one
    var chips = [];
    if (S.cat) chips.push(['cat', catLabel(S.cat) + ' only']);
    if (FL.area) chips.push(['area', AREA_BY[FL.area].label]);
    if (FL.year) chips.push(['year', FL.year === 'tbd' ? 'Finish to be decided' : 'Finishing in ' + FL.year]);
    if (FL.cost) chips.push(['cost', costLabel(FL.cost)]);
    if (FL.sized) chips.push(['sized', 'With a published size']);
    if (R.st) chips.push(['status', R.st === 'planned' ? 'Planned' : 'Under construction']);
    var X = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg>';
    $('fchips').innerHTML = chips.length ? '<span class="fchips-k">Showing</span>' + chips.map(function (c) { return '<button type="button" class="chip" data-clear="' + c[0] + '">' + esc(c[1]) + X + '<span class="sr">, remove this filter</span></button>'; }).join('') +
      (chips.length > 1 ? '<button type="button" class="chip-all" data-clear="all">Clear all</button>' : '') : '';
    $('fchips').hidden = !chips.length;
    $('all-n').textContent = (list.length === D.n ? 'All ' + D.n + ' projects' : list.length + ' of ' + D.n + ' projects') + ', by ' + { name: 'name', cat: 'category', status: 'status', cost: 'cost', done: 'expected finish', area: 'location' }[R.k] + '.';
    $('empty').textContent = chips.length || q ? 'No project matches. Remove a filter or clear the search to see more.' : 'No project matches.';
    Array.prototype.forEach.call(document.querySelectorAll('#tbl th[data-k]'), function (th) {
      if (th.getAttribute('data-k') === R.k) th.setAttribute('aria-sort', R.dir === 'asc' ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort');
    });
    var sm = $('sortm'), v = R.k + ':' + R.dir;
    if (Array.prototype.some.call(sm.options, function (o) { return o.value === v; })) sm.value = v;
  }

  /* ---------------------------------------------------- the header: a floating glass bar, the title on one line or not at all */
  /* The title never wraps: where its cell is too narrow for the logo and the whole title on one line, the title is
     not shown and the logo stands alone (html.hdr-not). Checked again on a width change and once the fonts are in. */
  function hdrBottom() { var h = $('hdr'); return h ? h.offsetTop + h.offsetHeight : 0; }
  function hdrInit() {
    var cell = document.querySelector('.hbw'), hb = document.querySelector('.hb'), h = $('hdr');
    if (!cell || !hb) return;
    // the title on one line beside the centred links: at its size, else a step smaller with the links a little closer,
    // else not at all (never two lines)
    function over() { return hb.offsetWidth > cell.clientWidth + 0.5; }
    function fit() { h.classList.remove('no-t', 'is-sm'); if (!over()) return; h.classList.add('is-sm'); if (over()) { h.classList.remove('is-sm'); h.classList.add('no-t'); } }
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('load', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }
  hdrInit();

  /* ---------------------------------------------------- the header's section links: the one in view is marked */
  /* A plain rule from the scroll position: the marked section is the last one whose top has passed a line a little
     under the header; at the very top it is the first; scrolled to the end it is the last. A click marks its link at
     once and holds it until the smooth scroll has settled, so the mark does not run through the sections between.
     On a narrow screen the row of links scrolls sideways: the marked link is brought into view inside the row (the
     row's own scrollLeft, never the page), with a soft fade at a cut edge. */
  /* A section name in the page's own address (#time, #money ...) lands on that section as a click on its header link
     would, at once (no animated scroll); a click on a link puts its name in the address (replaceState, so the back
     button is not filled with section steps). Never as the map's layer: there the address is the map's. */
  var TOC = { find: function () { return null; }, land: function () {} };
  function tocInit() {
    var row = $('toc-in'), nav = $('toc'), links = Array.prototype.slice.call(row.querySelectorAll('a'));
    var secs = links.map(function (a) { var t = $(a.getAttribute('href').slice(1)); return t ? (t.closest('.sec') || t) : null; });
    var cur = null, lock = false, idle = 0, cap = 0;
    function fade() {
      var more = row.scrollWidth - row.clientWidth > 1;
      nav.classList.toggle('is-less', more && row.scrollLeft > 2);
      nav.classList.toggle('is-more', more && row.scrollLeft < row.scrollWidth - row.clientWidth - 2);
    }
    function bring(a) {
      if (row.scrollWidth - row.clientWidth <= 1) return;
      var rr = row.getBoundingClientRect(), ar = a.getBoundingClientRect();
      var want = Math.max(0, Math.min(row.scrollWidth - row.clientWidth, row.scrollLeft + (ar.left - rr.left) - (rr.width - ar.width) / 2));
      if (row.scrollTo) row.scrollTo({ left: want, behavior: RM.matches ? 'auto' : 'smooth' }); else row.scrollLeft = want;
    }
    function mark(a) {
      if (a === cur) return;
      cur = a;
      links.forEach(function (l) { l.classList.toggle('is-on', l === a); if (l === a) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
      if (a) bring(a);
    }
    function pick() {
      if (lock) return;
      var se = document.scrollingElement || document.documentElement, y = window.pageYOffset || se.scrollTop;
      // a section counts as reached once its top is in the upper third under the header (a heading in view just under it)
      var hb = $('hdr').getBoundingClientRect().bottom, line = hb + Math.max(48, Math.min(240, (window.innerHeight - hb) * 0.3)), on = links[0];
      if (y > 0 && Math.ceil(y + window.innerHeight) >= se.scrollHeight - 2) on = links[links.length - 1];
      else secs.forEach(function (s, i) { if (s && s.offsetParent !== null && s.getBoundingClientRect().top <= line) on = links[i]; });
      mark(on);
    }
    function release() { lock = false; clearTimeout(idle); clearTimeout(cap); pick(); }
    window.addEventListener('scroll', function () {
      if (lock) { clearTimeout(idle); idle = setTimeout(release, 160); return; }
      pick();
    }, { passive: true });
    window.addEventListener('resize', function () { fade(); pick(); });
    row.addEventListener('scroll', fade, { passive: true });
    row.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return; var i = links.indexOf(a), t = secs[i]; if (!t) return;
      e.preventDefault();
      if (!LAYER) { try { history.replaceState(history.state, '', location.pathname + location.search + a.getAttribute('href')); } catch (err) { /* the address stays */ } }
      mark(a); lock = true;
      clearTimeout(idle); idle = setTimeout(release, 220);    // released when no scroll has come for a moment
      clearTimeout(cap); cap = setTimeout(release, 2500);     // and in any case after a while
      t.scrollIntoView({ block: 'start', behavior: RM.matches ? 'auto' : 'smooth' });
      // the keyboard goes on from the section's heading, not from the header
      var hd = t.querySelector('h1, h2');
      if (hd) { hd.setAttribute('tabindex', '-1'); try { hd.focus({ preventScroll: true }); } catch (err) { /* old browsers */ } }
    });
    fade(); pick();
    window.addEventListener('load', function () { fade(); pick(); });
    TOC.find = function (h) {
      var name = String(h || '').replace(/^#/, ''); if (!name) return null;
      for (var i = 0; i < links.length; i++) if (links[i].getAttribute('href') === '#' + name && secs[i]) return { i: i, a: links[i], t: secs[i] };
      return null;
    };
    var landY = -1;
    TOC.land = function (g) {
      var y = Math.max(0, Math.round(g.t.getBoundingClientRect().top + window.pageYOffset - hdrBottom() - 16));
      mark(g.a); lock = true;
      clearTimeout(idle); idle = setTimeout(release, 220);
      clearTimeout(cap); cap = setTimeout(release, 2500);
      try { window.scrollTo({ left: 0, top: y, behavior: 'instant' }); } catch (err) { window.scrollTo(0, y); }
      landY = Math.round(window.pageYOffset);
    };
    if (LAYER) return;
    // late layout (fonts, pictures) can move the section: land again if nobody has scrolled since
    function again() { var g = TOC.find(location.hash); if (g && landY >= 0 && Math.abs(Math.round(window.pageYOffset) - landY) <= 1) TOC.land(g); }
    window.addEventListener('load', again);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    window.addEventListener('hashchange', function () { var g = TOC.find(location.hash); if (g) TOC.land(g); });
  }

  /* ---------------------------------------------------- "How this is counted": every note on method, said once, closed */
  /* Every date and count in it comes from the files; the cards carry no method, only this does. */
  function howDraw() {
    var H = D.history, F = H[0], L = H[H.length - 1], sized = D.projects.filter(function (p) { return p.sqft !== null; }), SQ = sqRows();
    var P = shown(), rows = AREA_ORDER.map(function (k) { var l = P.filter(function (p) { return p.area.key === k; }); return { a: AREA_BY[k], n: l.length, c: costed(l).length }; });
    var ex = rows.filter(function (r) { return r.n > 1 && r.c > 0 && r.c < r.n; })[0];
    var li = [];
    li.push(H.length ? 'The figures are our project list as of ' + dateText(L.t) + '. ' +
      (H.length > 1 ? 'Changes over time come from ' + H.length + ' dated readings of the list, ' + dateText(F.t) + ' to ' + dateText(L.t) + '. ' : 'The list has one dated reading so far. ') +
      'Each reading is a real, dated copy of the list; nothing between them is filled in. Each one and its source are under <a href="#time-table" data-open="time-table">Every reading and its source</a>.'
      : 'The figures are our project list; no dated reading has been recorded yet.');
    if (H.length && nowMoved()) li.push('The list today (' + plural(D.now.count, 'project') + ', ' + money1(D.now.costSum) + ' disclosed) has changed since the newest reading: the line over time shows the dated readings, the figures show today.');
    li.push('A total moves when projects join or leave the list, and when a cost is disclosed or withdrawn. Changes are kept for the whole list together, not by category.');
    li.push('Costs are as disclosed by each project\u2019s sources. A cost not disclosed is left out of every total, share, median and ranking, never counted as zero; those projects still count as projects and add no height to a column.' +
      (ex ? ' Under ' + esc(ex.a.label) + ', \u201c' + ex.c + ' of ' + ex.n + ' disclose\u201d means ' + ex.c + ' of the ' + ex.n + ' projects there disclose a cost.' : ''));
    li.push('The typical disclosed cost is the median: half the disclosed costs are above it, half below. Its strip places every disclosed cost on a scale where each step is ten times the last.');
    li.push('A finish date counts in the year written in it; a quarter, season or month counts in its year. A date with no year is to be decided.');
    li.push('Square footage is the floor area a source publishes for a whole project, added up. ' +
      (sized.length ? 'It is published for ' + sized.length + ' of ' + D.n + ' projects, so it is not the whole list\u2019s floor area; each size\u2019s source is listed under the Square footage measure.' : sqNone().note) +
      (SQ.length ? ' The dated readings counted sizes from ' + dateText(SQ[0].t) + '; readings before it did not.' : ''));
    var areas = '<li>Each project counts in one area by its point on the map, not by city limits; a project that is a line (a pipeline, a rail line, a bus route, a power line) counts where its map point sits. The rules are tried in this order and the first that fits wins:<ol>' +
      AREAS.map(function (a) { return '<li><b>' + esc(a.label) + '</b>: ' + esc(a.rule) + '.</li>'; }).join('') + '</ol></li>';
    var el = $('how-b');
    el.innerHTML = '<ul>' + li.map(function (t) { return '<li>' + t + '</li>'; }).join('') + areas +
      '<li>The valley picture is our own map, drawn from OpenStreetMap data.</li></ul>';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-open]'); if (!a) return;
    var el = $(a.getAttribute('data-open')); if (!el) return;
    e.preventDefault(); el.open = true; el.scrollIntoView({ block: 'start', behavior: RM.matches ? 'auto' : 'smooth' });
  });

  /* ---------------------------------------------------- the entrance */
  /* Calm and short: the header settles in, then the first screen's blocks rise a few pixels and fade in, 40 ms apart,
     all done in under 450 ms (opacity and transform only; the CSS is under "the entrance" in dashboard.css). Content
     below the first screen is simply there. On its own address it plays at load. As the map's layer the frame is
     built ahead of time, so the page waits unseen (html.is-pre) until the map posts 'shown', plays then, and goes back
     to waiting on 'hidden' (the scroll position is kept). Never in pictures; never a blank sheet: if 'shown' does not
     come while the frame is visible, the content is shown anyway. Reduced motion: no movement, content present. */
  var ENT = { wait: 0, done: 0 };
  var PICTURE = /Headless/.test(navigator.userAgent) && !/[?&]motion=1\b/.test(location.search + (LAYER ? (function () { try { return window.parent.location.search; } catch (e) { return ''; } })() : ''));
  function entranceStart() {
    if (PICTURE) return;
    if (!LAYER) { entrancePlay(); return; }
    entranceReset();
    var t0 = Date.now();
    clearInterval(ENT.wait);
    ENT.wait = setInterval(function () {
      if (!document.documentElement.classList.contains('is-pre')) { clearInterval(ENT.wait); return; }
      if (Date.now() - t0 >= 1500 && frameSeen()) { clearInterval(ENT.wait); entrancePlay(); }
    }, 250);
  }
  /* is this page's frame really on screen in the map page (not hidden, not see-through)? */
  function frameSeen() {
    try {
      var el = window.frameElement; if (!el || !el.getClientRects().length) return false;
      for (; el && el.nodeType === 1; el = el.parentElement) {
        var cs = el.ownerDocument.defaultView.getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) return false;
      }
      return true;
    } catch (e) { return true; }
  }
  function entranceReset() {
    if (PICTURE) return;
    var h = document.documentElement;
    clearTimeout(ENT.done); h.classList.remove('is-play'); h.classList.add('is-pre');
  }
  function entrancePlay() {
    var h = document.documentElement;
    clearInterval(ENT.wait); clearTimeout(ENT.done);
    if (PICTURE) { h.classList.remove('is-pre', 'is-play'); return; }
    h.classList.remove('is-play'); h.classList.add('is-pre');
    void h.offsetWidth;   // so the entrance starts again from its first frame
    h.classList.remove('is-pre'); h.classList.add('is-play');
    ENT.done = setTimeout(function () { h.classList.remove('is-play'); }, 700);
  }

  /* ---------------------------------------------------- the layer over the map */
  /* As the map's layer, nothing here leaves the page: the map closes the layer, opens a project or goes to a place. */
  function tell(msg) { try { window.parent.postMessage(msg, location.origin); } catch (e) { /* the map page is gone */ } }
  function layerInit() {
    if (!LAYER) return;
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest('a[href]'); if (!a) return;
      var u = new URL(a.getAttribute('href'), location.href);
      if (u.origin !== location.origin || !/\/site\/(index\.html)?$/.test(u.pathname)) return;   // the credit, sources and other outside links stay links
      e.preventDefault(); hideTip();
      var id = u.searchParams.get('sel'), j = a.getAttribute('data-jump');
      if (id) tell({ vdmDash: 'open', id: id }); else if (j) tell({ vdmDash: 'jump', id: j }); else tell({ vdmDash: 'close' });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      e.preventDefault(); hideTip(); tell({ vdmDash: 'close' });
    });
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.vdmDash === 'hidden') { entranceReset(); return; }
      if (e.data.vdmDash !== 'shown') return;
      adminMark();
      entrancePlay();
      try { window.focus(); } catch (err) { /* keys reach the page once it is clicked */ }   // so Escape and the keys reach this page; no ring drawn on a button
    });
    tell({ vdmDash: 'ready' });
  }
})();
