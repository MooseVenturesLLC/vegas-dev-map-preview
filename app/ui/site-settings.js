/* Site controls, the small part: what a person in dev mode changed ON THIS DEVICE, kept in this browser and handed to the
 * others. Loads before the opening, the interface and the data (site/index.html), and on the dashboard page.
 *
 * Nothing here is sent anywhere, and nothing shows unless dev mode is on: with dev mode off, on a published copy without
 * the approvals page, while "See the original" is on, or with nothing changed, every answer below is the site's own.
 * The panel itself is ui/controls.js, asked for only once dev mode is on.
 *
 *   localStorage 'vdm-site-1' = { v: 1,
 *     set:  { 'look.streets': false, ... }                          one entry for each control moved off its own value
 *     proj: { '<id>': { hide, name, category, status, cost, completion, location, description, lng, lat } }
 *     add:  [ { id: 'N1', name, ... } ] }                           projects added here
 *
 *   VDMSite.get(key)            the changed value, or undefined (the site's own)
 *   VDMSite.home()              the chosen starting view or null
 *   VDMSite.order()             the chosen order of the three groups or null
 *   VDMSite.projects(list, D)   the list with the changes in it (D = VDMData); also renames and recolours the groups
 *   VDMSite.ui, VDMSite.cars    live values the interface and the road shaders read */
