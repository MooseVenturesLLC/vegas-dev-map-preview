/* Vegas Dev Map interface: the left menu, the project panel, the map buttons, the project marks drawn over the 3D, and the
 * phone sheet. Needs app/ui/data.js (VDMData) and app/engine/core.js (VDM). Registers as the VDM module 'ui'.
 *
 *   VDMUI.select(id | null)        open a project (panel, camera, 'select' event) or close it
 *   VDMUI.setAnchor(id, metres)    how tall a project's model is: its label floats there (default 40)
 *   VDMUI.home()                   the opening view
 *   VDMUI.selected()               the open project or null
 * Events it emits on ctx:  'select' (project or null), 'hover' (project or null), 'filter' (array of ids shown on the map)
 * Events it listens to:    'pick' (an id picked in 3D)
 * Shot mode query:         &sel=<id>  &cat=<tourism|nonTourism|transportation>  &q=<text>  &sheet=<peek|open|project>  &hover=<id> */
(function () {
  'use strict';
  var SC = (window.VDMSite && VDMSite.ui) || {};   /* site controls: what a person in dev mode changed on this device (ui/site-settings.js); empty otherwise */
  var D = window.VDMData, CATS = D.CATEGORIES, ORDER = ['nonTourism', 'tourism', 'transportation'], ST_ORDER = ['construction', 'planned'];   /* under construction first (the partner's review, 2026-12-22) */
  var Q = new URLSearchParams(location.search), SHOT = Q.has('shot');
  var ASSETS = new URL('assets/', (document.currentScript && document.currentScript.src) || location.href).href;
  var MQ = window.matchMedia('(max-width: 767px)'), RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var TITLE = 'Southern Nevada Community Developments';
  /* the one-page dashboard (app/dashboard/), worked out from this script's own place so it is right from any page */
  var DASH = new URL('../../dashboard/', ASSETS).href;
  /* the named places for search (app/data/places.json, made from the map data): loaded once, on the first focus of the
     search box or the first keystroke, so the opening page never waits for it */
  var PLACES_URL = new URL('../../data/places.json', ASSETS).href;
  /* facts kept beside the list (app/data/project-extra.json). This page reads one thing from it, a project's own opening
     view: "view": { "bearing": 120, "pitch": 60, "zoom": 16.1, "phone": { ... } }. Every part may be left out; "phone"
     holds what differs on a phone (left out, a phone stands 0.4 of a zoom step further back, as for
     every project). "ground", in metres above the valley floor, is only for a tall project on a hill: on a phone its dot
     stands higher on the screen than on flat land, and the aim allows for it. A project without a view opens from the standard side (PROJECT_BEARING). */
  var VIEWS_URL = new URL('../../data/project-extra.json', ASSETS).href;
  var ANCHOR_DEFAULT = 40;
  /* the project list: cards are the standard (owner, 2026-12-19: "I think the cards look a little bit better for sure").
     &list=lines gives the two-line rows and &list=names the plain names of before, so all three stay comparable. */
  var LIST = Q.get('list') === 'names' ? '' : Q.get('list') === 'lines' ? 'lines' : 'cards';
  /* the project dots. QUIET is the standard (owner, 2026-12-21: "I do think the quieter dots look better").
     quiet (no switch, or &dots=quiet): like the live site, drawn quietly. Every project its own dot, one size (10 px) in its
       category colour with a thin ring, a little below full strength at rest and full when hovered, open, when its
       category is open, or once the view is close (ui.css); no numbered groups; close dots overlap in a fixed order
       (north under south). Over a pile the hover card lists every project under the pointer and a click opens a small
       chooser beside the pile.
     &dots=plain: the same at 14 px with the full ring.
     &dots=key: numbered groups become the same dot grown to hold the number, and a small key on the map says so (kept as
       it was, not worked on further).
     &dots=old: the earlier standard (dots, rings and black numbered groups). */
  var DOTS = /^(plain|quiet|key|old)$/.test(Q.get('dots') || '') ? Q.get('dots') : 'quiet';
  var PLAIN = DOTS === 'plain' || DOTS === 'quiet';

  /* the opening view: straight down, north up, the live site's zoom (owner, 2026-12-19), centred on the whole valley, from
     the top of the city to Boulder City (the partner's review, 2026-12-22: the live site's own centre, 36.1699, sat low).
     On a phone the same view, pulled back so the valley fits the narrow screen above the sheet. */
  var HOME = { center: [-115.1398, 36.105], zoom: 10, pitch: 0, bearing: 0 };
  var HOME_PHONE = { center: [-115.1398, 36.12], zoom: 9.1, pitch: 0, bearing: 0 };
  /* the camera rig chooses the tilt from the distance, so the town jumps give no pitch (the Strip keeps its own view) */
  var JUMPS = [
    { id: 'home', label: 'Reset View' },
    { id: 'strip', label: 'The Strip', center: [-115.1712, 36.1128], zoom: 14.3, pitch: 62, bearing: 80 },
    { id: 'boulder', label: 'Boulder City', center: [-114.8358, 35.978], zoom: 13, bearing: 0 },
    { id: 'mesquite', label: 'Mesquite', center: [-114.0672, 36.8055], zoom: 12.6, bearing: 0 },
    { id: 'laughlin', label: 'Laughlin', center: [-114.573, 35.1678], zoom: 12.6, bearing: 0 }
  ];
  var PROJECT_BEARING = 39;   /* from 39 the sunlit faces are towards the camera */

  var S = {
    ctx: null, data: null, list: [], byId: {}, sel: null, hover: null, hoverSrc: null, active: null,
    open: {}, show: 'both' /* the status switch: construction, planned or both */, stOpen: {}, q: '', sheet: 'peek', listSheet: 'peek', anchors: {}, feet: {} /* the ground a model stands on, by id */, views: {} /* a project's own opening view, by id */,
    camReady: false, frameN: 0, marks: {}, clusters: [], obst: [], obstN: -1, cr: null, built: false, listScroll: 0, ver: 0
  };
  ORDER.forEach(function (c) { S.stOpen[c] = { planned: true, construction: true }; });

  /* ---------- small helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function phone() { return MQ.matches; }
  /* the right edge of the menu on screen (a look may float it or make it narrower; the default is its width, 360) */
  function sideRight() { return Math.round(side.getBoundingClientRect().right); }
  function byName(a, b) { return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }); }
  var P = {
    search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.4 15.4 20 20',
    x: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
    back: 'M19 12H5.5M11 6l-6 6 6 6',
    left: 'M14.5 6l-6 6 6 6', right: 'M9.5 6l6 6-6 6', down: 'M6 9.5l6 6 6-6',
    arrow: 'M5 12h13.5M13 6.5l5.5 5.5-5.5 5.5',
    plus: 'M12 5.5v13M5.5 12h13', minus: 'M5.5 12h13', check: 'M5 12.5l4.5 4.5L19 7.5',
    pin: 'M12 20.5s-6-5.6-6-10.5a6 6 0 0 1 12 0c0 4.9-6 10.5-6 10.5zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'
  };
  function ic(name, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + P[name] + '"/></svg>'; }
  function glyph(p) { return '<i class="vdm-g' + (p.status === 'planned' ? ' is-planned' : '') + '" aria-hidden="true"></i>'; }
  function catVars(ck) { return '--c:' + (CATS[ck] ? CATS[ck].color : '#6b7280') + ';--t:var(--t-' + ck + ',#cfd5de)'; }
  var KNOWN_AS = { '1483': 'The Mirage' };   // a name people still search by that the project's own name no longer has
  function matches(p, q) { return !q || (p.name + ' ' + p.statusLabel + ' ' + (KNOWN_AS[p.id] || '')).toLowerCase().indexOf(q) >= 0; }
  /* no widows (owner, 2026-12-21: "no widows, that's very important"): join the last two words with a no-break space,
     so a name or a paragraph never ends on one word alone; the visible words never change. Works on escaped html and only
     touches the plain text after the last tag. The CSS asks for balanced (names) and pretty (paragraphs) lines first; this
     catches what the browser's own wrapping still leaves. The join is made only when the pair is short enough to sit on
     one line of its box at its narrowest (maxLast: the last word, maxPair: the two words without the space, in letters;
     the budgets at each call are set from the box: a title's 30 px Oswald in 304 px takes 20, a 14 px name in a 160 px
     phone tag takes 18, a 16 px paragraph in 304 px takes 28), so a joined pair never overflows; app/dev/widows.js
     measures all of them. */
  function tie(html, maxLast, maxPair) {
    html = html.replace(/ \/ /g, '\u00a0/ ');   // a slash stays at the end of its line, never opening the next
    html = html.replace(/ ([-\u2013\u2014]) /g, '\u00a0$1 ');   // so does a dash ("Eureka Renovation - Phase 1" never puts "- Phase 1" on a line of its own)
    html = html.replace(/\bLas Vegas\b/g, 'Las\u00a0Vegas');   // the city's name is never split over two lines
    var cut = html.lastIndexOf('>') + 1, tail = html.slice(cut), i = tail.lastIndexOf(' ');
    if (i <= 0) return html;
    var last = tail.slice(i + 1), j = tail.lastIndexOf(' ', i - 1), prev = tail.slice(j + 1, i);
    if (!last || last.length > (maxLast || 12) || (prev + last).length > (maxPair || 18)) return html;
    return html.slice(0, cut) + tail.slice(0, i) + '\u00a0' + last;
  }
  function mark(name, q) {
    if (!q) return esc(name); var i = name.toLowerCase().indexOf(q); if (i < 0) return esc(name);
    return esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + q.length)) + '</mark>' + esc(name.slice(i + q.length));
  }
  function shown(p) { if (SC.dots === false && p !== S.sel) return false;   /* site controls */
    return p === S.sel || ((!S.active || p.category === S.active) && inShow(p)); }
  function inShow(p) { return S.show === 'both' || p.status === S.show; }

  /* ---------- the DOM ---------- */
  var root, box, side, listV, detailV, catsEl, qIn, qX, totalEl, marksEl, card, needle, northEl, todashEl, grip, pickEl, keyEl;
  function build() {
    root = document.createElement('div'); root.id = 'vdm-ui';
    var jumpBtns = function (cls, skipHome) { return JUMPS.filter(function (j) { return !(skipHome && j.id === 'home'); }).map(function (j) { return '<button type="button" class="' + cls + '" data-jump="' + j.id + '">' + esc(j.label) + '</button>'; }).join(''); };
    root.innerHTML =
      '<div class="vdm-sheetbox"><aside class="vdm-side" data-view="list" data-sheet="peek" aria-label="Projects">' +
        '<button type="button" class="vdm-grip" aria-label="Show more of the list"></button>' +
        '<div class="vdm-view vdm-list"><div class="vdm-scroll">' +
          '<header class="vdm-brand"><img src="' + ASSETS + 'appliedAnalysis-logo.png" alt="Applied Analysis" width="230" height="72"><h1>' + TITLE + '</h1></header>' +
          '<section class="vdm-total" aria-label="Total project costs">' +
            '<span class="vdm-total-v"></span><span class="vdm-total-l">In Project Costs in the Development Pipeline</span>' +
            '<span class="vdm-total-n">Note: Not all projects have disclosed costs</span>' +
            '<button type="button" class="vdm-total-x" aria-expanded="true" aria-label="Make the total smaller">' + ic('down') + '</button></section>' +
          '<div class="vdm-search" role="search">' + ic('search') + '<label class="vdm-sr" for="vdm-q">Search projects</label>' +
            '<input id="vdm-q" type="search" placeholder="Search projects..." autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">' +
            '<button type="button" class="vdm-search-x" aria-label="Clear project search" hidden>' + ic('x') + '</button></div>' +
          /* the menu's buttons, one look, two to a row; dev mode adds its own two after them (owner, 2026-12-22) */
          '<div class="vdm-tools"><div class="vdm-actions"><button type="button" class="vdm-btn" data-jump="home">Reset View</button></div>' +
          '<a class="vdm-dash" href="' + DASH + '"><span>Project\u00a0Dashboard</span></a></div>' +
          '<nav class="vdm-jumps-m" aria-label="Places">' + jumpBtns('vdm-btn', true) + '</nav>' +
          /* one switch for the whole list and the map, above the categories (the partner's review, 2026-12-22) */
          '<div class="vdm-showbar"><div class="vdm-show" role="group" aria-label="Which projects to show">' + [['construction', D.STATUSES.construction.label], ['planned', D.STATUSES.planned.label], ['both', 'Both']].map(function (o) {
            return '<button type="button" data-show="' + o[0] + '" aria-pressed="' + (o[0] === S.show) + '">' + o[1] + '</button>'; }).join('') + '</div></div>' +
          '<div class="vdm-cats"></div>' +
        '</div></div>' +
        '<div class="vdm-view vdm-detail" hidden></div>' +
      '</aside></div>' +
      '<div class="vdm-marks" aria-hidden="true"></div>' +
      '<div class="vdm-card" role="tooltip"></div>' +
      '<div class="vdm-ctrl"><div class="vdm-zoom">' +
        '<button type="button" class="vdm-zb" data-zoom="1" aria-label="Zoom in">' + ic('plus') + '</button>' +
        '<button type="button" class="vdm-zb" data-zoom="-1" aria-label="Zoom out">' + ic('minus') + '</button>' +
      '</div>' +
      /* the compass: its own round spot beside the zoom buttons, there only while the map is turned (owner, 2026-12-22) */
      '<div class="vdm-north"><button type="button" class="vdm-nb" data-north aria-label="Turn the map back to north"><svg class="vdm-needle" viewBox="0 0 40 40" aria-hidden="true"><text x="20" y="12.5" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">N</text><path d="M20 14.5 24.5 24h-9z" fill="#f0574f"/><path d="M20 34 15.5 24h9z" fill="rgba(255,255,255,.6)"/></svg></button>' +
        '<span class="vdm-ntip" aria-hidden="true">Turn the map back to north</span></div>' +
      '<nav class="vdm-jumps" aria-label="Places">' + jumpBtns('vdm-jb') + '</nav></div>' +
      /* there after a place or a project was opened from the dashboard (partner's note 9) */
      '<button type="button" class="vdm-todash" aria-label="Back to the dashboard" hidden>' + ic('left') + '<span class="is-w">Back to the dashboard</span><span class="is-n">Dashboard</span></button>' +
      '<div class="vdm-mbrand"><img src="' + ASSETS + 'appliedAnalysis-logo.png" alt="Applied Analysis" width="83" height="26"><span>Southern Nevada<br>Community Developments</span></div>' +
      (PLAIN ? '<div class="vdm-pick" role="dialog" hidden></div>' : '') +
      (DOTS === 'key' ? '<div class="vdm-key" role="note" aria-label="What the marks on the map mean">' +
        '<span class="vdm-key-i"><i class="vdm-key-g" aria-hidden="true"></i>Under construction</span>' +
        '<span class="vdm-key-i"><i class="vdm-key-g is-planned" aria-hidden="true"></i>Planned</span>' +
        '<span class="vdm-key-i"><i class="vdm-key-g is-several" aria-hidden="true">3</i>Several\u00a0projects</span></div>' : '');
    document.body.appendChild(root);
    box = $('.vdm-sheetbox', root); side = $('.vdm-side', root); listV = $('.vdm-list', root); detailV = $('.vdm-detail', root); catsEl = $('.vdm-cats', root);
    qIn = $('#vdm-q', root); qX = $('.vdm-search-x', root); totalEl = $('.vdm-total', root); marksEl = $('.vdm-marks', root);
    card = $('.vdm-card', root); needle = $('.vdm-needle', root); northEl = $('.vdm-north', root); todashEl = $('.vdm-todash', root); grip = $('.vdm-grip', root);
    pickEl = $('.vdm-pick', root); keyEl = $('.vdm-key', root);
    wire();
  }

  /* ---------- the list ---------- */
  function renderCats() {
    var q = S.q.trim().toLowerCase(), any = false, html = '', other = 0;
    ORDER.forEach(function (ck) {
      var all = S.list.filter(function (p) { return p.category === ck && inShow(p); });
      var hit = all.filter(function (p) { return matches(p, q); });
      if (q && S.show !== 'both') other += S.list.filter(function (p) { return p.category === ck && !inShow(p) && matches(p, q); }).length;
      if (q && !hit.length) return;
      any = true;
      var open = q ? true : !!S.open[ck], active = S.active === ck;
      var body = ST_ORDER.map(function (sk) {
        var items = hit.filter(function (p) { return p.status === sk; }).sort(byName);
        if (!items.length) return '';
        var list = '<ul class="vdm-items" id="vdm-st-' + ck + '-' + sk + '"', rows = '>' + items.map(function (p) { return itemHtml(p, q); }).join('') + '</ul></div>';
        if (S.show !== 'both') return '<div class="vdm-st" data-st="' + sk + '">' + list + rows;   // one status chosen above: no heading needed
        var sOpen = q ? true : S.stOpen[ck][sk] !== false, id = 'vdm-st-' + ck + '-' + sk;
        return '<div class="vdm-st" data-st="' + sk + '">' +
          '<div class="vdm-st-row"><span class="vdm-st-t">' + glyph({ status: sk }) + D.STATUSES[sk].label + '</span>' +
            '<button type="button" class="vdm-st-tog" data-st-tog="' + sk + '" aria-expanded="' + sOpen + '" aria-controls="' + id + '" aria-label="' + (sOpen ? 'Hide' : 'Show') + ' the ' + D.STATUSES[sk].label + ' list">' + items.length + ic('down', 'vdm-chev') + '</button></div>' +
          list + (sOpen ? '' : ' hidden') + rows;
      }).join('') || '<p class="vdm-none">Nothing ' + (S.show === 'planned' ? 'planned' : 'under construction') + ' in this\u00a0category.</p>';
      html += '<section class="vdm-cat' + (active ? ' is-active' : '') + '" data-cat="' + ck + '" style="' + catVars(ck) + '">' +
        '<button type="button" class="vdm-cat-row" aria-expanded="' + open + '" aria-pressed="' + active + '">' +
          '<span class="vdm-cat-mark"><img src="' + ASSETS + 'icon-' + (ck === 'nonTourism' ? 'non-tourism' : ck) + '.svg" alt=""></span>' +
          '<span class="vdm-cat-name">' + esc(CATS[ck].label) + '</span><span class="vdm-cat-n">' + (q ? hit.length : all.length) + '</span>' + ic('down', 'vdm-chev') +
        '</button><div class="vdm-cat-body"' + (open ? '' : ' hidden') + '>' + body + '</div></section>';
    });
    /* places whose names match, in their own short group above the projects */
    if (q && !S.places) loadPlaces();
    var places = S.placeHits = findPlaces(q);
    if (!any && !places.length) html = '<div class="vdm-empty" role="status"><b>No matching projects found.</b>Nothing ' + (other ? (S.show === 'planned' ? 'planned' : 'under construction') : 'in the list') + ' matches “' + esc(S.q.trim()) + '”.' +
      (other ? '<button type="button" class="vdm-btn" data-show="both">Look in both</button>' : '') + '</div>';
    if (places.length) html = '<section class="vdm-places" aria-label="Places"><h2 class="vdm-places-h" aria-hidden="true">Places</h2><ul>' + places.map(function (pl, i) {
      return '<li><button type="button" class="vdm-place" data-place="' + i + '">' + ic('pin') + '<span class="vdm-place-n">' + tie(mark(pl.name, q)) + '</span>' +
        '<span class="vdm-sr">, </span><span class="vdm-place-k">' + esc(kindWord(pl)) + '</span></button></li>'; }).join('') + '</ul></section>' + html;
    S.kIdx = -1; if (qIn) qIn.removeAttribute('aria-activedescendant');
    catsEl.innerHTML = html; edgeSoon();
    catsEl.classList.toggle('has-active', !!S.active && !q);
    if (marksEl) marksEl.classList.toggle('has-cat', !!S.active);   // &dots=quiet: the open category's dots at full strength
    if (LIST === 'cards') loadThumbs();
  }
  /* one project in the list. Standard (cards): the record's first photo at the left (a tinted placeholder with the
     category's icon where there is none), the name, and under it the status mark, the cost and the estimated completion
     as the record gives them. &list=lines: the same without the photo, the mark at the left. &list=names: the name alone.
     The card of the project last open is marked (is-last) when the visitor comes back to the list. */
  function itemHtml(p, q) {
    var cls = 'vdm-item' + (S.sel === p ? ' is-sel' : '') + (S.hover === p.id ? ' is-hot' : '') + (LIST && !S.sel && S.last === p.id ? ' is-last' : ''), name = tie(mark(p.name, q));
    if (!LIST) return '<li><button type="button" class="' + cls + '" data-id="' + esc(p.id) + '">' + name + addedPill(p) + '</button></li>';
    var bits = [], said = [];
    if (p.costText) { bits.push('<span class="vdm-ri-v' + (p.cost === null ? ' is-quiet' : '') + '">' + esc(p.costText) + '</span>'); said.push('Cost ' + p.costText); }
    if (p.completion) { bits.push('<span class="vdm-ri-v' + (/^tbd$/i.test(p.completion) ? ' is-quiet' : '') + '">' + esc(p.completion) + '</span>'); said.push('Estimated Completion ' + p.completion); }
    var meta = bits.length ? '<span class="vdm-ri-meta" aria-label="' + esc(said.join(', ')) + '">' + (LIST === 'cards' ? glyph(p) : '') + bits.join('<i class="vdm-ri-sep" aria-hidden="true"></i>') + '</span>' : '';
    var text = '<span class="vdm-ri-text"><span class="vdm-ri-name">' + name + '</span>' + meta + addedPill(p) + '</span>';
    if (LIST === 'lines') return '<li><button type="button" class="' + cls + ' is-row" data-id="' + esc(p.id) + '">' + glyph(p) + text + '</button></li>';
    var icon = ASSETS + 'icon-' + (p.category === 'nonTourism' ? 'non-tourism' : p.category) + '.svg';
    var pic = '<span class="vdm-ri-pic" data-state="' + (p.photos.length ? 'wait' : 'none') + '"><img class="vdm-ri-icon" src="' + icon + '" alt="">' +
      (p.photos.length ? '<img class="vdm-ri-photo" data-src="' + esc(p.photos[0]) + '" alt="" decoding="async" width="44" height="44">' : '') + '</span>';
    return '<li><button type="button" class="' + cls + ' is-card" data-id="' + esc(p.id) + '">' + pic + text + '</button></li>';
  }
  /* cards: a photo is requested only when its card is in view in the list (or within 96 px of it); nothing fades on scroll.
     Each request holds a picture until it has loaded or failed (8 s at most). */
  function loadThumbs() {
    var sc = $('.vdm-scroll', listV); if (!sc || listV.hidden) return;
    var r = sc.getBoundingClientRect(); if (!r.height) return;
    var top = r.top - 96, bot = Math.min(window.innerHeight, r.bottom) + 96;
    Array.prototype.forEach.call(catsEl.querySelectorAll('img.vdm-ri-photo[data-src]'), function (img) {
      var b = img.getBoundingClientRect(); if (!b.height || b.bottom < top || b.top > bot) return;
      var box = img.parentNode, rel = hold(), done = function (ok) { box.dataset.state = ok ? 'ready' : 'none'; if (!ok) img.remove(); rel(); };
      img.onload = function () { done(true); }; img.onerror = function () { done(false); };
      img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); S.thumbAsks = (S.thumbAsks || 0) + 1;
      setTimeout(rel, 8000);
    });
  }
  var thumbQ = 0;
  function thumbsSoon() { if (LIST !== 'cards' || thumbQ) return; thumbQ = requestAnimationFrame(function () { thumbQ = 0; loadThumbs(); }); }

  /* ---------- the project panel ---------- */
  function scopeOf(p) { return S.list.filter(function (o) { return o.category === p.category && o.status === p.status; }).sort(byName); }
  function renderDetail(p) {
    var sc = scopeOf(p), i = sc.indexOf(p), prev = sc[i - 1], next = sc[i + 1], ph = p.photos;
    var fact = function (label, value, quiet, pre) { return '<div><dt>' + label + '</dt><dd' + (quiet ? ' class="is-quiet"' : '') + '>' + (pre || '') + esc(value) + '</dd></div>'; };
    detailV.setAttribute('style', catVars(p.category));
    side.style.setProperty('--c', CATS[p.category] ? CATS[p.category].color : '#6b7280');
    detailV.innerHTML =
      '<header class="vdm-dh">' +
        '<button type="button" class="vdm-hb is-back" data-close aria-label="Back to project list">' + ic('back') + '<span>Back</span></button>' +
        '<div class="vdm-dh-mid" aria-live="polite"><div class="vdm-dh-t">' + esc(p.categoryLabel) + '<i>(' + esc(p.statusLabel) + ')</i></div><div class="vdm-dh-n">' + (i + 1) + ' of ' + sc.length + '</div></div>' +
        '<div class="vdm-dh-nav">' +
          '<button type="button" class="vdm-hb" data-go="' + (prev ? esc(prev.id) : '') + '"' + (prev ? '' : ' disabled') + ' aria-label="Previous project">' + ic('left') + '</button>' +
          '<button type="button" class="vdm-hb" data-go="' + (next ? esc(next.id) : '') + '"' + (next ? '' : ' disabled') + ' aria-label="Next project">' + ic('right') + '</button>' +
          '<button type="button" class="vdm-hb" data-close aria-label="Close project details">' + ic('x') + '</button>' +
        '</div></header>' +
      '<div class="vdm-scroll">' + addedPill(p) +
        (ph.length
          ? '<figure class="vdm-photo" data-state="loading"><a href="' + esc(ph[0]) + '" target="_blank" rel="noopener" aria-label="Open the photo"><img src="' + esc(ph[0]) + '" alt="' + esc(p.name) + '" decoding="async"></a><figcaption class="vdm-photo-msg">Loading photo</figcaption></figure>' +
            (ph.length > 1 ? '<div class="vdm-thumbs">' + ph.map(function (u, k) { return '<button type="button" class="vdm-thumb' + (k ? '' : ' is-on') + '" data-photo="' + k + '" aria-label="Show image ' + (k + 1) + '"><img src="' + esc(u) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '')
          : '<figure class="vdm-photo" data-state="none"><figcaption class="vdm-photo-msg">No photo yet</figcaption></figure>') +
        (ph.length && p.photoCredit ? '<p class="vdm-credit-line">' + esc(p.photoCredit) + '</p>' : '') +
        '<h2 class="vdm-dt">' + tie(esc(p.name), 12, 20) + '</h2>' +
        '<dl class="vdm-facts">' +
          fact('Status', p.statusLabel, false, glyph(p)) +
          fact('Cost', p.costText || 'Not given', p.cost === null) +
          fact('Estimated Completion', p.completion || 'Not given', !p.completion || /^tbd$/i.test(p.completion)) +
          fact('Category', p.categoryLabel) +
        '</dl>' +
        (p.description ? '<p class="vdm-desc">' + tie(esc(p.description), 18, 28) + '</p>' : '') +
        '<p class="vdm-standin" hidden>Design not yet published. <span>The 3D model is a simple stand-in.</span></p>' +
      '</div>';
    standIn(); watchPhoto(); watchThumbs(); watchEdge($('.vdm-scroll', detailV));
  }
  /* how a loaded picture sits in its frame: filling it when its shape is within 12 % of the frame's, else whole and
     centred (wide or tall, ui.css). A picture that may be see-through (.png, .gif, .webp, .svg) is marked is-clear for its
     light backing. The same rule for the big frame and the small photo buttons. */
  function fitPic(img, box) {
    var r = img.naturalWidth / Math.max(1, img.naturalHeight), b = box.clientWidth / Math.max(1, box.clientHeight);
    if (Math.abs(r / b - 1) > 0.12) box.dataset.fit = r > b ? 'wide' : 'tall'; else delete box.dataset.fit;
    img.classList.toggle('is-clear', /\.(png|gif|webp|svg)(\?|#|$)/i.test(img.currentSrc || img.src || ''));
  }
  /* the small note under a project whose design is not published (owner, 2026-12-22: "Add a small note"): only where the
     models list says so (noDesign), and only while its 3D model really stands on the map: not before it is built, not when
     its file is missing, not when Site controls hides it. */
  function standIn() {
    var el = $('.vdm-standin', detailV), id = S.sel && String(S.sel.id); if (!el || !id) return;
    var DM = window.VDM && VDM.devmodels, it = DM && DM.items && DM.items[id], V = window.VDMSite, own = V && V.active() && (V.data().proj || {})[id];
    var on = !!(it && it.m && it.m.noDesign && it.node && !(V && V.get('look.models') === false) && !(own && own.hide));
    if (el.hidden === !on) return; el.hidden = !on; edgeSoon();
  }
  function watchPhoto() {
    var fig = $('.vdm-photo', detailV), img = fig && $('img', fig); if (!img) return;
    var rel = hold(), done = function (ok) { setTimeout(rel, 60);
      if (ok) fitPic(img, fig);
      fig.dataset.state = ok ? 'ready' : 'error'; if (!ok) $('.vdm-photo-msg', fig).textContent = 'Photo unavailable';
      edgeSoon(); };
    img.onload = function () { done(true); }; img.onerror = function () { done(false); };
    if (img.complete && img.naturalWidth) done(true);
    setTimeout(rel, 8000);   // never hold a picture forever on a slow photo
  }
  function watchThumbs() {
    Array.prototype.forEach.call(detailV.querySelectorAll('.vdm-thumb img'), function (img) {
      var ok = function () { if (img.naturalWidth) fitPic(img, img.parentNode); };
      if (img.complete) ok(); else img.addEventListener('load', ok, { once: true });
    });
  }
  /* the soft fade at the lower edge of a scroll area while more lies below (ui.css .vdm-scroll.is-more): checked when the
     area scrolls, and once after anything that changes its size or content (a new panel or list, a photo, the fonts, a
     sheet stop, a resize); never per frame. (No ResizeObserver: beside the phone sheet's own observer it set off
     "ResizeObserver loop" errors.) */
  /* the status switch is pinned to the top of the list once the head has scrolled away */
  function barH() { var b = $('.vdm-showbar', listV); return b ? b.offsetHeight : 0; }
  function stuck(sc) { return sc.scrollTop > 0 && sc.scrollTop + barH() > catsEl.offsetTop + 1; }
  function edge(sc) {
    if (!sc) return; var more = sc.scrollHeight - sc.scrollTop - sc.clientHeight > 4;
    if (sc._more !== more) { sc._more = more; sc.classList.toggle('is-more', more); }
    var bar = $('.vdm-showbar', sc); if (bar) bar.classList.toggle('is-stuck', stuck(sc));
  }
  var edgeQ = 0;
  function edgeSoon() { if (edgeQ) return; edgeQ = requestAnimationFrame(function () { edgeQ = 0; edge($('.vdm-scroll', listV)); edge($('.vdm-scroll', detailV)); }); }
  function watchEdge(sc) {
    if (!sc || sc._edge) return; sc._edge = true;
    sc.addEventListener('scroll', function () { edge(sc); }, { passive: true });
    edgeSoon();
  }
  function showPhoto(k) {
    var p = S.sel; if (!p || !p.photos[k]) return; var fig = $('.vdm-photo', detailV), img = $('img', fig), a = $('a', fig);
    if (img.getAttribute('src') === p.photos[k]) return;
    fig.dataset.state = 'loading'; $('.vdm-photo-msg', fig).textContent = 'Loading photo'; a.href = p.photos[k]; img.src = p.photos[k]; watchPhoto();
    Array.prototype.forEach.call(detailV.querySelectorAll('.vdm-thumb'), function (b) { b.classList.toggle('is-on', +b.dataset.photo === k); });
  }

  /* ---------- selecting ---------- */
  function select(id, o) {
    o = o || {};
    var p = id == null || id === '' ? null : S.byId[String(id)] || null;
    if (!S.data) { S.pending = id; return; }
    var was = S.sel; S.sel = p; if (was && !p) S.last = was.id;
    if (S.pick) closePick();
    if (p) {
      if (!was) { S.listScroll = $('.vdm-scroll', listV).scrollTop; S.back = o.link ? 'home' : camNow(); }
      renderDetail(p);
      listV.hidden = true; detailV.hidden = false; side.dataset.view = 'detail';
      if (!was) fadeIn(detailV);
      if (phone()) { if (!was) S.listSheet = S.sheet; setSheet(S.sheet === 'full' && was ? 'full' : 'project'); }
      if (o.fly !== false) flyTo(p); else S.flyAt = null;
    } else if (was) {
      var back = o.back !== false && !movedByHand() ? S.back : null; S.back = null; if (S.flyAt) S.flyAt.own = false;   // closed: the heading is the visitor's again
      detailV.hidden = true; listV.hidden = false; side.dataset.view = 'list'; detailV.innerHTML = '';
      renderCats(); $('.vdm-scroll', listV).scrollTop = S.listScroll; thumbsSoon();
      fadeIn(listV);
      if (phone()) setSheet(S.listSheet === 'open' ? 'open' : 'peek');
      if (o.focus !== false) { var b = catsEl.querySelector('.vdm-item[data-id="' + was.id + '"]'); if (b && !phone()) b.focus({ preventScroll: false }); }
      if (back) goBack(back);
    }
    markClasses();
    S.ver++;
    if (was !== p && S.ctx) S.ctx.emit('select', p);
    relayout();
  }
  function padding(forDetail) {
    if (phone() && SC.bottom) return { top: 72, bottom: SC.bottom, left: 16, right: 16 };   /* site controls */
    if (phone()) { var bot = (forDetail ? sheetPx('project') : sheetPx(S.sheet)) + footUp(); return { top: forDetail ? detailTop(bot) : 72, bottom: bot, left: 16, right: 16 }; }
    return { top: 96, bottom: 24, left: SC.noSide ? 40 : sideRight() + 24, right: SC.right || 160 /* site controls */ };
  }
  /* on a phone the open project is aimed at the middle of the strip of map above the sheet, but its dot floats at the top
     of its model: over a tall tower that put the label under the title bar. So the aim goes lower, just as far as the
     label needs to clear whatever is over it (the title bar, the compass, the buttons), never nearer than 24 px to the
     sheet. The place of the dot is worked out for the view the map flies to (viewOf: zoom 15.7, tilt 60 unless it has its own), before it flies. */
  var DETAIL_ZOOM_PHONE = 15.7;
  function barBoxes() {
    var o = [];
    [$('.vdm-mbrand', root), $('.vdm-zoom', root), northEl, todashEl].forEach(function (el) { var r = el && el.getBoundingClientRect(); if (r && r.width && r.height) o.push({ x0: r.left - 6, y0: r.top - 6, x1: r.right + 6, y1: r.bottom + 6 }); });
    return o;
  }
  function detailTop(bottom) {
    var top = 150, H = window.innerHeight, W = window.innerWidth, p = S.sel, mk = p && S.marks[p.id], cam = S.ctx && S.ctx.camera;
    if (!mk || !cam || !VDM.zoomToDist) return top;
    var need = 0; barBoxes().forEach(function (b) { if (b.x0 < W / 2 + mk.w / 2 + 4 && b.x1 > W / 2 - mk.w / 2 - 4) need = Math.max(need, b.y1); });
    need += mk.h + 28;   // the label, its leader and a little air
    var f = cam.projectionMatrix.elements[5] * H / 2, v = viewOf(p), up = (90 - v.pitch) * Math.PI / 180, E = VDM.zoomToDist(v.zoom, p.lat) * Math.sin(up);
    var h = (S.anchors[p.id] != null ? S.anchors[p.id] : ANCHOR_DEFAULT) + v.ground, y = (H + top - bottom) / 2, last = H - bottom - 24;
    var dotY = function (y) { var r = E / Math.tan(Math.max(0.02, up + Math.atan((y - H / 2) / f))); return H / 2 + f * Math.tan(Math.atan((E - h) / r) - up); };
    while (y < last && dotY(y) < need) y += 2;
    return Math.round(2 * y - H + bottom);
  }
  /* the page's opening view as Reset View flies to it (the engine prefetches it at boot, before the menu may be built:
     then the plain HOME without padding) */
  window.VDM = window.VDM || {};
  /* site controls: the view chosen with "Start the map here", else the opening view */
  function homeView() { return (window.VDMSite && VDMSite.home()) || (phone() ? HOME_PHONE : HOME); }
  VDM.homeCamera = function () {
    var h = homeView();   /* site controls */
    try { return Object.assign({}, h, { padding: homePadding() }); } catch (e) { return Object.assign({}, h); }
  };
  /* the padding of the opening view. On a phone the sheet's lowest stop grows a little while the page loads (the total
     arrives, the fonts arrive), and the opening was aimed before that while Reset View was aimed after it, about 1 km
     apart. So on a phone the sheet height of the first aim is kept and every later Reset View uses the same figure: the
     opening view and Reset View are always the same. Kept until the screen's width changes (a turn of the phone). */
  function homePadding() {
    var P = padding(false); if (!phone()) { S.homeBottom = null; return P; }
    var w = window.innerWidth;
    if (S.homeBottom == null || S.homeW !== w) { S.homeBottom = P.bottom; S.homeW = w; }
    P.bottom = S.homeBottom; return P;
  }
  function move(cam) {
    var m = S.ctx && S.ctx.map; if (!m) return; S.moveN = (S.moveN || 0) + 1;
    if (SHOT || RM.matches) m.jumpTo(cam); else m.flyTo(Object.assign({ duration: 2000, curve: 1.3, essential: true }, cam));
  }
  /* where a project's model really stands: reported after it is built (S.at), else from the models list (map point plus the model's offset), else the record's map point */
  function placeOf(p) {
    if (p.moved) return [p.lng, p.lat];   /* site controls: a dot moved by hand stands where it was put */
    var id = String(p.id); if (S.at && S.at[id]) return S.at[id];
    var dm = window.VDM && VDM.devmodels && VDM.devmodels.items && VDM.devmodels.items[id];
    if (dm && dm.m && dm.m.clng != null) return [dm.m.clng, dm.m.clat];
    return [p.lng, p.lat];
  }
  /* the opening views from project-extra.json: loaded beside the list, and never waited for longer than 2.5 s; without the
     file every project opens from the standard side */
  function loadViews() {
    return new Promise(function (done) {
      var t = setTimeout(done, 2500), end = function () { clearTimeout(t); done(); };
      fetch(VIEWS_URL).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        for (var id in (j || {})) if (j[id] && j[id].view && typeof j[id].view === 'object') S.views[id] = j[id].view;
      }).then(end, end);
    });
  }
  /* how a project opens at this screen size; bearing null = it has no side of its own */
  function viewOf(p) {
    var ph = phone(), v = S.views[p.id] || {}, w = (ph && v.phone) || {};
    var n = function (k, d) { return typeof w[k] === 'number' ? w[k] : typeof v[k] === 'number' ? v[k] : d; };
    return { bearing: n('bearing', null), pitch: n('pitch', 60), ground: n('ground', 0), zoom: typeof w.zoom === 'number' ? w.zoom : (typeof v.zoom === 'number' ? v.zoom : 16.1) - (ph ? 16.1 - DETAIL_ZOOM_PHONE : 0) };
  }
  /* the heading: a project's own side; else, close in, the heading the visitor has, unless that heading only came from the
     last project's own side; else the standard side */
  function bearingFor(m, v) {
    if (v.bearing !== null) return v.bearing;
    var last = S.flyAt, close = m.getZoom() > 14.5 && m.getPitch() > 35;
    if (last && last.own && !last.hand && (m.isMoving() || Math.abs(((m.getBearing() - last.bearing) % 360 + 540) % 360 - 180) < 1.5)) return PROJECT_BEARING;
    return close ? m.getBearing() : PROJECT_BEARING;
  }
  /* bearing (optional): a flight that is only being corrected on its way keeps the heading it set out for */
  function flyTo(p, bearing) {
    var m = S.ctx && S.ctx.map; if (!m) return;
    var at = placeOf(p), v = viewOf(p);   // at: the model's own place when a 3D module knows one
    var b = bearing != null ? bearing : bearingFor(m, v), P = padding(true);
    S.flyAt = { at: at, zoom: v.zoom, pitch: v.pitch, bearing: b, own: v.bearing !== null, pad: phone() ? P : null };
    move({ center: at, zoom: v.zoom, pitch: v.pitch, bearing: b, padding: P });
  }
  /* the + and - buttons and the compass hold one spot still on the screen: the open project where it stands, else the
     middle of the part of the map nothing covers. (They used the middle of the whole window, part of it behind the menu:
     an open project slid away at each press; partner's note 6.) */
  function heldSpot(m) {
    var W = innerWidth, H = innerHeight, P = padding(!!S.sel), q, at;
    if (S.sel) { at = placeOf(S.sel); q = m.project(at); if (q.x > P.left && q.x < W - P.right && q.y > 0 && q.y < H - P.bottom) return { at: at, x: q.x, y: q.y }; }
    q = { x: (W + P.left - P.right) / 2, y: (H + P.top - P.bottom) / 2 }; at = m.unproject([q.x, q.y]);
    return at ? { at: at, x: q.x, y: q.y } : null;
  }
  function easeHeld(m, o, h) {
    var W = innerWidth, H = innerHeight;
    if (h) { o.center = h.at; o.padding = { left: Math.max(0, 2 * h.x - W), right: Math.max(0, W - 2 * h.x), top: Math.max(0, 2 * h.y - H), bottom: Math.max(0, H - 2 * h.y) }; }
    m.easeTo(o);
  }
  function toNorth(m) { S.zoomTo = null; easeHeld(m, { bearing: 0, duration: SHOT ? 0 : 400 }, heldSpot(m)); }
  /* one press is one whole zoom step, and quick presses add up: each counts from where the last one was going, not from
     where the map happened to be on its way there */
  function zoomStep(m, by) {
    var now = performance.now(), t = S.zoomTo, on = t && now - t.when < 400 && m.isMoving();
    var from = on ? t.z : m.getZoom(), h = on ? t.held : heldSpot(m), z = Math.max(m.getMinZoom(), Math.min(m.getMaxZoom(), from + by));
    S.zoomTo = { z: z, held: h, when: now };
    easeHeld(m, { zoom: z, duration: SHOT ? 0 : 300 }, h);
  }
  /* a project opened before its model is built (from a ?sel= link, or the first click far away) is aimed at the place the
     list gives; the model then reports where it really stands (setAnchor), which can be tens of metres away on a large
     site. The camera follows to that place, so a project sits in the same spot however it was opened. Not when the
     visitor has taken the map in hand since (a gesture marks S.flyAt.hand), and not for a difference under 8 m. */
  function reaim(id, at) {
    var m = S.ctx && S.ctx.map, f = S.flyAt, p = S.sel;
    if (!m || !f || f.hand || !p || String(p.id) !== String(id)) return;
    var P = padding(true), lower = phone() && f.pad && Math.abs(P.top - f.pad.top) > 6;   // a phone: the model turned out taller, its label needs more room
    if (metres(f.at, at) < 8 && !lower) return;
    if (!m.isMoving() && movedByHand()) return;
    if (m.isMoving()) { flyTo(p, f.bearing); return; }   // still on its way: one flight, to the right place
    f.at = at; if (f.pad) f.pad = P;
    var cam = { center: at, zoom: f.zoom, pitch: f.pitch, bearing: m.getBearing(), padding: P };
    if (SHOT || RM.matches) m.jumpTo(cam); else m.easeTo(Object.assign({ duration: 700, essential: true }, cam));
  }
  /* closing a project takes the map back to where the visitor was before opening one (owner, 2026-12-21: "Back to where
     I was"). S.back is the camera from just before the first project opened (stepping to another project keeps it; a
     project opened from a ?sel= link remembers 'home'). It is taken as it is at that moment, also in mid flight. The
     centre kept is the ground point in the middle of the part of the map the menu leaves clear, so the same padding puts
     it back in the same place. */
  function padMid(P) {
    var cv = S.ctx.map.getCanvas(), W = cv.clientWidth || window.innerWidth, H = cv.clientHeight || window.innerHeight;
    return [(W + P.left - P.right) / 2, (H + P.top - P.bottom) / 2];
  }
  function camNow() {
    var m = S.ctx && S.ctx.map; if (!m) return null;
    var g = m.unproject(padMid(padding(false))), c = g || m.getCenter();
    return { center: [c.lng, c.lat], zoom: m.getZoom(), pitch: m.getPitch(), bearing: m.getBearing() };
  }
  function metres(a, b) {
    var k = Math.PI / 180, x = (b[0] - a[0]) * k * Math.cos((a[1] + b[1]) / 2 * k), y = (b[1] - a[1]) * k;
    return Math.sqrt(x * x + y * y) * 6371000;
  }
  /* the visitor moved the map by hand while the project was open: the project's place is no longer in the middle of the
     clear part of the map (more than 150 m off) or the zoom is more than 0.4 from the fly-to zoom. Checked only once the
     camera is still: closing during the opening flight still goes back. */
  function movedByHand() {
    var m = S.ctx && S.ctx.map, f = S.flyAt; if (!m || !f || m.isMoving()) return false;
    if (Math.abs(m.getZoom() - f.zoom) > 0.4) return true;
    var g = m.unproject(padMid((phone() && f.pad) || padding(true)));
    return !g || metres([g.lng, g.lat], f.at) > 150;
  }
  /* the flight back waits for the end of the current step, after the list and the phone sheet are back, so padding(false)
     is the list's; when the closing was only a step on the way somewhere else (a place jump, a search place) and that
     step moved the map itself, there is no flight back */
  function goBack(back) {
    var n = S.moveN || 0;
    Promise.resolve().then(function () {
      if (S.sel || (S.moveN || 0) !== n) return;
      if (back === 'home') return goHome();
      move(Object.assign({}, back, { padding: padding(false) }));
    });
  }
  /* on a phone a place button or Reset View lowers the open list first (as a place search does), so the map shows where it went */
  function showMap() { if (phone() && !S.sel && S.sheet === 'open') setSheet('peek'); }
  function goHome() { toDash(false); showMap(); var h = homeView() /* site controls */; move(Object.assign({}, h, { padding: homePadding() })); }
  function jump(id) {
    if (id === 'home') return goHome();
    var j = JUMPS.filter(function (x) { return x.id === id; })[0]; if (!j) return;
    showMap();
    var cam = { center: j.center, zoom: j.zoom - (phone() ? 0.6 : 0), bearing: j.bearing, padding: padding(false) };
    if (j.pitch != null) cam.pitch = j.pitch;
    move(cam);
  }
  /* a view swap (list to panel and back): a short fade, no slide; nothing in a picture or with reduced motion */
  function fadeIn(el) {
    if (SHOT) return; el.classList.add('is-pre'); void el.offsetWidth; el.classList.remove('is-pre');
  }

  /* ---------- hover ---------- */
  /* pile (&dots=plain only): the ids of every dot under the pointer when there are several; they all light up and the
     hover card lists them */
  function setHover(id, src, pile) {
    id = id || null; pile = id && pile && pile.length > 1 ? pile : null;
    var pk = pile ? pile.join(',') : '';
    if (S.hover === id && S.hoverSrc === src && (S.pileKey || '') === pk) return;
    var old = S.hover, oldPile = S.pile || []; S.hover = id; S.hoverSrc = src; S.pile = pile; S.pileKey = pk; S.near = {};
    if (pile) pile.forEach(function (k) { S.near[k] = true; });
    oldPile.forEach(function (k) { if (!S.near[k] && k !== id && S.marks[k]) S.marks[k].el.classList.remove('is-hot'); });
    if (pile) pile.forEach(function (k) { if (S.marks[k]) S.marks[k].el.classList.add('is-hot'); });
    [old, id].forEach(function (k) { if (!k) return; var m = S.marks[k]; if (m) m.el.classList.toggle('is-hot', k === id || !!S.near[k]);
      var b = catsEl.querySelector('.vdm-item[data-id="' + k + '"]'); if (b) b.classList.toggle('is-hot', k === id && src === 'map'); });
    if (id && src === 'map' && !phone() && SC.card !== false /* site controls */) fillCard(S.byId[id], pile); else hideCard();
    S.ver++;
    if (S.ctx) S.ctx.emit('hover', id ? S.byId[id] : null);
    relayout();
  }
  function hideCard() { S.cardOn = false; card.classList.remove('is-on'); S.ver++; }
  function fillCard(p, pile) {
    if (pile) {
      var ps = pile.map(function (k) { return S.byId[k]; }), one = ps.every(function (o) { return o.category === p.category; }), MAX = 6;
      card.setAttribute('style', one ? catVars(p.category) : '--c:#8a94a3'); card.dataset.cat = one ? p.category : 'mixed';
      card.innerHTML = '<div class="vdm-card-in"><div class="vdm-card-h">' + ps.length + ' projects here</div><ul class="vdm-card-l">' +
        ps.slice(0, ps.length > MAX ? MAX - 1 : MAX).map(function (o) { return '<li style="' + catVars(o.category) + '">' + glyph(o) + '<span>' + tie(esc(o.name)) + '</span></li>'; }).join('') +
        (ps.length > MAX ? '<li class="is-more">and ' + (ps.length - MAX + 1) + ' more</li>' : '') +
        '</ul><div class="vdm-card-k">Click to choose one</div></div>';
      S.cardW = card.offsetWidth; S.cardH = card.offsetHeight; return;
    }
    card.setAttribute('style', catVars(p.category)); card.dataset.cat = p.category;
    card.innerHTML = '<div class="vdm-card-in"><div class="vdm-card-t">' + tie(esc(p.name)) + '</div><div class="vdm-card-s">' + glyph(p) + esc(p.statusLabel) + '</div><span class="vdm-card-c">' + esc(p.categoryLabel) + '</span></div>';
    S.cardW = card.offsetWidth; S.cardH = card.offsetHeight;
  }

  /* ---------- filters ---------- */
  function filtersChanged() {
    markClasses(); relayout(); wakeMap();
    if (S.ctx) S.ctx.emit('filter', S.list.filter(shown).map(function (p) { return p.id; }));
  }
  /* a double click on a category low in the menu: its row scrolls to the top and a project row slides under the pointer,
     so the second click would open a project nobody meant. For 400 ms after a category opens or closes (and while that
     scroll still runs) a pointer click on a project row does nothing; the keyboard is not held. */
  var catQuiet = 0, QUIET_MS = 400;
  function catSettling() { var now = performance.now(); return now < catQuiet || (scrollAnim && now < catQuiet + 1000); }
  function toggleCat(ck, o) {
    catQuiet = performance.now() + QUIET_MS;
    var hadFocus = document.activeElement && document.activeElement.closest && document.activeElement.closest('.vdm-cat-row');
    if (S.q.trim()) { S.open[ck] = !S.open[ck]; renderCats(); return; }
    if (S.active === ck) { S.active = null; S.open[ck] = false; }
    else { S.active = ck; S.open = {}; S.open[ck] = true; }
    renderCats(); filtersChanged();
    var row = hadFocus && catsEl.querySelector('.vdm-cat[data-cat="' + ck + '"] .vdm-cat-row'); if (row) row.focus({ preventScroll: true });
    if (S.active === ck && !(o && o.noReveal)) revealCat(ck);
  }
  /* opening a category when the head leaves too little room under it (fewer than about four cards): the menu's own scroll
     area brings the category's row to the top of the panel, just under the pinned status switch, and the cards fill the rest. The head
     only scrolls away, as it does when the visitor scrolls by hand. A tall window with room is left alone. */
  var CARD_PX = 68, GROUP_PX = 40;
  function revealCat(ck) {
    var sc = $('.vdm-scroll', listV), row = catsEl.querySelector('.vdm-cat[data-cat="' + ck + '"] .vdm-cat-row'); if (!sc || !row || listV.hidden) return;
    var sr = sc.getBoundingClientRect(), rr = row.getBoundingClientRect(); if (!sr.height) return;
    var room = Math.min(sr.bottom, window.innerHeight) - rr.bottom - GROUP_PX;
    if (room >= 4 * CARD_PX) return;
    scrollList(rr.top - sr.top + sc.scrollTop - barH() - 6);
  }
  /* a short scroll of the list (about 250 ms on the sheet curve); instant in pictures and with reduced motion */
  var scrollAnim = 0;
  function scrollList(top) {
    var sc = $('.vdm-scroll', listV); if (!sc) return;
    top = Math.max(0, Math.min(top, sc.scrollHeight - sc.clientHeight));
    if (scrollAnim) { cancelAnimationFrame(scrollAnim); scrollAnim = 0; }
    var from = sc.scrollTop; if (Math.abs(top - from) < 1) return;
    if (SHOT || RM.matches) { sc.scrollTop = top; thumbsSoon(); edge(sc); return; }
    var t0 = performance.now(), D = 250;
    var step = function (now) { var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      sc.scrollTop = from + (top - from) * e; scrollAnim = k < 1 ? requestAnimationFrame(step) : 0; if (!scrollAnim) thumbsSoon(); };   // the scroll event keeps the fade right
    scrollAnim = requestAnimationFrame(step);
  }
  /* the status switch: under construction, planned or both, for every category and the map at once */
  function setShow(v) {
    if (v === S.show) return; S.show = v;
    [].forEach.call(listV.querySelectorAll('.vdm-show button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.show === v)); });
    var sc = $('.vdm-scroll', listV), was = stuck(sc);
    renderCats(); filtersChanged();
    /* chosen from the pinned switch: the new list is read from its top (the open category's row, else the first one) */
    if (was) { var row = S.active && !S.q.trim() && catsEl.querySelector('.vdm-cat[data-cat="' + S.active + '"]'); sc.scrollTop = catsEl.offsetTop - barH() + (row ? row.getBoundingClientRect().top - catsEl.getBoundingClientRect().top - 6 : 0); edge(sc); thumbsSoon(); }
  }
  function setQuery(v) { var had = !!S.q.trim(); S.q = v; if (had && !v.trim() && !S.sel) setTimeout(function () { scrollList(0); }, 0); if (qIn.value !== v) qIn.value = v; qX.hidden = !v; renderCats(); markClasses(); relayout(); }

  /* ---------- events ---------- */
  function wire() {
    side.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t || !side.contains(t)) return;
      if (t.classList.contains('vdm-cat-row')) return toggleCat(t.parentNode.dataset.cat);
      if (t.dataset.stTog) { var ck = t.closest('.vdm-cat').dataset.cat; S.stOpen[ck][t.dataset.stTog] = !(S.stOpen[ck][t.dataset.stTog] !== false); renderCats(); var nb = catsEl.querySelector('.vdm-cat[data-cat="' + ck + '"] [data-st-tog="' + t.dataset.stTog + '"]'); if (nb) nb.focus({ preventScroll: true }); return; }
      if (t.dataset.place != null) return choosePlace(S.placeHits[+t.dataset.place]);
      if (t.classList.contains('vdm-item')) { if (e.detail > 0 && catSettling()) return; return select(t.dataset.id); }
      if (t.dataset.show) { var inList = catsEl.contains(t); setShow(t.dataset.show); if (inList) qIn.focus(); return; }
      if (t.dataset.jump) return jump(t.dataset.jump);
      /* the total shrinks to one line and opens again; it can never be closed for good (partner's note 7) */
      if (t.classList.contains('vdm-total-x')) { var mn = totalEl.classList.toggle('is-min'); t.setAttribute('aria-expanded', String(!mn)); t.setAttribute('aria-label', mn ? 'Show the whole total' : 'Make the total smaller'); edgeSoon(); if (phone()) setSheet(S.sheet); return; }
      if (t.classList.contains('vdm-search-x')) { setQuery(''); qIn.focus(); return; }
      if (t.hasAttribute('data-close')) return select(null);
      if (t.dataset.go) return select(t.dataset.go);
      if (t.dataset.photo) return showPhoto(+t.dataset.photo);
    });
    side.addEventListener('pointerover', function (e) { var b = e.target.closest('.vdm-item'); if (b && e.pointerType !== 'touch') setHover(b.dataset.id, 'list'); });
    side.addEventListener('pointerout', function (e) { var b = e.target.closest('.vdm-item'); if (b && (!e.relatedTarget || !b.contains(e.relatedTarget))) setHover(null, null); });
    qIn.addEventListener('input', function () { setQuery(qIn.value); });
    qIn.addEventListener('focus', function () { loadPlaces(); if (phone() && !S.sel && S.sheet === 'peek') setSheet('open'); });
    /* the keyboard: up and down move through the places and the projects as one list (the search box keeps the focus and
       tells a screen reader which row is lit); Enter chooses the lit row, else the one project that matches, else the top
       place unless a project's name starts with what was typed */
    qIn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        var rows = navRows(); if (!rows.length) return; e.preventDefault();
        var n = S.kIdx + (e.key === 'ArrowDown' ? 1 : -1); S.kIdx = n < 0 ? -1 : Math.min(rows.length - 1, n); litRow(rows); return;
      }
      if (e.key !== 'Enter') return;
      var rs = navRows(); if (S.kIdx >= 0 && rs[S.kIdx]) { rs[S.kIdx].click(); if (phone()) qIn.blur(); return; }
      var q = S.q.trim().toLowerCase(); if (!q) return;
      var hit = S.list.filter(function (p) { return matches(p, q); }), top = (S.placeHits || [])[0];
      if (hit.length === 1 && !(top && top.lname === q)) { select(hit[0].id); qIn.blur(); return; }
      if (top && (!hit.length || top.lname === q || !hit.some(function (p) { return p.name.toLowerCase().indexOf(q) === 0; }))) { choosePlace(top); if (phone()) qIn.blur(); }
    });
    $('.vdm-ctrl', root).addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t || !S.ctx) return; var m = S.ctx.map;
      if (t.dataset.zoom) zoomStep(m, +t.dataset.zoom);
      else if (t.hasAttribute('data-north')) toNorth(m);
      else if (t.dataset.jump) jump(t.dataset.jump);
    });
    marksEl.addEventListener('pointerover', function (e) { var m = e.target.closest('.vdm-m'); if (m && e.pointerType !== 'touch') { if (PLAIN) hoverPile(m, e); else setHover(m.dataset.id, 'map'); } });
    marksEl.addEventListener('pointerout', function (e) { var m = e.target.closest('.vdm-m'); if (m && (!e.relatedTarget || !m.contains(e.relatedTarget))) setHover(null, null); });
    if (PLAIN) {
      marksEl.addEventListener('pointermove', function (e) { var m = e.target.closest('.vdm-m'); if (m && e.pointerType !== 'touch') hoverPile(m, e); });
      marksEl.addEventListener('pointerdown', function (e) { S.ptr = e.pointerType; });
      pickEl.addEventListener('click', function (e) { var b = e.target.closest('button[data-id]'); if (b) { closePick(); select(b.dataset.id); } });
      pickEl.addEventListener('pointerover', function (e) { var b = e.target.closest('button[data-id]'); if (b && e.pointerType !== 'touch') setHover(b.dataset.id, 'pick'); });
      pickEl.addEventListener('pointerout', function (e) { var b = e.target.closest('button[data-id]'); if (b && (!e.relatedTarget || !b.contains(e.relatedTarget))) setHover(null, null); });
      /* a press anywhere else closes the chooser (a press on another pile opens that one on its click) */
      document.addEventListener('pointerdown', function (e) { if (S.pick && !pickEl.contains(e.target)) closePick(); }, true);
    }
    wireMarksToMap();
    marksEl.addEventListener('click', function (e) {
      if (S.markDragged) { S.markDragged = false; e.stopPropagation(); return; }   // the end of a drag that began on a mark: no opening
      var m = e.target.closest('.vdm-m');
      if (m && PLAIN && e.target.closest('.vdm-dot')) {
        var ids = pileAt(e.clientX, e.clientY, S.ptr === 'touch' ? 16 : PILE_R, m.dataset.id);
        setHover(null, null); if (ids.length > 1) return openPick(ids); return select(m.dataset.id);
      }
      if (m) { setHover(null, null); return select(m.dataset.id); }
      var c = e.target.closest('.vdm-cl'); if (c) openCluster(S.clusters[+c.dataset.i]);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (S.pick) { closePick(); e.preventDefault(); return; }
      if (S.sel) { select(null); e.preventDefault(); }
      else if (document.activeElement === qIn && S.q) setQuery('');
      else if (phone() && S.sheet === 'open') setSheet('peek');
    });
    wireSheet();
    watchEdge($('.vdm-scroll', listV));
    if (LIST === 'cards') {
      $('.vdm-scroll', listV).addEventListener('scroll', thumbsSoon, { passive: true });
    }
    if (window.ResizeObserver) new ResizeObserver(function () { if (phone() && S.sheet === 'peek' && !SM.drag) setSheet('peek'); }).observe(totalEl);
    window.addEventListener('resize', onResize);
    if (MQ.addEventListener) MQ.addEventListener('change', onResize);
  }
  /* the marks sit above the map's canvas as buttons, so without this a wheel turn or a drag that begins on a dot, a
     name tag or a group did nothing to the map. A wheel turn there is handed to the canvas (a trackpad pinch, the wheel
     with ctrl, is zoomed by the engine's own page-wide handler already, so it is not handed on twice). A press there that
     travels more than 5 px becomes a drag of the map: the press is handed to the canvas at the point it began, the canvas
     takes the pointer, and the click that ends it opens nothing; a plain click still opens the project. */
  function mapCanvas() { return (S.ctx && S.ctx.map && S.ctx.map.getCanvas && S.ctx.map.getCanvas()) || document.getElementById('gl'); }
  function wheelOn(cv, e) {
    cv.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaX: e.deltaX, deltaY: e.deltaY, deltaZ: e.deltaZ, deltaMode: e.deltaMode,
      clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey, metaKey: e.metaKey }));
  }
  function ptrOn(cv, type, e, x, y) {
    cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary,
      button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y, screenX: e.screenX, screenY: e.screenY, shiftKey: e.shiftKey }));
  }
  function wireMarksToMap() {
    var toMap = function (e) {
      if (e.ctrlKey) return;   // the engine zooms a pinch itself
      var cv = mapCanvas(); if (!cv) return;
      e.preventDefault(); wheelOn(cv, e);
    };
    marksEl.addEventListener('wheel', toMap, { passive: false });
    /* the chooser scrolls its own list when it is longer than it can show; otherwise the wheel zooms the map */
    if (pickEl) pickEl.addEventListener('wheel', function (e) { if (pickEl.scrollHeight > pickEl.clientHeight + 1) return; toMap(e); }, { passive: false });
    var P0 = null;
    marksEl.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || !e.target.closest('.vdm-m, .vdm-cl')) return;
      S.markDragged = false; P0 = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, cv: mapCanvas() };
    });
    document.addEventListener('pointermove', function (e) {
      if (!P0 || e.pointerId !== P0.id) return;
      if (!P0.on) {
        if (Math.abs(e.clientX - P0.x) + Math.abs(e.clientY - P0.y) <= 5 || !P0.cv) return;
        P0.on = true; S.markDragged = true; setHover(null, null);
        ptrOn(P0.cv, 'pointerdown', e, P0.x, P0.y);
        P0.cap = P0.cv.hasPointerCapture && P0.cv.hasPointerCapture(e.pointerId);
      }
      if (!P0.cap) ptrOn(P0.cv, 'pointermove', e, e.clientX, e.clientY);   // the canvas could not take the pointer: carry the moves to it
    }, true);
    var end = function (e) {
      if (!P0 || e.pointerId !== P0.id) return;
      var p = P0; P0 = null;
      if (p.on && !p.cap) ptrOn(p.cv, e.type === 'pointercancel' ? 'pointercancel' : 'pointerup', e, e.clientX, e.clientY);
      if (p.on) setTimeout(function () { S.markDragged = false; }, 0);   // a click, if any, comes before this
    };
    document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
  }
  function openCluster(c) {
    if (!c || !S.ctx) return; var m = S.ctx.map, b = new maplibregl.LngLatBounds();
    c.members.forEach(function (k) { b.extend([k.p.lng, k.p.lat]); });
    var cam = m.cameraForBounds(b, { padding: { top: 120, bottom: 120, left: 120, right: 120 } }) || {};
    var z = Math.min(16.4, Math.max(m.getZoom() + 1.5, cam.zoom || 0));
    move({ center: b.getCenter(), zoom: z, bearing: m.getBearing(), padding: padding(false) });   // the rig chooses the tilt
  }

  /* ---------- places: find an area by name (owner, 2026-12-19: "the ability to search up an area") ---------- */
  var TIER = { city: 0, town: 0, district: 1, neighbourhood: 1, airport: 2, park: 2, water: 2, airfield: 3, road: 4 };
  var ROAD_ORDER = { motorway: 0, trunk: 1, primary: 2, secondary: 3, tertiary: 4 };
  function kindWord(pl) {
    var w = pl.kind === 'road' ? (pl.cls === 'motorway' ? 'Freeway' : pl.cls === 'trunk' ? 'Highway' : 'Street')
      : { city: 'City', town: 'Town', district: 'District', neighbourhood: 'Neighborhood', airport: 'Airport', airfield: 'Airfield', park: 'Park', water: 'Lake' }[pl.kind] || 'Place';
    return pl.ref ? w + ' \u00b7 ' + pl.ref : w;
  }
  /* outside Nevada, by a rough line: east of the Colorado River from Hoover Dam down to the state's southern tip (river
     longitudes by latitude, joined straight), east of 114.043 W anywhere (the Arizona line north of the lake), and west of
     the straight California line from the southern tip (35.00 N, 114.633 W) to Lake Tahoe (39 N, 120 W). Water and the
     Lake Mead National Recreation Area cross the line and always count as Nevada. */
  var RIVER = [[36.10, -114.74], [36.016, -114.74], [35.80, -114.70], [35.50, -114.67], [35.20, -114.570], [35.16, -114.566], [35.13, -114.576], [35.115, -114.60], [35.10, -114.645], [35.00, -114.633]];
  function outsideNevada(pl) {
    if (pl.kind === 'water' || /National Recreation Area/.test(pl.name)) return false;
    if (pl.lng > -114.043) return true;
    if (pl.lng < -114.633 - 1.3423 * (pl.lat - 35.0016)) return true;
    if (pl.lat >= RIVER[0][0]) return false;
    if (pl.lat < 35.0) return true;
    for (var i = 0; i < RIVER.length - 1; i++) { var a = RIVER[i], b = RIVER[i + 1];
      if (pl.lat <= a[0] && pl.lat >= b[0]) return pl.lng > b[1] + (a[1] - b[1]) * (pl.lat - b[0]) / (a[0] - b[0]); }
    return false;
  }
  function km(a, b) { return Math.hypot((a.lng - b.lng) * 90, (a.lat - b.lat) * 111); }
  /* one list ready for search: the same name twice within 3 km kept once; the East and West (or North and South) halves of
     one road folded into one row at the point between them when they are within 20 km of each other */
  function preparePlaces(raw) {
    var out = [], halves = {};
    raw.forEach(function (r) {
      if (!r || !r.name || r.lng == null) return;
      var pl = { name: r.name, kind: r.kind, lng: +r.lng, lat: +r.lat, zoom: +r.zoom || 13, cls: r['class'] || '', ref: r.ref || '', rank: r.rank != null ? +r.rank : 99, names: [r.name] };
      /* airports carry no rank: an international one first, then those with letters of their own */
      if (pl.kind === 'airport') pl.rank = /International/.test(pl.name) ? 0 : r.code ? 1 : 2;
      pl.code = r.code ? String(r.code).toLowerCase() : '';
      if (out.some(function (o) { return o.name === pl.name && o.kind === pl.kind && km(o, pl) < 3; })) return;
      var m = pl.kind === 'road' && /^(East|West|North|South) (.+)$/.exec(pl.name);
      if (m) { (halves[m[2]] = halves[m[2]] || []).push({ dir: m[1], pl: pl }); }
      out.push(pl);
    });
    Object.keys(halves).forEach(function (rest) {
      var h = halves[rest]; if (h.length !== 2 || out.some(function (o) { return o.name === rest && o.kind === 'road'; })) return;
      var d = h[0].dir + h[1].dir, a = h[0].pl, b = h[1].pl;
      if (!/^(EastWest|WestEast|NorthSouth|SouthNorth)$/.test(d) || km(a, b) > 20) return;
      var f = { name: rest, kind: 'road', lng: (a.lng + b.lng) / 2, lat: (a.lat + b.lat) / 2, zoom: Math.min(a.zoom, b.zoom), cls: (ROAD_ORDER[a.cls] || 9) <= (ROAD_ORDER[b.cls] || 9) ? a.cls : b.cls, ref: a.ref || b.ref, rank: Math.min(a.rank, b.rank), names: [rest, a.name, b.name] };
      out.splice(out.indexOf(a), 1); out.splice(out.indexOf(b), 1); out.push(f);
    });
    out.forEach(function (pl) { pl.lname = pl.name.toLowerCase(); pl.lref = pl.ref.toLowerCase(); pl.tier = TIER[pl.kind] != null ? TIER[pl.kind] : 5;
      pl.co = pl.kind === 'road' ? (ROAD_ORDER[pl.cls] != null ? ROAD_ORDER[pl.cls] : 5) : 0; pl.out = outsideNevada(pl); });
    return out;
  }
  function loadPlaces() {
    if (S.placesP) return S.placesP;
    var rel = hold();
    S.placesP = fetch(PLACES_URL).then(function (r) { if (!r.ok) throw new Error('places ' + r.status); return r.json(); }).then(function (d) {
      S.places = preparePlaces(d.places || []);
      if (S.q.trim() && !S.sel) renderCats();
      var want = Q.get('place'); if (want && !S.placeDone) { S.placeDone = true; var pl = S.places.filter(function (o) { return o.names.indexOf(want) >= 0; })[0]; if (pl) choosePlace(pl); }
      later(rel);
    }).catch(function (e) { rel(); console.error('VDM ui: ' + (e && e.message || e)); });
    return S.placesP;
  }
  /* the best five: names that start with the typed text first, then a word that starts with it, then anywhere (a road's
     route number counts as a word); within that an exact name, then the shorter name; then cities and towns, then districts, then airports, parks and water, then
     airfields, then roads by class. Places outside Nevada only when nothing in Nevada matches. */
  function findPlaces(q) {
    if (!S.places || q.length < 2) return [];
    var score = function (pl) { var i = pl.lname.indexOf(q);
      if (i === 0) return 0; if (i > 0) return /[\s\/(\-\u2013]/.test(pl.lname.charAt(i - 1)) ? 1 : 2;
      if (pl.code) return pl.code === q ? 1 : -1;   // an airport's letters count only when typed whole
      return pl.lref && pl.lref.indexOf(q) >= 0 ? 1 : -1; };
    var pick = function (outside) { var r = []; S.places.forEach(function (pl) { if (pl.out !== outside) return; var sc = score(pl); if (sc >= 0) r.push({ pl: pl, s: sc }); }); return r; };
    var r = pick(false); if (!r.length) r = pick(true);
    r.sort(function (a, b) { return a.s - b.s || (b.pl.lname === q) - (a.pl.lname === q) || a.pl.name.length - b.pl.name.length || a.pl.tier - b.pl.tier || a.pl.co - b.pl.co || a.pl.rank - b.pl.rank || a.pl.name.localeCompare(b.pl.name); });
    return r.slice(0, 5).map(function (x) { return x.pl; });
  }
  /* choosing a place: the map flies there at its zoom, north up, the rig's own tilt, clear of the menu; the search text
     stays; a soft ring shows the spot once and fades. On a phone the sheet drops to its lowest stop so the map shows. */
  function choosePlace(pl) {
    if (!pl || !S.ctx) return;
    if (S.sel) select(null, { focus: false, back: false });
    if (phone()) setSheet('peek');
    move({ center: [pl.lng, pl.lat], zoom: pl.zoom - (phone() ? 0.6 : 0), bearing: 0, padding: padding(false) });
    showRing(pl);
  }
  function showRing(pl) {
    if (!S.ringEl) { S.ringEl = document.createElement('div'); S.ringEl.className = 'vdm-ringw'; S.ringEl.innerHTML = '<i class="vdm-ring"></i>'; marksEl.appendChild(S.ringEl); }
    var w = S.ctx.geo.toWorld(pl.lng, pl.lat), el = S.ringEl;
    S.ring = { wx: w.x, wz: w.z, xy: null }; el.classList.remove('is-on'); el.hidden = true;
    clearTimeout(S.ringT1); clearTimeout(S.ringT2);
    if (SHOT) { el.classList.add('is-on'); relayout(); return; }
    S.ringT1 = setTimeout(function () { void el.offsetWidth; el.classList.add('is-on'); relayout(); }, RM.matches ? 0 : 1700);   // as the flight lands
    S.ringT2 = setTimeout(function () { el.classList.remove('is-on'); S.ringT2 = setTimeout(function () { S.ring = null; el.hidden = true; }, 400); }, (RM.matches ? 0 : 1700) + 2600);
  }
  function placeRing(ctx, cr) {
    var r = S.ring, el = S.ringEl; if (!r || !el) return;
    var g = ctx.ground.height(r.wx, r.wz) || 0; V4.set(r.wx, g, r.wz, 1).applyMatrix4(VP);
    var ok = V4.w > 1e-6, x = ok ? Math.round(cr.l + (V4.x / V4.w * 0.5 + 0.5) * cr.w) : 0, y = ok ? Math.round(cr.t + (-V4.y / V4.w * 0.5 + 0.5) * cr.h) : 0;
    ok = ok && x > -60 && x < cr.l + cr.w + 60 && y > -60 && y < cr.t + cr.h + 60;
    if (el.hidden === ok) el.hidden = !ok;
    if (ok && (!r.xy || r.xy[0] !== x || r.xy[1] !== y)) { r.xy = [x, y]; el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; }
  }
  /* keyboard rows: every place and project row in view, in order */
  function navRows() { return Array.prototype.filter.call(catsEl.querySelectorAll('.vdm-place, .vdm-item'), function (b) { return b.offsetParent !== null; }); }
  function litRow(rows) {
    rows.forEach(function (b, i) { b.classList.toggle('is-kbd', i === S.kIdx); });
    var b = rows[S.kIdx]; if (!b) { qIn.removeAttribute('aria-activedescendant'); return; }
    if (!b.id) b.id = 'vdm-row-' + (S.rowN = (S.rowN || 0) + 1);
    qIn.setAttribute('aria-activedescendant', b.id); b.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- piles (&dots=plain): several dots under one pointer ---------- */
  var PILE_R = DOTS === 'quiet' ? 8 : 11;
  var CARD_OFF = DOTS === 'quiet' ? 13 : 16;   /* the hover card's gap above the centre of a grown dot */   /* a dot is 14 px (quiet: 10) with its edge: a centre within this many px of the pointer is under it */
  /* every dot drawn within r px of (x, y), the one under the pointer always included, sorted by name */
  function pileAt(x, y, r, first) {
    var out = [];
    for (var k in S.marks) { var m = S.marks[k]; if (!m.on || m.dim) continue;
      if (k === first || Math.hypot(m.sx - x, m.sy - y) <= r * (SC.dotK || 1) /* site controls */) out.push(k); }
    return out.sort(function (a, b) { return byName(S.byId[a], S.byId[b]); });
  }
  function hoverPile(el, e) {
    var id = el.dataset.id, onDot = !!e.target.closest('.vdm-dot');
    setHover(id, 'map', onDot ? pileAt(e.clientX, e.clientY, PILE_R, id) : null);
  }
  /* the chooser: a small list beside the pile, one row per project; it follows the pile while the map moves */
  function openPick(ids) {
    S.pick = ids;
    pickEl.setAttribute('aria-label', ids.length + ' projects here');
    pickEl.innerHTML = '<div class="vdm-pick-h">' + ids.length + ' projects here</div><ul>' + ids.map(function (k) { var p = S.byId[k];
      return '<li><button type="button" data-id="' + esc(k) + '" style="' + catVars(p.category) + '">' + glyph(p) +
        '<span class="vdm-pick-t"><b>' + tie(esc(p.name)) + '</b><span>' + esc(p.statusLabel) + (p.cost !== null ? ' · ' + esc(p.costText) : '') + '</span></span></button></li>'; }).join('') + '</ul>';
    pickEl.hidden = false; S.pickW = pickEl.offsetWidth; S.pickH = pickEl.offsetHeight; S.pickXY = null;
    if (!SHOT && !RM.matches) { pickEl.classList.add('is-pre'); void pickEl.offsetWidth; pickEl.classList.remove('is-pre'); }
    relayout();
  }
  function closePick() {
    if (!S.pick) return; S.pick = null; pickEl.hidden = true; pickEl.innerHTML = '';
    if (S.hoverSrc === 'pick') setHover(null, null);
  }
  function placePick(cr) {
    var xs = 0, ys = 0, n = 0;
    S.pick.forEach(function (k) { var m = S.marks[k]; if (m && m.on) { xs += m.sx; ys += m.sy; n++; } });
    if (!n) return closePick();
    var cx = xs / n, cy = ys / n, w = S.pickW || 240, h = S.pickH || 120, x, y, L = phone() ? cr.l + 8 : sideRight() + 8, R = cr.l + cr.w - 8;
    var B = phone() ? window.innerHeight - (S.foot || 0) - side.getBoundingClientRect().height - 8 : cr.t + cr.h - 8, T = cr.t + 8;
    if (phone()) {   // clear of the title bar, the buttons and the compass: only those it would stand under count
      x = Math.max(L, Math.min(R - w, cx - w / 2));
      S.obst.slice(1).forEach(function (b) { if (b.y1 < window.innerHeight / 2 && b.x0 < x + w && b.x1 > x) T = Math.max(T, b.y1 + 2); });
      y = cy - h - 18; if (y < T) y = cy + 18;
    }
    else { x = cx + 18; if (x + w > R) x = cx - 18 - w; y = cy - 24; }
    x = Math.round(Math.max(L, Math.min(R - w, x))); y = Math.round(Math.max(T, Math.min(B - h, y)));
    if (!S.pickXY || S.pickXY[0] !== x || S.pickXY[1] !== y) { S.pickXY = [x, y]; pickEl.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; }
  }
  /* the key (&dots=key) sits on the map at the bottom left, clear of the menu, the buttons and the map credit */
  function placeKey() { if (todashEl) todashEl.style.left = phone() ? '' : (sideRight() + 16) + 'px'; if (keyEl && !phone()) keyEl.style.left = (sideRight() + 16) + 'px'; else if (keyEl) keyEl.style.left = ''; }

  /* ---------- phone sheet: peek (total and search), open (the list), project (the panel), full (the panel, taller) ---------- */
  /* the glass sheet stands 14 px higher than its side margins ask, for the map credit's line under it (ui.css, --foot):
     the tall stops are that much shorter, so their tops stay where they were */
  var FOOT_UP = 14;
  function footUp() { return document.documentElement.classList.contains('vdm-glass') ? FOOT_UP : 0; }
  function footPx() { return (S.foot = parseFloat(getComputedStyle(side).bottom) || 0); }   // the sheet's foot above the screen's, a phone's own safe strip included
  function sheetPx(state) {
    var H = window.innerHeight;
    if (state === 'open') return Math.round(H * 0.76) - footUp();
    if (state === 'project') return Math.round(H * 0.6) - footUp();
    /* full: as tall as it can be while its top stays 8 px clear of the title bar (and the compass beside it); at H - 64 it
       ran over the bar's lower edge and the buttons on a 390 by 844 phone */
    if (state === 'full') { var mb = root && $('.vdm-mbrand', root), bb = mb ? mb.getBoundingClientRect().bottom : 0;
      return Math.round(Math.min(H - 64, bb > 0 ? H - 8 - footPx() - bb : H - 64)); }
    /* peek: down to the search field and its margin, with no sliver of the buttons below. While a project is open the list
       is hidden and cannot be measured: the last figure stands (it was a large negative number, so a slow drag down never
       came near enough to "closed" to close the panel) */
    if (listV.hidden) return S.peekPx || 190;
    var sc = $('.vdm-scroll', listV), a = $('.vdm-actions', listV);
    return (S.peekPx = Math.floor(a.getBoundingClientRect().top - side.getBoundingClientRect().top + sc.scrollTop));
  }
  function setSheet(state) {
    var h0 = phone() && S.camReady ? sheetH() : 0;   // how tall it looks now, before anything changes
    SM.drag = null;   // whoever sets a stop ends a drag that is still going on
    S.sheet = state; side.dataset.sheet = state; document.documentElement.dataset.sheet = state; S.ver++;
    if (!phone()) { document.documentElement.style.removeProperty('--sheet-h'); sheetRest(); return; }
    footPx();
    var px = sheetPx(state), v = state === 'peek' ? 'calc(' + px + 'px + var(--safe-b))' : px + 'px';
    document.documentElement.style.setProperty('--sheet-h', v);
    grip.setAttribute('aria-label', state === 'peek' ? 'Show the project list' : state === 'open' ? 'Show less of the list' : state === 'project' ? 'Show more of the project' : 'Show less of the project');
    if (state === 'peek') $('.vdm-scroll', listV).scrollTop = 0;
    S.obstN = -1; relayout(); thumbsSoon(); edgeSoon();
    sheetGlide(h0);
  }

  /* ---------- the phone sheet in motion ----------
     At rest the sheet is a box as tall as its stop (--sheet-h). While it moves, under the finger or gliding to a stop, the
     box is laid out ONCE, as tall as the move can need, and only slides: one transform a frame, no layout, no style on
     <html>. The part below the sheet's foot is cut off by the box around it (.vdm-sheetbox.is-moving), and the glass is a
     plain dark fill until it rests, because the blur would be worked out again for every step over the 3D map (ui.css).
     h is always the height a person sees. */
  var SM = { on: false, H: 0, foot: 0, an: null, tm: 0, drag: null };
  function sheetH() { var r = side.getBoundingClientRect(); return SM.on ? SM.foot - r.top : r.height; }
  function sheetAt(h) { return 'translate3d(0,' + (SM.H - h) + 'px,0)'; }
  function sheetLift(h, tall) {
    if (!SM.on) { SM.foot = side.getBoundingClientRect().bottom; SM.on = true; box.classList.add('is-moving'); }
    SM.H = tall; side.style.height = tall + 'px'; side.style.transform = sheetAt(h);
    sheetStop();   // after the new place is written, so a glide caught half way does not jump
  }
  function sheetStop() { clearTimeout(SM.tm); if (SM.an) { var a = SM.an; SM.an = null; a.onfinish = null; a.cancel(); } }
  /* at rest: the plain box again, the blur back, the marks and names told, the map drawing */
  function sheetRest() {
    sheetStop(); SM.on = false; side.style.height = side.style.transform = ''; box.classList.remove('is-moving');
    S.obstN = -1; S.ver++; relayout(); thumbsSoon(); edgeSoon();
    mapHold('sheet', false); coverSoon(700);
  }
  /* from h0 to the stop that was just set */
  function sheetGlide(h0) {
    side.style.height = ''; var tr = side.style.transform; side.style.transform = 'none';
    var r = side.getBoundingClientRect(), h1 = r.height;
    if (!h0 || Math.abs(h1 - h0) < 1 || SHOT || RM.matches || !side.animate || introOn()) return sheetRest();
    side.style.transform = tr; if (!SM.on) SM.foot = r.bottom;
    sheetLift(h0, Math.max(h0, h1));
    if (covers()) mapHold('sheet', true); else if (!HOLD.sheet) mapHold('cover', false);   // about to be covered: stop; opened by a tap: alive at once (after a drag it is held until it rests)
    side.style.transform = sheetAt(h1);
    var an = SM.an = side.animate([{ transform: sheetAt(h0) }, { transform: sheetAt(h1) }], { duration: 400, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
    an.onfinish = function () { if (SM.an === an) sheetRest(); };
    SM.tm = setTimeout(function () { if (SM.an === an) sheetRest(); }, 700);   // should the browser never say it has finished
  }
  function introOn() { return document.documentElement.classList.contains('vdm-intro-ui'); }

  /* ---------- the map stops drawing while nobody can see it move ----------
     The engine has one switch (VX.pause, VX.resume); several things here want it: the dashboard layer, the approvals layer,
     the phone sheet while it moves ('sheet') and while it covers the map ('cover'). Each holds under its own name and the map
     draws again when the last one lets go. While the sheet holds it, the engine's sharpness judge (VX.perfTick) is off too:
     it runs on a paused map, takes the empty frames for fast ones and changes the canvas's size, which wipes the picture. */
  var HOLD = {}, judge = null;
  function mapHold(why, on) {
    if (!window.VX || !VX.pause || !VX.resume || (on && SHOT && (why === 'sheet' || why === 'cover'))) return;
    if (on && (why === 'sheet' || why === 'cover') && (introOn() || !S.camReady)) return;
    if (on) HOLD[why] = true; else if (HOLD[why]) delete HOLD[why]; else return;
    if (HOLD.sheet || HOLD.cover) { if (VX.perfTick) { judge = VX.perfTick; VX.perfTick = null; } }
    else if (judge) { VX.perfTick = judge; judge = null; }
    if (Object.keys(HOLD).length) VX.pause(); else { VX.resume(); if (S.ctx) S.ctx.requestFrame(); }
  }
  /* the open list and the tallest project panel leave only a strip of map: once the sheet rests there, the map has all it
     wants on screen and nothing flies, it stops. Any touch outside the sheet, a filter, a new size, coming back to the page or
     another stop wakes it at once; it stops again when things have been quiet for a while. */
  var coverT = 0, pressed = false;
  function covers() { return phone() && !SHOT && (S.sheet === 'open' || S.sheet === 'full'); }
  function coverSoon(ms) { clearTimeout(coverT); mapHold('cover', false); if (covers()) coverT = setTimeout(coverTry, ms); }
  function coverTry() {
    if (!covers()) return;
    if (SM.on || pressed || introOn() || !S.ctx || !(window.VDM.isCalm && VDM.isCalm()) || S.ctx.map.isMoving()) { coverT = setTimeout(coverTry, 400); return; }
    mapHold('cover', true);
  }
  function wakeMap() { if (covers() && !SM.on) coverSoon(1200); }
  function wireCover() {
    var out = function (e) { return !side.contains(e.target); };
    window.addEventListener('pointerdown', function (e) { if (out(e)) { pressed = true; wakeMap(); } }, true);
    ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function () { if (pressed) { pressed = false; wakeMap(); } }, true); });
    window.addEventListener('wheel', function (e) { if (out(e)) wakeMap(); }, { passive: true, capture: true });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) return wakeMap();
      if (SM.drag) dragEnd();   // the page went away under the finger: go to the nearest stop, hold nothing
    });
  }

  /* ---------- the phone sheet under the finger ----------
     The whole sheet answers. At the lowest stop a drag from anywhere on it lifts it; at the open stops the handle, the
     project's head and content too short to scroll move it both ways, content scrolls as usual, and a drag DOWN that begins
     with the content at its top lowers it. About 10 px before it counts as a drag, so a tap on a control still is a tap. Past
     the lowest and highest stops it moves with friction; on release a quick flick (over 0.11 px per ms) goes one stop that
     way, else the nearest stop. The stops are measured once, when the drag begins, and it is drawn at most once a frame. */
  var EDGE_PX = 40;
  function stops() {
    var opts = S.sel ? ['close', 'project', 'full'] : ['peek', 'open'], sb = parseFloat(getComputedStyle(side).getPropertyValue('--safe-b')) || 0;
    return { opts: opts, px: opts.map(function (s) { return s === 'close' || s === 'peek' ? sheetPx('peek') + sb : sheetPx(s); }) };
  }
  function dragBegin(d, y) {
    var h = sheetH(), st = stops();
    d.moved = true; d.y0 = d.last = y; d.t = performance.now(); d.v = 0; d.h0 = d.h = h; d.st = st;
    d.lo = Math.min.apply(null, st.px); d.hi = Math.min(window.innerHeight - 48, Math.max.apply(null, st.px));
    if (document.activeElement === qIn) qIn.blur();   // the keyboard leaves with the first pull
    sheetLift(h, Math.max(h, d.hi + EDGE_PX)); mapHold('sheet', true);
  }
  function dragTo(d, y) {
    var now = performance.now(), h = d.h0 - (y - d.y0);
    d.v = (y - d.last) / Math.max(1, now - d.t); d.last = y; d.t = now;
    if (h > d.hi) h = d.hi + Math.min(EDGE_PX, (h - d.hi) * 0.25); else if (h < d.lo) h = d.lo - Math.min(EDGE_PX, (d.lo - h) * 0.25);
    d.h = h; mapHold('sheet', true);
    clearTimeout(d.rest); d.rest = setTimeout(function () { mapHold('sheet', false); mapHold('cover', false); }, 2500);   // a finger resting on a held sheet never keeps the map stopped
    if (!d.raf) d.raf = requestAnimationFrame(function () { d.raf = 0; if (SM.drag === d) side.style.transform = sheetAt(d.h); });
  }
  function dragEnd() {
    var d = SM.drag; SM.drag = null; if (!d || !d.moved) return;
    clearTimeout(d.rest); cancelAnimationFrame(d.raf); side.style.transform = sheetAt(d.h);
    var v = performance.now() - d.t > 120 ? 0 : d.v, opts = d.st.opts, px = d.st.px, best = 0;   // the finger stopped before lifting: no flick
    px.forEach(function (p, i) { if (Math.abs(p - d.h) < Math.abs(px[best] - d.h)) best = i; });
    if (Math.abs(v) > 0.11) { var cur = opts.indexOf(S.sheet); if (cur < 0) cur = best; best = Math.max(0, Math.min(opts.length - 1, cur + (v < 0 ? 1 : -1))); }
    if (opts[best] === 'close') select(null); else setSheet(opts[best]);
  }
  function wireSheet() {
    var mine = function (e) { var d = SM.drag; if (!d || d.id == null) return null; for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === d.id) return e.changedTouches[i]; return null; };
    /* touch events, not pointer events: only they can keep the browser from scrolling once it is clear the drag is the sheet's */
    side.addEventListener('touchstart', function (e) {
      if (!phone() || e.touches.length > 1) return;
      if (SM.drag) dragEnd();   // the only finger is a new one: the last drag never heard its end
      var t = e.changedTouches[0], sc = e.target.closest('.vdm-scroll'), fixed = S.sheet === 'peek' || !sc;
      if (!fixed && sc.scrollTop > 0) return;   // the content scrolls
      SM.drag = { id: t.identifier, x: t.clientX, y: t.clientY, grip: !!e.target.closest('.vdm-grip'), fixed: fixed, both: fixed || sc.scrollHeight <= sc.clientHeight + 1, moved: false };
    }, { passive: true });
    side.addEventListener('touchmove', function (e) {
      var t = mine(e), d = SM.drag; if (!t) return;
      if (!d.moved) {
        var dx = Math.abs(t.clientX - d.x), dy = t.clientY - d.y;
        if (!d.both && (dy < 0 || (dx > dy && dx > 6))) { SM.drag = null; return; }   // the content's own scroll
        if (!d.fixed && !e.cancelable) { SM.drag = null; return; }                    // the browser is scrolling already
        if (!d.fixed && Math.abs(dy) >= 3 && Math.abs(dy) >= dx) e.preventDefault();  // (under 3 px it may still be a tap; the handle, the head and the lowest stop have touch-action none)
        if (Math.abs(dy) < 10) return;
        dragBegin(d, t.clientY);
      }
      if (e.cancelable) e.preventDefault();
      dragTo(d, t.clientY);
    }, { passive: false });
    var up = function (e) {
      var t = mine(e), d = SM.drag; if (!t) return;
      if (d.moved) { if (e.cancelable) e.preventDefault(); dragEnd(); return; }   // no click at the end of a drag
      SM.drag = null;
      if (d.grip && e.type === 'touchend') { if (e.cancelable) e.preventDefault(); tapSheet(); }
    };
    side.addEventListener('touchend', up, { passive: false }); side.addEventListener('touchcancel', up, { passive: true });
    /* a mouse in a narrow window has the handle alone, as before */
    grip.addEventListener('pointerdown', function (e) {
      if (!phone() || SM.drag || e.button !== 0 || (e.pointerType !== 'mouse' && 'ontouchstart' in window)) return;
      grip.setPointerCapture(e.pointerId); SM.drag = { ptr: e.pointerId, y: e.clientY, moved: false };
    });
    grip.addEventListener('pointermove', function (e) {
      var d = SM.drag; if (!d || d.ptr !== e.pointerId) return;
      if (!d.moved) { if (Math.abs(e.clientY - d.y) < 10) return; dragBegin(d, e.clientY); }
      dragTo(d, e.clientY);
    });
    var end = function (e) {
      var d = SM.drag; if (!d || d.ptr !== e.pointerId) return;
      if (d.moved) return dragEnd();
      SM.drag = null; if (e.type === 'pointerup') tapSheet();
    };
    grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
    grip.addEventListener('click', function (e) { if (e.detail === 0) tapSheet(); });   // keyboard
    wireCover();
  }
  function tapSheet() {
    if (S.sel) setSheet(S.sheet === 'full' ? 'project' : 'full'); else setSheet(S.sheet === 'open' ? 'peek' : 'open');
  }
  function onResize() { S.ver++; thumbsSoon(); edgeSoon(); S.cr = null; S.obstN = -1; placeKey(); if (S.pick) { S.pickW = pickEl.offsetWidth; S.pickH = pickEl.offsetHeight; } if (phone()) setSheet(S.sheet); else { document.documentElement.style.removeProperty('--sheet-h'); if (SM.on || HOLD.sheet || HOLD.cover) sheetRest(); } measure(); relayout(); }

  /* ---------- project marks over the 3D ---------- */
  function buildMarks() {
    var html = '';
    /* plain dots overlap in one fixed order: drawn north to south, so a dot further south sits on top */
    (PLAIN ? S.list.slice().sort(function (a, b) { return b.lat - a.lat || (a.id < b.id ? -1 : 1); }) : S.list).forEach(function (p) {
      html += '<div class="vdm-m' + (p.status === 'planned' ? ' is-planned' : '') + (isAdded(p) && !p.approved ? ' is-added' : '') + '" data-id="' + esc(p.id) + '" style="' + catVars(p.category) + '" hidden>' +
        '<button type="button" class="vdm-dot" tabindex="-1" aria-label="' + esc(p.name) + '"></button>' +
        '<div class="vdm-lab"><b>' + tie(esc(p.name)) + '</b><span>' + glyph(p) + esc(p.statusLabel) + (p.cost !== null ? ' · ' + esc(p.costText) : '') + '</span></div></div>';
    });
    marksEl.innerHTML = html;
    Array.prototype.forEach.call(marksEl.children, function (el) {
      var p = S.byId[el.dataset.id], pl = placeOf(p), w = S.ctx.geo.toWorld(pl[0], pl[1]);
      S.marks[p.id] = { p: p, el: el, lab: el.lastChild, wx: w.x, wz: w.z, k: w.k, gy: 0, x: 1e9, y: 1e9, on: false, mode: '', w: 160, h: 40, sx: 0, sy: 0, d: 0, vis: false };
    });
    measure(); markClasses();
  }
  function measure() {
    if (!marksEl || !marksEl.children.length) return;
    marksEl.classList.add('measuring');
    var rg = document.createRange();
    for (var k in S.marks) { var m = S.marks[k]; m.lab.style.width = '';
      /* a wrapped name leaves the plate wider than its longest line: shrink the plate to the lines */
      var b = m.lab.firstChild, sp = b.nextSibling; rg.selectNodeContents(b); var L = 1e9, Rr = -1e9;
      Array.prototype.forEach.call(rg.getClientRects(), function (r) { if (r.width) { L = Math.min(L, r.left); Rr = Math.max(Rr, r.right); } });
      var inner = Math.max(Rr - L, sp.scrollWidth), cs = m.lab.offsetWidth - m.lab.clientWidth + 20;
      if (Rr > L && inner + 20 < m.lab.offsetWidth - 2) m.lab.style.width = Math.ceil(inner + 20) + 'px';
      m.w = m.lab.offsetWidth; m.h = m.lab.offsetHeight; }
    marksEl.classList.remove('measuring');
    for (var k2 in S.marks) S.marks[k2].x = 1e9;   // force a write next layout
  }
  function markClasses() {
    var q = S.q.trim().toLowerCase();
    for (var k in S.marks) { var m = S.marks[k], p = m.p;
      m.el.classList.toggle('is-sel', p === S.sel);
      m.el.classList.toggle('is-dim', !!q && !matches(p, q) && p !== S.sel);
      m.dim = !!q && !matches(p, q) && p !== S.sel;
    }
  }
  var V4 = null, VP = null;
  function obstacles() {
    var o = [], add = function (el) { if (!el) return; var r = el.getBoundingClientRect(); if (r.width && r.height) o.push({ x0: r.left - 6, y0: r.top - 6, x1: r.right + 6, y1: r.bottom + 6 }); };
    add(side); add($('.sc-panel', root)) /* site controls */; add($('.vdm-zoom', root)); if (S.turned) add(northEl); add(todashEl); if (!phone()) add($('.vdm-jumps', root)); else add($('.vdm-mbrand', root));
    if (keyEl) add(keyEl);
    var attr = document.querySelector('.maplibregl-ctrl-bottom-right'); add(attr);
    return o;
  }
  /* the open project's own model, as a box on the screen: no other project's name tag is laid over it (a neighbour's tag
     covered the whole of a small building; its dot stays, and the pointer still gives its name). The model's extent on the
     ground is read once from its meshes. A model that fills much of the view (a road, an airport) takes no such box, or
     every tag near it would go. */
  function footOf(id) {
    if (S.feet[id] !== undefined) return S.feet[id];
    var dm = window.VDM && VDM.devmodels && VDM.devmodels.items && VDM.devmodels.items[id], g = dm && dm.r && dm.r.group; if (!g) return null;
    var B = new S.ctx.THREE.Box3(), q = new S.ctx.THREE.Box3();
    g.updateMatrixWorld(true);
    g.traverse(function (o) { if (o.isMesh && o.userData.casts && o.geometry && o.geometry.boundingBox) B.union(q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); });
    return (S.feet[id] = B.isEmpty() ? null : [B.min.x, B.max.x, B.min.z, B.max.z]);
  }
  function modelRect(m, cr) {
    var b = footOf(m.p.id); if (!b) return null;
    var top = m.gy + Math.max(4, (S.anchors[m.p.id] || ANCHOR_DEFAULT) - 10) * m.k, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (var i = 0; i < 8; i++) {
      V4.set(b[i & 1], i & 4 ? top : m.gy, b[2 + (i >> 1 & 1)], 1).applyMatrix4(VP); if (V4.w <= 1e-6) return null;
      var x = cr.l + (V4.x / V4.w * 0.5 + 0.5) * cr.w, y = cr.t + (-V4.y / V4.w * 0.5 + 0.5) * cr.h;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return x1 - x0 > cr.w * 0.45 || y1 - y0 > cr.h * 0.55 ? null : { x0: x0, y0: y0, x1: x1, y1: y1 };
  }
  function hits(r, list) { for (var i = 0; i < list.length; i++) { var b = list[i]; if (r.x0 < b.x1 && r.x1 > b.x0 && r.y0 < b.y1 && r.y1 > b.y0) return true; } return false; }
  function setBelow(m, on) { if (!!m.below !== on) { m.below = on; m.el.classList.toggle('is-below', on); S.ver++; } }
  function relayout() { if (S.camReady) layout(S.ctx); }
  function layout(ctx) {
    if (!S.built) return;
    var T = ctx.THREE; if (!V4) { V4 = new T.Vector4(); VP = new T.Matrix4(); }
    VP.multiplyMatrices(ctx.camera.projectionMatrix, ctx.camera.matrixWorldInverse);
    if (!S.cr) { var r = ctx.map.getContainer().getBoundingClientRect(); S.cr = { l: r.left, t: r.top, w: r.width, h: r.height }; }
    if (S.obstN < 0 || S.frameN - S.obstN > 30) { S.obst = obstacles(); S.obstN = S.frameN; S.sideR = sideRight(); }   // page reads here, before any write of this frame
    var cr = S.cr, eye = ctx.view.eye, zoom = ctx.view.zoom, ph = phone(), lowest = ph && footUp() && S.foot ? window.innerHeight - S.foot : 1e9, refreshG = S.frameN % 20 === 0;
    /* quiet dots: the resting strength and the ring come up to full as the view closes in, eased from zoom 11.5 to 12.5
       (the opening view, zoom 10 or less, is untouched); written in steps of 0.05 so a move does not restyle every frame */
    if (DOTS === 'quiet') { var dzt = Math.min(1, Math.max(0, zoom - 11.5)), dz = Math.round(dzt * dzt * (3 - 2 * dzt) * 20) / 20;
      if (dz !== S.dz) { S.dz = dz; marksEl.style.setProperty('--dz', dz); } }
    var LBL_D = Math.max(ph ? 1900 : 2600, ctx.view.dist * (ph ? 1.25 : 1.5)), cand = [], dots = [], placed = S.obst.slice(), k, m;
    for (k in S.marks) {
      m = S.marks[k]; m.vis = false;
      if (!shown(m.p)) continue;
      if (refreshG || !m.gOk) { var g = ctx.ground.height(m.wx, m.wz) || 0; m.gOk = g !== 0; m.gy = g; }
      var hy = m.gy + (S.anchors[k] != null ? S.anchors[k] : ANCHOR_DEFAULT) * m.k;
      V4.set(m.wx, hy, m.wz, 1).applyMatrix4(VP);
      if (V4.w <= 1e-6) continue;
      var sx = cr.l + (V4.x / V4.w * 0.5 + 0.5) * cr.w, sy = cr.t + (-V4.y / V4.w * 0.5 + 0.5) * cr.h;
      if (sx < -80 || sx > cr.l + cr.w + 80 || sy < -80 || sy > cr.t + cr.h + 80 || sy > lowest) continue;   // lowest: a phone keeps no dot on the credit's line under the sheet
      var dx = m.wx - eye.x, dy = hy - eye.y, dz = m.wz - eye.z;
      m.sx = Math.round(sx); m.sy = Math.round(sy); m.d = Math.sqrt(dx * dx + dy * dy + dz * dz); m.vis = true;
      m.pr = (m.p === S.sel ? 4 : k === S.hover ? 3 : m.dim ? 0 : 1) * 1e7 - m.d;
      if (SC.names) { if (SC.names === 'always' && !m.dim) cand.push(m); else dots.push(m); continue; }   /* site controls: names beside the dots always, or never */
      if (!m.dim && zoom >= (ph ? 14.2 : 13.8) && (m.d < LBL_D || (m.p === S.sel && zoom >= 12.6 && m.d < 12000))) cand.push(m); else dots.push(m);
    }
    /* labels: most important first; one that would sit on another, or under the menu or a button, stays a mark */
    cand.sort(function (a, b) { return b.pr - a.pr; });
    var labRects = [], own = S.sel && S.marks[S.sel.id], ownBox = own && own.vis ? modelRect(own, cr) : null;
    if (ownBox) placed.push(ownBox);   // the open project's own tag is not tested against it (below)
    cand.forEach(function (m) {
      var r = { x0: m.sx - m.w / 2 - 4, x1: m.sx + m.w / 2 + 4, y0: m.sy - 22 - m.h - 4, y1: m.sy + 8 };
      /* a phone, the open project: a label that would lie under the title bar, the compass or a button hangs below its dot;
         it goes back above only with 12 px to spare, so it does not flicker between the two; with room in neither, the dot */
      if (ph && m.p === S.sel) {
        var bars = S.obst.slice(1), air = m.below ? 12 : 0, over = r.y0 - air < cr.t + 4 || hits({ x0: r.x0, x1: r.x1, y0: r.y0 - air, y1: r.y1 }, bars);
        if (over) { r.y0 = m.sy - 8; r.y1 = m.sy + 22 + m.h + 4; }
        if (over && hits(r, bars)) r.y0 = -1e9;   // no room: the test below leaves it a dot
        else setBelow(m, over);
      } else setBelow(m, false);
      if (r.y0 < cr.t + 4 || r.x0 < cr.l + 4 || r.x1 > cr.l + cr.w - 4 || hits(r, m.p === S.sel ? [S.obst[0]] : placed)) { m.mode = 'dot'; dots.push(m); return; }
      placed.push(r); labRects.push(r); m.mode = 'lab';
    });
    /* marks: a pile merges into a count; the open and the hovered project always stand alone */
    dots.sort(function (a, b) { return b.pr - a.pr; });
    var cl = [];
    dots.forEach(function (m) {
      m.mode = 'dot';
      if (m.p !== S.sel && hits({ x0: m.sx - 6, x1: m.sx + 6, y0: m.sy - 6, y1: m.sy + 6 }, labRects)) { m.vis = false; return; }
      cl.push({ sx: m.sx, sy: m.sy, x: m.sx, y: m.sy, members: [m], dim: m.dim, solo: m.p === S.sel || m.p.id === S.hover });
    });
    /* merge any two whose drawings touch (a mark is 14 px, a count about 28), until nothing touches */
    var rad = DOTS === 'key' ? function (c) { return c.members.length > 1 ? (c.members.length > 9 ? 12 : 10) : 8; }
      : function (c) { return c.members.length > 1 ? (c.members.length > 9 ? 15 : 13) : 8; };
    for (var pass = 0, merged = !PLAIN; merged && pass < 8; pass++) {
      merged = false;
      for (var a = 0; a < cl.length; a++) { var A = cl[a]; if (!A || A.solo) continue;
        for (var b2 = a + 1; b2 < cl.length; b2++) { var B = cl[b2]; if (!B || B.solo || B.dim !== A.dim) continue;
          var lim = rad(A) + rad(B) + 2; if (Math.abs(A.x - B.x) >= lim || Math.abs(A.y - B.y) >= lim || Math.hypot(A.x - B.x, A.y - B.y) >= lim) continue;
          A.members = A.members.concat(B.members); A.sx += B.sx; A.sy += B.sy; A.x = A.sx / A.members.length; A.y = A.sy / A.members.length; cl[b2] = null; merged = true; } }
      cl = cl.filter(Boolean);
    }
    /* write: only what changed */
    for (k in S.marks) { m = S.marks[k]; m.vis2 = m.vis && (m.mode === 'lab'); }
    var used = 0;
    cl.forEach(function (c) {
      if (c.members.length === 1) { c.members[0].vis2 = true; return; }
      var el = S.clEls[used] || makeCluster(used); used++;
      var n = c.members.length, x = Math.round(c.sx / n), y = Math.round(c.sy / n);
      c.x = x; c.y = y; el.dataset.i = S.clusters.length; S.clusters.push(c);
      if (el.hidden) el.hidden = false;
      if (el._n !== n) { el._n = n; el.firstChild.textContent = n; el.firstChild.setAttribute('aria-label', n + ' projects here, zoom in'); el.classList.toggle('is-wide', n > 9); }
      el.classList.toggle('is-dim', !!c.dim);
      if (DOTS === 'key') {   /* one category: its colour; several: slate */
        var ck = c.members[0].p.category; for (var q2 = 1; q2 < n; q2++) if (c.members[q2].p.category !== ck) { ck = ''; break; }
        if (el._ck !== ck) { el._ck = ck; el.dataset.cat = ck || 'mixed'; el.setAttribute('style', (ck ? catVars(ck) : '') + ';transform:translate3d(' + x + 'px,' + y + 'px,0)'); el._x = x; el._y = y; }
      }
      if (el._x !== x || el._y !== y) { el._x = x; el._y = y; el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; S.ver++; }
    });
    S.clusters.length = 0; cl.forEach(function (c) { if (c.members.length > 1) S.clusters.push(c); });
    var j = 0; cl.forEach(function (c) { if (c.members.length > 1) S.clEls[j].dataset.i = j++; });
    for (var u = used; u < S.clEls.length; u++) if (!S.clEls[u].hidden) S.clEls[u].hidden = true;
    for (k in S.marks) {
      m = S.marks[k];
      if (!m.vis2) { if (m.on) { m.on = false; m.el.hidden = true; S.ver++; } continue; }
      if (!m.on) { m.on = true; m.el.hidden = false; S.ver++; }
      var lab = m.mode === 'lab'; if (m.isLab !== lab) { m.isLab = lab; m.el.classList.toggle('is-lab', lab); S.ver++; }
      if (m.x !== m.sx || m.y !== m.sy) { m.x = m.sx; m.y = m.sy; m.el.style.transform = 'translate3d(' + m.sx + 'px,' + m.sy + 'px,0)'; S.ver++; }
      /* the stacking order is written only when it changes (it was written for every shown mark on every frame) */
      var zi = m.p === S.sel ? 3 : (k === S.hover || (S.near && S.near[k])) ? 2 : lab ? 1 : (PLAIN && m.dim) ? -1 : '';
      if (m.zi !== zi) { m.zi = zi; m.el.style.zIndex = zi; }
    }
    /* the hover card sits above its mark */
    if (S.hover && S.hoverSrc === 'map' && !ph) {
      var hm = S.marks[S.hover];
      if (hm && hm.on && hm.mode === 'dot') {
        var w = S.cardW || 200, h = S.cardH || 80, x = Math.max(S.sideR + 8, Math.min(cr.l + cr.w - w - 8, hm.sx - w / 2)), y = hm.sy - h - CARD_OFF;
        if (y < 8) y = hm.sy + CARD_OFF;
        var ct = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)', con = !S.pick;
        if (S.cardT !== ct) { S.cardT = ct; card.style.transform = ct; S.ver++; }
        if (S.cardOn !== con) { S.cardOn = con; card.classList.toggle('is-on', con); S.ver++; }
      } else if (S.cardOn !== false) hideCard();
    }
    if (S.pickFor && S.marks[S.pickFor] && S.marks[S.pickFor].on) { var pf = S.marks[S.pickFor]; S.pickFor = null; openPick(pileAt(pf.sx, pf.sy, PILE_R, pf.p.id)); }
    if (S.pick) placePick(cr);
    if (S.ring) placeRing(ctx, cr);
    /* the &hover= picture switch with plain dots: once the marks have places, light the whole pile under that dot */
    if (S.hoverPileFor && S.marks[S.hoverPileFor] && S.marks[S.hoverPileFor].on) {
      var hp = S.marks[S.hoverPileFor]; S.hoverPileFor = null; setHover(hp.p.id, 'map', pileAt(hp.sx, hp.sy, PILE_R, hp.p.id));
    }
  }
  S.clEls = [];
  function makeCluster(i) { var el = document.createElement('div'); el.className = 'vdm-cl'; el.hidden = true; el.innerHTML = '<button type="button" tabindex="-1"></button>'; marksEl.appendChild(el); S.clEls[i] = el; return el; }

  /* ---------- the module ---------- */
  function start() {
    if (S.built || !S.ctx || !S.data) return;
    S.built = true;
    $('.vdm-total-v', root).textContent = S.data.total.text;
    renderCats(); buildMarks();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); edgeSoon(); if (phone()) setSheet(S.sheet); if (SHOT && S.active && Q.get('cat') && !(phone() && S.sheet === 'peek')) revealCat(S.active); relayout(); S.ctx.requestFrame(); });
    /* shot mode and links for pictures: &q= &cat= &sheet= &sel= &hover= */
    if (Q.get('q')) setQuery(Q.get('q'));
    if (Q.get('cat') && CATS[Q.get('cat')]) toggleCat(Q.get('cat'), { noReveal: true });
    if (phone()) setSheet(Q.get('sheet') === 'open' || (Q.get('q') && !Q.get('sheet')) ? 'open' : 'peek');
    if (Q.get('cat') && S.active === Q.get('cat') && !(phone() && S.sheet === 'peek')) revealCat(S.active);   // the picture switch scrolls as a click does
    var sel = Q.get('sel') || S.pending; if (sel) select(sel, { link: !!Q.get('sel') });
    if (phone() && Q.get('sheet') === 'full' && S.sel) setSheet('full');
    if (Q.get('hover') && S.byId[Q.get('hover')]) setTimeout(function () { setHover(Q.get('hover'), 'map'); if (PLAIN) S.hoverPileFor = Q.get('hover'); }, 0);
    /* &pick=<id> (plain dots, pictures only): open the chooser on the pile under that dot */
    if (PLAIN && Q.get('pick') && S.byId[Q.get('pick')]) S.pickFor = Q.get('pick');
    placeKey();
    S.ctx.emit('filter', S.list.map(function (p) { return p.id; }));
    S.ctx.requestFrame();
  }
  window.VDMUI = {
    select: function (id) { select(id); },
    /* h: how tall the model is. lngLat (optional): where the model really stands, when that is away from the record's map point */
    setAnchor: function (id, h, lngLat) { id = String(id); S.anchors[id] = +h; delete S.feet[id];
      if (lngLat && S.byId[id] && S.byId[id].moved) lngLat = null;   /* site controls */
      if (lngLat && S.ctx) { S.at = S.at || {}; S.at[id] = lngLat; var mk = S.marks && S.marks[id]; if (mk) { var w = S.ctx.geo.toWorld(lngLat[0], lngLat[1]); mk.wx = w.x; mk.wz = w.z; } reaim(id, lngLat); }
      relayout(); },
    home: goHome,
    selected: function () { return S.sel; },
    /* a number that changes whenever anything of the interface that lies over the map changes: a mark or tag moved, shown,
       hidden or turned into a tag, the hover card moved, the menu or the phone sheet changed its view, stop or size. Other
       layers (the map names) can compare it from frame to frame instead of reading the page's layout every frame. */
    sig: function () { return S.ver; },
    projects: function () { return S.list.slice(); }
  };
  /* ---------- site controls (ui/site-settings.js, ui/controls.js; dev mode only) ----------
     refresh(d): show another list (the same one with a person's own changes) without building the page again. */
  function refresh(d) {
    if (!S.built) return;
    closePick(); S.hover = null; S.hoverSrc = null; S.pile = null; S.pileKey = ''; hideCard();
    var old = S.sel, sc0 = old && !detailV.hidden && $('.vdm-scroll', detailV), top = sc0 ? sc0.scrollTop : 0;
    S.data = d; S.list = d.projects; S.byId = d.byId;
    $('.vdm-total-v', root).textContent = d.total.text;
    S.marks = {}; S.clusters.length = 0; S.clEls = []; S.ringEl = null; S.ring = null;
    if (old && !S.byId[old.id]) select(null, { focus: false, back: false });
    else if (old) { S.sel = S.byId[old.id]; renderDetail(S.sel); $('.vdm-scroll', detailV).scrollTop = top; }
    renderCats(); buildMarks(); filtersChanged(); S.ver++;
    if (S.sel && (S.sel.lng !== old.lng || S.sel.lat !== old.lat)) S.ctx.emit('select', S.sel);
    S.ctx.requestFrame();
  }
  VDMUI.site = { S: S, ORDER: ORDER, TITLE: TITLE, refresh: refresh, camNow: camNow, move: move, padding: padding, jump: jump, select: select, relayout: relayout, resize: onResize, phone: phone,
    dashDrop: function () { if (DSH.open || !DSH.el) return; DSH.el.remove(); DSH.el = DSH.fr = null; DSH.ready = DSH.told = false; } };
  if (SHOT) document.documentElement.classList.add('vdm-shot');
  /* &look=<name>: one of the menu looks for the owner to compare. Its style sheet (app/ui/looks/<name>.css) goes right
     after ui.css and the class vdm-look-<name> goes on <html>. No look, or look=clean, leaves the page as it is. */
  /* Glass is the standard look (owner, 2026-12-19): its rules are in ui.css under vdm-glass, set here before the menu is
     built, so the first paint is glass. &look=glass is the same; &look=clean is the old solid menu; the other names load
     their own sheet over the solid menu. &uiprobe=1 is a test aid only: it hides the menu's text and pictures so the bare
     glass can be measured in a picture. */
  var LOOKS = ['card', 'slim', 'banner', 'editorial', 'tiles', 'outline'], LOOK = Q.get('look');
  if (LOOK !== 'clean' && LOOKS.indexOf(LOOK) < 0) document.documentElement.classList.add('vdm-glass');
  if (Q.get('uiprobe') === '1') document.documentElement.classList.add('vdm-probe');
  if (LIST) document.documentElement.classList.add('vdm-list-' + LIST);
  if (PLAIN) document.documentElement.classList.add('vdm-dots-plain');
  if (DOTS === 'quiet' || DOTS === 'key') document.documentElement.classList.add('vdm-dots-' + DOTS);
  if (LOOKS.indexOf(LOOK) >= 0) {
    document.documentElement.classList.add('vdm-look-' + LOOK);
    var lk = document.createElement('link'), base = document.querySelector('link[href$="ui/ui.css"]'), relLook = hold();
    lk.rel = 'stylesheet'; lk.href = new URL('../looks/' + LOOK + '.css', ASSETS).href;
    /* once the look is in, the menu may float or be narrower: open the view again so the valley sits in the uncovered map */
    lk.onload = lk.onerror = function () { onResize(); if (S.ctx && S.ctx.map && S.camReady) { if (S.sel) flyTo(S.sel); else if (!/[#&]v=/.test(location.hash)) S.ctx.map.jumpTo(Object.assign({}, phone() ? HOME_PHONE : HOME, { padding: homePadding() })); } later(relLook); };
    if (base && base.parentNode) base.parentNode.insertBefore(lk, base.nextSibling); else document.head.appendChild(lk);
  }
  /* ---------- the Project Dashboard as a layer over the live map ----------
     The menu's "Project Dashboard" link opens the dashboard page (app/dashboard/index.html?layer=1) in a frame that
     covers the whole window, so the map is never left and never built again: while the layer covers it the map is
     paused (VX.pause, the engine's own switch; its frame loop then draws nothing), and when the layer closes it carries
     on exactly where it was. The address shows #dashboard while it is open, so the browser's back button closes it.
     The frame is made once (on the first hover, focus or click of the link) and kept, so it opens at once the next time.
     Inside the frame, "Back to the map", the logo and Escape close the layer; a project closes it and opens that project
     here; a place button closes it and goes to that place (messages { vdmDash: ... }, same origin only).
     A cmd or ctrl click still opens the dashboard page on its own, as an ordinary link.
     Pictures and links: the map page opened with #dashboard opens the layer (the map loads underneath, not paused);
     &dashclose=1 (pictures only) closes it again as soon as the dashboard reports it is ready. */
  /* The move (2026-12-21): opening, the glass comes in (360 ms, the house ease-out) while the map's own interface eases
     away under it (class vdm-dash-on on <html>, ui.css); the map keeps moving until the glass is fully in and only then
     pauses; the dashboard is told 'shown' DASH_SHOWN ms in, so its own entrance rides in on the glass. Closing, the map
     resumes first, the glass and the interface swap back (220 ms; vdm-dash-back holds the return's timing), then the
     frame is hidden and told 'hidden'. Reduced motion: a plain short fade of the glass only. Pictures: no time at all. */
  var DSH = { el: null, fr: null, open: false, pushed: false, ready: false, paused: false, told: false, tm: 0, tm2: 0 };
  var DASH_IN = 360, DASH_OUT = 220, DASH_SHOWN = 60;
  function dashMs(ms) { return SHOT || document.documentElement.classList.contains('vdm-shot') ? 0 : RM.matches ? Math.min(ms, 160) : ms; }
  function dashBuild() {
    if (DSH.el) return;
    var el = document.createElement('div'); el.className = 'vdm-dashlayer is-loading'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Project Dashboard');
    el.innerHTML = '<p class="vdm-dashlayer-wait">Opening the dashboard</p>';
    var fr = document.createElement('iframe'); fr.title = 'Project Dashboard'; fr.src = DASH + 'index.html?layer=1&v=1223143121';
    el.appendChild(fr); document.body.appendChild(el); DSH.el = el; DSH.fr = fr;
  }
  function dashOpen(fromHistory, noPause) {
    dashBuild(); if (DSH.open) return;
    DSH.open = true; hideCardNow(); toDash(false);
    clearTimeout(DSH.tm); clearTimeout(DSH.tm2);
    var h = document.documentElement; h.classList.remove('vdm-dash-back');
    if (DSH.el.hidden) { DSH.el.hidden = false; void DSH.el.offsetWidth; }
    DSH.el.classList.add('is-on'); h.classList.add('vdm-dash-on');
    if (root) root.inert = true;
    /* the map stops only once the glass is fully in, so the picture under it never freezes mid-move */
    var still = function () { if (DSH.open && !DSH.paused && window.VX && VX.pause) { mapHold('dash', true); DSH.paused = true; } };
    if (!noPause) { if (dashMs(DASH_IN)) DSH.tm = setTimeout(still, dashMs(DASH_IN) + 40); else still(); }
    if (!fromHistory) { try { history.pushState({ vdmDash: 1 }, '', location.pathname + location.search + '#dashboard'); DSH.pushed = true; } catch (e) { DSH.pushed = false; } }
    DSH.fr.focus();
    if (DSH.ready) { var w = dashMs(DASH_SHOWN); if (w) DSH.tm2 = setTimeout(dashShown, w); else dashShown(); }
  }
  function dashShown() { if (DSH.open && DSH.ready && !DSH.told) { DSH.told = true; tellDash('shown'); } }
  function dashClose(how) {
    if (!DSH.open) return;
    DSH.open = false; DSH.told = false;
    clearTimeout(DSH.tm); clearTimeout(DSH.tm2);
    /* the map comes alive first, so it is moving as the glass leaves */
    mapHold('dash', false); DSH.paused = false;
    if (S.ctx) S.ctx.requestFrame();
    var el = DSH.el, h = document.documentElement, ms = dashMs(DASH_OUT);
    h.classList.add('vdm-dash-back'); h.classList.remove('vdm-dash-on'); el.classList.remove('is-on');
    var done = function () { if (DSH.open) return; el.hidden = true; h.classList.remove('vdm-dash-back'); tellDash('hidden'); };
    if (ms) DSH.tm = setTimeout(done, ms + 80); else done();   // after the menu's return (40 ms late, 200 ms long) has ended
    if (root) root.inert = false;
    if (how === 'project' || how === 'jump') {
      /* off to a place on the map: the dashboard stays one step behind, so the browser's back button returns to it too */
      DSH.pushed = false; toDash(true);
      try { history.pushState({ vdmFromDash: 1 }, '', location.pathname + location.search); } catch (e) { /* the button on the map is still there */ }
    } else if (how !== 'pop') {
      if (DSH.pushed) { DSH.pushed = false; history.back(); }
      else if (location.hash === '#dashboard') history.replaceState(history.state, '', location.pathname + location.search);
    } else DSH.pushed = false;
    if (how !== 'project' && how !== 'jump') { var a = root && root.querySelector('.vdm-dash'); if (a && a.offsetParent) a.focus({ preventScroll: true }); }
  }
  function tellDash(type) { try { DSH.fr.contentWindow.postMessage({ vdmDash: type }, location.origin); } catch (e) { /* not loaded yet */ } }
  /* "Back to the dashboard" on the map: shown on the way out of the dashboard to a place or a project, gone once the
     dashboard is open again or Reset View is pressed. The dashboard's page is kept, so it comes back where it was left. */
  function toDash(on) {
    if (!todashEl || todashEl.hidden === !on) return;
    todashEl.hidden = !on; document.documentElement.classList.toggle('vdm-fromdash', on); placeKey(); S.obstN = -1;
  }
  function hideCardNow() { if (S.hover) setHover(null, null); }
  function dashInit() {
    var a = root.querySelector('.vdm-dash'); if (!a) return;
    a.addEventListener('pointerenter', dashBuild); a.addEventListener('focus', dashBuild);
    a.addEventListener('click', function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); dashOpen(false);
    });
    todashEl.addEventListener('click', function () { dashOpen(false); });
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || !DSH.fr || e.source !== DSH.fr.contentWindow || !e.data) return;
      var t = e.data.vdmDash, id = e.data.id != null ? String(e.data.id) : '';
      if (t === 'ready') {
        DSH.ready = true; DSH.el.classList.remove('is-loading');
        if (DSH.open) { DSH.told = false; dashShown(); }
        if (Q.get('dashclose') === '1') dashClose();
      } else if (t === 'close') dashClose();
      else if (t === 'open') { dashClose('project'); select(id); }
      else if (t === 'jump') { dashClose('jump'); if (S.sel) select(null, { focus: false }); jump(id); if (id === 'home') toDash(true); }
    });
    window.addEventListener('popstate', function () {
      if (location.hash === '#dashboard') { if (!DSH.open) dashOpen(true); }
      else if (DSH.open) dashClose('pop');
    });
    document.addEventListener('keydown', function (e) {
      if (!DSH.open || e.key !== 'Escape') return;
      e.preventDefault(); e.stopImmediatePropagation(); dashClose();
    }, true);
    if (location.hash === '#dashboard') dashOpen(true, true);
  }
  function hold() { return (window.VDM && VDM.hold) ? VDM.hold() : function () {}; }
  function later(rel) { if (S.ctx) S.ctx.requestFrame(); setTimeout(rel, 80); }

  /* ---------- the hidden door to dev mode, and the Approvals layer behind it (2026-12-21 night) ----------
     PLAIN WARNING: this HIDES the door, it does NOT LOCK it. Anyone who knows the five clicks, the key chord or the
     address (?dev=1, #approve) can turn dev mode on and open the approvals page. It is not security of any kind; whatever
     the approvals page lets a person do must be guarded by that page and the server behind it.
     The door: five quick clicks or taps on the logo (the menu's logo, or the logo in the phone's title bar) within 2 s, or
     Shift + Alt + D, turn dev mode on, and the same again turn it off; a short line ("Dev mode on" / "Dev mode off")
     fades after 2 s. No visible change to the logo. ?dev=1 turns it on and ?dev=0 off (both also set or clear the stored
     value). Dev mode is remembered in this browser (localStorage 'vdm-dev' = '1'), <html> carries the class vdm-dev while
     it is on, and each flip by the door or the address sends window event 'vdm-dev' with detail { on: true | false }
     (after the class and the stored value are set).
     In dev mode only, one more button, "Dev mode" (the owner, 2026-12-22; it said "Approvals"), sits beside Site controls, under Reset View and Project Dashboard (out of dev mode it does not exist in
     the page). It carries no number (the owner, 2026-12-22): the approvals page shows it.
     The button opens the approvals page (app/approve/index.html?layer=1) as a layer over the map, the dashboard layer's
     twin: built once on the first open and kept (hidden by visibility, never display: none), the same glass and timings,
     the map paused and the menu eased away through the same classes on <html> (vdm-dash-on, vdm-dash-back), #approve in
     the address while open, closed by Escape, the browser's back and the page's { vdmApprove: 'close' }. The page is told
     { vdmApprove: 'shown' } about 60 ms into each opening and { vdmApprove: 'hidden' } once it has closed. The two layers
     are never open together. #approve in the address opens it at load only when dev mode is on; otherwise it does nothing.
     A cmd or ctrl click opens the approvals page on its own, as an ordinary link. */
  /* THE PUBLIC SWITCH: a published copy of the site sets window.VDM_PUBLIC = true before any other script. Then dev mode
     does not exist: the clicks and the chord do nothing, the stored value is neither read nor written, <html> never gets
     vdm-dev, no Approvals button is made, #approve and ?dev= are ignored, nothing is ever asked of /api/, and no "Added"
     mark shows. Without the flag (this Mac) everything below works as built. */
  /* One exception (owner, 2026-12-22): a published copy made WITH the approvals page also sets window.VDM_APPROVE = true.
     The door then works there too; nothing is asked of /api/. */
  var PUBLIC = window.VDM_PUBLIC === true && window.VDM_APPROVE !== true;
  var DEV_KEY = 'vdm-dev', DEV = false, devTaps = [], devNoteEl = null, devNoteT = 0, apprA = null;
  var APPR = new URL('../../approve/', ASSETS).href;
  var APR = { el: null, fr: null, open: false, pushed: false, ready: false, paused: false, told: false, tm: 0, tm2: 0 };
  function devStored() { try { return localStorage.getItem(DEV_KEY) === '1'; } catch (e) { return false; } }
  function devStore(on) { try { if (on) localStorage.setItem(DEV_KEY, '1'); else localStorage.removeItem(DEV_KEY); } catch (e) { /* storage blocked: this visit only */ } }
  function devSet(on, how) {
    if (PUBLIC) return;
    on = !!on; var was = DEV; DEV = on;
    document.documentElement.classList.toggle('vdm-dev', on); devStore(on);
    if (on) apprButton(); else { if (APR.open) apprClose(); apprRemove(); }
    if (on !== was) addedPills();
    if (how === 'door') devNote(on ? 'Dev mode on' : 'Dev mode off');
    if (how) { try { window.dispatchEvent(new CustomEvent('vdm-dev', { detail: { on: on } })); } catch (e) { /* very old browser */ } }
  }
  /* the projects that were not on the partner's original list (owner, 2026-12-21 night: so he can approve what he wants
     on there): in dev mode they wear a quiet pill, "Added, awaiting approval", on their row or card and at the top of their
     panel, and a thin light ring round their dot (ui.css, html.vdm-dev .vdm-m.is-added). The rule, in this one place: an id
     of 90001 or higher. Out of dev mode no pill is in the page and no ring is drawn. */
  function isAdded(p) { if (PUBLIC) return false; var n = p ? Number(p.id) : NaN; return isFinite(n) && n >= 90001; }
  var ADDED_TEXT = 'Added, awaiting approval';
  function addedPill(p) { return (DEV && isAdded(p) && !p.approved ? '<span class="vdm-added">' + ADDED_TEXT + '</span>' : '') +
    (DEV && p && p.byYou ? '<span class="vdm-added sc-pill">' + (p.byYou === 'new' ? 'Added by you' : 'Changed by you') + '</span>' : ''); }   /* site controls: the second pill */
  /* the door flipped: put the pills in or take them out where the list and the panel already stand (no rebuild) */
  function addedPills() {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('.vdm-added'), function (el) { el.remove(); });
    if (!DEV) return;
    Array.prototype.forEach.call(catsEl.querySelectorAll('.vdm-item[data-id]'), function (b) {
      var p = S.byId[b.dataset.id]; if (!isAdded(p) || p.approved) return;
      (b.querySelector('.vdm-ri-text') || b).insertAdjacentHTML('beforeend', addedPill(p));
    });
    var sc = S.sel && !detailV.hidden && $('.vdm-scroll', detailV);
    if (sc && isAdded(S.sel) && !S.sel.approved) sc.insertAdjacentHTML('afterbegin', addedPill(S.sel));
  }
  function devNote(text) {
    if (!devNoteEl) { devNoteEl = document.createElement('div'); devNoteEl.className = 'vdm-devnote'; devNoteEl.setAttribute('role', 'status'); devNoteEl.setAttribute('aria-live', 'polite'); (root || document.body).appendChild(devNoteEl); }
    devNoteEl.textContent = text; clearTimeout(devNoteT);
    void devNoteEl.offsetWidth; devNoteEl.classList.add('is-on');
    devNoteT = setTimeout(function () { devNoteEl.classList.remove('is-on'); }, 2000);
  }
  function devTap() {
    var now = performance.now();
    devTaps = devTaps.filter(function (t) { return now - t < 2000; }); devTaps.push(now);
    if (devTaps.length >= 5) { devTaps = []; devSet(!DEV, 'door'); }
  }
  /* the button */
  function apprButton() {
    if (apprA || !root) return; var dash = root.querySelector('.vdm-dash'); if (!dash) return;
    var a = document.createElement('a'); a.className = 'vdm-appr'; a.href = APPR;
    a.innerHTML = '<span>Dev mode</span>';   // no number on it (owner, 2026-12-22): the approvals page shows it
    a.addEventListener('pointerenter', apprBuild); a.addEventListener('focus', apprBuild);
    a.addEventListener('click', function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); apprOpen(false);
    });
    dash.parentNode.insertBefore(a, dash.nextSibling); apprA = a;
  }
  function apprRemove() { if (apprA) { apprA.remove(); apprA = null; } }
  /* the layer */
  function apprBuild() {
    if (APR.el || !DEV) return;
    var el = document.createElement('div'); el.className = 'vdm-approvelayer is-loading'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Dev mode');
    el.innerHTML = '<p class="vdm-approvelayer-wait">Opening dev mode</p>';
    var fr = document.createElement('iframe'); fr.title = 'Dev mode'; fr.src = APPR + 'index.html?layer=1&v=1223143121';
    el.appendChild(fr); document.body.appendChild(el); APR.el = el; APR.fr = fr;
  }
  function apprOpen(fromHistory, noPause) {
    if (!DEV) return;
    apprBuild(); if (APR.open) return;
    /* never both layers: the dashboard gives way first, and its #dashboard entry becomes #approve */
    if (DSH.open) {
      var wasPushed = DSH.pushed; dashClose('pop');
      if (!fromHistory) { try { history.replaceState({ vdmApprove: 1 }, '', location.pathname + location.search + '#approve'); APR.pushed = wasPushed; fromHistory = true; } catch (e) { /* stays as it was */ } }
    }
    APR.open = true; hideCardNow();
    clearTimeout(APR.tm); clearTimeout(APR.tm2);
    var h = document.documentElement; h.classList.remove('vdm-dash-back');
    if (APR.el.hidden) { APR.el.hidden = false; void APR.el.offsetWidth; }
    APR.el.classList.add('is-on'); h.classList.add('vdm-dash-on');
    if (root) root.inert = true;
    var still = function () { if (APR.open && !APR.paused && window.VX && VX.pause) { mapHold('appr', true); APR.paused = true; } };
    if (!noPause) { if (dashMs(DASH_IN)) APR.tm = setTimeout(still, dashMs(DASH_IN) + 40); else still(); }
    if (!fromHistory) { try { history.pushState({ vdmApprove: 1 }, '', location.pathname + location.search + '#approve'); APR.pushed = true; } catch (e) { APR.pushed = false; } }
    APR.fr.focus();
    if (APR.ready) { var w = dashMs(DASH_SHOWN); if (w) APR.tm2 = setTimeout(apprShown, w); else apprShown(); }
  }
  function apprShown() { if (APR.open && APR.ready && !APR.told) { APR.told = true; tellAppr('shown'); } }
  /* back from dev mode: what was approved, declined or changed there goes on the map at once, without a new page */
  function relist() {
    if (!D.refresh || !S.built) return;
    D.refresh().then(function (d) {
      if (!d) return;
      S.data = d; S.list = d.projects; S.byId = d.byId;
      if (S.sel) { var again = S.byId[S.sel.id]; if (again) { S.sel = again; renderDetail(again); } else select(null, { back: false, focus: false }); }
      $('.vdm-total-v', root).textContent = d.total.text;
      S.marks = {}; S.clEls = []; renderCats(); buildMarks(); S.ver++; wakeMap();
      if (S.ctx) { S.ctx.emit('filter', S.list.filter(shown).map(function (p) { return p.id; })); S.ctx.requestFrame(); }
    }).catch(function () { /* the list stays as it was */ });
  }
  function apprClose(how) {
    if (!APR.open) return;
    relist();
    APR.open = false; APR.told = false;
    clearTimeout(APR.tm); clearTimeout(APR.tm2);
    var other = DSH.open;   // the dashboard is taking over (the browser's forward to #dashboard): leave the map and menu to it
    if (other && APR.paused) { mapHold('dash', true); DSH.paused = true; }   // it stays stopped under the dashboard
    mapHold('appr', false); if (!other && S.ctx) S.ctx.requestFrame();
    APR.paused = false;
    var el = APR.el, h = document.documentElement, ms = dashMs(DASH_OUT);
    if (!other) { h.classList.add('vdm-dash-back'); h.classList.remove('vdm-dash-on'); }
    el.classList.remove('is-on');
    var done = function () { if (APR.open) return; el.hidden = true; if (!DSH.open) h.classList.remove('vdm-dash-back'); tellAppr('hidden'); };
    if (ms) APR.tm = setTimeout(done, ms + 80); else done();
    if (root && !other) root.inert = false;
    if (how !== 'pop') {
      if (APR.pushed) { APR.pushed = false; history.back(); }
      else if (location.hash === '#approve') history.replaceState(history.state, '', location.pathname + location.search);
    } else APR.pushed = false;
    if (!other && apprA && apprA.offsetParent) apprA.focus({ preventScroll: true });
  }
  function tellAppr(type) { try { APR.fr.contentWindow.postMessage({ vdmApprove: type }, location.origin); } catch (e) { /* not loaded yet */ } }
  function devInit() {
    if (PUBLIC) return;   // a published copy: no door, no listeners, no stored value, no #approve, no request
    var want = Q.get('dev');
    if (want === '1') devSet(true, 'address'); else if (want === '0') devSet(false, 'address'); else if (devStored()) devSet(true);
    if (root) Array.prototype.forEach.call(root.querySelectorAll('.vdm-brand img, .vdm-mbrand img'), function (img) {
      img.addEventListener('click', devTap);
      img.addEventListener('mousedown', function (e) { if (e.detail > 1) e.preventDefault(); });   // quick clicks select no text beside the logo
    });
    document.addEventListener('keydown', function (e) {
      if (e.code !== 'KeyD' || !e.shiftKey || !e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      e.preventDefault(); devSet(!DEV, 'door');
    });
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || !APR.fr || e.source !== APR.fr.contentWindow || !e.data) return;
      var t = e.data.vdmApprove;
      if (t === 'ready') { APR.ready = true; APR.el.classList.remove('is-loading'); if (APR.open) { APR.told = false; apprShown(); } }
      else if (t === 'close') apprClose();
    });
    window.addEventListener('popstate', function () {
      if (location.hash === '#approve') { if (!APR.open && DEV) apprOpen(true); }
      else if (APR.open) apprClose('pop');
    });
    document.addEventListener('keydown', function (e) {
      if (!APR.open || e.key !== 'Escape') return;
      e.preventDefault(); e.stopImmediatePropagation(); apprClose();
    }, true);
    if (location.hash === '#approve' && DEV) apprOpen(true, true);
  }
  build();
  dashInit();
  devInit();
  var relData = hold(), relFonts = hold();
  Promise.all([D.load(), loadViews()]).then(function (a) { var d = a[0]; S.data = d; S.list = d.projects; S.byId = d.byId; start(); later(relData); }).catch(function (e) { relData(); console.error('VDM ui: ' + (e && e.message || e)); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { later(relFonts); }); else relFonts();

  VDM.use({
    id: 'ui',
    init: function (ctx) {
      S.ctx = ctx;
      ctx.on('pick', function (id) { if (id != null && S.byId[String(id)]) select(String(id)); });
      /* the Home key (and 0) go to the same opening view as Reset View; the engine sets its own handler just before 'ready' */
      ctx.on('ready', function () { if (window.VX) VX.onHome = goHome; });
      ctx.on('devmodel-ready', standIn); if (window.VDMSite && VDMSite.on) VDMSite.on(standIn);
      try { ctx.map.on('movestart', function (e) { if (e && e.originalEvent && S.flyAt) S.flyAt.hand = true; }); } catch (e) { /* no such event: the distance rule still applies */ }
      if (phone()) { setSheet('peek');   // the map credit starts folded on a phone (it opens with its own button)
        Array.prototype.forEach.call(document.querySelectorAll('.maplibregl-compact-show'), function (el) { el.classList.remove('maplibregl-compact-show'); }); }
      if (!/[#&]v=/.test(location.hash) && !Q.get('sel')) { var h = homeView() /* site controls */; ctx.map.jumpTo(Object.assign({}, h, { padding: homePadding() })); }
      start();
    },
    frame: function (ctx) {
      S.camReady = true; S.frameN++;
      var b = ctx.view.bearing; if (needle && S.bearing !== b) { S.bearing = b; needle.style.transform = 'rotate(' + (-b) + 'deg)'; }
      var off = Math.abs(((b % 360) + 540) % 360 - 180), tn = off >= 1 && !introOn();   // under one degree reads as north
      if (northEl && tn !== !!S.turned) { S.turned = tn; northEl.classList.toggle('is-on', tn); S.obstN = -1; }
      layout(ctx);
    }
  });
})();
