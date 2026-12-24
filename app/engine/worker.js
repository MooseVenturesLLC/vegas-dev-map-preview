/* VDM shared tile worker. Started by app/engine/tiles.js (one small pool shared by every layer).
 * It fetches and decodes the map data (OpenFreeMap vector tiles, AWS terrarium elevation), turns every geometry into
 * tile-local metres (origin at the tile centre, X east, Z south, true metres at the tile centre, tile.size across),
 * and runs the builder functions that layer scripts register with VDMW.define(name, fn, {layers: [...]}).
 * See app/CONTRACT.md, "Streaming map data".
 *
 * Messages in:  {type:'init', template, groundBase, maxFetch}, {type:'script', url}, {type:'job', id, ...}, {type:'dem', z, x, y}
 * Messages out: {type:'done', id, data, empty, error}, {type:'dem', z, x, y, elev}, {type:'warn', text}
 */
/* global Pbf, earcut */
(function () {
  'use strict';
  var LIBS = ['https://unpkg.com/pbf@3.2.1/dist/pbf.js', 'https://unpkg.com/earcut@2.2.4/dist/earcut.min.js'];
  var DEM_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', DEM_MAX = 13;
  /* In picture mode (?shot=1) tiles.js loads this same file on the main thread instead of in a worker ("inline"): the
     picture tool's virtual clock waits for main-thread fetches but not for workers. Inline, scripts load by tag,
     elevation decodes through an <img>, and messages pass through window.VDMInlineWorker. */
  var INLINE = typeof WorkerGlobalScope === 'undefined';
  var libErr = null, ready = Promise.resolve();
  function loadTag(url) { return new Promise(function (res, rej) { var t = document.createElement('script'); t.src = url; t.async = false; t.onload = res; t.onerror = function () { rej(new Error('could not load ' + url)); }; document.head.appendChild(t); }); }
  if (INLINE) ready = LIBS.reduce(function (p, u) { return p.then(function () { return loadTag(u); }); }, ready).catch(function (e) { libErr = 'could not load the decoding libraries: ' + (e && e.message || e); });
  else { try { importScripts.apply(null, LIBS); } catch (e) { libErr = 'could not load the decoding libraries: ' + (e && e.message || e); } }
  var inlinePort = null;
  function post(m, tr) { if (INLINE) { Promise.resolve().then(function () { if (inlinePort && inlinePort.onmessage) inlinePort.onmessage({ data: m }); }); } else self.postMessage(m, tr || []); }

  var builders = {}, scripts = {}, template = null, maxFetch = 3, fetching = 0, waiting = [], warned = {};
  var baseGrid = null, baseReady = null;
  /* the lowest ground, and the one box (Black Canyon) where the height data is taken as it is: the same rule as tiles.js, which sends the box */
  var FLOOR = -60, CANYON = null;
  function floored(h, lng, lat) { return h >= FLOOR || (CANYON && lng > CANYON[0] && lng < CANYON[2] && lat > CANYON[1] && lat < CANYON[3]) ? h : FLOOR; }

  /* ground cuts (app/data/ground-cuts.json; the rule is told in tiles.js, which keeps the same two functions): null when there are none */
  var CUTS = null;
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

  self.VDMW = {
    define: function (name, fn, opts) { builders[name] = { fn: fn, layers: (opts && opts.layers) || null }; },
    builders: builders
  };

  function warnOnce(key, text) { if (warned[key]) return; warned[key] = 1; post({ type: 'warn', text: text }); }

  /* ---------- fetch with a cap on how many are in flight ---------- */
  function slot() { return new Promise(function (res) { if (fetching < maxFetch) { fetching++; res(); } else waiting.push(res); }); }
  function free() { var n = waiting.shift(); if (n) n(); else fetching--; }
  function get(url) {   // resolves to an ArrayBuffer, or null when the tile is missing or the network failed
    return slot().then(function () {
      return fetch(url).then(function (r) {
        if (!r.ok) { if (r.status !== 404 && r.status !== 204) warnOnce(url, 'tile fetch ' + r.status + ' ' + url); return null; }
        return r.arrayBuffer();
      }, function (e) { warnOnce(url, 'tile fetch failed ' + url + ' (' + (e && e.message || e) + ')'); return null; });
    }).then(function (b) { free(); return b; }, function (e) { free(); throw e; });
  }

  /* ---------- the valley floor surface (app/data/ground-base.json) ---------- */
  function loadBase(url, cutsUrl) {
    var cuts = !cutsUrl ? null : fetch(cutsUrl).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { CUTS = readCuts(d); }).catch(function (e) { warnOnce('cuts', 'ground-cuts.json could not be read, no cuts (' + (e && e.message || e) + ')'); });
    var got = fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      var bin = atob(d.data), n = bin.length >> 1, a = new Float32Array(n);
      for (var i = 0; i < n; i++) { var v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); a[i] = v > 32767 ? v - 65536 : v; }
      baseGrid = { w: d.west, n: d.north, nx: d.nx, ny: d.ny, dlng: d.dlng, dlat: d.dlat, v: a };
    }, function (e) { warnOnce('base', 'ground-base.json did not load (' + (e && e.message || e) + '); ground uses raw elevation minus 600 m'); });
    baseReady = Promise.all([got, cuts]);   // every job waits for both: a cut arrives with the ground, never after it
    return baseReady;
  }
  function base(lng, lat) {
    var g = baseGrid; if (!g) return 600;
    var fx = (lng - g.w) / g.dlng, fy = (g.n - lat) / g.dlat;
    if (fx < 0) fx = 0; if (fy < 0) fy = 0; if (fx > g.nx - 1.001) fx = g.nx - 1.001; if (fy > g.ny - 1.001) fy = g.ny - 1.001;
    var i = fx | 0, j = fy | 0, u = fx - i, t = fy - j, k = j * g.nx + i, v = g.v;
    return (v[k] * (1 - u) + v[k + 1] * u) * (1 - t) + (v[k + g.nx] * (1 - u) + v[k + g.nx + 1] * u) * t;
  }

  /* ---------- elevation tiles ---------- */
  var dem = {}, demOrder = [], DEM_KEEP = 64;
  function decodePng(buf) {
    return createImageBitmap(new Blob([buf], { type: 'image/png' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(function (bmp) {
      var c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0);
      var px = g.getImageData(0, 0, bmp.width, bmp.height).data, n = bmp.width * bmp.height, e = new Float32Array(n);
      for (var i = 0; i < n; i++) e[i] = px[4 * i] * 256 + px[4 * i + 1] + px[4 * i + 2] / 256 - 32768;
      if (bmp.close) bmp.close(); return e;
    });
  }
  function loadImg(url) {   // inline only: an <img> load is a fetch the picture clock waits for, and drawImage decodes synchronously
    return new Promise(function (res) {
      var im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = function () { try {
        var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
        var px = g.getImageData(0, 0, im.width, im.height).data, n = im.width * im.height, e = new Float32Array(n);
        for (var i = 0; i < n; i++) e[i] = px[4 * i] * 256 + px[4 * i + 1] + px[4 * i + 2] / 256 - 32768;
        res(e); } catch (er) { warnOnce('img' + url, 'elevation tile did not decode ' + url); res(null); } };
      im.onerror = function () { warnOnce(url, 'tile fetch failed ' + url); res(null); };
      im.src = url;
    });
  }
  /* one terrarium tile as Float32Array(256*256) of metres above sea level, or null if missing */
  var demStat = { loads: 0, asks: 0 };
  function demTile(z, x, y) {
    var key = z + '/' + x + '/' + y; demStat.asks++;
    if (dem[key]) { var i = demOrder.indexOf(key); if (i >= 0) { demOrder.splice(i, 1); demOrder.push(key); } return dem[key]; }
    var url = DEM_URL.replace('{z}', z).replace('{x}', x).replace('{y}', y);
    var p = (INLINE ? slot().then(function () { return loadImg(url); }).then(function (e) { free(); if (e) post({ type: 'dem', z: z, x: x, y: y, elev: e.slice(0) }); return e; }) : get(url).then(function (b) {
      if (!b) return null;
      return decodePng(b).then(function (e) { post({ type: 'dem', z: z, x: x, y: y, elev: e.slice(0) }); return e; },
        function (er) { warnOnce('png' + key, 'elevation tile ' + key + ' did not decode (' + (er && er.message || er) + ')'); return null; });
    }));
    dem[key] = p; demOrder.push(key); demStat.loads++;
    while (demOrder.length > DEM_KEEP) delete dem[demOrder.shift()];
    return p;
  }
  /* load every elevation tile at zoom zd that bilinear sampling inside the box [mx0,mx1] x [my0,my1] (mercator 0..1) reads.
     Decoded tiles are cached per worker across every layer (tiles.js sends jobs of one area to the same worker). */
  function demFor(zd, mx0, my0, mx1, my1) {
    var P = 256 * Math.pow(2, zd), lim = Math.pow(2, zd) - 1;
    // exactly the pixels a bilinear sample (pixel centres) anywhere in the box reads: first and last pixel, plus one
    var x0 = Math.max(0, Math.floor(Math.floor(mx0 * P - 0.5) / 256)), x1 = Math.min(lim, Math.floor((Math.floor(mx1 * P - 0.5) + 1) / 256));
    var y0 = Math.max(0, Math.floor(Math.floor(my0 * P - 0.5) / 256)), y1 = Math.min(lim, Math.floor((Math.floor(my1 * P - 0.5) + 1) / 256));
    var list = [], keys = [];
    for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) { list.push(demTile(zd, x, y)); keys.push(x + '/' + y); }
    return Promise.all(list).then(function (arr) {
      var m = {}, any = false; for (var i = 0; i < arr.length; i++) { m[keys[i]] = arr[i]; if (arr[i]) any = true; }
      return any ? { z: zd, P: P, tiles: m } : null;
    });
  }
  /* elevation (metres above sea level) at a mercator point, bilinear across tile edges, so neighbouring tiles agree exactly */
  function elevAt(D, mx, my) {
    var gx = mx * D.P - 0.5, gy = my * D.P - 0.5, i = Math.floor(gx), j = Math.floor(gy), u = gx - i, t = gy - j;
    return (px(D, i, j) * (1 - u) + px(D, i + 1, j) * u) * (1 - t) + (px(D, i, j + 1) * (1 - u) + px(D, i + 1, j + 1) * u) * t;
  }
  function px(D, i, j) {
    if (i < 0) i = 0; if (j < 0) j = 0; if (i >= D.P) i = D.P - 1; if (j >= D.P) j = D.P - 1;
    var a = D.tiles[(i >> 8) + '/' + (j >> 8)];
    if (!a) { // a missing neighbour: use the nearest loaded tile's edge
      for (var k in D.tiles) { if (D.tiles[k]) { var q = k.split('/'), tx = +q[0], ty = +q[1]; var ii = Math.min(Math.max(i, tx * 256), tx * 256 + 255), jj = Math.min(Math.max(j, ty * 256), ty * 256 + 255); return D.tiles[k][(jj & 255) * 256 + (ii & 255)]; } }
      return 0;
    }
    return a[(j & 255) * 256 + (i & 255)];
  }
  function latOf(my) { return (360 / Math.PI) * Math.atan(Math.exp((180 - my * 360) * Math.PI / 180)) - 90; }
  function mercY(lat) { return (180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))) / 360; }
  /* The tile-local frame. X: -size/2 at the west edge to +size/2 at the east edge, linear in longitude (and mercator).
     Z: -size/2 at the north edge to +size/2 at the south edge; linear in LATITUDE when the engine's world is linear in
     latitude (the job carries latN and latS), otherwise linear in mercator. Both keep the tile matrix exact everywhere. */
  function frame(tile) {
    var n = Math.pow(2, tile.z), s = tile.size, mx0 = tile.x / n, my0 = tile.y / n, lin = tile.latN !== undefined && tile.latN !== null;
    var dl = lin ? tile.latS - tile.latN : 0;
    return {
      lin: lin,
      mx: function (lx) { return mx0 + (lx / s + 0.5) / n; },
      my: lin ? function (lz) { return mercY(tile.latN + (lz / s + 0.5) * dl); } : function (lz) { return my0 + (lz / s + 0.5) / n; },
      lat: lin ? function (lz) { return tile.latN + (lz / s + 0.5) * dl; } : function (lz) { return latOf(my0 + (lz / s + 0.5) / n); },
      /* local z of a fraction f (0 north edge .. 1 south edge, may run past the edges) of the tile in mercator */
      zOfMerc: lin ? function (f) { return ((latOf(my0 + f / n) - tile.latN) / dl - 0.5) * s; } : function (f) { return (f - 0.5) * s; }
    };
  }

  /* ---------- vector tile decoding (Mapbox Vector Tile 2.x on top of Pbf) ---------- */
  function decodeMVT(buf, want, tile) {
    var size = tile.size, F = frame(tile), luts = {};
    function zmap(ext) {   // local z for every integer MVT row (a table, since the rows are integers), rows outside it computed
      if (!F.lin) return null;
      if (luts[ext]) return luts[ext];
      var lo = -(ext >> 1), hi = ext + (ext >> 1), a = new Float64Array(hi - lo + 1);
      for (var y = lo; y <= hi; y++) a[y - lo] = F.zOfMerc(y / ext);
      return (luts[ext] = function (y) { return y >= lo && y <= hi ? a[y - lo] : F.zOfMerc(y / ext); });
    }
    var pbf = new Pbf(new Uint8Array(buf)), out = {};
    pbf.readFields(function (tag, o, p) {
      if (tag !== 3) return;
      var L = { name: '', extent: 4096, keys: [], values: [], feats: [] }, end = p.readVarint() + p.pos;
      while (p.pos < end) {
        var v = p.readVarint(), t = v >> 3;
        if (t === 1) L.name = p.readString();
        else if (t === 2) { L.feats.push(p.pos); var len = p.readVarint(); p.pos += len; }
        else if (t === 3) L.keys.push(p.readString());
        else if (t === 4) L.values.push(readValue(p));
        else if (t === 5) L.extent = p.readVarint();
        else p.skip(v);
      }
      if (want && want.indexOf(L.name) < 0) return;
      var fs = out[L.name] = [], sc = size / L.extent, h = size / 2, zf = zmap(L.extent);
      for (var i = 0; i < L.feats.length; i++) { p.pos = L.feats[i]; fs.push(readFeature(p, L, sc, h, zf)); }
      p.pos = end;
    }, null);
    return out;
  }
  function readValue(p) {
    var v = null, end = p.readVarint() + p.pos;
    while (p.pos < end) {
      var t = p.readVarint() >> 3;
      v = t === 1 ? p.readString() : t === 2 ? p.readFloat() : t === 3 ? p.readDouble() : t === 4 ? p.readVarint64() :
        t === 5 ? p.readVarint() : t === 6 ? p.readSVarint() : t === 7 ? p.readBoolean() : null;
    }
    return v;
  }
  function readFeature(p, L, sc, h, zf) {
    var f = { id: 0, type: 0, rings: [], props: {} }, end = p.readVarint() + p.pos, geom = -1;
    while (p.pos < end) {
      var v = p.readVarint(), t = v >> 3;
      if (t === 1) f.id = p.readVarint();
      else if (t === 2) { var e2 = p.readVarint() + p.pos; while (p.pos < e2) { var kk = L.keys[p.readVarint()], vv = L.values[p.readVarint()]; f.props[kk] = vv; } }
      else if (t === 3) f.type = p.readVarint();
      else if (t === 4) { geom = p.pos; var l4 = p.readVarint(); p.pos += l4; }
      else p.skip(v);
    }
    if (geom >= 0) { var save = p.pos; p.pos = geom; f.rings = readGeom(p, sc, h, f.type, zf); p.pos = save; }
    return f;
  }
  function readGeom(p, sc, h, type, zf) {
    var end = p.readVarint() + p.pos, cmd = 1, len = 0, x = 0, y = 0, rings = [], cur = null;
    function flush() { if (cur && cur.length) rings.push(new Float32Array(cur)); cur = null; }
    while (p.pos < end) {
      if (len <= 0) { var c = p.readVarint(); cmd = c & 7; len = c >> 3; }
      len--;
      if (cmd === 1 || cmd === 2) {
        x += p.readSVarint(); y += p.readSVarint();
        if (cmd === 1 && type !== 1) flush();
        if (!cur) cur = [];
        cur.push(x * sc - h, zf ? zf(y) : y * sc - h);
      } else if (cmd === 7) { flush(); }
    }
    flush();
    if (type === 1) { var all = []; rings.forEach(function (r) { for (var i = 0; i < r.length; i++) all.push(r[i]); }); return all.length ? [new Float32Array(all)] : []; }
    return rings;
  }

  /* ---------- geometry helpers given to builders as env ---------- */
  function signedArea(r) { var s = 0, n = r.length; for (var i = 0, j = n - 2; i < n; j = i, i += 2) s += (r[j] * r[i + 1] - r[i] * r[j + 1]); return s / 2; }
  function classify(rings) {   // [[outer, hole, ...], ...] by the sign of the first ring, as the MVT spec says
    var out = [], cur = null, sign = 0;
    for (var i = 0; i < rings.length; i++) {
      var a = signedArea(rings[i]); if (a === 0 || rings[i].length < 6) continue;
      if (!sign) sign = a > 0 ? 1 : -1;
      if ((a > 0 ? 1 : -1) === sign) { cur = [rings[i]]; out.push(cur); } else if (cur) cur.push(rings[i]);
    }
    return out;
  }
  function centroid(r) {
    var a = 0, cx = 0, cz = 0, n = r.length;
    for (var i = 0, j = n - 2; i < n; j = i, i += 2) { var f = r[j] * r[i + 1] - r[i] * r[j + 1]; a += f; cx += (r[j] + r[i]) * f; cz += (r[j + 1] + r[i + 1]) * f; }
    if (Math.abs(a) < 1e-9) { cx = cz = 0; for (var k = 0; k < n; k += 2) { cx += r[k]; cz += r[k + 1]; } return [cx / (n / 2), cz / (n / 2)]; }
    return [cx / (3 * a), cz / (3 * a)];
  }
  /* clip a closed ring to the square |x|,|z| <= e (Sutherland-Hodgman); returns a Float32Array or null */
  function clipRing(r, e) {
    var pts = r;
    for (var s = 0; s < 4; s++) {
      var o = [], n = pts.length; if (!n) break;
      for (var i = 0; i < n; i += 2) {
        var j = (i + 2) % n, ax = pts[i], az = pts[i + 1], bx = pts[j], bz = pts[j + 1];
        var da = s === 0 ? e - ax : s === 1 ? ax + e : s === 2 ? e - az : az + e, db = s === 0 ? e - bx : s === 1 ? bx + e : s === 2 ? e - bz : bz + e;
        if (da >= 0) o.push(ax, az);
        if ((da >= 0) !== (db >= 0)) { var t = da / (da - db); o.push(ax + (bx - ax) * t, az + (bz - az) * t); }
      }
      pts = o;
    }
    return pts.length >= 6 ? new Float32Array(pts) : null;
  }
  /* clip a line to the square |x|,|z| <= e; returns a list of Float32Array pieces */
  function clipLine(r, e) {
    var out = [], cur = [];
    function inside(x, z) { return x >= -e && x <= e && z >= -e && z <= e; }
    for (var i = 0; i + 3 < r.length; i += 2) {
      var x0 = r[i], z0 = r[i + 1], x1 = r[i + 2], z1 = r[i + 3], t0 = 0, t1 = 1, dx = x1 - x0, dz = z1 - z0, ok = true;
      var P = [-dx, dx, -dz, dz], Qv = [x0 + e, e - x0, z0 + e, e - z0];
      for (var k = 0; k < 4 && ok; k++) {
        if (P[k] === 0) { if (Qv[k] < 0) ok = false; }
        else { var t = Qv[k] / P[k]; if (P[k] < 0) { if (t > t1) ok = false; else if (t > t0) t0 = t; } else { if (t < t0) ok = false; else if (t < t1) t1 = t; } }
      }
      if (!ok) { if (cur.length) { out.push(new Float32Array(cur)); cur = []; } continue; }
      var ax = x0 + dx * t0, az = z0 + dz * t0, bx = x0 + dx * t1, bz = z0 + dz * t1;
      if (!cur.length) cur.push(ax, az);
      cur.push(bx, bz);
      if (t1 < 1) { out.push(new Float32Array(cur)); cur = []; }
    }
    if (cur.length >= 4) out.push(new Float32Array(cur));
    return out;
  }
  function rand(seed) {   // mulberry32: the same seed always gives the same numbers
    var a = (seed | 0) ^ 0x9e3779b9;
    return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function inRing(x, z, r) { var c = false, n = r.length; for (var i = 0, j = n - 2; i < n; j = i, i += 2) { var ax = r[i], az = r[i + 1], bx = r[j], bz = r[j + 1]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } return c; }

  /* the feather where the real ground meets the Guide's flat box floor (tiles.js sends it, in tile-local metres): the
     floor height inside the box and out to a metres, the real ground from b, smoothstep between (world-metre distance) */
  function featherLocal(FT, lx, lz, h) {
    var B = FT.box, dx = Math.max(B[0] - lx, 0, lx - B[2]) * FT.kx, dz = Math.max(B[1] - lz, 0, lz - B[3]) * FT.kz, d = Math.sqrt(dx * dx + dz * dz);
    if (d >= FT.b) return h;
    var t = Math.min(1, Math.max(0, (d - FT.a) / (FT.b - FT.a))); return FT.edge + (h - FT.edge) * t * t * (3 - 2 * t);
  }
  /* does a tile (mercator box) touch the canyon box? */
  function inCanyon(mx0, my0, mx1, my1) { return !!CANYON && mx1 * 360 - 180 > CANYON[0] && mx0 * 360 - 180 < CANYON[2] && latOf(my0) > CANYON[1] && latOf(my1) < CANYON[3]; }
  function makeEnv(tile, D) {
    var F = frame(tile), masks = tile.masks || [], boxes = masks.map(function (r) {
      var b = [1e9, 1e9, -1e9, -1e9]; for (var i = 0; i < r.length; i += 2) { if (r[i] < b[0]) b[0] = r[i]; if (r[i] > b[2]) b[2] = r[i]; if (r[i + 1] < b[1]) b[1] = r[i + 1]; if (r[i + 1] > b[3]) b[3] = r[i + 1]; } return b; });
    function uncutRaw(lx, lz) {   // metres above the valley floor at a tile-local point, before the feather and before any ground cut
      if (!D) return 0;
      var mx = F.mx(lx), lng = mx * 360 - 180, lat = F.lat(lz);
      return floored(elevAt(D, mx, F.my(lz)) - base(lng, lat), lng, lat);
    }
    /* with ground cuts: groundRaw and ground are the cut ground, uncut the ground as if there were none, inCut(x, z) says whether a point lies in a
       cut, cuts are the rings that touch this tile in tile-local metres. Without cuts: ground and uncut are one and the same, cuts is null */
    var groundRaw = !CUTS || !D ? uncutRaw : function (lx, lz) { return Math.min(uncutRaw(lx, lz), cutTo(F.mx(lx) * 360 - 180, F.lat(lz))); };
    var FT = tile.feather, ground = FT ? function (lx, lz) { return featherLocal(FT, lx, lz, groundRaw(lx, lz)); } : groundRaw;
    var uncut = !CUTS || !D ? ground : FT ? function (lx, lz) { return featherLocal(FT, lx, lz, uncutRaw(lx, lz)); } : uncutRaw, cuts = null;
    function local(lng, lat) { var s = tile.size, n = Math.pow(2, tile.z), x = (((lng + 180) / 360) * n - tile.x - 0.5) * s;
      return [x, F.lin ? ((lat - tile.latN) / (tile.latS - tile.latN) - 0.5) * s : ((mercY(lat)) * n - tile.y - 0.5) * s]; }
    if (CUTS && D) CUTS.forEach(function (c) { var a = local(c.b[0], c.b[3]), b = local(c.b[2], c.b[1]), hs = tile.size / 2; if (b[0] < -hs || a[0] > hs || b[1] < -hs || a[1] > hs) return;
      var r = new Float64Array(c.r.length); for (var i = 0; i < r.length; i += 2) { var p = local(c.r[i], c.r[i + 1]); r[i] = p[0]; r[i + 1] = p[1]; } (cuts = cuts || []).push({ to: c.to, ring: r }); });
    return {
      uncut: uncut, cuts: cuts, inCut: function (x, z) { return !!CUTS && cutTo(F.mx(x) * 360 - 180, F.lat(z)) < 1e8; },
      tile: tile, canyon: inCanyon(tile.x / Math.pow(2, tile.z), tile.y / Math.pow(2, tile.z), (tile.x + 1) / Math.pow(2, tile.z), (tile.y + 1) / Math.pow(2, tile.z)), earcut: earcut, classify: classify, area: function (r) { return Math.abs(signedArea(r)); }, signedArea: signedArea,
      centroid: centroid, rand: rand, clipRing: clipRing, clipLine: clipLine, ground: ground, groundRaw: groundRaw,
      elevation: function (lx, lz) { return D ? elevAt(D, F.mx(lx), F.my(lz)) : 0; },
      inMask: function (x, z) { for (var i = 0; i < masks.length; i++) { var b = boxes[i]; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; if (inRing(x, z, masks[i])) return true; } return false; },
      toLngLat: function (lx, lz) { return [F.mx(lx) * 360 - 180, F.lat(lz)]; },
      /* tile-local x, z of a point (for data that comes as longitude and latitude) */
      toLocal: local
    };
  }

  /* ---------- jobs ---------- */
  function transferList(data, extra) {
    var list = extra ? extra.slice() : [], seen = [];
    (function walk(o, d) { if (!o || d > 3) return; if (ArrayBuffer.isView(o)) { if (seen.indexOf(o.buffer) < 0) { seen.push(o.buffer); } return; }
      if (typeof o === 'object') for (var k in o) walk(o[k], d + 1); })(data, 0);
    seen.forEach(function (b) { if (list.indexOf(b) < 0) list.push(b); });
    return list;
  }
  function runJob(m) { return ready.then(function () { return runJob2(m); }); }
  function runJob2(m) {
    var b = builders[m.fn];
    if (!b) return Promise.reject(new Error('no builder "' + m.fn + '" (did its script call VDMW.define?)'));
    var tile = m.tile, n = Math.pow(2, tile.z), mx0 = tile.x / n, my0 = tile.y / n, mx1 = (tile.x + 1) / n, my1 = (tile.y + 1) / n;
    var zd = m.demZoom, pad = m.demPad && inCanyon(mx0, my0, mx1, my1) ? m.demPad / n : 0;   // demPad (tile widths): in the canyon a layer may need the ground past its tile (both ends of a long bridge)
    var demP = zd >= 0 ? demFor(zd, mx0 - pad, my0 - pad, mx1 + pad, my1 + pad) : Promise.resolve(null);
    var vecP = m.source === 'omt' ? (template ? get(template.replace('{z}', tile.z).replace('{x}', tile.x).replace('{y}', tile.y)) : Promise.reject(new Error('no vector tile address yet'))) : Promise.resolve(null);
    return Promise.all([vecP, demP, baseReady]).then(function (r) {
      var buf = r[0], D = r[1];
      if (m.source === 'omt') {
        if (!buf) return { empty: true, missing: true };
        return ungzip(buf).then(function (u) { tile.layers = decodeMVT(u, b.layers, tile); return finish(b, tile, D, m); });
      }
      if (!D) return { empty: true, missing: true };
      var N = m.demSize, H = new Float32Array(N * N), E = new Float32Array(N * N), F = frame(tile);
      for (var j = 0; j < N; j++) {
        var lz = -tile.size / 2 + tile.size * j / (N - 1), my = F.my(lz), lat = F.lat(lz);   // rows equally spaced in local z
        for (var i = 0; i < N; i++) { var mx = mx0 + (mx1 - mx0) * i / (N - 1), e = elevAt(D, mx, my), h = e - base(mx * 360 - 180, lat); E[j * N + i] = e; h = floored(h, mx * 360 - 180, lat); if (CUTS) h = Math.min(h, cutTo(mx * 360 - 180, lat));
          H[j * N + i] = tile.feather ? featherLocal(tile.feather, -tile.size / 2 + tile.size * i / (N - 1), lz, h) : h; }
      }
      tile.dem = { n: N, heights: H }; tile.elev = E;
      return finish(b, tile, D, m);
    });
  }
  function ungzip(buf) {
    var u = new Uint8Array(buf);
    if (u[0] !== 0x1f || u[1] !== 0x8b || typeof DecompressionStream === 'undefined') return Promise.resolve(buf);
    return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  function finish(b, tile, D, m) {
    var res = b.fn(tile, makeEnv(tile, D), m.params || {});
    if (res && typeof res.then === 'function') return res.then(function (r) { return { result: r }; });
    return { result: res };
  }

  function onMsg(ev) {
    var m = ev.data;
    if (m.type === 'init') { template = m.template || template; if (m.maxFetch) maxFetch = m.maxFetch; if (m.demKeep) DEM_KEEP = m.demKeep; if (m.canyon) CANYON = m.canyon; if (m.groundBase && !baseReady) loadBase(m.groundBase, m.groundCuts); return; }
    if (m.type === 'template') { template = m.template; return; }
    if (m.type === 'script') {
      if (scripts[m.url]) return; scripts[m.url] = 1;
      if (INLINE) { var u = m.url; ready = ready.then(function () { return loadTag(u); }).catch(function (e) { post({ type: 'warn', text: 'worker script ' + u + ' failed: ' + (e && e.message || e) }); }); return; }
      try { importScripts(m.url); } catch (e) { post({ type: 'warn', text: 'worker script ' + m.url + ' failed: ' + (e && e.message || e) }); }
      return;
    }
    if (m.type === 'dem') {   // the main thread asks for one elevation tile (for ctx.ground.heightAt)
      var had = !!dem[m.z + '/' + m.x + '/' + m.y];
      Promise.resolve(demTile(m.z, m.x, m.y)).then(function (e) { if (!e || had) post({ type: 'dem', z: m.z, x: m.x, y: m.y, elev: e ? e.slice(0) : null }); });
      return;
    }
    if (m.type !== 'job') return;
    runJob(m).then(function (r) { if (libErr) throw new Error(libErr); return r; }).then(function (r) {
      if (r.empty || !r.result) { post({ type: 'done', id: m.id, empty: true, missing: !!r.missing, dem: demStat }); return; }
      var res = r.result, data = res.data !== undefined ? res.data : res;
      post({ type: 'done', id: m.id, data: data, dem: demStat }, res.transfer || transferList(data));
    }).catch(function (e) {
      post({ type: 'done', id: m.id, error: (e && (e.stack || e.message)) || String(e) });
    });
  };
  if (INLINE) inlinePort = self.VDMInlineWorker = { onmessage: null, postMessage: function (m) { Promise.resolve().then(function () { onMsg({ data: m }); }); } };
  else self.onmessage = onMsg;
  self.VDMW.DEM_MAX = DEM_MAX;
})();