(function () {
  'use strict';
  var KEY = 'vdm-site-1', ORIG = 'vdm-site-original';
  var GROUPS = ['nonTourism', 'tourism', 'transportation'], FIELDS = ['name', 'category', 'status', 'cost', 'completion', 'location', 'description', 'lng', 'lat'];

  /* the dashboard as a layer over the map: one set of settings, the map page's (right also when storage is blocked) */
  var up = null;
  try { if (window.parent !== window && window.parent.VDMSite) up = window.parent.VDMSite; } catch (e) { up = null; }
  if (up) { window.VDMSite = up; up.dashboard(document); return; }

  /* the same rule as the hidden door in ui.js: a published copy has no dev mode unless it carries the approvals page */
  var PUBLIC = window.VDM_PUBLIC === true && window.VDM_APPROVE !== true;
  var MAP = !!document.getElementById('gl');
  var HERE = (document.currentScript && document.currentScript.src) || location.href;
  var DEV = false, orig = false, D = blank(), listeners = [];

  function blank() { return { v: 1, set: {}, proj: {}, add: [] }; }
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function clean(d) {
    var o = blank(); if (!isObj(d) || d.v !== 1) return o;
    if (isObj(d.set)) o.set = d.set;
    if (isObj(d.proj)) for (var k in d.proj) if (isObj(d.proj[k]) && Object.keys(d.proj[k]).length) o.proj[k] = d.proj[k];
    if (Array.isArray(d.add)) o.add = d.add.filter(function (p) { return isObj(p) && p.id && isFinite(p.lng) && isFinite(p.lat); });
    return o;
  }
  function read() { try { return clean(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { return blank(); } }
  function empty() { return !Object.keys(D.set).length && !Object.keys(D.proj).length && !D.add.length; }
  function save() { try { if (empty()) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* storage blocked or full: kept for this visit */ } }

  if (!PUBLIC) {
    var m = /[?&]dev=([01])(?:&|$)/.exec(location.search);
    try { DEV = m ? m[1] === '1' : localStorage.getItem('vdm-dev') === '1'; } catch (e) { DEV = !!m && m[1] === '1'; }
    try { orig = sessionStorage.getItem(ORIG) === '1'; } catch (e) { orig = false; }
    D = read();
  }

  function active() { return DEV && !orig; }
  function get(k) { return active() && Object.prototype.hasOwnProperty.call(D.set, k) ? D.set[k] : undefined; }
  function home() { var v = get('open.view'); return isObj(v) && Array.isArray(v.center) && isFinite(v.zoom) ? { center: v.center.slice(), zoom: v.zoom, pitch: v.pitch || 0, bearing: v.bearing || 0 } : null; }
  function order() { var o = get('menu.order'); return Array.isArray(o) && o.length === 3 && GROUPS.every(function (g) { return o.indexOf(g) >= 0; }) ? o.slice() : null; }

  /* ---------- colours that keep the words on them readable ---------- */
  function rgb(h) { var n = parseInt(String(h).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hex(c) { return '#' + c.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function lum(c) { var l = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  var WHITE = [255, 255, 255], INK = [11, 15, 20], GLASS = [70, 66, 66];   // GLASS: the menu's glass over a bright piece of map
  /* the colour itself, or a darker shade of it on which the white icon and the white words in the panel's head still read */
  function safeColor(h) {
    if (!/^#[0-9a-f]{6}$/i.test(h)) return null;
    var c = rgb(h), n = 0; while (n++ < 60 && (contrast(WHITE, c) < 3 || contrast(WHITE, mix(GLASS, c, 0.62)) < 4.5)) c = mix(c, [0, 0, 0], 0.04);
    return hex(c);
  }
  function tint(h) { var c = rgb(h), n = 0; while (n++ < 60 && contrast(c, INK) < 7) c = mix(c, WHITE, 0.05); return hex(c); }
  function css() {
    var out = '';
    GROUPS.forEach(function (g) {
      var c = get('menu.col.' + g); if (!c || !/^#[0-9a-f]{6}$/i.test(c)) return;
      var ink = contrast(WHITE, rgb(c)) >= 4.5 ? '#fff' : contrast(INK, rgb(c)) >= contrast(WHITE, rgb(c)) ? '#0b0f14' : '#fff';
      out += 'html:root{--c-' + g + ':' + c + ';--t-' + g + ':' + tint(c) + '}' +
        'html:root .vc-share-k-' + g + '{--on-seg:' + ink + '}html:root .vc-money .k-' + g + '{--cat-ink:' + ink + '}' +
        'html:root .vdm-cat[data-cat="' + g + '"] .vdm-check input:checked + .vdm-box svg{stroke:' + ink + '}';
    });
    if (GROUPS.some(function (g) { return get('menu.name.' + g); })) out += '.hc .hc-n{display:block;padding:2px 0 2px 2px;overflow:hidden;text-overflow:ellipsis}.hc .hc-n .dot{display:inline-block;margin-right:6px}html:root .vdm-cat-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
    return out;
  }
  function paint(doc) {
    var t = css(), el = doc.getElementById('vdm-site-css');
    if (!t) { if (el) el.remove(); return; }
    if (!el) { el = doc.createElement('style'); el.id = 'vdm-site-css'; doc.head.appendChild(el); }
    if (el.textContent !== t) el.textContent = t;
  }

  /* ---------- the project list ---------- */
  function groups(H) {
    if (!H.site0) { H.site0 = {}; GROUPS.forEach(function (g) { H.site0[g] = { label: H.CATEGORIES[g].label, color: H.CATEGORIES[g].color, order: H.CATEGORIES[g].order }; }); }
    var o = order() || GROUPS;
    GROUPS.forEach(function (g) { var C = H.CATEGORIES[g], z = H.site0[g];
      C.label = get('menu.name.' + g) || z.label; C.color = get('menu.col.' + g) || z.color; C.order = o.indexOf(g) + 1; });
  }
  function shape(p, e, H) {
    FIELDS.forEach(function (f) { if (Object.prototype.hasOwnProperty.call(e, f) && e[f] !== undefined) p[f] = e[f]; });
    if (!H.CATEGORIES[p.category]) p.category = 'nonTourism';
    if (!H.STATUSES[p.status]) p.status = 'planned';
    p.statusLabel = H.STATUSES[p.status].label;
    if ('cost' in e) p.costText = p.cost === null || p.cost === undefined ? 'Not disclosed' : H.money(p.cost);
    if ('lng' in e || 'lat' in e) p.moved = true;
    return p;
  }
  function projects(list, H) {
    groups(H);
    var on = active() && (Object.keys(D.proj).length || D.add.length), out = [];
    list.forEach(function (p) {
      var e = on ? D.proj[p.id] : null, label = H.CATEGORIES[p.category] ? H.CATEGORIES[p.category].label : p.categoryLabel;
      if (e && e.hide) return;
      if (!e && label === p.categoryLabel) { out.push(p); return; }
      var q = Object.assign({}, p);
      if (e && FIELDS.some(function (f) { return f in e; })) { shape(q, e, H); q.byYou = 'changed'; }
      if (H.CATEGORIES[q.category]) q.categoryLabel = H.CATEGORIES[q.category].label;
      out.push(q);
    });
    if (on) D.add.forEach(function (e) {
      if (e.hide) return;
      var q = shape({ id: String(e.id), name: '', category: '', status: '', cost: null, costText: '', completion: '', description: '', photoCredit: '', location: '', photos: [], lng: e.lng, lat: e.lat }, e, H);
      if (!q.name) q.name = 'New project';
      q.categoryLabel = H.CATEGORIES[q.category].label; q.byYou = 'new'; out.push(q);
    });
    return out;
  }

  /* ---------- the dashboard page: its sections, its title and the groups' colours, set before it draws ---------- */
  var SECS = ['overview', 'time', 'where', 'what', 'when', 'money', 'all'];
  function secOrder() { var o = get('dash.order'); return Array.isArray(o) && o.length === SECS.length && SECS.every(function (s) { return o.indexOf(s) >= 0; }) ? o : SECS; }
  function dashboard(doc) {
    paint(doc);
    var o = secOrder(), row = doc.getElementById('toc-in'); if (!row) return;
    var moved = o !== SECS, foot = doc.getElementById('foot'), title = get('menu.title');
    o.forEach(function (id) {
      var el = doc.getElementById(id), sec = el && (el.closest('.sec') || el), a = row.querySelector('a[href="#' + id + '"]'), off = get('dash.off.' + id) === true;
      if (sec && moved && foot) foot.parentNode.insertBefore(sec, foot);
      if (a && moved) row.appendChild(a);
      if (sec && off) sec.style.display = 'none';
      if (a && off) a.remove();
    });
    if (title) { var t = doc.querySelector('.hb-t'), b = doc.querySelector('.hb'); if (t) t.textContent = title; if (b) b.setAttribute('aria-label', 'Applied Analysis, ' + title + ', back to the map'); doc.title = 'Project Dashboard | ' + title; }
  }

  /* ---------- changing things (the panel only) ---------- */
  function changed(what) { save(); tell(what); }
  function tell(what) { listeners.forEach(function (f) { try { f(what); } catch (e) { console.error('site controls: ' + (e && e.stack || e)); } }); }
  function original(on) {
    orig = !!on; try { if (orig) sessionStorage.setItem(ORIG, '1'); else sessionStorage.removeItem(ORIG); } catch (e) { /* this page only */ }
    tell('all');
  }
  var CTL = null;
  function panelFile() {   // the panel's own file, asked for once, only in dev mode, only on the map page
    if (!MAP || CTL) return;
    CTL = document.createElement('script'); CTL.src = new URL('controls.js?v=1223173632', HERE).href; document.head.appendChild(CTL);
  }

  window.VDMSite = {
    ui: {}, cars: { value: 1 },
    get: get, home: home, order: order, projects: projects, dashboard: dashboard, paint: paint, safeColor: safeColor,
    SECS: SECS, GROUPS: GROUPS, FIELDS: FIELDS, secOrder: secOrder,
    active: active, dev: function () { return DEV; }, isOriginal: function () { return orig; }, original: original,
    data: function () { return D; }, isEmpty: empty,
    set: function (k, v) { if (v === undefined) delete D.set[k]; else D.set[k] = v; changed(k); },
    changed: changed, on: function (f) { listeners.push(f); },
    clear: function () { D = blank(); changed('all'); }
  };
  if (PUBLIC) return;
  if (!MAP) { dashboard(document); return; }

  if (DEV) panelFile();
  window.addEventListener('vdm-dev', function (e) {   // the hidden door (ui.js): off, and the site is its own again at once
    var on = !!(e && e.detail && e.detail.on); if (on === DEV && (!on || CTL)) return;
    DEV = on; if (on) panelFile(); tell('dev');
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { D = read(); tell('all'); } });   // changed in another tab
})();
