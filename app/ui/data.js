/* VDMData: the project list of vegasdevmap.com (saved 2026-12-18 in app/data/projects.json), normalised.
 * Nothing is invented: a field the feed leaves empty stays empty. Costs the feed marks "DND" have cost null.
 * Completion text is shown exactly as the feed gives it ("TBD" stays "TBD", "2026" stays "2026").
 *
 *   VDMData.load([url]) -> Promise of { projects: [...], byId: {id: project}, total: {sum, count, of, text} }
 *   project: { id, name, category, categoryLabel, status, statusLabel, cost, costText, completion, description,
 *              location, photos: [absolute URLs on https://vegasdevmap.com/], lng, lat }
 */
(function () {
  'use strict';
  var SITE = 'https://vegasdevmap.com/';
  var here = (document.currentScript && document.currentScript.src) || location.href;
  var DEFAULT_URL = new URL('../data/projects.json?v=1222130954', here).href;

  var CATEGORIES = {
    nonTourism: { key: 'nonTourism', label: 'Non-Tourism', color: '#1c40b4', order: 1 },
    tourism: { key: 'tourism', label: 'Tourism', color: '#5ba727', order: 2 },
    transportation: { key: 'transportation', label: 'Transportation', color: '#5de2ef', order: 3 }
  };
  var STATUSES = {
    construction: { key: 'construction', label: 'Under Construction', order: 1 },   /* under construction first, everywhere (the partner's review, 2026-12-22) */
    planned: { key: 'planned', label: 'Planned', order: 2 }
  };

  function str(v) { return v === null || v === undefined ? '' : String(v).trim(); }
  function catKey(v) { v = str(v).toLowerCase(); return v === 'tourism' ? 'tourism' : v === 'non-tourism' ? 'nonTourism' : v === 'transportation' ? 'transportation' : ''; }
  function statusKey(v) { v = str(v).toLowerCase(); return v === 'planned' ? 'planned' : v === 'under construction' ? 'construction' : ''; }

  /* "$227,000,000" -> 227000000; "DND" or anything without digits -> null */
  function parseCost(v) { v = str(v); if (!v || /^dnd$/i.test(v)) return null; var n = Number(v.replace(/[^0-9.]/g, '')); return v.replace(/[^0-9]/g, '') && isFinite(n) ? n : null; }

  /* short money: 1.5 B, 227 M, 40 M, 2.5 M, 850 K. One decimal only where it carries information. */
  function money(n) {
    if (n === null || n === undefined) return '';
    function d(x) { var r = Math.round(x * 10) / 10; return (r % 1 === 0 ? r.toFixed(0) : r.toFixed(1)); }
    if (n >= 1e9) return '$' + d(n / 1e9) + ' B';
    if (n >= 1e6) return '$' + d(n / 1e6) + ' M';
    if (n >= 1e3) return '$' + Math.round(n / 1e3) + ' K';
    return '$' + Math.round(n).toLocaleString('en-US');
  }
  /* the menu's total: billions always with one decimal, "$28.0 B" (the partner's review, 2026-12-22), as the dashboard shows it */
  function totalText(n) { return n >= 1e9 ? '$' + (n / 1e9).toFixed(1) + ' B' : money(n); }

  /* a picture's address: a full address is used as it is; a path that starts with "photos/" is one of OUR OWN files in
     app/photos/ (a picture found by the sweeps and approved, placed by the map's chat; never asked of the partner's site);
     anything else is a path on the partner's live site, as his list gives it */
  var OWN = new URL('../photos/', here).href;
  function photo(p) { p = str(p); if (!p) return ''; if (/^https?:/i.test(p)) return p; if (/^photos\//i.test(p)) return OWN + p.replace(/^photos\//i, ''); return SITE + p.replace(/^\.?\//, ''); }

  function normalise(f) {
    var p = f.properties || {}, g = f.geometry && f.geometry.coordinates || [];
    var ck = catKey(p.category), sk = statusKey(p.status), cost = parseCost(p.cost), raw = str(p.cost);
    var photos = [p.hero_image_path, p.gallery_1_path, p.gallery_2_path, p.gallery_3_path].map(photo).filter(Boolean);
    return {
      id: str(p.id) || str(f.id),
      name: str(p.name),
      category: ck, categoryLabel: ck ? CATEGORIES[ck].label : str(p.category),
      status: sk, statusLabel: sk ? STATUSES[sk].label : str(p.status),
      cost: cost,
      costText: cost !== null ? money(cost) : (/^dnd$/i.test(raw) ? 'Not disclosed' : raw),
      completion: str(p.completionDate),
      description: str(p.description),
      photoCredit: str(p.photo_credit),     // optional: one quiet line under the photo ("Rendering: <company>")
      location: str(p.location),
      photos: photos.filter(function (u, i) { return photos.indexOf(u) === i; }),
      lng: typeof g[0] === 'number' ? g[0] : null,
      lat: typeof g[1] === 'number' ? g[1] : null
    };
  }

  /* ---- approvals laid over the list (backend/CONTRACT.md; owner, 2026-12-22: "when he clicks on it, it should accept it
     and put it on the map"). The list file is never touched: the answers are read (from the answers service when
     window.VDM_ANSWERS_URL is set, else, on a published copy with the approvals page, the ones kept in this browser), and
     app/approve/data/pending.json says what each means in the list's own fields: add a project, set a field, hide one.
     No answers, no file or no service: the list exactly as it is. On this Mac (no VDM_APPROVE) nothing is asked at all. */
  var LIVE = window.VDM_PUBLIC === true && window.VDM_APPROVE === true;
  var PENDING_URL = new URL('../approve/data/pending.json', here).href, STORE_P = 'vdm-approve-answers|';
  var FIELDS = { category: 1, status: 1, name: 1, location: 1, completionDate: 1, cost: 1, description: 1 };
  function getJSON(u, ms) {
    var c = window.AbortController ? new AbortController() : null, t = c ? setTimeout(function () { c.abort(); }, ms || 2500) : 0;
    return fetch(u, { cache: 'no-store', signal: c ? c.signal : undefined }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { clearTimeout(t); return j; }, function () { clearTimeout(t); return null; });
  }
  function localAnswers() {
    var by = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i); if (!k || k.indexOf(STORE_P) !== 0) continue;
        var o = null; try { o = JSON.parse(localStorage.getItem(k)); } catch (e) { /* not ours */ }
        for (var u in (o && typeof o === 'object' ? o : {})) { var v = o[u]; if (!v || !v.answer || !v.item) continue;
          var id = v.key + '|' + v.item; if (!by[id] || String(v.when || '') >= String(by[id].when || '')) by[id] = v; }
      }
    } catch (e) { /* storage blocked */ }
    return Object.keys(by).map(function (k) { return by[k]; });
  }
  function readAnswers() {
    if (!LIVE) return Promise.resolve([]);
    if (!window.VDM_ANSWERS_URL) return Promise.resolve(localAnswers());
    return getJSON(String(window.VDM_ANSWERS_URL).replace(/\/+$/, '') + '/map').then(function (j) { return j && j.ok === true && Array.isArray(j.answers) ? j.answers : null; });
  }
  function overlay(features, answers, pending) {
    var ch = pending && pending.changes || {}, ids = {}, hide = {}, sets = {}, adds = [], okd = {};
    features.forEach(function (f) { ids[str((f.properties || {}).id) || str(f.id)] = true; });
    function put(id, field, v) { if (FIELDS[field] === 1 && str(v)) (sets[id] = sets[id] || {})[field] = str(v); }
    /* a project moved to the parking lot is kept beside its own answer, as park.<item> (backend/CONTRACT.md): the newest of
       the two counts, and a parked project is not on the map, exactly as one left out. note.<item> says nothing here. */
    var when = {}, at = function (a) { return str(a && a.when); };
    answers.forEach(function (a) { if (a.answer) when[a.key + '|' + a.item] = a; });
    answers = answers.map(function (a) {
      var item = str(a.item), other = when[a.key + '|' + (/^park\./.test(item) ? item.slice(5) : 'park.' + item)];
      if (/^park\./.test(item)) return a.answer !== 'yes' || (other && at(other) > at(a)) ? null : { key: a.key, item: item.slice(5), answer: 'no' };
      return other && at(other) >= at(a) ? null : a;
    }).filter(Boolean);
    answers.forEach(function (a) {
      var m = /^map-(\d+)$/.exec(a.item || ''); if (m && a.answer === 'yes') okd[m[1]] = true;
      var c = ch[a.key + '|' + a.item]; if (!c) return;
      if (a.answer === 'edit') { if (c.edit) put(str(c.edit.id), c.edit.field, a.value); return; }
      var p = c[a.answer]; if (!p) return;
      if (p.hide) hide[str(p.hide)] = true;
      if (p.set) for (var k in p.set.fields || {}) put(str(p.set.id), k, p.set.fields[k]);
      if (p.add && p.add.properties) { var id = str(p.add.properties.id); okd[id] = true; if (id && !ids[id]) { ids[id] = true; adds.push(p.add); } }
    });
    var out = features.concat(adds).filter(function (f) { return !hide[str((f.properties || {}).id) || str(f.id)]; }).map(function (f) {
      var x = sets[str((f.properties || {}).id) || str(f.id)]; if (!x) return f;
      var q = {}; for (var k in f.properties) q[k] = f.properties[k]; for (k in x) q[k] = x[k];
      return { type: f.type, id: f.id, geometry: f.geometry, properties: q };
    });
    return { features: out, approved: okd };
  }
  /* site controls: the finished list is made in pack(), so it can be made again from the same reading (again()) when a
     person in dev mode changes something. With nothing changed the list is exactly the one read. */
  var BASE = {};
  function build(url, features, approved) {
    var list = features.map(normalise).filter(function (p) { return p.id && p.name && p.lng !== null && p.lat !== null; });
    list.forEach(function (p) { p.approved = !!(approved && approved[p.id]); });
    return pack(BASE[url] = list);
  }
  function again() { return pack(BASE[DEFAULT_URL] || []); }
  function base() { return BASE[DEFAULT_URL] || []; }
  function pack(list) {
    if (window.VDMSite) list = VDMSite.projects(list, window.VDMData);
    var byId = {}; list.forEach(function (p) { byId[p.id] = p; });
    var sum = 0, count = 0; list.forEach(function (p) { if (p.cost !== null) { sum += p.cost; count++; } });
    return { projects: list, byId: byId, total: { sum: sum, count: count, of: list.length, text: totalText(sum) } };
  }

  var cache = {}, raw = {}, seen = {}, pend = null;
  function lay(url, answers) {
    seen[url] = JSON.stringify(answers.map(function (a) { return [a.key, a.item, a.answer, a.value || '']; }).sort());
    if (!answers.length) return Promise.resolve(build(url, raw[url]));
    if (!pend) pend = getJSON(PENDING_URL, 4000).then(function (j) { if (!j) pend = null; return j; });
    return pend.then(function (j) { var o = overlay(raw[url], answers, j); return build(url, o.features, o.approved); });
  }
  function load(url) {
    url = url || DEFAULT_URL;
    if (cache[url]) return cache[url];
    var said = readAnswers();
    return (cache[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error('projects: ' + r.status + ' ' + url); return r.json(); }).then(function (j) {
      raw[url] = j.features || j;
      return said.then(function (a) { return lay(url, a || []); });
    }));
  }
  /* the answers again: resolves to the list as it now stands, or null when nothing has changed or the service is silent */
  function refresh(url) {
    url = url || DEFAULT_URL;
    if (!LIVE || !raw[url]) return Promise.resolve(null);
    return readAnswers().then(function (a) {
      if (!a) return null; var was = seen[url];
      return lay(url, a).then(function (d) { if (seen[url] === was) return null; cache[url] = Promise.resolve(d); return d; });
    });
  }

  window.VDMData = { load: load, refresh: refresh, overlay: overlay, again: again, base: base /* site controls */, money: money, CATEGORIES: CATEGORIES, STATUSES: STATUSES, SITE: SITE };
})();
