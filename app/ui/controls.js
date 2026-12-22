/* Site controls: the dev side's panel for changing the site and seeing it change, over the live map. Asked for by
 * ui/site-settings.js only while dev mode is on; that file keeps the changes, this one shows the controls and puts the
 * changes on the page. Every change stays in this browser. The page itself sends nothing: "Send my changes" opens the
 * device's own share sheet or mail, or copies the text.
 *
 * start() adds the button under Approvals and applies what was changed before; stop() (dev mode off) takes both away
 * again, so the page is as it was. Text a person types is only ever put on the page as text (textContent, value, esc). */
(function () {
  'use strict';
  var VS = window.VDMSite; if (!VS || window.VDMControls) return;
  var HERE = (document.currentScript && document.currentScript.src) || location.href;
  var UI = null, S = null, H = null, ctx = null;             // the interface's own workings (VDMUI.site), its state, VDMData, the engine
  var root = document.documentElement, on = false, open = false;
  var btn = null, panel = null, body = null, foot = null, link = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var P = {
    x: 'M6.5 6.5l11 11M17.5 6.5l-11 11', down: 'M6 9.5l6 6 6-6', up: 'M6 14.5l6-6 6 6', back: 'M19 12H5.5M11 6l-6 6 6 6', right: 'M9.5 6l6 6-6 6', check: 'M5 12.5l4.5 4.5L19 7.5',
    plus: 'M12 5.5v13M5.5 12h13', search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.4 15.4 20 20', tune: 'M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9M15 5.2v4.6M9 14.2v4.6'
  };
  function ic(n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + P[n] + '"/></svg>'; }

  /* ================================================== every setting: its plain name and the site's own value */
  var ORDER0 = ['nonTourism', 'tourism', 'transportation'], REG = {}, KEYS = [];
  function onoff(v) { return v ? 'on' : 'off'; }
  function shown01(v) { return v ? 'shown' : 'hidden'; }
  function pc(v) { return Math.round(v * 100) + '%'; }
  function quote(v) { return v ? '"' + v + '"' : 'nothing'; }
  function reg(k, what, def, fmt) { REG[k] = { what: what, def: def, fmt: fmt || onoff }; KEYS.push(k); }
  var NAMES = { close: 'close up', always: 'always', never: 'never' }, LEVELS = { auto: 'automatic', full: 'full', balanced: 'balanced', light: 'light' };
  var SECN = { overview: 'Overview', time: 'Over time', where: 'Where', what: 'What', when: 'When', money: 'Money', all: 'All projects' };
  var BTNS = [['home', 'Reset View'], ['dash', 'Project Dashboard'], ['strip', 'The Strip'], ['boulder', 'Boulder City'], ['mesquite', 'Mesquite'], ['laughlin', 'Laughlin']];
  function registry() {
    reg('look.streets', 'Street names', true); reg('look.streetK', 'Street name size', 1, pc);
    reg('look.places', 'Place names', true); reg('look.placeK', 'Place name size', 1, pc);
    reg('look.shields', 'Freeway shields', true); reg('look.shieldK', 'Freeway shield size', 1, pc);
    reg('look.dots', 'Project dots', true); reg('look.dotK', 'Project dot size', 1, pc);
    reg('look.names', 'Project names beside the dots', 'close', function (v) { return NAMES[v] || v; });
    reg('look.card', 'Name card when the pointer is on a dot', true);
    reg('look.models', '3D models of the projects', true); reg('look.marks', 'Landmarks', true); reg('look.trees', 'Trees and plants', true); reg('look.cars', 'Moving car lights', true);
    reg('look.bright', 'Brightness', 1, pc); reg('look.level', 'Detail', 'auto', function (v) { return LEVELS[v] || v; });
    reg('open.on', 'Opening', true); reg('open.view', 'Where the map starts', null, function (v) { return v ? 'at ' + v.center[1].toFixed(4) + ', ' + v.center[0].toFixed(4) + ', zoom ' + v.zoom.toFixed(1) : 'the whole valley'; });
    reg('menu.title', 'Title', UI.TITLE, quote);
    reg('menu.total', 'Total cost box', true, shown01); reg('menu.cap', 'Line under the total', CAP0, quote); reg('menu.note', 'Small note under the total', NOTE0, quote);
    BTNS.forEach(function (b) { reg('menu.off.' + b[0], b[1] + ' button', false, function (v) { return shown01(!v); }); });
    reg('menu.order', 'Order of the groups', ORDER0, function (v) { return v.map(function (g) { return gname(g); }).join(', '); });
    ORDER0.forEach(function (g) { reg('menu.name.' + g, own(g).label + ' group name', own(g).label, quote); reg('menu.col.' + g, own(g).label + ' group colour', own(g).color, String); });
    reg('dash.order', 'Order of the dashboard sections', VS.SECS, function (v) { return v.map(function (s) { return SECN[s]; }).join(', '); });
    VS.SECS.forEach(function (s) { reg('dash.off.' + s, 'Dashboard section ' + SECN[s], false, function (v) { return shown01(!v); }); });
  }
  var CAP0 = '', NOTE0 = '', BRAND0 = '', DOC0 = '';
  function own(g) { var z = H.site0 && H.site0[g]; return z || H.CATEGORIES[g]; }
  function set0() { return VS.data().set; }
  /* the panel shows what a person chose even while "See the original" is on */
  function val(k) { var s = set0(); return Object.prototype.hasOwnProperty.call(s, k) ? s[k] : REG[k].def; }
  function same(a, b) { return a === b || JSON.stringify(a) === JSON.stringify(b); }
  function put(k, v) { if (VS.isOriginal()) VS.original(false); VS.set(k, same(v, REG[k].def) ? undefined : v); }
  function gname(g) { return set0()['menu.name.' + g] || own(g).label; }
  function gcol(g) { return set0()['menu.col.' + g] || own(g).color; }

  /* ================================================== projects: the record as read, the changes on top */
  function baseOf(id) { return H.base().filter(function (p) { return p.id === id; })[0] || null; }
  function addOf(id) { return VS.data().add.filter(function (p) { return String(p.id) === id; })[0] || null; }
  function rec(id) {   // the project as it is now in the panel: { b: as read or null, e: the changes, v(field) }
    var b = baseOf(id), a = b ? null : addOf(id), e = a || VS.data().proj[id] || {}; if (!b && !a) return null;
    return { id: id, b: b, add: a, e: e, hidden: !!e.hide, v: function (f) { return e[f] !== undefined ? e[f] : b ? b[f] : (f === 'cost' ? undefined : ''); } };
  }
  function touched(r) { return !!r.add || VS.FIELDS.some(function (f) { return f in r.e; }); }
  function editable(id) {   // the object the changes go into, made when first needed
    var a = addOf(id); if (a) return a; var pr = VS.data().proj; return pr[id] || (pr[id] = {});
  }
  function edit(id, f, v) {
    if (VS.isOriginal()) VS.original(false);
    var b = baseOf(id), e = editable(id);
    if (v === undefined || (b && same(v, b[f]))) delete e[f]; else e[f] = v;
    if (b && !Object.keys(e).length) delete VS.data().proj[id];
    VS.changed('proj');
  }
  function place(id, lng, lat) {
    if (VS.isOriginal()) VS.original(false);
    var e = editable(id); e.lng = +lng.toFixed(6); e.lat = +lat.toFixed(6); VS.changed('proj');
  }
  function costWords(v) { return v === null || v === undefined ? 'not disclosed' : '$' + Math.round(v).toLocaleString('en-US'); }
  /* "45 million", "$1.5B", "$227,000,000" -> a number; empty or "not disclosed" -> null; anything else -> undefined */
  function readCost(t) {
    t = String(t).trim().toLowerCase(); if (!t || /^(dnd|not disclosed|none|unknown|tbd)$/.test(t)) return null;
    var m = /^\$?\s*(\d[\d,]*(?:\.\d+)?|\.\d+)\s*(k|thousand|m|mm|mil|million|b|bn|billion)?\s*(?:dollars)?$/.exec(t); if (!m) return undefined;
    var n = parseFloat(m[1].replace(/,/g, '')), u = m[2] || ''; if (!isFinite(n)) return undefined;
    return Math.round(n * (/^b/.test(u) ? 1e9 : /^m/.test(u) ? 1e6 : /^(k|t)/.test(u) ? 1e3 : 1));
  }

  /* ---------- what was changed, one readable line each ---------- */
  var FWORD = { name: 'name', category: 'group', status: 'status', cost: 'cost', completion: 'estimated completion', location: 'place', description: 'description' };
  function fval(f, v) { return f === 'category' ? gname(v) : f === 'status' ? (H.STATUSES[v] ? H.STATUSES[v].label : v) : f === 'cost' ? costWords(v) : v ? '"' + String(v).replace(/\s+/g, ' ') + '"' : 'nothing'; }
  function at(lng, lat) { return Number(lat).toFixed(5) + ', ' + Number(lng).toFixed(5); }
  function lines() {
    var out = [], D = VS.data();
    KEYS.forEach(function (k) { if (Object.prototype.hasOwnProperty.call(D.set, k)) out.push({ k: k, t: REG[k].what + ': was ' + REG[k].fmt(REG[k].def) + ', now ' + REG[k].fmt(D.set[k]) }); });
    Object.keys(D.proj).forEach(function (id) {
      var r = rec(id); if (!r || !r.b) return; var who = r.b.name + ' (number ' + id + ')', e = r.e;
      if (e.hide) out.push({ k: 'proj', t: who + ': was shown, now hidden' });
      Object.keys(FWORD).forEach(function (f) { if (f in e) out.push({ k: 'proj', t: who + ', ' + FWORD[f] + ': was ' + fval(f, r.b[f]) + ', now ' + fval(f, e[f]) }); });
      if ('lng' in e) out.push({ k: 'proj', t: who + ', dot: was at ' + at(r.b.lng, r.b.lat) + ', now at ' + at(e.lng, e.lat) });
    });
    D.add.forEach(function (e) {
      var bits = Object.keys(FWORD).filter(function (f) { return f !== 'name' && e[f] !== undefined && e[f] !== ''; }).map(function (f) { return FWORD[f] + ' ' + fval(f, e[f]); });
      out.push({ k: 'proj', t: 'New project "' + (e.name || 'New project') + '" (number ' + e.id + '): was not on the map, now at ' + at(e.lng, e.lat) + (bits.length ? ', ' + bits.join(', ') : '') + (e.hide ? ', hidden' : '') });
    });
    return out;
  }
  function countIn(sec) { return lines().filter(function (l) { return l.k === sec || l.k.indexOf(sec + '.') === 0; }).length; }
  function message() { var l = lines(); return 'My changes to the Southern Nevada map (' + l.length + ')\n\n' + l.map(function (x, i) { return (i + 1) + '. ' + x.t; }).join('\n'); }

  /* ================================================== putting the changes on the page */
  var last = {}, HIDE = null, wasLevel = null;
  function flag(k) { var v = VS.get(k); return v === undefined ? REG[k].def : v; }
  function applyLook() {
    var ui = VS.ui, L = window.VDM && VDM.labels;
    var lk = {}; if (flag('look.streets') === false) lk.streets = false; if (flag('look.places') === false) lk.places = false; if (flag('look.shields') === false) lk.shields = false;
    ['streetK', 'placeK', 'shieldK'].forEach(function (k) { var v = flag('look.' + k); if (v !== 1) lk[k] = v; });
    var ls = JSON.stringify(lk); if (L && L.look && ls !== (last.labels || '{}')) { last.labels = ls; L.look(lk); }
    var dk = flag('look.dotK'), nm = flag('look.names');
    var us = [flag('look.dots'), dk, nm, flag('look.card')].join();
    ui.dots = flag('look.dots') ? undefined : false; ui.dotK = dk === 1 ? undefined : dk; ui.names = nm === 'close' ? undefined : nm; ui.card = flag('look.card') ? undefined : false;
    root.classList.toggle('sc-dots', dk !== 1); if (dk !== 1) root.style.setProperty('--sc-dot', dk); else root.style.removeProperty('--sc-dot');
    if (us !== (last.ui || 'true,1,close,true')) { last.ui = us; if (ctx) { S.ver++; UI.relayout(); if (L) L.redraw(); } }
    var br = flag('look.bright'), cv = document.getElementById('gl'); if (cv) cv.style.filter = br === 1 ? '' : 'brightness(' + br + ')';
    var lv = flag('look.level');
    if (window.VDM && VDM.setLevel && lv !== (wasLevel || 'auto')) {
      if (lv === 'auto') { VDM.levelHeld = false; VDM.setLevel(window.VX && VX.TIER0 || 'full'); } else { VDM.levelHeld = true; VDM.setLevel(lv); }
      wasLevel = lv;
    }
    VS.cars.value = flag('look.cars') ? 1 : 0;
    hideNow();
    if (ctx) ctx.requestFrame();
  }
  /* things in the 3D scene that are only switched off: looked at after the other parts have had their say each frame, and
     only while something is off. What was switched off is put back once; its own part then decides again. */
  var mod = { id: 'site-controls', frame: function () { if (HIDE) sweep(HIDE); } }, veg = null, vegN = 0;
  function vis(o, hide) { if (!o) return; if (hide) { if (o.visible) { o.visible = false; o._scOff = true; } } else if (o._scOff) { o._scOff = false; o.visible = true; } }
  function sweep(h) {
    var DM = VDM.devmodels, LM = VDM.landmarks, X = window.VX && VX.strip, sc = ctx.scene, k;
    if (DM && DM.items) for (k in DM.items) { var n = DM.items[k].node; if (n && n.parent) vis(n.parent, h.models || !!(h.ids && h.ids[k])); }
    if (LM && LM.items) for (k = 0; k < LM.items.length; k++) { var q = LM.items[k].node; if (q && q.parent) vis(q.parent, h.marks); }
    if (X && X.heroes) X.heroes.forEach(function (o) { vis(o.obj && o.obj.group, h.marks); });
    if (sc && !(veg && veg.nat && veg.bodies && veg.a.length) && !(vegN++ % 30)) {   // some of these are made after the map is up: looked for until all are there
      var land = sc.getObjectByName('landscape'); veg = { a: land ? land.children.filter(function (o) { return /^veg-/.test(o.name); }) : [], nat: sc.getObjectByName('nature'), bodies: sc.getObjectByName('traffic-bodies') }; }
    if (veg) { veg.a.forEach(function (o) { vis(o, h.trees); });
      if (veg.nat) veg.nat.children.forEach(function (o) { if (/tree-crowns|veg-casters|context-nature-|plants:/.test(o.name)) vis(o, h.trees); });
      vis(veg.bodies, h.cars); }
    if (X) vis(X.traffic, h.cars);
  }
  function hideNow() {
    if (!ctx || !ctx.scene) return;
    var ids = null, D = VS.data(); if (VS.active()) for (var id in D.proj) if (D.proj[id].hide) (ids = ids || {})[id] = 1;
    var h = { models: !flag('look.models'), marks: !flag('look.marks'), trees: !flag('look.trees'), cars: !flag('look.cars'), ids: ids };
    var any = h.models || h.marks || h.trees || h.cars || ids, key = any ? JSON.stringify(h) : ''; if (key === (last.hide || '')) return; last.hide = key;
    sweep(h); HIDE = any ? h : null;
    if (any && VDM.modules.indexOf(mod) < 0) VDM.use(mod);
    if (!any) { var i = VDM.modules.indexOf(mod); if (i >= 0) VDM.modules.splice(i, 1); }
    if (ctx.sunDirty) ctx.sunDirty(); ctx.requestFrame();
  }
  function off(el, hide) { if (el) el.classList.toggle('sc-off', !!hide); }
  function applyMenu() {
    var r = document.getElementById('vdm-ui'), t = VS.get('menu.title'), key = JSON.stringify([t, KEYS.filter(function (k) { return /^menu\.(total|cap|note|off)/.test(k); }).map(flag)]);
    if (key === last.menu) return; if (last.menu === undefined && VS.get('menu.title') === undefined && !countIn('menu')) { last.menu = key; return; } last.menu = key;
    $('.vdm-brand h1', r).textContent = t || UI.TITLE; document.title = t || DOC0;
    var mb = $('.vdm-mbrand span', r); if (t) mb.textContent = t; else mb.innerHTML = BRAND0;
    var cap = flag('menu.cap'), note = flag('menu.note');
    $('.vdm-total-l', r).textContent = cap; off($('.vdm-total-l', r), !cap); $('.vdm-total-n', r).textContent = note; off($('.vdm-total-n', r), !note);
    off($('.vdm-total', r), !flag('menu.total'));
    var nH = flag('menu.off.home');
    off($('.vdm-actions [data-jump="home"]', r), nH); $('.vdm-actions', r).classList.toggle('sc-none', nH);
    off($('.vdm-dash', r), flag('menu.off.dash'));
    var left = 0; ['strip', 'boulder', 'mesquite', 'laughlin'].forEach(function (j) { var o = flag('menu.off.' + j); if (!o) left++; all('[data-jump="' + j + '"]', r).forEach(function (b) { off(b, o); }); });
    var jm = $('.vdm-jumps-m', r); off(jm, !left); jm.style.gridTemplateColumns = left && left < 4 ? 'repeat(' + left + ', 1fr)' : ''; off($('.vdm-jumps', r), !left);
    UI.resize();
  }
  function applyData() {
    var o = VS.order() || ORDER0, D = VS.data(), act = VS.active();
    var key = act ? JSON.stringify([D.proj, D.add, o, ORDER0.map(function (g) { return [VS.get('menu.name.' + g), VS.get('menu.col.' + g)]; })]) : JSON.stringify([{}, [], ORDER0, [[null, null], [null, null], [null, null]]]);
    if (key === last.data) return; last.data = key;
    o.forEach(function (g, i) { UI.ORDER[i] = g; });
    VS.paint(document); UI.refresh(H.again()); hideNow(); markDrag(); last.dash = null;
  }
  function apply(what) {
    if (!on || !S || !S.built) return;
    if (what === 'dev' && !VS.dev()) { stop(); return; }
    applyLook(); applyMenu(); applyData();
    UI.dashDrop();   // the dashboard reads the settings when it is next opened
    if (open) { heads(); footer(); if (what === 'all' || what === 'dev') renderAll(); }
    badge();
  }

  /* ================================================== the controls */
  function row(k, label, ctl, hint) { return '<div class="sc-row"' + (k ? ' data-row="' + k + '"' : '') + '><span class="sc-l">' + label + (hint ? '<small>' + hint + '</small>' : '') + '</span>' + ctl + '</div>'; }
  function sw(k, label, hint, inv) { var v = !!val(k) !== !!inv; return row(k, label, '<button type="button" class="sc-sw" role="switch" data-sw="' + k + '"' + (inv ? ' data-inv' : '') + ' aria-checked="' + v + '" aria-label="' + esc(label) + '"><i></i></button>', hint); }
  function range(k, label, min, max, step) { var v = val(k); return '<div class="sc-range" data-row="' + k + '"><label for="sc-' + k.replace('.', '-') + '">' + label + '</label><output>' + pc(v) + '</output><input id="sc-' + k.replace('.', '-') + '" type="range" data-range="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '" style="--p:' + ((v - min) / (max - min) * 100) + '%"></div>'; }
  function seg(k, label, opts) { var v = val(k); return '<div class="sc-seg-w" data-row="' + k + '"><span class="sc-l">' + label + '</span><div class="sc-seg" role="radiogroup" aria-label="' + esc(label) + '">' + opts.map(function (o) { return '<button type="button" role="radio" data-seg="' + k + '" data-v="' + o[0] + '" aria-checked="' + (v === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div></div>'; }
  function field(attr, label, value, o) { o = o || {}; var id = 'sc-f-' + attr.replace(/\W+/g, '-');
    return '<div class="sc-field"><label for="' + id + '">' + label + '</label>' + (o.area ? '<textarea id="' + id + '" rows="5" maxlength="1200" ' + attr + '>' + esc(value) + '</textarea>' : '<input id="' + id + '" type="text" maxlength="' + (o.max || 120) + '" autocomplete="off" ' + attr + ' value="' + esc(value) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '>') + (o.hint ? '<p class="sc-hint" data-hint>' + o.hint + '</p>' : '') + '</div>'; }
  function btnH(act, label, cls, icon) { return '<button type="button" class="sc-btn' + (cls ? ' ' + cls : '') + '" data-do="' + act + '">' + (icon ? ic(icon) : '') + '<span>' + label + '</span></button>'; }
  function lever(act, id, name, i, n) { return '<span class="sc-ud"><button type="button" data-do="' + act + '" data-id="' + id + '" data-d="-1"' + (i ? '' : ' disabled') + ' aria-label="Move ' + esc(name) + ' up">' + ic('up') + '</button><button type="button" data-do="' + act + '" data-id="' + id + '" data-d="1"' + (i < n - 1 ? '' : ' disabled') + ' aria-label="Move ' + esc(name) + ' down">' + ic('down') + '</button></span>'; }

  var SWATCH = ['#1c40b4', '#2f7fd1', '#0f8a8a', '#3d8b2f', '#b0701a', '#c0452c', '#b23a78', '#7a4bc2'];
  var hover = window.matchMedia && matchMedia('(hover: hover)').matches;
  var SECS = [
    { id: 'look', title: 'Look of the map', html: function () {
      var fl = ctx && ctx.flat;
      return (fl ? '' : sw('look.streets', 'Street names', 'They show when you are close in') + (val('look.streets') ? range('look.streetK', 'Size', 0.7, 2, 0.1) : '') +
        sw('look.places', 'Place names') + (val('look.places') ? range('look.placeK', 'Size', 0.7, 2, 0.1) : '') +
        sw('look.shields', 'Freeway shields', 'They show from the middle distance') + (val('look.shields') ? range('look.shieldK', 'Size', 0.7, 2, 0.1) : '')) +
        sw('look.dots', 'Project dots') + (val('look.dots') ? range('look.dotK', 'Size', 0.6, 2.4, 0.1) + seg('look.names', 'Names beside the dots', [['close', 'Close up'], ['always', 'Always'], ['never', 'Never']]) : '') +
        (hover && val('look.dots') ? sw('look.card', 'Name card on a dot', 'When the pointer is on it') : '') +
        (fl ? '' : sw('look.models', '3D models of the projects') + sw('look.marks', 'Landmarks', 'The Sphere, the big wheel, downtown and more') + sw('look.trees', 'Trees and plants') + sw('look.cars', 'Moving car lights') +
        range('look.bright', 'Brightness', 0.6, 1.5, 0.05) +
        seg('look.level', 'Detail', [['auto', 'Automatic'], ['full', 'Full'], ['balanced', 'Balanced'], ['light', 'Light']]) + '<p class="sc-hint">Light runs faster on an older computer. Automatic picks for you.</p>'); } },
    { id: 'open', title: 'Opening', html: function () {
      var v = val('open.view');
      return sw('open.on', 'Play the opening', 'The first few seconds over the Strip') + '<div class="sc-btns">' + btnH('replay', 'Play it again') + '</div>' +
        '<p class="sc-sub">Where the map starts</p><p class="sc-hint">' + (v ? 'It starts at the view you chose. Reset View goes there too.' : 'It starts over the whole valley. Move the map to where you want it, then press the button.') + '</p>' +
        '<div class="sc-btns">' + btnH('starthere', 'Start the map here') + (v ? btnH('startshow', 'Go to it') + btnH('startoff', 'Use the whole valley') : '') + '</div>'; } },
    { id: 'menu', title: 'Menu and words', html: function () {
      var o = val('menu.order');
      return field('data-text="menu.title"', 'Title', val('menu.title'), { max: 70 }) +
        sw('menu.total', 'Total cost box') + (val('menu.total') ? field('data-text="menu.cap"', 'Line under the total', val('menu.cap')) + field('data-text="menu.note"', 'Small note', val('menu.note')) : '') +
        '<p class="sc-sub">Buttons</p>' + BTNS.map(function (b) { return sw('menu.off.' + b[0], b[1], '', true); }).join('') +
        '<p class="sc-sub">The three groups</p>' + o.map(function (g, i) {
          return '<div class="sc-group" data-g="' + g + '"><div class="sc-group-h"><i class="sc-dot" style="background:' + esc(gcol(g)) + '"></i><b>' + esc(gname(g)) + '</b>' + lever('grp', g, gname(g), i, 3) + '</div>' +
            field('data-text="menu.name.' + g + '"', 'Name', gname(g), { max: 24 }) +
            '<div class="sc-cols" role="group" aria-label="Colour">' + SWATCH.map(function (c) { return '<button type="button" class="sc-c" data-do="col" data-id="' + g + '" data-c="' + c + '" style="--c:' + c + '" aria-pressed="' + (gcol(g).toLowerCase() === c) + '" aria-label="Colour ' + c + '"></button>'; }).join('') +
            '<label class="sc-c is-any" title="Any colour"><input type="color" data-color="' + g + '" value="' + esc(gcol(g)) + '" aria-label="Any colour"></label></div><p class="sc-hint" data-colhint hidden></p></div>'; }).join(''); } },
    { id: 'proj', title: 'Projects', html: projHtml },
    { id: 'dash', title: 'Dashboard', html: function () {
      var o = val('dash.order'), vis = o.filter(function (s) { return !val('dash.off.' + s); }).length;
      return '<p class="sc-hint">What the Project Dashboard page shows, top to bottom.</p>' + o.map(function (s, i) { var v = !val('dash.off.' + s);
        return '<div class="sc-row"><span class="sc-l">' + SECN[s] + '</span>' + lever('sec', s, SECN[s], i, o.length) + '<button type="button" class="sc-sw" role="switch" data-sw="dash.off.' + s + '" data-inv aria-checked="' + v + '"' + (v && vis === 1 ? ' disabled' : '') + ' aria-label="' + SECN[s] + '"><i></i></button></div>'; }).join('') +
        '<div class="sc-btns">' + btnH('dash', 'Open the dashboard') + '</div>'; } },
    { id: 'tools', title: 'Tools', plain: true, html: function () {
      return '<form class="sc-num" data-form="num"><label for="sc-num">Open a project by its number</label><div><input id="sc-num" type="text" inputmode="text" autocomplete="off" maxlength="8" placeholder="Such as 3816"><button type="submit" class="sc-btn"><span>Open</span></button></div><p class="sc-hint" data-numhint hidden></p></form>' +
        '<div class="sc-btns is-col">' + btnH('csv', 'Download the project list') + '<p class="sc-hint">A spreadsheet file (CSV), with your changes in it.</p>' +
        btnH('link', 'Copy a link to this view') + '<p class="sc-hint">Whoever opens it sees this spot on the site as it is for everyone.</p>' +
        (document.fullscreenEnabled || document.webkitFullscreenEnabled ? btnH('full', isFull() ? 'Leave full screen' : 'Full screen') : '') + '</div>'; } }
  ];
  function sec(id) { return SECS.filter(function (s) { return s.id === id; })[0]; }
  function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }

  /* ---------- the projects section ---------- */
  var PS = { q: '', id: null, more: 12, drag: false };
  function every() {   // every project, the hidden ones too, by name
    return H.base().map(function (p) { return rec(p.id); }).concat(VS.data().add.map(function (a) { return rec(String(a.id)); })).filter(Boolean)
      .sort(function (a, b) { return !!b.add - !!a.add || a.v('name').localeCompare(b.v('name'), undefined, { sensitivity: 'base' }); });
  }
  function projHtml() {
    if (PS.id && rec(PS.id)) return editHtml(rec(PS.id)); PS.id = null;
    return '<div class="sc-search">' + ic('search') + '<input type="search" id="sc-pq" placeholder="Search all projects..." aria-label="Search all projects" autocomplete="off" spellcheck="false" value="' + esc(PS.q) + '"></div>' +
      '<div class="sc-btns">' + btnH('new', 'New project', '', 'plus') + '</div><div class="sc-plist">' + listHtml() + '</div>';
  }
  function listHtml() {
    var a = every(), hid = a.filter(function (r) { return r.hidden; }).length, ch = a.filter(touched).length, q = PS.q.trim().toLowerCase();
    var l = q ? a.filter(function (r) { return (r.v('name') + ' ' + r.id + ' ' + r.v('location')).toLowerCase().indexOf(q) >= 0; }) : a, n = q ? 40 : PS.more;
    if (!q) l = l.slice().sort(function (x, y) { return (touched(y) || y.hidden) - (touched(x) || x.hidden); });   // what he changed first
    return '<p class="sc-hint">' + (q ? l.length + (l.length === 1 ? ' project matches' : ' projects match') : a.length + ' projects' + (hid ? ', ' + hid + ' hidden' : '') + (ch ? ', ' + ch + ' changed' : '')) + '</p>' +
      l.slice(0, n).map(function (r) {
        var nm = r.v('name') || 'New project';
        return '<div class="sc-p' + (r.hidden ? ' is-hid' : '') + '"><button type="button" class="sc-p-b" data-do="edit" data-id="' + esc(r.id) + '"><i class="sc-dot" style="background:' + esc(gcol(r.v('category') || 'nonTourism')) + '"></i><span><b>' + esc(nm) + '</b><small>' + (r.hidden ? 'Hidden' : esc(H.STATUSES[r.v('status') || 'planned'].label)) + (r.add ? ', added by you' : touched(r) ? ', changed by you' : '') + '</small></span>' + ic('right') + '</button>' +
          '<button type="button" class="sc-sw" role="switch" data-show="' + esc(r.id) + '" aria-checked="' + !r.hidden + '" aria-label="Show ' + esc(nm) + '"><i></i></button></div>'; }).join('') +
      (l.length > n ? '<div class="sc-btns">' + btnH('more', q ? 'Type more to narrow it down' : 'Show ' + Math.min(24, l.length - n) + ' more') + '</div>' : '');
  }
  function editHtml(r) {
    var c = r.v('cost'), st = r.v('status') || 'planned', ct = r.v('category') || 'nonTourism', F = 'data-pf=';
    return '<button type="button" class="sc-back" data-do="list">' + ic('back') + '<span>All projects</span></button>' +
      '<div class="sc-eh"><b>' + esc(r.v('name') || 'New project') + '</b><small>Number ' + esc(r.id) + '</small></div>' +
      '<div class="sc-row"><span class="sc-l">Show it on the site</span><button type="button" class="sc-sw" role="switch" data-show="' + esc(r.id) + '" aria-checked="' + !r.hidden + '" aria-label="Show it on the site"><i></i></button></div>' +
      field(F + '"name"', 'Name', r.v('name'), { max: 120 }) +
      '<div class="sc-field"><label for="sc-f-cat">Group</label><div class="sc-select"><select id="sc-f-cat" data-pf="category">' + val('menu.order').map(function (g) { return '<option value="' + g + '"' + (g === ct ? ' selected' : '') + '>' + esc(gname(g)) + '</option>'; }).join('') + '</select>' + ic('down') + '</div></div>' +
      '<div class="sc-seg-w"><span class="sc-l">Status</span><div class="sc-seg" role="radiogroup" aria-label="Status">' + ['planned', 'construction'].map(function (s) { return '<button type="button" role="radio" data-st="' + s + '" aria-checked="' + (s === st) + '">' + H.STATUSES[s].label + '</button>'; }).join('') + '</div></div>' +
      field(F + '"cost"', 'Cost', c === null || c === undefined ? '' : costWords(c), { max: 40, ph: 'Not disclosed', hint: costHint(c) }) +
      field(F + '"completion"', 'Estimated completion', r.v('completion'), { max: 40, ph: 'Such as 2028' }) +
      field(F + '"location"', 'Place', r.v('location'), { max: 160 }) +
      field(F + '"description"', 'Description', r.v('description'), { area: true }) +
      '<p class="sc-sub">Its dot on the map</p><p class="sc-hint" data-draghint>' + (PS.drag ? 'Drag the ringed dot to its new spot, then press Done.' : r.add ? 'Drag it, or bring the map to the right spot and use the middle.' : 'The 3D model stays where it is.') + '</p>' +
      '<div class="sc-btns">' + btnH('drag', PS.drag ? 'Done' : 'Drag the dot', PS.drag ? 'is-go' : '') + btnH('mid', 'Put it in the middle') + '</div>' +
      (r.add ? '<div class="sc-btns is-last">' + btnH('del', 'Delete this project', 'is-warn') + '</div>' : touched(r) || r.hidden ? '<div class="sc-btns is-last">' + btnH('undo', 'Undo my changes to it', 'is-warn') + '</div>' : '');
  }
  function costHint(c) { return c === null || c === undefined ? 'You can type it as 45 million.' : 'Shows as ' + esc(H.money(c)) + '.'; }
  function goTo(id) {   // bring the project in front of the person: opened on a computer, only flown to on a phone
    var r = rec(id); if (!r || !ctx) return;
    if (S.byId[id] && !UI.phone()) { UI.select(id); return; }
    var p = S.byId[id]; UI.move({ center: p && !p.moved && S.at && S.at[id] || [r.v('lng'), r.v('lat')], zoom: UI.phone() ? 15.2 : 16, pitch: 45, bearing: ctx.map.getBearing(), padding: UI.padding(false) });
  }
  function setDrag(v) { PS.drag = v; markDrag(); }
  function markDrag() {
    all('.vdm-m.sc-drag').forEach(function (e) { e.classList.remove('sc-drag'); });
    root.classList.toggle('sc-dragging', PS.drag); if (PS.drag && PS.id && S.marks[PS.id]) S.marks[PS.id].el.classList.add('sc-drag');
  }
  /* dragging the one ringed dot: taken before the map's own handling of a press on a mark (ui.js wireMarksToMap) */
  var DR = null;
  function under(x, y) {   // the place on the ground that is drawn at this point: found in a few steps, for the ground is not flat
    var qx = x, qy = y, n = null; for (var i = 0; i < 6; i++) { var g = ctx.map.unproject([qx, qy]); if (!g) return n; n = g; var s = ctx.map.project([g.lng, g.lat]); if (Math.abs(s.x - x) + Math.abs(s.y - y) < 0.5) break; qx += x - s.x; qy += y - s.y; }
    return n;
  }
  function dragWire(add) { var f = add ? 'addEventListener' : 'removeEventListener'; ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click'].forEach(function (t) { window[f](t, dragEv, true); }); }
  function dragEv(e) {
    if (e.type === 'click') { if (DR === 'click') { DR = null; e.stopImmediatePropagation(); e.preventDefault(); } return; }
    if (e.type === 'pointerdown') {
      if (DR === 'click') DR = null;
      if (!PS.drag || !PS.id || e.button !== 0 || !e.target.closest) return; var el = e.target.closest('.vdm-m'); if (!el || el.dataset.id !== PS.id) return;
      var p = S.byId[PS.id]; if (!p) return;
      var o = !p.moved && S.at && S.at[PS.id] || [p.lng, p.lat];   // a dot with a model stands at the model
      var g = ctx.map.project(o); if (!g) return;
      DR = { id: e.pointerId, dx: g.x - e.clientX, dy: g.y - e.clientY, at: null };   // the dot keeps its place under the finger
      e.stopImmediatePropagation(); e.preventDefault(); return;
    }
    if (!DR || DR === 'click' || e.pointerId !== DR.id) return;
    e.stopImmediatePropagation();
    if (e.type === 'pointermove') {
      var n = under(e.clientX + DR.dx, e.clientY + DR.dy), m = S.marks[PS.id]; if (!n || !m) return;
      DR.at = [n.lng, n.lat]; var w = ctx.geo.toWorld(DR.at[0], DR.at[1]); m.wx = w.x; m.wz = w.z; m.gOk = false; UI.relayout(); ctx.requestFrame(); return;
    }
    var to = DR.at; DR = 'click'; setTimeout(function () { if (DR === 'click') DR = null; }, 60);
    if (to && e.type === 'pointerup') { place(PS.id, to[0], to[1]); renderSec('proj'); }
  }

  /* ================================================== the panel */
  function build() {
    panel = document.createElement('section'); panel.className = 'sc-panel'; panel.setAttribute('aria-label', 'Site controls');
    panel.innerHTML = '<button type="button" class="sc-grip" data-do="tall" aria-label="Make the panel taller"></button>' +
      '<header class="sc-head"><div><h2 tabindex="-1">Site controls</h2><p>Only you see these changes.</p></div><button type="button" class="sc-x" data-do="close" aria-label="Close site controls">' + ic('x') + '</button></header>' +
      '<div class="sc-body"></div><footer class="sc-foot"></footer>';
    body = $('.sc-body', panel); foot = $('.sc-foot', panel);
    body.innerHTML = SECS.map(function (s, i) { return '<section class="sc-sec" data-sec="' + s.id + '"><h3><button type="button" class="sc-sec-h" data-sec-h="' + s.id + '" aria-expanded="' + (i === 0) + '"><span>' + s.title + '</span><em hidden></em>' + ic('down', 'vdm-chev') + '</button></h3><div class="sc-sec-b"' + (i ? ' hidden' : '') + '></div></section>'; }).join('');
    ['click', 'input', 'focusin'].forEach(function (t) { panel.addEventListener(t, using); });
    panel.addEventListener('click', click); panel.addEventListener('input', input); panel.addEventListener('change', change);
    panel.addEventListener('submit', function (e) { e.preventDefault(); openNumber(); });
    panel.addEventListener('keydown', function (e) { if (e.code === 'KeyD' && e.shiftKey && e.altKey) return;   /* the way out of dev mode works from in here too */ e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); if (view) footView(null); else if (PS.id && document.activeElement && document.activeElement.closest('[data-sec="proj"]')) toList(); else hide(); } });
    grip($('.sc-grip', panel));
  }
  function secEl(id) { return $('.sc-sec[data-sec="' + id + '"]', body); }
  function renderSec(id) {
    if (!body) return; var el = secEl(id), b = $('.sc-sec-b', el); if (b.hidden) { b.innerHTML = ''; return; }
    var a = document.activeElement, fk = a && b.contains(a) ? ['data-sw', 'data-show', 'data-seg', 'data-do', 'data-st'].map(function (k) { return a.hasAttribute(k) ? '[' + k + '="' + a.getAttribute(k) + '"]' + ['data-v', 'data-id', 'data-d', 'data-c'].map(function (q) { return a.hasAttribute(q) ? '[' + q + '="' + a.getAttribute(q) + '"]' : ''; }).join('') : ''; }).join('') : '';
    var top = body.scrollTop; b.innerHTML = (sec(id).plain ? '' : '<div class="sc-reset-w"><button type="button" class="sc-reset" data-reset="' + id + '">Reset this section</button></div>') + sec(id).html(); body.scrollTop = top;
    if (fk) { var f = $(fk, b); if (f) f.focus({ preventScroll: true }); }
    heads();
  }
  function renderAll() { SECS.forEach(function (s) { renderSec(s.id); }); }
  function heads() {
    if (!body) return;
    SECS.forEach(function (s) { var el = secEl(s.id), n = s.plain ? 0 : countIn(s.id), em = $('em', el), r = $('.sc-reset-w', el); em.hidden = !n; em.textContent = n ? n + ' changed' : ''; if (r) r.hidden = !n; });
    panel.classList.toggle('is-orig', VS.isOriginal());
  }
  var view = null;
  function footView(v) { view = v; footer(); if (v && !v.keep) { var f = $('button:not([data-do="footback"])', foot); if (f) f.focus({ preventScroll: true }); } }
  function footer() {
    var n = lines().length, o = VS.isOriginal();
    if (!n) view = null;
    if (view === 'reset') { foot.innerHTML = '<p class="sc-n">Put the site back as it was? ' + (n === 1 ? 'Your change goes.' : 'All ' + n + ' of your changes go.') + '</p><div class="sc-btns">' + btnH('resetyes', 'Yes, reset everything', 'is-warn') + btnH('footback', 'Keep them') + '</div>'; return; }
    if (view === 'send') {
      if ($('.sc-msg', foot)) { $('.sc-msg', foot).value = message(); return; }
      foot.innerHTML = '<div class="sc-send-h"><b>Send my changes</b><button type="button" class="sc-x" data-do="footback" aria-label="Back">' + ic('x') + '</button></div><textarea class="sc-msg" readonly rows="7" aria-label="The list that is sent"></textarea><div class="sc-btns is-eq">' +
        (navigator.share ? btnH('share', 'Share', 'is-go') : '') + btnH('copy', 'Copy', navigator.share ? '' : 'is-go') + btnH('mail', 'Email') + '</div>';
      $('.sc-msg', foot).value = message(); return;
    }
    foot.innerHTML = '<p class="sc-n" role="status">' + (o ? 'You are looking at the original site.' : n ? (n === 1 ? 'You changed 1 thing' : 'You changed ' + n + ' things') : 'You have not changed anything yet.') + '</p>' +
      (n ? '<div class="sc-btns is-stack">' + btnH('send', 'Send my changes', 'is-go is-wide') + btnH('orig', o ? 'Back to my version' : 'See the original') + btnH('reset', 'Reset everything') + '</div>' : '');
  }
  function badge() { if (!btn) return; var n = lines().length, b = $('.vdm-appr-n', btn); b.hidden = !n; b.textContent = n || ''; btn.setAttribute('aria-label', 'Site controls' + (n ? ', ' + n + ' changed' : '')); }

  /* docked beside the map: the map's own buttons and the clear middle move over; on a phone the map stays above */
  var cur = 'look';   // the section in use
  function using(e) { var s = e.target.closest && e.target.closest('.sc-sec'), id = s && s.dataset.sec; if (!id || id === cur) return; cur = id; if (open) dock(); }
  function dock() {
    var ph = UI.phone(), mid = !ph && window.innerWidth < 1024;
    VS.ui.right = open && !ph ? 376 + 24 : undefined; VS.ui.noSide = open && mid && cur !== 'menu';
    root.classList.toggle('sc-menu', open && mid && cur === 'menu');   // too narrow for the menu, the map and the panel together: the menu comes back while its own controls are used VS.ui.bottom = open && ph ? panel.offsetHeight + 16 : undefined;
    root.style.setProperty('--sc-h', open && ph ? panel.offsetHeight + 'px' : '0px');
    S.obstN = -1; S.ver++; UI.relayout(); if (window.VDM && VDM.labels) VDM.labels.redraw(); if (ctx) ctx.requestFrame();
  }
  function show() {
    if (open || !on) return; open = true; if (!panel) build();
    view = null; cur = 'look'; document.getElementById('vdm-ui').appendChild(panel); root.classList.add('sc-open'); btn.setAttribute('aria-expanded', 'true');
    renderAll(); footer(); panel.classList.add('is-pre'); void panel.offsetWidth; panel.classList.remove('is-pre'); dock();
    $('h2', panel).focus({ preventScroll: true });
  }
  function hide() {
    if (!open) return; flush(); open = false; setDrag(false); PS.id = null; PS.q = ''; root.classList.remove('sc-open', 'sc-menu'); root.style.removeProperty('--sc-h');
    VS.ui.right = VS.ui.noSide = VS.ui.bottom = undefined; panel.remove();
    if (btn) { btn.setAttribute('aria-expanded', 'false'); if (btn.offsetParent) btn.focus({ preventScroll: true }); }
    S.obstN = -1; S.ver++; UI.relayout(); if (ctx) ctx.requestFrame();
  }
  function tall(v) { panel.classList.toggle('is-tall', v); $('.sc-grip', panel).setAttribute('aria-label', v ? 'Make the panel shorter' : 'Make the panel taller'); setTimeout(function () { if (open) dock(); }, 420); }
  function grip(g) {
    var y = null; g.addEventListener('pointerdown', function (e) { y = e.clientY; g.setPointerCapture(e.pointerId); });
    g.addEventListener('pointerup', function (e) { if (y === null) return; var d = e.clientY - y; y = null; if (Math.abs(d) < 24) return; g._drag = true; setTimeout(function () { g._drag = false; }, 60);
      if (d < 0) tall(true); else if (panel.classList.contains('is-tall')) tall(false); else hide(); });
  }

  /* ================================================== what the controls do */
  function click(e) {
    var t = e.target.closest('button'); if (!t) return; var d = t.dataset; flush(); if (!t.isConnected) return;
    if (d.secH) { var b = $('.sc-sec-b', secEl(d.secH)), op = b.hidden; b.hidden = !op; t.setAttribute('aria-expanded', op); if (d.secH === 'proj' && !op) { setDrag(false); PS.id = null; }
      renderSec(d.secH); if (op) { var y = t.getBoundingClientRect().top - body.getBoundingClientRect().top; if (y > body.clientHeight * 0.5) body.scrollTop += y - 8; } return; }
    if (d.reset) return resetSec(d.reset);
    if (d.sw) { var v = t.getAttribute('aria-checked') !== 'true'; put(d.sw, 'inv' in d ? !v : v); return renderSec(d.sw.split('.')[0]); }
    if (d.show) { var r = rec(d.show); if (!r) return; if (VS.isOriginal()) VS.original(false); var ed = editable(d.show); if (r.hidden) delete ed.hide; else ed.hide = true; if (r.b && !Object.keys(ed).length) delete VS.data().proj[d.show]; VS.changed('proj'); return renderSec('proj'); }
    if (d.seg) { put(d.seg, d.v); return renderSec(d.seg.split('.')[0]); }
    if (d.st) { edit(PS.id, 'status', d.st); return renderSec('proj'); }
    var f = ACT[d.do]; if (f) f(t, d);
  }
  function resetSec(id) {
    var D = VS.data(); Object.keys(D.set).forEach(function (k) { if (k.indexOf(id + '.') === 0) delete D.set[k]; });
    if (id === 'proj') { D.proj = {}; D.add.length = 0; setDrag(false); PS.id = null; }
    VS.changed('all');
  }
  function toList() { setDrag(false); PS.id = null; renderSec('proj'); var s = $('#sc-pq', body); if (s && !UI.phone()) s.focus({ preventScroll: true }); }
  function swap(a, id, d) { a = a.slice(); var i = a.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= a.length) return a; a[i] = a[j]; a[j] = id; return a; }
  function say(t, words) { var s = $('span', t), was = t._was || s.textContent; t._was = was; s.textContent = words; t.classList.add('is-said'); clearTimeout(t._t); t._t = setTimeout(function () { s.textContent = was; t.classList.remove('is-said'); }, 1800); }
  function copy(text, ok, no) {
    var old = function () { var a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;left:-999px;top:0'; document.body.appendChild(a); a.select(); var r = false; try { r = document.execCommand('copy'); } catch (e) { r = false; } a.remove(); (r ? ok : no)(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old); else old();
  }
  var ACT = {
    close: hide,
    tall: function (t) { if (!t._drag) tall(!panel.classList.contains('is-tall')); },
    replay: function () { var q = new URLSearchParams(location.search); ['intro', 'sel', 'shot'].forEach(function (k) { q.delete(k); }); q.set('intro', '1'); location.href = location.pathname + '?' + q.toString(); },
    starthere: function () { var c = UI.camNow(); if (!c) return; put('open.view', { center: [+c.center[0].toFixed(6), +c.center[1].toFixed(6)], zoom: +c.zoom.toFixed(3), pitch: +c.pitch.toFixed(1), bearing: +c.bearing.toFixed(1) }); renderSec('open'); var b = $('[data-do="starthere"]', body); if (b) say(b, 'Saved'); },
    startshow: function () { UI.jump('home'); },
    startoff: function () { put('open.view', null); renderSec('open'); UI.jump('home'); },
    grp: function (t, d) { put('menu.order', swap(val('menu.order'), d.id, +d.d)); renderSec('menu'); },
    sec: function (t, d) { put('dash.order', swap(val('dash.order'), d.id, +d.d)); renderSec('dash'); },
    col: function (t, d) { colour(d.id, d.c); },
    dash: function () { hide(); var a = document.querySelector('#vdm-ui .vdm-dash'); if (a) a.click(); },
    edit: function (t, d) { PS.id = d.id; renderSec('proj'); var y = secEl('proj').getBoundingClientRect().top - body.getBoundingClientRect().top; body.scrollTop += y; goTo(d.id); },
    list: toList,
    more: function () { if (PS.q.trim()) { var s = $('#sc-pq', body); s.focus(); return; } PS.more += 24; renderSec('proj'); },
    new: function () {
      if (VS.isOriginal()) VS.original(false);
      var c = UI.camNow(), a = VS.data().add, n = 1; if (!c) return; while (addOf('N' + n)) n++;
      a.push({ id: 'N' + n, name: 'New project', category: val('menu.order')[0], status: 'planned', lng: +c.center[0].toFixed(6), lat: +c.center[1].toFixed(6) });
      PS.id = 'N' + n; PS.q = ''; PS.drag = true; VS.changed('proj'); renderSec('proj'); if (!UI.phone()) { S.back = UI.camNow(); }
      var i = $('[data-pf="name"]', body); if (i && !UI.phone()) { i.focus({ preventScroll: true }); i.select(); } body.scrollTop += secEl('proj').getBoundingClientRect().top - body.getBoundingClientRect().top;
    },
    del: function (t) { if (!t._sure) { t._sure = true; $('span', t).textContent = 'Press again to delete it'; return; } var a = VS.data().add, id = PS.id; VS.data().add = a.filter(function (p) { return String(p.id) !== id; }); PS.id = null; setDrag(false); VS.changed('proj'); renderSec('proj'); },
    undo: function () { delete VS.data().proj[PS.id]; setDrag(false); VS.changed('proj'); renderSec('proj'); },
    drag: function () { var r = rec(PS.id); if (r && r.hidden) return hintDrag('Show it on the site first, then its dot can be dragged.'); if (VS.isOriginal()) VS.original(false); if (!val('look.dots')) put('look.dots', true); setDrag(!PS.drag); renderSec('proj'); if (PS.drag && UI.phone()) goTo(PS.id); },
    mid: function () { var c = UI.camNow(); if (c) { place(PS.id, c.center[0], c.center[1]); renderSec('proj'); } },
    csv: csv,
    link: function (t) { var m = ctx.map, c = m.getCenter(), u = location.origin + location.pathname + '#v=' + [c.lng.toFixed(5), c.lat.toFixed(5), m.getZoom().toFixed(2), m.getPitch().toFixed(0), m.getBearing().toFixed(0)].join(','); copy(u, function () { say(t, 'Copied'); }, function () { say(t, 'This browser did not allow the copy'); }); },
    full: function () { var d = document, r = root; if (isFull()) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { var p = (r.requestFullscreen || r.webkitRequestFullscreen).call(r); if (p && p.catch) p.catch(function () {}); } },
    send: function () { footView('send'); }, footback: function () { footView(null); }, reset: function () { footView('reset'); },
    resetyes: function () { view = null; if (VS.isOriginal()) VS.original(false); setDrag(false); PS.id = null; VS.clear(); },
    orig: function () { setDrag(false); VS.original(!VS.isOriginal()); },
    share: function () { navigator.share({ title: 'My changes to the map', text: message() }).catch(function () { /* closed without sending */ }); },
    copy: function (t) { copy(message(), function () { say(t, 'Copied'); }, function () { var m = $('.sc-msg', foot); m.focus(); m.select(); say(t, 'Press copy now'); }); },
    mail: function (t) {
      var m = message(), sub = 'mailto:?subject=' + encodeURIComponent('My changes to the Southern Nevada map') + '&body=';
      if (encodeURIComponent(m).length < 1800) { location.href = sub + encodeURIComponent(m); return; }
      copy(m, function () { say(t, 'Copied'); location.href = sub + encodeURIComponent('My list of changes is long, so it was copied. Paste it here.'); }, function () { location.href = sub + encodeURIComponent(m.slice(0, 1200) + '\n(cut short: use Copy for the whole list)'); });
    }
  };
  function hintDrag(w) { var h = $('[data-draghint]', body); if (h) h.textContent = w; }
  function colour(g, c) {
    var s = VS.safeColor(c); if (!s) return; var darker = s.toLowerCase() !== c.toLowerCase(); put('menu.col.' + g, c.toLowerCase() === own(g).color.toLowerCase() ? own(g).color : s); renderSec('menu');
    if (darker && c.toLowerCase() !== own(g).color.toLowerCase()) { var h = $('.sc-group[data-g="' + g + '"] [data-colhint]', body); if (h) { h.hidden = false; h.textContent = 'Made a little darker so the white words on it still read.'; } }
  }
  function openNumber() {
    var i = $('#sc-num', body), h = $('[data-numhint]', body), v = i.value.trim().replace(/^#/, '').toUpperCase(), r = v && rec(v); h.hidden = false;
    if (!v) { h.textContent = 'Type a number first.'; return; }
    if (!r) { h.textContent = 'No project has the number ' + v + '.'; return; }
    if (!S.byId[v]) { h.textContent = r.v('name') + ' is hidden. Show it under Projects.'; return; }
    h.hidden = true; if (UI.phone()) hide(); UI.select(v);
  }
  function csv() {
    var q = function (v) { v = String(v == null ? '' : v); if (/^[=+@\t]/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var out = [['Number', 'Name', 'Group', 'Status', 'Cost', 'Cost in dollars', 'Estimated completion', 'Place', 'Description', 'Latitude', 'Longitude', 'Changed by you']].concat(S.list.map(function (p) {
      return [p.id, p.name, p.categoryLabel, p.statusLabel, p.costText, p.cost === null ? '' : p.cost, p.completion, p.location, p.description, p.lat, p.lng, p.byYou === 'new' ? 'Added' : p.byYou ? 'Yes' : '']; }));
    var u = URL.createObjectURL(new Blob(['\ufeff' + out.map(function (r) { return r.map(q).join(','); }).join('\r\n')], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a');
    a.href = u; a.download = 'southern-nevada-projects.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }
  var typing = {};
  function later(k, f, ms) { if (typing[k]) clearTimeout(typing[k].t); typing[k] = { f: f, t: setTimeout(function () { delete typing[k]; f(); }, ms) }; }
  function flush() { for (var k in typing) { var w = typing[k]; clearTimeout(w.t); delete typing[k]; w.f(); } }   // what was just typed is saved before anything else happens
  function input(e) {
    var t = e.target, d = t.dataset;
    if (t.id === 'sc-pq') { PS.q = t.value; $('.sc-plist', body).innerHTML = listHtml(); return; }
    if (d.range) { var v = Math.round(+t.value * 100) / 100, r = t.parentNode; $('output', r).textContent = pc(v); t.style.setProperty('--p', (v - t.min) / (t.max - t.min) * 100 + '%'); put(d.range, v); return; }
    if (d.text) { var k = d.text, tx = t.value.replace(/\s+/g, ' ').trim(); later(k, function () { put(k, !tx && /^menu\.(title|name)/.test(k) ? REG[k].def : tx); if (/^menu\.name/.test(k)) { var g = k.split('.')[2], b = $('.sc-group[data-g="' + g + '"] b', body); if (b) b.textContent = gname(g); } }, 250); return; }
    if (d.color) { later('color', function () { colour(d.color, t.value); }, 150); return; }
    if (d.pf && d.pf !== 'category') pf(t, d.pf);
  }
  function pf(t, f) {
    var id = PS.id, v = t.value, h = t.parentNode.querySelector('[data-hint]');
    if (f === 'cost') { var c = readCost(v); if (c === undefined) { h.textContent = 'Type a number, such as 45 million or 45,000,000.'; h.classList.add('is-bad'); return; } h.classList.remove('is-bad'); h.innerHTML = costHint(c); v = c; }
    else v = f === 'description' ? v.trim() : v.replace(/\s+/g, ' ').trim();
    if (f === 'name' && !v) return;   // a project always has a name: the last one stays
    later('pf.' + id + '.' + f, function () { edit(id, f, v); if (PS.id !== id) return; if (f === 'name') { var b = $('.sc-eh b', body); if (b) b.textContent = v; } }, 300);
  }
  function change(e) { var t = e.target; flush(); if (t.dataset.pf === 'category') { edit(PS.id, 'category', t.value); renderSec('proj'); } }

  /* ================================================== dev mode on and off */
  function keyOut(e) { if (open && e.key === 'Escape' && !root.classList.contains('vdm-dash-on') && !(S.sel || S.pick)) { hide(); e.preventDefault(); } }
  function onFull() { if (open) renderSec('tools'); }
  function onSize() { if (open) dock(); }
  var settle = 0;
  /* the number on Dev mode, online: what waits, less what has been answered since the page was published */
  function countLeft() {
    if (window.VDM_PUBLIC !== true || !window.VDM_ANSWERS_URL) return;
    var J = function (u) { return fetch(u, { cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }); };
    Promise.all([J(new URL('../approve/data/index.json', HERE).href), J(String(window.VDM_ANSWERS_URL).replace(/\/+$/, '') + '/map')]).then(function (a) {
      if (!a[0] || !Array.isArray(a[0].waiting_ids) || !a[1] || !Array.isArray(a[1].answers)) return;
      var done = {}; a[1].answers.forEach(function (x) { if (x && x.answer) done[x.key + '|' + x.item] = true; });
      window.dispatchEvent(new CustomEvent('vdm-approvals', { detail: { waiting: a[0].waiting_ids.filter(function (k) { return !done[k]; }).length } }));
    }).catch(function () { /* the published number stands */ });
  }
  function start() {
    if (on || !VS.dev()) return;
    var dash = document.querySelector('#vdm-ui .vdm-dash'); if (!dash) return;
    on = true; ctx = S.ctx;
    countLeft();
    if (!link) { link = document.createElement('link'); link.rel = 'stylesheet'; link.href = new URL('controls.css?v=1222094706', HERE).href; }
    document.head.appendChild(link);
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'vdm-appr sc-open-b'; btn.setAttribute('aria-expanded', 'false'); btn.innerHTML = '<span>Site controls</span><span class="vdm-appr-n" aria-hidden="true" hidden></span>';
    btn.addEventListener('click', function () { if (open) hide(); else show(); });
    var ap = document.querySelector('#vdm-ui a.vdm-appr') || dash; ap.parentNode.insertBefore(btn, ap.nextSibling);
    dragWire(true); document.addEventListener('keydown', keyOut); document.addEventListener('fullscreenchange', onFull); document.addEventListener('webkitfullscreenchange', onFull); window.addEventListener('resize', onSize); window.addEventListener('pagehide', flush);
    apply('all'); if (UI.phone()) UI.resize();
    var n = 0; clearInterval(settle); settle = setInterval(function () {   // the names and the detail level come up after the menu: a kept choice waits for them
      if (!on || ++n > 80 || (window.VDM && VDM.labels && VDM.labels.look && VDM.setLevel)) clearInterval(settle);
      if (on) applyLook();
    }, 250);
  }
  function stop() {   // everything back: the settings answer with the site's own values now (VDMSite.active() is false)
    hide(); applyLook(); applyMenu(); applyData(); UI.dashDrop(); on = false;
    dragWire(false); document.removeEventListener('keydown', keyOut); document.removeEventListener('fullscreenchange', onFull); document.removeEventListener('webkitfullscreenchange', onFull); window.removeEventListener('resize', onSize); window.removeEventListener('pagehide', flush);
    if (btn) { btn.remove(); btn = null; } if (link) link.remove(); if (UI.phone()) UI.resize();
  }
  VS.on(function (what) { if (what === 'dev' && VS.dev() && !on) start(); else apply(what); });

  window.VDMControls = { show: show, hide: hide, lines: lines, message: message };
  (function wait() {
    UI = window.VDMUI && VDMUI.site; S = UI && UI.S; H = window.VDMData;
    if (!S || !S.built || !S.ctx) { setTimeout(wait, 60); return; }
    var r = document.getElementById('vdm-ui'); CAP0 = $('.vdm-total-l', r).textContent; NOTE0 = $('.vdm-total-n', r).textContent; BRAND0 = $('.vdm-mbrand span', r).innerHTML; DOC0 = document.title;
    registry();
    last.data = JSON.stringify([{}, [], ORDER0, [[null, null], [null, null], [null, null]]]);
    if (VS.active() && !VS.isEmpty()) last.data = null;   // the list was read with the changes in it; the order and colours still have to be put on the page
    if (/[?&]intro=1(&|$)/.test(location.search)) { var q = new URLSearchParams(location.search); q.delete('intro'); try { history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) { /* stays */ } }
    start();
  })();
})();
