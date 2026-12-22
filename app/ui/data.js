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
  var DEFAULT_URL = new URL('../data/projects.json', here).href;

  var CATEGORIES = {
    nonTourism: { key: 'nonTourism', label: 'Non-Tourism', color: '#1c40b4', order: 1 },
    tourism: { key: 'tourism', label: 'Tourism', color: '#5ba727', order: 2 },
    transportation: { key: 'transportation', label: 'Transportation', color: '#5de2ef', order: 3 }
  };
  var STATUSES = {
    planned: { key: 'planned', label: 'Planned', order: 1 },
    construction: { key: 'construction', label: 'Under Construction', order: 2 }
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

  var cache = {};
  function load(url) {
    url = url || DEFAULT_URL;
    if (cache[url]) return cache[url];
    return (cache[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error('projects: ' + r.status + ' ' + url); return r.json(); }).then(function (j) {
      var list = (j.features || j).map(normalise).filter(function (p) { return p.id && p.name && p.lng !== null && p.lat !== null; });
      var byId = {}; list.forEach(function (p) { byId[p.id] = p; });
      var sum = 0, count = 0; list.forEach(function (p) { if (p.cost !== null) { sum += p.cost; count++; } });
      return { projects: list, byId: byId, total: { sum: sum, count: count, of: list.length, text: money(sum) } };
    }));
  }

  window.VDMData = { load: load, money: money, CATEGORIES: CATEGORIES, STATUSES: STATUSES, SITE: SITE };
})();
