/* VDM tile system (main thread). Load after core.js and before any feature module.
 * Streams map data around the view: each layer names a tile zoom, a range and a builder that runs in the shared
 * worker pool (app/engine/worker.js); the result is placed under a group carrying the tile's matrix, so a layer's
 * positions are tile-local metres (origin at the tile centre, X east, Y up, Z south). See app/CONTRACT.md.
 *
 * ctx.tiles: addLayer(spec), removeLayer(id), update(ctx) (core calls it before every frame), busy(), stats()
 *   spec options beyond the contract: center(view) -> {x, z} (where range and minRange are measured from; default
 *   view.target), demSize / demZoom ('dem' layers), ground: false / groundZoom (vector layers; default groundZoom is one
 *   below the tile zoom, at most 13), skipGuide: false. tile (onTile, onRemove) carries z, x, y, key, size, k, kx, kz, lng,
 *   lat, wx, wz, matrix, guide, and on the Guide's engine latN / latS: local Z runs linearly in latitude from -size/2 at
 *   latN to +size/2 at latS, so wx + kx * x, wz + kz * z is exact for every point. stats().elevation counts elevation
 *   tiles loaded and asked for.
 *   Kept tiles (2026-12-21): a tile that leaves the view is HIDDEN, not thrown away, up to a memory budget
 *   (ctx.quality.tileCache bytes, the worker data's size), so coming back to a place already seen is instant; the oldest
 *   hidden tiles go first. A layer whose drawing lives outside its tile object (a registry, merged buckets) gives
 *   spec.onHide(tile, obj) / spec.onShow(tile, obj); spec.cache: false turns keeping off for a layer. A tile is never
 *   taken away before what replaces it has arrived (a rebuild keeps the old one on screen).
 *   Order of work: layers marked spec.base (the ground surface itself) first, then nearer and coarser tiles before
 *   finer ones. While the camera flies somewhere (ctx.flightView()), tiles are asked for where it will land, nothing is
 *   hidden on the way, and finished tiles are put on screen within a time budget per frame (no stalls).
 *   ctx.tiles.calm(): true when every tile the current view wants is on screen (VDM.ready / VDM.isCalm build on it).
 * ctx.ground: height(x, z) world Y of the ground at a world point (metres above the valley floor times the tile scale k,
 *             so it matches the tile meshes exactly; 0 where no elevation has loaded yet), heightAt(lng, lat) -> Promise
 *             of true metres above the valley floor, base(lng, lat) the valley floor itself in metres above sea level.
 */
(function () {
  'use strict';
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var WORKER_URL = new URL('worker.js', SRC).href, BASE_URL = new URL('../data/ground-base.json', SRC).href, CUTS_URL = new URL('../data/ground-cuts.json', SRC).href;
  var TILEJSON = 'https://tiles.openfreemap.org/planet', DEM_MAX = 13, OMT_MAX = 14, MAX_FETCH = 6;

  // picture mode: hold the clock from page start (the map's own loading runs in MapLibre's workers) until tiles settle
  var bootHold = VDM.hold ? VDM.hold() : null;

  VDM.use({ id: 'tiles', init: function (ctx) {
    var T = ctx.THREE, geo = ctx.geo, Q = ctx.quality;
    /* world <-> mercator: the engine's own rule (core-guide.js: the Guide's linear frame; core.js: mercator metres) */
    var MX0 = (geo.origin.lng + 180) / 360, MY0 = mercY(geo.origin.lat), S0 = geo.S0;
    var toM = geo.toMerc || function (x, z) { return { mx: MX0 + x * S0, my: MY0 + z * S0 }; };
    var fromM = geo.fromMerc || function (mx, my) { return { x: (mx - MX0) / S0, z: (my - MY0) / S0 }; };
    /* The lowest ground (2026-12-23): nothing on the map lies more than 60 m under the valley floor surface, except in Black Canyon,
       the Colorado's gorge from Hoover Dam down to Lake Mohave: there the river (197 m above the sea) lies up to 450 m under that
       surface and the height data is taken as it is. The box [west, south, east, north] holds the whole gorge and nothing else that
       lies below the limit, so along its own edges both rules give the same height. worker.js is told the same box.
       &canyon=0: the limit everywhere, as before (for comparison pictures). */
    var FLOOR = -60, CANYON = ctx.query.get('canyon') === '0' ? null : [-114.79, 35.73, -114.575, 36.035];
    function floorAt(lng, lat) { return CANYON && lng > CANYON[0] && lng < CANYON[2] && lat > CANYON[1] && lat < CANYON[3] ? -1e4 : FLOOR; }
    /* Ground cuts (2026-12-23): app/data/ground-cuts.json, a list of { "id", "to": height on the map in metres, "ring": [[lng, lat], ...], "why" }.
       Inside a ring the ground is lowered to `to` wherever the height data lies above it (never raised), with an upright wall along the ring;
       outside every ring nothing changes. A model that stands in a cut brings its own rock edges. The workers read the same file before
       they build their first tile (worker.js; the ground as it is drawn: farview.worker.js, farview.js), so a cut arrives with the
       ground. An empty list or no file: CUTS stays null and none of this runs. &gcuts=0: no cuts, for comparison pictures. */
    var CUTS = null, CUTS_ON = ctx.query.get('gcuts') !== '0';
    function readCuts(d) {
      var out = [], pts = 0;
      if (Array.isArray(d)) for (var i = 0; i < d.length && out.length < 24; i++) { var c = d[i], r = c && c.ring, ok = !!c && typeof c.to === 'number' && isFinite(c.to) && Array.isArray(r) && r.length > 2 && pts + r.length <= 120, a = [], b = [1e9, 1e9, -1e9, -1e9];
        for (var j = 0; ok && j < r.length; j++) { var x = +r[j][0], y = +r[j][1]; if (!isFinite(x) || !isFinite(y)) { ok = false; break; } a.push(x, y); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
        if (ok) { pts += r.length; out.push({ id: c.id, to: c.to, r: a, b: b }); } else console.warn('ground-cuts.json: entry ' + (i + 1) + ' is left out (it needs "to" and a "ring" of 3 or more points; at most 120 points in all)'); }
      return out.length ? out : null;
    }
    function cutTo(lng, lat) {
      var to = 1e9;
      for (var i = 0; i < CUTS.length; i++) { var c = CUTS[i], b = c.b, r = c.r, n = r.length, q = false; if (c.to >= to || lng < b[0] || lng > b[2] || lat < b[1] || lat > b[3]) continue;
        for (var j = 0, k = n - 2; j < n; k = j, j += 2) if ((r[j + 1] > lat) !== (r[k + 1] > lat) && lng < (r[k] - r[j]) * (lat - r[j + 1]) / (r[k + 1] - r[j + 1]) + r[j]) q = !q;
        if (q) to = c.to; }
      return to;
    }
    if (Q.save) MAX_FETCH = 4;   // phones: fewer tiles in the making at once, so less memory in flight (it was the peaks, not the rest, that ran high)
    var nW = Q.tier === 'low' ? 1 : 2, perWorker = Math.max(1, Math.floor(MAX_FETCH / nW)) + 1;
    var HIGHQ = Q.tier !== 'low', CACHE = !ctx.shot && ctx.query.get('keep') !== '0',   // &keep=0: the old way (drop at once), for comparison
      CACHE_BYTES = Q.tileCache || (HIGHQ ? 384 : 96) * 1048576, CACHE_N = Q.save ? 260 : HIGHQ ? 1600 : 500, cacheBytes = 0, cacheN = 0, arrivals = [], flying = false, preIn = 0;
    var jobsDone = 0, workers = [], layers = [], byId = {}, queue = [], jobs = {}, jobSeq = 0, inflight = 0;
    var template = null, templateFailed = false, maskV = ctx.mask.version, missing = {}, warned = {};
    var root = new T.Group(); root.name = 'tiles'; ctx.scene.add(root);

    function mercY(lat) { return (180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))) / 360; }
    function latOf(my) { return (360 / Math.PI) * Math.atan(Math.exp((180 - my * 360) * Math.PI / 180)) - 90; }
    function warnOnce(k, text) { if (warned[k]) return; warned[k] = 1; console.warn('tiles: ' + text); }

    /* ---------- workers ---------- */
    /* Picture mode runs the worker code on the main thread (one "inline" worker): the picture tool's virtual clock
       waits for main-thread fetches but not for web workers, so this is what makes pictures wait for every tile. */
    var INLINE = !!ctx.shot && ctx.query.get('workers') !== '1', inlineLoading = false;
    if (INLINE) {
      nW = 1; perWorker = MAX_FETCH; inlineLoading = true;
      var px = { jobs: 0, index: 0, q: [], real: null, onmessage: null, postMessage: function (m) { if (this.real) this.real.postMessage(m); else this.q.push(m); } };
      var tag = document.createElement('script'); tag.src = WORKER_URL;
      tag.onload = function () { px.real = window.VDMInlineWorker; px.real.onmessage = function (ev) { px.onmessage(ev); }; px.q.forEach(function (m) { px.real.postMessage(m); }); px.q = []; inlineLoading = false; ctx.requestFrame(); };
      tag.onerror = function () { inlineLoading = false; warnOnce('inl', 'worker.js did not load'); };
      document.head.appendChild(tag);
      px.postMessage({ type: 'init', groundBase: BASE_URL, groundCuts: CUTS_ON ? CUTS_URL : null, canyon: CANYON, maxFetch: MAX_FETCH }); px.onmessage = onMessage; workers.push(px);
    }
    for (var i = 0; i < (INLINE ? 0 : nW); i++) spawn(i);
    /* phones (Q.save): the worker is let go when nothing has been asked of it for 1.5 s, and made again when a tile is next wanted.
       What a worker used while it built tiles stays taken for a long while after; ending it gives all of it back at once. Its
       files are in the browser's cache, so a new one is ready in a moment. If its files do not load (the line dropped just then),
       its tiles go back in the queue and another is tried 3 s later. Computers keep their workers for the visit, as before. */
    var scriptUrls, idleSince, spawnAfter;
    function spawn(i) {
      var w = new Worker(WORKER_URL); w.jobs = 0; w.index = i;
      w.onmessage = function (ev) { onMessage(ev); };
      w.onerror = function (e) { warnOnce('werr', 'worker error: ' + (e && e.message || e)); };
      w.postMessage({ type: 'init', groundBase: BASE_URL, groundCuts: CUTS_ON ? CUTS_URL : null, canyon: CANYON, maxFetch: Math.max(1, Math.floor(MAX_FETCH / nW)), demKeep: Q.save ? 16 : 0 });
      if (template) w.postMessage({ type: 'template', template: template });
      (scriptUrls || []).forEach(function (u) { w.postMessage({ type: 'script', url: u }); });
      workers[i] = w; return w;
    }
    function endWorker(w) { w.onmessage = w.onerror = null; w.terminate(); w.ended = true;
      for (var id in jobs) { var j = jobs[id]; if (j.w !== w) continue; delete jobs[id]; inflight--; if (j.pre) { preIn--; j.t.pre = false; } if (j.t.state === 'building') j.t.state = 'queued'; requeue = true; } }
    /* a worker to talk to; null while a failed one waits for its next try */
    function awake() { var w = workers[0]; if (!Q.save || !w || !w.ended) return w; if (spawnAfter > performance.now()) return null; return spawn(0); }
    function workerRest() {
      if (!Q.save || INLINE || !workers[0] || workers[0].ended) return; var now = performance.now();
      if (inflight || queue.length || arrivals.length || heightWaits || baseLoading || !template) { idleSince = 0; return; }
      if (!idleSince) idleSince = now; else if (now - idleSince > 1500) { idleSince = 0; endWorker(workers[0]); }
    }
    fetch(TILEJSON).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) {
      template = j.tiles && j.tiles[0]; if (!template) throw new Error('no tile address in the TileJSON');
      workers.forEach(function (w) { if (!w.ended) w.postMessage({ type: 'template', template: template }); }); dispatch(); ctx.requestFrame(); holdCheck();
    }).catch(function (e) { templateFailed = true; warnOnce('tj', 'the vector tile address did not load (' + (e && e.message || e) + '); vector layers stay empty'); dispatch(); holdCheck(); });

    /* ---------- the valley floor and the elevation seen so far (for ctx.ground) ---------- */
    var heightWaits = 0, baseLoading = true, baseGrid = null, demCache = {}, demOrder = [], DEM_KEEP = Q.save ? 24 : 96, demWait = {};
    var cutsRead = !CUTS_ON ? Promise.resolve() : fetch(CUTS_URL).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { CUTS = readCuts(d); ctx.ground.cuts = CUTS; }).catch(function (e) { warnOnce('cuts', 'ground-cuts.json could not be read, no cuts: ' + (e && e.message || e)); });
    Promise.all([fetch(BASE_URL).then(function (r) { return r.json(); }), cutsRead]).then(function (r2) { var d = r2[0];   // (both are in before any height is answered)
      var bin = atob(d.data), n = bin.length >> 1, a = new Float32Array(n);
      for (var i = 0; i < n; i++) { var v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); a[i] = v > 32767 ? v - 65536 : v; }
      baseGrid = { w: d.west, n: d.north, nx: d.nx, ny: d.ny, dlng: d.dlng, dlat: d.dlat, v: a };
    }).catch(function (e) { warnOnce('base', 'ground-base.json did not load: ' + (e && e.message || e)); })
      .then(function () { baseLoading = false; ctx.requestFrame(); holdCheck(); });
    function base(lng, lat) {
      var g = baseGrid; if (!g) return 600;
      var fx = (lng - g.w) / g.dlng, fy = (g.n - lat) / g.dlat;
      if (fx < 0) fx = 0; if (fy < 0) fy = 0; if (fx > g.nx - 1.001) fx = g.nx - 1.001; if (fy > g.ny - 1.001) fy = g.ny - 1.001;
      var i = fx | 0, j = fy | 0, u = fx - i, t = fy - j, k = j * g.nx + i, v = g.v;
      return (v[k] * (1 - u) + v[k + 1] * u) * (1 - t) + (v[k + g.nx] * (1 - u) + v[k + g.nx + 1] * u) * t;
    }
    function keepDem(z, x, y, e) {
      var key = z + '/' + x + '/' + y;
      if (e && !demCache[key]) { demCache[key] = e; demOrder.push(key); while (demOrder.length > DEM_KEEP) delete demCache[demOrder.shift()]; }
      var w = demWait[key]; if (w) { delete demWait[key]; heightWaits -= w.length; w.forEach(function (f) { f(); }); holdCheck(); }
    }
    function askDem(m) { var w = awake(); if (w) w.postMessage(m); else setTimeout(function () { askDem(m); }, 1000); }
    /* metres above the valley floor at a mercator point from the best loaded elevation tile, or null */
    function heightMerc(mx, my) {
      for (var z = DEM_MAX; z >= 5; z--) {
        var P = 256 * Math.pow(2, z), tx = Math.floor(mx * P / 256), ty = Math.floor(my * P / 256), dk = z + '/' + tx + '/' + ty, e = demCache[dk];
        if (!e) continue;
        if (demOrder[demOrder.length - 1] !== dk) { var oi = demOrder.indexOf(dk); if (oi >= 0) { demOrder.splice(oi, 1); demOrder.push(dk); } }   // recently used stays
        var gx = mx * P - 0.5 - tx * 256, gy = my * P - 0.5 - ty * 256;
        gx = Math.max(0, Math.min(254.999, gx)); gy = Math.max(0, Math.min(254.999, gy));
        var i = gx | 0, j = gy | 0, u = gx - i, t = gy - j, k = j * 256 + i;
        var el = (e[k] * (1 - u) + e[k + 1] * u) * (1 - t) + (e[k + 256] * (1 - u) + e[k + 257] * u) * t, lng = mx * 360 - 180, lat = latOf(my), h = el - base(lng, lat), lo = h < FLOOR ? floorAt(lng, lat) : FLOOR;
        if (h < lo) h = lo; if (CUTS) h = Math.min(h, cutTo(lng, lat));
        return h;
      }
      return null;
    }
    /* The feather where the real ground meets the Guide's flat box floor (the far view's rule, one definition for every
       module): at the floor height `edge` inside ctx.guideBox and out to `a` metres from it, the real ground from `b`
       metres, smoothstep between; distance is measured in world metres outside the box. A core may set ctx.ground.feather
       first; otherwise these numbers. Without a Guide box (the old core) nothing is feathered. */
    var FE = (ctx.ground && ctx.ground.feather) || { a: 300, b: 1500, edge: -0.3 };
    var NOFE = ctx.query.get('feather') === '0';   // &feather=0: the raw ground, for before/after pictures only
    function boxDist(x, z) { var B = ctx.guideBox; if (!B || NOFE) return Infinity; var dx = Math.max(B.x0 - x, 0, x - B.x1), dz = Math.max(B.z0 - z, 0, z - B.z1); return Math.sqrt(dx * dx + dz * dz); }
    function featherAt(x, z, h) {
      var d = boxDist(x, z); if (d >= FE.b) return h;
      var t = Math.min(1, Math.max(0, (d - FE.a) / (FE.b - FE.a))); return FE.edge + (h - FE.edge) * t * t * (3 - 2 * t);
    }
    function rawHeight(x, z) { var m = toM(x, z), h = heightMerc(m.mx, m.my); return h === null ? 0 : geo.linear ? h : h * geo.kAt(latOf(m.my)); }
    ctx.ground = {
      feather: FE, featherAt: featherAt, boxDistance: boxDist, rawHeight: rawHeight,
      height: function (x, z) { return featherAt(x, z, rawHeight(x, z)); },
      heightAt: function (lng, lat) {
        var mx = (lng + 180) / 360, my = mercY(lat), P = Math.pow(2, DEM_MAX), tx = Math.floor(mx * P), ty = Math.floor(my * P), key = DEM_MAX + '/' + tx + '/' + ty;
        return new Promise(function (res) {
          function done() { var h = heightMerc(mx, my), w = geo.toWorld(lng, lat); res(featherAt(w.x, w.z, h === null ? 0 : h)); }
          if (demCache[key] && baseGrid) return done();
          (demWait[key] = demWait[key] || []).push(function () { if (baseGrid) done(); else setTimeout(done, 300); }); heightWaits++;
          askDem({ type: 'dem', z: DEM_MAX, x: tx, y: ty }); holdCheck();
        });
      },
      base: base, canyon: CANYON, cuts: null,
      /* the height a ground cut lowers the ground to at a world point, or null outside every cut */
      cutAt: function (x, z) { if (!CUTS) return null; var m = toM(x, z), t = cutTo(m.mx * 360 - 180, latOf(m.my)); return t < 1e8 ? t : null; }
    };

    /* ---------- layers ---------- */
    function addLayer(spec) {
      if (!spec || !spec.id || byId[spec.id]) throw new Error('tiles.addLayer: a unique id is needed');
      if (!spec.worker || !spec.worker.script || !spec.worker.fn) throw new Error('tiles.addLayer ' + spec.id + ': worker {script, fn} is needed');
      var src = spec.source || 'omt', z = spec.zoom | 0;
      if (src === 'omt' && z > OMT_MAX) { warnOnce('z' + spec.id, spec.id + ': vector tiles stop at zoom 14; using 14'); z = OMT_MAX; }
      var L = { id: spec.id, spec: spec, src: src, z: z, tiles: {}, root: new T.Group(), n: 0, demSize: spec.demSize || 65 };
      L.root.name = 'tiles:' + spec.id; root.add(L.root);
      if (src === 'dem') L.demZoom = spec.demZoom !== undefined ? spec.demZoom : Math.max(0, Math.min(DEM_MAX, Math.round(z + Math.log(Math.max(2, L.demSize - 1) / 256) / Math.LN2)));
      /* vector layers: elevation one zoom below the tile by default, so a job needs at most 2 x 2 elevation tiles (its quarter
         of one plus the one-pixel margin) and four neighbouring jobs share them */
      else L.demZoom = spec.ground === false ? -1 : Math.min(DEM_MAX, spec.groundZoom || Math.max(0, z - 1));
      var url = new URL(spec.worker.script, location.href).href;
      (scriptUrls = scriptUrls || []).push(url); workers.forEach(function (w) { if (!w.ended) w.postMessage({ type: 'script', url: url }); });
      layers.push(L); byId[spec.id] = L; ctx.requestFrame();
      return { id: spec.id, root: L.root };
    }
    function removeLayer(id) {
      var L = byId[id]; if (!L) return;
      for (var k in L.tiles) dropTile(L, L.tiles[k]);
      root.remove(L.root); layers.splice(layers.indexOf(L), 1); delete byId[id];
      queue = queue.filter(function (q) { return q.L !== L; });
    }
    function dropTile(L, t) {
      if (t.hidden) { t.hidden = false; cacheBytes -= t.bytes || 0; cacheN--; }
      if (t.obj && L.spec.onRemove) { try { L.spec.onRemove(t.info, t.obj); } catch (e) { console.error(e); } }
      if (t.group) { L.root.remove(t.group); }
      t.obj = null; t.group = null; t.state = 'gone'; delete L.tiles[t.key];
    }

    /* keep a tile that leaves the view (hidden) when it has something drawn and the layer allows it; else drop it */
    function retire(L, t) {
      if (CACHE && t.obj && L.spec.cache !== false) hideTile(L, t); else dropTile(L, t);
    }
    function hideTile(L, t) {
      if (t.hidden) return; t.hidden = true; t.hiddenAt = performance.now(); t.wanted = false;
      if (t.group) t.group.visible = false;
      if (L.spec.onHide && t.obj) { try { L.spec.onHide(t.info, t.obj); } catch (e) { console.error(e); } }
      cacheBytes += t.bytes || 0; cacheN++;
    }
    function showTile(L, t) {
      if (!t.hidden) return; t.hidden = false; cacheBytes -= t.bytes || 0; cacheN--;
      if (t.group) t.group.visible = true;
      if (L.spec.onShow && t.obj) { try { L.spec.onShow(t.info, t.obj); } catch (e) { console.error(e); } }
      if (t.group && ctx.sunDirty) ctx.sunDirty();
      ctx.requestFrame();
    }
    /* over the memory budget: the tiles hidden longest ago go first */
    /* pinned tiles (the opening view's: pinVisible()) go last, and only past 1.5 times the budget */
    function trimCache() {
      if (cacheBytes <= CACHE_BYTES && cacheN <= CACHE_N) return;
      var all = [];
      layers.forEach(function (L) { for (var k in L.tiles) { var t = L.tiles[k]; if (t.hidden && t.state !== 'building') all.push([L, t]); } });
      all.sort(function (a, b) { return (a[1].pin ? 1 : 0) - (b[1].pin ? 1 : 0) || a[1].hiddenAt - b[1].hiddenAt; });
      for (var i0 = 0; i0 < all.length && (cacheBytes > CACHE_BYTES || cacheN > CACHE_N); i0++) { if (all[i0][1].pin) break; dropTile(all[i0][0], all[i0][1]); }
      all = all.filter(function (e) { return e[0].tiles[e[1].key] === e[1]; });
      for (var i1 = 0; i1 < all.length && (cacheBytes > CACHE_BYTES * 1.5 || cacheN > CACHE_N * 1.5); i1++) dropTile(all[i1][0], all[i1][1]);

    }
    /* the size of a worker result (its typed arrays, one level deep): what a kept tile costs */
    function sizeOf(d) {
      var n = 0; if (!d) return 0;
      for (var k in d) { var v = d[k]; if (v && v.byteLength !== undefined) n += v.byteLength; else if (v && typeof v === 'object') for (var k2 in v) { var w = v[k2]; if (w && w.byteLength !== undefined) n += w.byteLength; } }
      return n;
    }

    /* A tile's frame. Local X is linear in longitude (exact in every engine). In the Guide's linear world (geo.linear) local
       Z is made linear in LATITUDE across the tile (the worker converts every vertex), so the one matrix below places every
       point exactly, not only the tile edges: local z = -size/2 at the north edge (latN), +size/2 at the south edge (latS).
       wz / kz / lat describe that frame (lat = (latN + latS) / 2, the latitude of local z = 0). On the older mercator core
       the mercator frame is already exact and geo.tile is used as it is. */
    function tileInfo(z, x, y) {
      var g = geo.tile(z, x, y), n = Math.pow(2, z);
      var o = { z: z, x: x, y: y, key: z + '/' + x + '/' + y, size: g.size, k: g.k, kx: g.kx || g.k, kz: g.kz || g.k, lng: g.lng, lat: g.lat, wx: g.wx, wz: g.wz, matrix: g.matrix };
      if (geo.linear && ctx.query.get('exactframe') !== '0') {   // &exactframe=0: the plain tile matrix, for before/after pictures
        var latN = latOf(y / n), latS = latOf((y + 1) / n), zN = geo.toWorld(g.lng, latN).z, zS = geo.toWorld(g.lng, latS).z;
        o.latN = latN; o.latS = latS; o.lat = (latN + latS) / 2; o.wz = (zN + zS) / 2; o.kz = (zS - zN) / g.size;
        o.matrix = new T.Matrix4().makeScale(o.kx, 1, o.kz).setPosition(o.wx, 0, o.wz);
      }
      return o;
    }

    /* which tiles a layer wants now: within range of the view target, outside minRange, nearest first, capped */
    var stamp = 0;
    function rangeOf(sp, V, kv) { return [(typeof sp.range === 'function' ? sp.range(V) : sp.range) * kv, (typeof sp.minRange === 'function' ? sp.minRange(V) : sp.minRange || 0) * kv]; }
    /* A view asked for ahead of time (ctx.tiles.prefetch): its tiles on every layer are loaded and kept hidden until the
       camera gets there; paused layers (ctx.tiles.pause) ask for nothing for the current view but still load the prefetch. */
    var PV = null, curPvw = null, paused = null;
    function pvList(L, kv) {
      if (!PV || ctx.shot) return null;
      var sp = L.spec, rr = rangeOf(sp, PV.view, kv), by = {}, w = [];
      if (!(rr[0] > 0)) return null;
      collect(L, PV.view, rr[0], rr[1], by, w, true); w.sort(function (a, b) { return a.d - b.d; });
      var max = sp.maxTiles || 40; if (w.length > max) w.length = max; return w;
    }
    function isPaused(L) { if (!paused) return false; for (var i = 0; i < paused.length; i++) { var m = paused[i]; if (m instanceof RegExp ? m.test(L.id) : (L.id === m || L.id.indexOf(m) === 0)) return true; } return false; }
    function select(L, V, D) {
      var sp = L.spec, kv = geo.linear ? 1 : V.k || 1, rr = rangeOf(sp, D || V, kv), r = rr[0], mr = rr[1];
      var max = sp.maxTiles || 40, byKey = {}, want = [];
      stamp++;
      curPvw = pvList(L, kv);
      if (isPaused(L)) { finishSelect(L, [], max, r, sp, true); return; }
      if (!collect(L, D || V, r, mr, byKey, want)) return;
      if (D) {   /* flying: ask for what the landing view needs; of the view on the way only the ground itself, and what is already loaded stays */
        var fetchOnWay = sp.base && !sp.flightKeepOnly, rc = rangeOf(sp, V, kv), by2 = fetchOnWay ? byKey : {}, w2 = fetchOnWay ? want : [];
        collect(L, V, rc[0], rc[1], by2, w2);
        if (!fetchOnWay) w2.forEach(function (e) { var t = L.tiles[e.key]; if (t && t.obj) { t.seen = stamp; t.wanted = false; if (t.hidden) showTile(L, t); } });
        want.sort(function (a, b) { return a.d - b.d; });
        if (want.length > max) want.length = max;
        finishSelect(L, want, max, r, sp, !sp.base);   // the ground's own levels follow the camera on the way (kept tiles come back at once), the rest waits
        return;
      }
      /* picture mode: the picture tool lays the page out shorter than its window (813 of 900 px) and grows it to the full
         height just before the picture. On the MapLibre core that moves the camera back by the same factor, so the last
         frame wanted tiles nobody had asked for and the picture showed them "building". Load what that last view wants
         too. (The Guide's camera keeps its distance on a resize, so on core-guide.js this is off.) */
      if (SHOT_GROW > 1.001) {
        var V2 = shotView(V);
        collect(L, V2, (typeof sp.range === 'function' ? sp.range(V2) : sp.range) * kv, (typeof sp.minRange === 'function' ? sp.minRange(V2) : sp.minRange || 0) * kv, byKey, want);
        max = Math.ceil(max * 1.5);
      }
      want.sort(function (a, b) { return a.d - b.d; });
      if (want.length > max) want.length = max;
      finishSelect(L, want, max, r, sp);
    }
    var SHOT_GROW = (ctx.shot && ctx.engine !== 'guide' && ctx.query.get('grow') !== '0' && window.innerHeight > 0 && window.outerHeight > window.innerHeight + 1) ? window.outerHeight / window.innerHeight : 1, sv = null;
    function shotView(V) {
      if (!sv) { sv = {}; } for (var k in V) sv[k] = V[k];
      sv.dist = V.dist * SHOT_GROW;
      if (V.eye && V.target) sv.eye = V.target.clone().add(V.eye.clone().sub(V.target).multiplyScalar(SHOT_GROW));
      return sv;
    }
    /* add the tiles one view wants to want[] (nearest distance per key); mark the loaded tiles it may keep */
    function collect(L, V, r, mr, byKey, want, passive) {
      var sp = L.spec, n = Math.pow(2, L.z), rk = r * 1.3, c = sp.center ? sp.center(V) : V.target, cx = c.x, cz = c.z;
      var m0 = toM(cx - rk, cz - rk), m1 = toM(cx + rk, cz + rk), GB = sp.skipGuide !== false && ctx.guideBox;
      var x0 = Math.max(0, Math.floor(m0.mx * n)), x1 = Math.min(n - 1, Math.floor(m1.mx * n));
      var y0 = Math.max(0, Math.floor(m0.my * n)), y1 = Math.min(n - 1, Math.floor(m1.my * n));
      if ((x1 - x0 + 1) * (y1 - y0 + 1) > 40000) { warnOnce('big' + L.id, L.id + ': range covers too many tiles at zoom ' + L.z + '; lower the range or the zoom'); return false; }
      for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) {
        var w0 = fromM(x / n, y / n), w1 = fromM((x + 1) / n, (y + 1) / n), bx0 = w0.x, bz0 = w0.z, bx1 = w1.x, bz1 = w1.z;
        if (GB && bx0 >= GB.x0 && bx1 <= GB.x1 && bz0 >= GB.z0 && bz1 <= GB.z1) continue;   // wholly inside the Guide's own scene: never drawn
        var dx = Math.max(bx0 - cx, 0, cx - bx1), dz = Math.max(bz0 - cz, 0, cz - bz1), near = Math.sqrt(dx * dx + dz * dz);
        if (near > rk) continue;
        var fx = Math.max(Math.abs(bx0 - cx), Math.abs(bx1 - cx)), fz = Math.max(Math.abs(bz0 - cz), Math.abs(bz1 - cz)), far = Math.sqrt(fx * fx + fz * fz);
        var key = L.z + '/' + x + '/' + y, t = L.tiles[key];
        if (near <= r && (!mr || far > mr)) { var e = byKey[key]; if (!e) { e = byKey[key] = { x: x, y: y, key: key, d: near }; want.push(e); } else if (near < e.d) e.d = near; }
        /* (a tile just out of range that is loaded stays; one that has nothing yet and still waits its turn is let go, 2026-12-23: kept, it was
           never sent for, since the queue takes only wanted tiles, and stats() counted it as on its way for as long as the view stood) */
        else if (!passive && t && (t.obj || t.state !== 'queued') && (!mr || far > mr / 1.3) && t.seen !== stamp) { t.seen = stamp; t.wanted = false; t.d = near; }
      }
      return true;
    }
    function newTile(L, w, GB) {
      var t2 = L.tiles[w.key] = { key: w.key, z: L.z, x: w.x, y: w.y, state: 'queued', obj: null, group: null };
      t2.info = tileInfo(L.z, w.x, w.y);
      if (GB) { var g = t2.info, lx0 = (GB.x0 - g.wx) / g.kx, lx1 = (GB.x1 - g.wx) / g.kx, lz0 = (GB.z0 - g.wz) / g.kz, lz1 = (GB.z1 - g.wz) / g.kz, hs = g.size / 2;
        t2.info.guide = (lx1 < -hs || lx0 > hs || lz1 < -hs || lz0 > hs) ? null : [lx0, lz0, lx1, lz1]; }
      return t2;
    }
    function finishSelect(L, want, max, r, sp, noRetire) {
      var GB = sp.skipGuide !== false && ctx.guideBox;
      for (var i = 0; i < want.length; i++) {
        var w = want[i], t2 = L.tiles[w.key];
        if (!t2) {
          if (missing[L.src + w.key]) continue;
          t2 = L.tiles[w.key] = { key: w.key, z: L.z, x: w.x, y: w.y, state: 'queued', obj: null, group: null };
          t2.info = tileInfo(L.z, w.x, w.y);
          /* the Guide's box in tile-local metres (null when the tile does not touch it): layers leave it clear */
          if (GB) { var g = t2.info, lx0 = (GB.x0 - g.wx) / g.kx, lx1 = (GB.x1 - g.wx) / g.kx, lz0 = (GB.z0 - g.wz) / g.kz, lz1 = (GB.z1 - g.wz) / g.kz, hs = g.size / 2;
            t2.info.guide = (lx1 < -hs || lx0 > hs || lz1 < -hs || lz0 > hs) ? null : [lx0, lz0, lx1, lz1]; }
        }
        t2.seen = stamp; t2.wanted = true; t2.d = w.d; t2.cur = stamp; t2.pvOnly = false;
        if (t2.hidden) showTile(L, t2);
      }
      if (curPvw) for (var pi = 0; pi < curPvw.length; pi++) {   // the prefetched view: loaded, kept, shown only when the current view wants it
        var pw = curPvw[pi], tp = L.tiles[pw.key];
        if (!tp) { if (missing[L.src + pw.key]) continue; tp = newTile(L, pw, GB); }
        if (tp.cur !== stamp) { tp.pvOnly = true; if (tp.seen !== stamp) tp.d = pw.d; tp.seen = stamp; if (tp.state === 'queued') tp.wanted = true; }
        if (tp.state !== 'loaded' || arrivals.some(function (a) { return a[0].t === tp; })) PV.left++;
      }
      curPvw = null;
      if (noRetire) { for (var k0 in L.tiles) { var t0 = L.tiles[k0]; if (t0.seen !== stamp) t0.wanted = false; } L.rnorm = r || 1; return; }
      // drop what is out of range; keep at most 1.5 x maxTiles (wanted first, then the nearest kept)
      var keep = [];
      for (var k in L.tiles) {
        var tt = L.tiles[k];
        if (tt.seen !== stamp) { if (tt.state === 'building') tt.keep = false; else if (tt.state === 'queued' && !tt.obj) dropTile(L, tt); else if (!tt.hidden) retire(L, tt); continue; }
        tt.keep = true; if (!tt.hidden) keep.push(tt);
      }
      if (keep.length > max * 1.5) {
        keep.sort(function (a, b) { return (a.wanted === b.wanted) ? a.d - b.d : a.wanted ? -1 : 1; });
        for (var q = Math.ceil(max * 1.5); q < keep.length; q++) { if (keep[q].state === 'building') keep[q].keep = false; else retire(L, keep[q]); }
      }
      L.rnorm = r || 1;
    }

    /* the feather for one job, in tile-local metres (null when the tile is beyond its reach). A layer that applies the far
       view's feather itself (params.frame.fa, as farview.js does today) or says feather: false gets the raw ground, so the
       feather is never applied twice. */
    function featherFor(L, t, params) {
      var B = ctx.guideBox, g = t.info; if (!B || NOFE || L.spec.feather === false || (params && params.frame && params.frame.fa !== undefined)) return null;
      var bx0 = (B.x0 - g.wx) / g.kx, bx1 = (B.x1 - g.wx) / g.kx, bz0 = (B.z0 - g.wz) / g.kz, bz1 = (B.z1 - g.wz) / g.kz, hs = g.size / 2, r = FE.b / Math.min(g.kx, g.kz) + 1;
      if (bx0 - r > hs || bx1 + r < -hs || bz0 - r > hs || bz1 + r < -hs) return null;
      return { box: [bx0, bz0, bx1, bz1], kx: g.kx, kz: g.kz, a: FE.a, b: FE.b, edge: FE.edge };
    }
    /* masks tagged 'plants' (a model's site where the real city stays but nothing should grow) reach only layers that ask for them: addLayer({ maskTags: ['plants'] }) */
    function masksFor(t, L) {
      var wantPlants = !!(L && L.spec && L.spec.maskTags && L.spec.maskTags.indexOf('plants') >= 0);
      var list = ctx.mask.list, inf = t.info, h = inf.size * Math.max(inf.kx || inf.k, inf.kz || inf.k) / 2, out = [], sig = [];
      for (var i = 0; i < list.length; i++) {
        var m = list[i], b = m.bbox;
        if (m.tag === 'plants' && !wantPlants) continue;
        if (b[2] < inf.wx - h || b[0] > inf.wx + h || b[3] < inf.wz - h || b[1] > inf.wz + h) continue;
        var a = new Float32Array(m.ring.length * 2);
        for (var j = 0; j < m.ring.length; j++) { a[2 * j] = (m.ring[j][0] - inf.wx) / (inf.kx || inf.k); a[2 * j + 1] = (m.ring[j][1] - inf.wz) / (inf.kz || inf.k); }
        out.push(a); sig.push(i);
      }
      return { rings: out, sig: sig.join(',') };
    }

    /* ---------- the queue and the pool ---------- */
    function rebuildQueue() {
      queue.length = 0;
      for (var i = 0; i < layers.length; i++) { var L = layers[i];
        /* the ground surface first (spec.base), then by distance, coarser layers a little ahead of finer ones */
        var pb = L.spec.base ? -1 : Math.max(0, L.z - 8) * 0.04;
        for (var k in L.tiles) { var t = L.tiles[k]; if (t.state === 'queued' && t.wanted) queue.push({ L: L, t: t, p: pb + 0.5 * t.d / L.rnorm }); } }
      queue.sort(function (a, b) { return a.p - b.p; });
    }
    function dispatch() {
      if (Q.save && queue.length && !awake()) return;
      while (queue.length && inflight < MAX_FETCH) {
        var q = queue[0], L = q.L, t = q.t, w = null;
        /* elevation is cached per worker: send a job to the worker that owns its elevation area when it has room */
        if (workers.length > 1 && L.demZoom >= 0) { var sh = Math.max(0, t.z - L.demZoom + 1), aw = workers[(((t.x >> sh) * 7 + (t.y >> sh) * 13) >>> 0) % workers.length]; if (aw.jobs < perWorker) w = aw; }
        if (!w) for (var i = 0; i < workers.length; i++) if (workers[i].jobs < perWorker && (!w || workers[i].jobs < w.jobs)) w = workers[i];
        if (!w) break;
        if (t.state !== 'queued' || !L.tiles[t.key]) { queue.shift(); continue; }
        if (L.src === 'omt' && !template) {
          if (!templateFailed) break;             // wait for the TileJSON
          queue.shift(); t.state = 'loaded'; continue; // no address: an empty tile, never retried
        }
        queue.shift();
        var params = L.spec.params, id = ++jobSeq, mk = L.spec.usesMask ? masksFor(t, L) : null;
        if (typeof params === 'function') { try { params = params(ctx.view); } catch (e) { console.error(e); params = {}; } }
        var fth = featherFor(L, t, params);
        t.state = 'building'; t.job = id; t.keep = true; if (mk) t.maskSig = mk.sig;
        jobs[id] = { L: L, t: t, w: w, pre: !!t.pre }; w.jobs++; inflight++; if (t.pre) preIn++;
        w.postMessage({ type: 'job', id: id, fn: L.spec.worker.fn, source: L.src, demZoom: L.demZoom, demSize: L.demSize, demPad: L.spec.demPad || 0, params: params || {},
          tile: { z: t.z, x: t.x, y: t.y, key: t.key, size: t.info.size, k: t.info.k, kx: t.info.kx, kz: t.info.kz, lng: t.info.lng, lat: t.info.lat, latN: t.info.latN, latS: t.info.latS, masks: mk ? mk.rings : [], guide: t.info.guide || null, feather: fth } });
      }
    }

    function onMessage(ev) {
      var m = ev.data;
      if (m.type === 'warn') { warnOnce(m.text, m.text); return; }
      if (m.type === 'dem') { keepDem(m.z, m.x, m.y, m.elev); return; }
      if (m.type !== 'done') return;
      var j = jobs[m.id]; if (!j) return;
      if (Q.save && m.error && /decoding libraries|no builder/.test(m.error)) { spawnAfter = performance.now() + 3000; endWorker(j.w);
        for (var dw in demWait) { var p3 = dw.split('/'); askDem({ type: 'dem', z: +p3[0], x: +p3[1], y: +p3[2] }); } return; }   // the heights it was still asked for too
      delete jobs[m.id]; j.w.jobs--; inflight--; jobsDone++; if (j.pre) { preIn--; j.t.pre = false; }
      if (m.dem) j.w.dem = { loads: m.dem.loads, asks: m.dem.asks };
      /* the result is put on screen in update(), a few each frame within a time budget (picture mode: at once) */
      if (ctx.shot) finish(j, m); else { if (j.pre) arrivals.push([j, m]); else arrivals.unshift([j, m]); dispatch(); ctx.requestFrame(); }
    }
    function finish(j, m) {
      var L = j.L, t = j.t, re = t.remask;
      if (byId[L.id] !== L || t.job !== m.id || t.state !== 'building') { dispatch(); return; }
      var keepHidden = false;
      if (!t.keep) { if (!CACHE || L.spec.cache === false || m.error || m.empty) { dropTile(L, t); dispatch(); return; } keepHidden = true; }
      if (m.error) { warnOnce('err' + L.id, L.id + ': the worker failed on ' + t.key + ': ' + m.error); }
      if (m.missing) missing[L.src + t.key] = 1;
      var obj = null;
      if (!m.error && !m.empty && L.spec.onTile) { try { obj = L.spec.onTile(t.info, m.data) || null; } catch (e) { warnOnce('ot' + L.id, L.id + ': onTile failed: ' + (e && e.stack || e)); } }
      if (Q.save && obj && obj.isObject3D) VX0.freeObj(obj);   // phones: the page's own copy goes once the graphics card has it (base/js/core.js)
      if (t.hidden) { t.hidden = false; cacheBytes -= t.bytes || 0; cacheN--; }
      if (t.obj && L.spec.onRemove) { try { L.spec.onRemove(t.info, t.obj); } catch (e2) { console.error(e2); } }
      if (t.group) { L.root.remove(t.group); t.group = null; }
      t.obj = obj; t.state = 'loaded'; t.bytes = obj ? sizeOf(m.data) : 0;
      if (obj) {
        var g = new T.Group(); g.name = L.id + ':' + t.key; g.matrixAutoUpdate = false; g.matrix.copy(t.info.matrix);
        g.add(obj); L.root.add(g); g.updateMatrixWorld(true); t.group = g; g.updateMatrixWorld = staticUMW;
        if (ctx.sunDirty) ctx.sunDirty();
      }
      if (!keepHidden && t.pvOnly && obj) keepHidden = true;   // asked for by a prefetched view only: kept hidden until the camera gets there
      if (keepHidden) { if (obj) hideTile(L, t); else dropTile(L, t); }
      if (re && t.state === 'loaded' && L.tiles[t.key] === t) { t.remask = false; if (masksFor(t, L).sig !== (t.maskSig || '')) { t.state = 'queued'; requeue = true; } }
      dispatch(); ctx.requestFrame();
    }
    /* finished tiles onto the screen: at least one a frame, then until about 5 ms (4 on the light level) are used */
    function drain() {
      if (!arrivals.length) return;
      var t0 = performance.now(), budget = Q.arrivalMs || (HIGHQ ? 5 : 4);
      while (arrivals.length) { var a = arrivals.shift(); try { finish(a[0], a[1]); } catch (e) { console.error(e); } if (performance.now() - t0 > budget) break; }
    }

    /* Choosing tiles is not redone every frame (2026-12-21, app/PERFORMANCE.md): it costs 2 to 3 ms a frame on a slow
       processor and the answer changes only when the view does. It runs when the view has moved by more than about 0.6% of
       its distance (at most every 90 ms while the camera moves), when a flight starts or ends, while a prefetch is loading,
       when the masks or the layers change, and every 400 ms in any case. &cuts=0 chooses every frame, as before. */
    var CUTS = ctx.query.get('cuts') !== '0', selT = -1e9, selV = { x: 0, z: 0, ex: 0, ez: 0, d: -1, n: -1, fl: false, pv: null }, requeue = false;
    function wantSelect(V, D, maskChanged) {
      if (ctx.shot || !CUTS || maskChanged || layers.length !== selV.n || !!D !== selV.fl || PV !== selV.pv || (PV && !PV.done)) return true;
      var now = performance.now(), s = selV, tol = Math.max(12, V.dist * 0.006), E = V.eye || V.target;
      var moved = Math.abs(V.target.x - s.x) > tol || Math.abs(V.target.z - s.z) > tol || Math.abs(E.x - s.ex) > tol || Math.abs(E.z - s.ez) > tol || Math.abs(V.dist - s.d) > V.dist * 0.006;
      if (!moved) return now - selT > 400;
      return now - selT > (window.VX && VX.moving ? 90 : 0);
    }
    /* A tile's content never moves after it is built: the matrices under a tile are worked out while it settles and then
       left alone (three.js otherwise recomputes every one of them for every render, hidden kept tiles included: 1 to 2 ms
       a frame on a slow processor). A hidden tile is skipped; a forced update (force = true) and a change in the number of
       objects directly under the tile's content still recompute. &cuts=0: as before. */
    var UMW = T.Object3D.prototype.updateMatrixWorld;
    function staticUMW(force) {
      if (!CUTS) return UMW.call(this, force);
      if (force) { UMW.call(this, true); return; }
      if (!this.visible) return;
      var o = this.children[0], nc = o ? o.children.length : -1;
      if ((this._umw = (this._umw || 0) + 1) <= 3 || nc !== this._nc) { this._nc = nc; UMW.call(this, false); }
    }
    function update(c) {
      var V = (c || ctx).view; if (!V || !layers.length) return;
      var maskChanged = ctx.mask.version !== maskV;
      if (maskChanged) {   // masks changed: rebuild the masked layers' tiles whose masks changed
        maskV = ctx.mask.version; requeue = true;
        layers.forEach(function (L) { if (!L.spec.usesMask) return;
          for (var k in L.tiles) { var t = L.tiles[k]; if (t.state === 'loaded' && masksFor(t, L).sig !== (t.maskSig || '')) t.state = 'queued'; else if (t.state === 'building') t.remask = true; } });
      }
      var PF = VX0 && VX0.PF, p0 = PF ? performance.now() : 0;   // the timing aid (core-guide.js, &perf=1)
      drain(); if (PF) p0 = PF.lap('~tiles.onscreen', p0);
      var D = !ctx.shot && ctx.flightView ? ctx.flightView() : null; flying = !!D;
      var sel = wantSelect(V, D, maskChanged);
      if (sel) {
        if (PV) PV.left = 0;
        for (var i = 0; i < layers.length; i++) select(layers[i], V, D);
        var E0 = V.eye || V.target; selT = performance.now(); selV.x = V.target.x; selV.z = V.target.z; selV.ex = E0.x; selV.ez = E0.z; selV.d = V.dist; selV.n = layers.length; selV.fl = !!D; selV.pv = PV;
      }
      if (PF) p0 = PF.lap('~tiles.choose', p0);
      if (PV && !PV.done && PV.left === 0 && performance.now() - PV.t0 > 50) { PV.done = true; PV.doneAt = performance.now();
        var res = { ms: Math.round(PV.doneAt - PV.t0) }; PV.waiters.forEach(function (f) { try { f(res); } catch (e) { console.error(e); } }); PV.waiters = []; }
      if (PV && PV.done && performance.now() - PV.doneAt > (PV.keepMs || 20000)) PV = null;
      if (sel || requeue) { requeue = false; rebuildQueue(); } dispatch(); if (!flying) { trimCache(); idlePrefetch(V); } workerRest(); holdCheck();
      if (PF) PF.lap('~tiles.queue', p0);
    }
    // (a tile built while the masks changed is built again: see finish())
    var VX0 = window.VX, _om = onMessage; onMessage = function (ev) { var PF = VX0 && VX0.PF, t0 = PF ? performance.now() : 0; _om(ev); holdCheck(); if (PF) PF.add('msg.tiles', performance.now() - t0); };
    if (INLINE) workers.forEach(function (w) { w.onmessage = onMessage; });   // (a real worker calls it by name: see spawn)

    /* Idle prefetch: a layer with spec.prefetch = { range, max } (metres, tiles) loads, while nothing else is wanted, the tiles
       within that range it does not have yet, one or two at a time, and keeps them hidden: a flight or a jump over that ground
       later shows it at once (farview's middle ground: the whole region, about 15 MB). Not in picture mode. */
    var preT = 0;
    function idlePrefetch(V) {
      if (ctx.shot || queue.length || inflight > preIn || arrivals.length || preIn >= 2) return;
      var now = performance.now(); if (now - preT < 150) return; preT = now;
      for (var i = 0; i < layers.length; i++) { var L = layers[i], pf = L.spec.prefetch; if (!pf) continue;
        var by = {}, w = []; stamp++; collect(L, V, pf.range, 0, by, w); w.sort(function (a, b) { return a.d - b.d; });
        var have = 0; for (var k in L.tiles) have++;
        for (var q = 0; q < w.length && have < (pf.max || 40); q++) { var e = w[q]; if (L.tiles[e.key] || missing[L.src + e.key]) continue;
          var t = L.tiles[e.key] = { key: e.key, z: L.z, x: e.x, y: e.y, state: 'queued', obj: null, group: null, pre: true, wanted: true, d: e.d, seen: stamp };
          t.info = tileInfo(L.z, e.x, e.y);
          var GB = L.spec.skipGuide !== false && ctx.guideBox; if (GB) { var g = t.info, lx0 = (GB.x0 - g.wx) / g.kx, lx1 = (GB.x1 - g.wx) / g.kx, lz0 = (GB.z0 - g.wz) / g.kz, lz1 = (GB.z1 - g.wz) / g.kz, hs = g.size / 2;
            t.info.guide = (lx1 < -hs || lx0 > hs || lz1 < -hs || lz0 > hs) ? null : [lx0, lz0, lx1, lz1]; }
          queue.push({ L: L, t: t, p: 9 }); dispatch(); return; } }
    }
    /* calm: nothing the current view wants is queued, being built or waiting to go on screen, and no flight is under way */
    function calm() { return !flying && busy() === 0; }
    function busy() { return queue.length + inflight - preIn + arrivals.filter(function (a) { return !a[0].pre; }).length + (template || templateFailed || !hasOmt() ? 0 : 1) + (baseLoading ? 1 : 0) + (inlineLoading ? 1 : 0) + heightWaits; }
    /* picture mode: hold the virtual clock while anything is queued or building, release 60 ms after the last tile is on screen */
    var release = null, relTimer = 0;
    function holdCheck() {
      if (!ctx.shot) return;
      if (!(ctx.hold || VDM.hold)) return;
      if (busy() > 0) { if (relTimer) { clearTimeout(relTimer); relTimer = 0; } if (!release) release = (ctx.hold || VDM.hold)(); }
      else if ((release || bootHold) && !relTimer) relTimer = setTimeout(function () { relTimer = 0; if (busy() === 0) { if (release) { var r = release; release = null; r(); } if (bootHold) { bootHold(); bootHold = null; } } }, 60);
    }
    function hasOmt() { for (var i = 0; i < layers.length; i++) if (layers[i].src === 'omt') return true; return false; }
    function stats() {
      var s = { queued: queue.length, inflight: inflight, arriving: arrivals.length, flying: flying, kept: cacheN, keptMB: Math.round(cacheBytes / 1048576), keptBudgetMB: Math.round(CACHE_BYTES / 1048576), workers: workers.length, inline: INLINE, jobs: jobsDone, layers: {},
        elevation: workers.reduce(function (a, w) { if (w.dem) { a.loads += w.dem.loads; a.asks += w.dem.asks; } return a; }, { loads: 0, asks: 0 }) };
      /* pv: of the queued and building ones, how many are wanted only by a prefetch (a view not shown), so a caller can tell
         whether the view on screen has all it needs while a prefetch is still loading (the opening uses it) */
      layers.forEach(function (L) { var o = { loaded: 0, building: 0, queued: 0, empty: 0, hidden: 0, pv: 0 };
        for (var k in L.tiles) { var t = L.tiles[k]; if (t.hidden) { o.hidden++; continue; } if (t.state === 'loaded' || (t.state === 'queued' && t.obj && !t.wanted)) { o.loaded++; if (!t.obj) o.empty++; }   // (on screen and nobody waits for its new version: not on its way)
           else if (t.state === 'building' || t.state === 'queued') { if (t.state === 'building') o.building++; else o.queued++; if (t.pvOnly) o.pv++; } }
        s.layers[L.id] = o; });
      return s;
    }

    holdCheck();
    /* prefetch(view, { keepMs }): view is a view object like ctx.view (core-guide.js makes one from a camera). Returns a promise
       that resolves ({ ms }) when every tile that view needs, on every layer, has arrived (kept hidden). A new call replaces the
       old view (the old promise resolves too). prefetch(null) stops. While it loads, busy() counts it, so calm() stays honest.
       pause(list) / resume(): layers whose id equals or starts with an entry (or matches a RegExp) ask for no tiles for the
       current view; what they have stays as it is. */
    function prefetch(view, o) {
      var old = PV; PV = null;
      if (old && old.waiters.length) { var w0 = old.waiters; w0.forEach(function (f) { try { f({ ms: 0, replaced: true }); } catch (e) {} }); }
      if (!view || ctx.shot) return Promise.resolve({ ms: 0 });
      PV = { view: view, t0: performance.now(), left: 1, done: false, waiters: [], keepMs: o && o.keepMs };
      ctx.requestFrame();
      return new Promise(function (res) { PV.waiters.push(res); });
    }
    /* pin every tile on screen now (and every tile of a finished prefetch): the memory limit lets them go last */
    function pinVisible() { var n = 0; layers.forEach(function (L) { for (var k in L.tiles) { var t = L.tiles[k]; if (t.obj && !t.hidden && t.state === 'loaded') { t.pin = true; n++; } } }); return n; }
    function pinPrefetched() { var n = 0; layers.forEach(function (L) { for (var k in L.tiles) { var t = L.tiles[k]; if (t.pvOnly && t.obj) { t.pin = true; n++; } } }); return n; }
    function pause(list) { paused = list ? (Array.isArray(list) ? list : [list]) : null; ctx.requestFrame(); }
    ctx.tiles = { addLayer: addLayer, removeLayer: removeLayer, update: update, busy: busy, calm: calm, stats: stats, root: root,
      prefetch: prefetch, pause: pause, pinVisible: pinVisible, pinPrefetched: pinPrefetched, resume: function () { pause(null); },
      layer: function (id) { var L = byId[id]; return L ? { id: id, root: L.root } : null; } };
  } });
})();
