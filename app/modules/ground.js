/* Ground and roads (main thread), on the Guide's base (app/base/LOOK.md). Everything flat that lies on the terrain in town,
 * streamed from the map data: land-use tints, roads with verges and paint, clean junctions, raised decks and ramps, parking
 * lots and parked cars, rail and the monorail beam, airport surfaces, street lamps and their light, traffic, airport lights.
 * The geometry is built in app/modules/ground.worker.js. Two levels of detail:
 *   near: zoom 14 tiles round the view target (full detail; paint fades 2.5 to 4 km from the eye, posts and cars by 1.2 km)
 *   mid:  zoom 13 tiles out to 10 km (ribbons, lamp light, lamp heads, traffic); the two meet on a circle round the target and
 *         the mid tiles leave out their cells that lie under it.
 * The roads' and the solid meshes are laid out in 8 x 8 cells a tile and only the cells in view are sent (inView; app/PERFORMANCE.md).
 * Per tile: one ground mesh (drape + roads), one solid structure mesh named context-... (decks, walls, piers: they cast the
 * Guide's shadows), one instanced box mesh (lamp posts, parked cars), one instanced light mesh (traffic, lamp heads,
 * airport lights).
 * Traffic near the eye (trafficSim, trafficLook below; &traffic2=0 gives the old traffic everywhere): real cars with bodies that keep their
 * lanes, follow each other and stop at signals; the instanced light mesh's moving lamps go on outside that circle.
 * Roads since 2026-12-25 (ROADS-48; &roads2=0: as before): sidewalks and medians are a layer under every road, big junctions one shape with
 * their crossings and bars; what the worker does is told at the head of ground.worker.js, and the bars it paints are where the cars stop (bars()).
 * Materials draw the sky-lit look only (the Guide's post pass adds the sun and the shadows). Roads use the Guide's own road
 * albedo, wear, verges and paint; at the Guide's box edge our lamp light blends into the Guide's own light map, the way
 * meets the Guide's road with its width, lanes and paint phase, and nothing is drawn inside the box.
 * VDM.groundLook.uniforms holds the light: uAmbOut (sky light on the flat outside the box), uLampK, uHeadK, uLiftK. */
(function () {
  'use strict';
  var CFG = window.VDM_GROUND || {};
  /* ================================================================ the city's traffic near the eye (TRAFFIC-45, 2026-12-25; &traffic2=0: off)
   * Within R metres of the point looked at the cars are worked out one by one, as on the Strip (base/js/strip.js "traffic"): each keeps to its
   * lane, keeps its distance from the car ahead and stops at signals. Farther off the old moving lamps (lightMat) go on; the two fade into
   * each other over the outer 150 m of the circle, so nothing pops.
   *   ways       what ground.worker.js sends with each near tile: the centre lines of the roads that carry traffic (width, lanes, height).
   *   network    built from the ways round the view, in world metres, in small steps between frames. A tile's edge does not exist here: ways
   *              are joined across it. Wherever ways meet at one height a stretch of each is cut out from stop bar to stop bar; cuts that
   *              touch are one JUNCTION. What is left are the LANES. A PATH leads through a junction from one lane into another.
   *   junction   a car goes in only on a claimed path. A claim is refused while any car holds a path that crosses it (measured on the real
   *              paths), while there is no room behind the junction, and at a signal unless it is green. So no car is ever inside the
   *              square while one of the crossing street is. The signal's cycle hangs on the junction's place and the page's clock only.
   *   merging    paths that run together at a small angle (ramps) are not crossings: the cars on them line up by the way they have left.
   * No loop here waits for a measure to come right; every one runs over a list or a fixed count. Positions are kept in doubles and handed to
   * the shaders relative to the middle of the circle, and time is only ever used as the step since the last frame, so nothing shakes however
   * long the page is open. */
  function trafficSim(O) {
    var CL = 4.7, HALF = 2.25, R = O.R, RING = 70, tiles = {}, net = null, cars = [], idN = 0, sd = 20261, want = 0;
    function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
    function sm(t) { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }
    function hyp(a, b) { return Math.sqrt(a * a + b * b); }
    /* metres a second and metres between cars in a lane, by the Guide's road class (0 freeway, 1 ramp, 2 main road, 3 lesser road) */
    var SPEED = [28, 14, 17, 14], GAP = [74, 260, 140, 230];
    var HEAD = 14;   // numbers before a way's points: count, class, Guide class, one-way section, ways allowed (1 along, 2 against), ramp, Boulevard, lanes a side, left and right edge with sidewalk, a roundabout's ring, 3 spare

    function setTile(key, d, wx, wz, kx, kz, b) { if (d) tiles[key] = { d: d, b: b, wx: wx, wz: wz, kx: kx, kz: kz }; else delete tiles[key]; }

    /* ---------- ways ---------- */
    function finishWay(w) {
      var n = w.x.length, i; w.n = n; w.S = [0]; w.tx = []; w.tz = [];
      for (i = 1; i < n; i++) w.S.push(w.S[i - 1] + (hyp(w.x[i] - w.x[i - 1], w.z[i] - w.z[i - 1]) || 1e-3));
      for (i = 0; i < n; i++) { var a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = w.x[b] - w.x[a], dz = w.z[b] - w.z[a], l = hyp(dx, dz) || 1; w.tx.push(dx / l); w.tz.push(dz / l); }
      w.L = w.S[n - 1]; return w;
    }
    var P0 = { x: 0, y: 0, z: 0, tx: 0, tz: 0, h: 0, g: 0 };
    function at(w, s, o) {   // the point s metres along a way: place, direction, half width, climb
      var S = w.S, a = 0, b = w.n - 1; s = cl(s, 0, w.L);
      while (b - a > 1) { var m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; }
      var L = S[b] - S[a], t = (s - S[a]) / L; o = o || {};
      o.x = w.x[a] + (w.x[b] - w.x[a]) * t; o.y = w.y[a] + (w.y[b] - w.y[a]) * t; o.z = w.z[a] + (w.z[b] - w.z[a]) * t; o.h = w.h[a] + (w.h[b] - w.h[a]) * t; o.g = (w.y[b] - w.y[a]) / L;
      var tx = w.tx[a] + (w.tx[b] - w.tx[a]) * t, tz = w.tz[a] + (w.tz[b] - w.tz[a]) * t, l = hyp(tx, tz) || 1; o.tx = tx / l; o.tz = tz / l; return o;
    }
    /* a point in lane l (0 = at the kerb) of a way, for cars going along it (dir 1) or against it (dir -1): the middle of the painted lane */
    function laneAt(w, dir, l, s, o) {
      at(w, s, o); var W = (w.one ? 2 * o.h : o.h) / w.lpd, r = o.h - W * (l + .5); o.tx *= dir; o.tz *= dir; o.g *= dir;
      o.x -= o.tz * r; o.z += o.tx * r; return o;
    }

    /* ---------- the network ---------- */
    function* build(cx, cz) {
      var RR = R + RING, W = [], i, j, k, q, w, key;
      for (key in tiles) { var T = tiles[key], d = T.d;
        for (i = 0; i + HEAD < d.length;) {
          var n = d[i], o = i + HEAD, hit = false; w = { x: [], y: [], z: [], h: [], cls: d[i + 1], gc: d[i + 2], one: d[i + 3] > .5, dirs: d[i + 4], ramp: d[i + 5] > .5, blvd: d[i + 6] > .5, lpd: Math.max(1, d[i + 7]), wd: Math.max(d[i + 8], d[i + 9]), rb: d[i + 10] > .5 };
          for (k = 0; k < n; k++, o += 4) { var X = T.wx + T.kx * d[o], Z = T.wz + T.kz * d[o + 2]; if (Math.abs(X - cx) < RR + 160 && Math.abs(Z - cz) < RR + 160) hit = true; w.x.push(X); w.y.push(d[o + 1]); w.z.push(Z); w.h.push(d[o + 3]); }
          i = o; if (hit && n > 1) { w.sig = [w.cls, w.gc, w.one, w.dirs, w.ramp, w.blvd, w.lpd, w.rb].join(); W.push(w); }
        } }
      yield;
      // pieces of one road that a tile's edge cut apart become one again
      var starts = {}; function ck(x, z) { return Math.round(x / 3) + ',' + Math.round(z / 3); }
      W.forEach(function (w) { var k = ck(w.x[0], w.z[0]); (starts[k] = starts[k] || []).push(w); });
      for (i = 0; i < W.length; i++) { w = W[i]; if (w.dead) continue;
        for (var turn = 0; turn < 40; turn++) {
          var e = w.x.length - 1, ex = w.x[e], ez = w.z[e], best = null, many = 0, bx = Math.round(ex / 3), bz = Math.round(ez / 3);
          for (j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) (starts[(bx + j) + ',' + (bz + k)] || []).forEach(function (v) { if (v.dead || v === w || v.sig !== w.sig || hyp(v.x[0] - ex, v.z[0] - ez) > 1.5 || Math.abs(v.y[0] - w.y[e]) > 1.5) return; best = v; many++; });
          if (many !== 1) break;
          best.dead = true; for (k = hyp(best.x[0] - ex, best.z[0] - ez) < .3 ? 1 : 0; k < best.x.length; k++) { w.x.push(best.x[k]); w.y.push(best.y[k]); w.z.push(best.z[k]); w.h.push(best.h[k]); }
        } }
      // the map data also runs one line round a corner from one street into another, even round a whole junction: cut at every sharp corner
      var W0 = W; W = []; W0.forEach(function (w) { if (w.dead) return; var a = 0, n = w.x.length;
        function part(b) { if (b <= a) return; var v = { cls: w.cls, gc: w.gc, one: w.one, dirs: w.dirs, ramp: w.ramp, blvd: w.blvd, lpd: w.lpd, wd: w.wd, rb: w.rb }; ['x', 'y', 'z', 'h'].forEach(function (k) { v[k] = w[k].slice(a, b + 1); }); finishWay(v); if (v.L > 1) W.push(v); a = b; }
        for (var i = 1; i < n - 1; i++) { var ax = w.x[i] - w.x[i - 1], az = w.z[i] - w.z[i - 1], bx = w.x[i + 1] - w.x[i], bz = w.z[i + 1] - w.z[i]; if (ax * bx + az * bz < .68 * hyp(ax, az) * hyp(bx, bz)) part(i); }
        part(n - 1); });
      W.forEach(function (w, i) { w.id = i; w.cuts = []; }); yield;

      /* where ways meet: segments that cross at one height, and ends that lie on another way */
      var CELL = 60, grid = {}, ev = [];
      W.forEach(function (w) { for (var i = 0; i + 1 < w.n; i++) { var i0 = Math.floor((Math.min(w.x[i], w.x[i + 1]) - 2) / CELL), i1 = Math.floor((Math.max(w.x[i], w.x[i + 1]) + 2) / CELL), j0 = Math.floor((Math.min(w.z[i], w.z[i + 1]) - 2) / CELL), j1 = Math.floor((Math.max(w.z[i], w.z[i + 1]) + 2) / CELL);
        for (var a = i0; a <= i1; a++) for (var b = j0; b <= j1; b++) { var k = a + ',' + b; (grid[k] = grid[k] || []).push(w, i); } } }); yield;
      for (key in grid) { var g = grid[key];
        for (i = 0; i < g.length; i += 2) for (j = i + 2; j < g.length; j += 2) { var A = g[i], B = g[j], a = g[i + 1], b = g[j + 1]; if (A === B) continue;
          var ux = A.x[a + 1] - A.x[a], uz = A.z[a + 1] - A.z[a], vx = B.x[b + 1] - B.x[b], vz = B.z[b + 1] - B.z[b], den = ux * vz - uz * vx; if (Math.abs(den) < 1e-6) continue;
          var px = B.x[b] - A.x[a], pz = B.z[b] - A.z[a], t = (px * vz - pz * vx) / den, u = (px * uz - pz * ux) / den; if (t < 0 || t > 1 || u < 0 || u > 1) continue;
          if (Math.abs(A.y[a] + (A.y[a + 1] - A.y[a]) * t - B.y[b] - (B.y[b + 1] - B.y[b]) * u) > 2.2) continue;   // one passes over the other
          ev.push([A, A.S[a] + t * (A.S[a + 1] - A.S[a]), B, B.S[b] + u * (B.S[b + 1] - B.S[b])]); } }
      yield;
      W.forEach(function (w) { [0, w.n - 1].forEach(function (e) { var x = w.x[e], z = w.z[e], g = grid[Math.floor(x / CELL) + ',' + Math.floor(z / CELL)] || [], seen = {};
        for (var i = 0; i < g.length; i += 2) { var B = g[i], b = g[i + 1]; if (B === w) continue; var vx = B.x[b + 1] - B.x[b], vz = B.z[b + 1] - B.z[b], t = cl(((x - B.x[b]) * vx + (z - B.z[b]) * vz) / (vx * vx + vz * vz || 1), 0, 1), d = hyp(B.x[b] + vx * t - x, B.z[b] + vz * t - z);
          if (d > 1.5 || Math.abs(B.y[b] + (B.y[b + 1] - B.y[b]) * t - w.y[e]) > (d < .7 ? 4.5 : 2.2)) continue; if (!seen[B.id] || seen[B.id][1] > d) seen[B.id] = [B, d, B.S[b] + t * (B.S[b + 1] - B.S[b])]; }
        for (var k in seen) ev.push([w, w.S[e], seen[k][0], seen[k][2]]); }); });
      yield;
      var nodes = [], ng = {};
      ev.forEach(function (v) { var p = at(v[0], v[1], {}), gx = Math.round(p.x / 4), gz = Math.round(p.z / 4), nd = null;
        for (var a = -1; a <= 1 && !nd; a++) for (var b = -1; b <= 1 && !nd; b++) { var L = ng[(gx + a) + ',' + (gz + b)] || []; for (var i = 0; i < L.length; i++) if (hyp(L[i].x - p.x, L[i].z - p.z) < 2.5 && Math.abs(L[i].y - p.y) < 1.5) { nd = L[i]; break; } }
        if (!nd) { nd = { x: p.x, y: p.y, z: p.z, w: [], id: nodes.length }; nodes.push(nd); (ng[gx + ',' + gz] = ng[gx + ',' + gz] || []).push(nd); }
        [[v[0], v[1]], [v[2], v[3]]].forEach(function (q) { for (var i = 0; i < nd.w.length; i++) if (nd.w[i][0] === q[0] && Math.abs(nd.w[i][1] - q[1]) < 6) return; nd.w.push(q); }); });
      yield;
      /* the cuts: from a crossing street as far as its edge and the stop bar painted 4 m before it; from one that runs together with this one as
         far as the two carriageways lie on each other */
      var par = nodes.map(function (_, i) { return i; }); function find(a) { for (var n = 0; n < 5000 && par[a] !== a; n++) a = par[a]; return a; }
      for (i = 0; i < nodes.length; i++) { var nd = nodes[i], legs = []; if (i % 40 === 39) yield;
        nd.w.forEach(function (q) { var w = q[0], s = q[1]; [-1, 1].forEach(function (sg) { var room = sg > 0 ? w.L - s : s; if (room < 1.5) return; var p = at(w, s + sg * Math.min(12, room), {}), p0 = at(w, s, {}), dx = p.x - p0.x, dz = p.z - p0.z, l = hyp(dx, dz) || 1; legs.push({ w: w, s: s, sg: sg, room: room, dx: dx / l, dz: dz / l, cut: 5 }); }); });
        nd.cross = false;
        if (legs.length === 2 && legs[0].w !== legs[1].w && legs[0].dx * legs[1].dx + legs[0].dz * legs[1].dz > -.82) legs[0].cut = legs[1].cut = legs[0].w.h[0] + 3;   // a road that only turns a corner
        else legs.forEach(function (a) { legs.forEach(function (b) { if (a === b) return; var c = a.dx * b.dx + a.dz * b.dz, sn = Math.abs(a.dx * b.dz - a.dz * b.dx);
          if (a.w === b.w) return; if (c < -.82) { if (a.w.cls > 1) a.cut = Math.max(a.cut, b.w.wd + 4.5); return; }   // (behind the bar and the crossing painted there)
          if (c < .82) { a.cut = Math.max(a.cut, (b.w.wd + .3) / Math.max(.6, sn) + 4.2); nd.cross = true; return; }
          var lim = Math.min(240, a.room), t = 6, pa = {}, pb = {}, need = (a.w.h[0] + b.w.h[0]) * .92;
          for (; t < lim; t += 4) { at(a.w, a.s + a.sg * t, pa); at(b.w, b.s + b.sg * Math.min(t, b.room), pb); if (Math.abs((pa.x - pb.x) * pb.tz - (pa.z - pb.z) * pb.tx) > need) break; }
          t = Math.min(t, lim); a.cut = Math.max(a.cut, t); b.cut = Math.max(b.cut, Math.min(t + 2, b.room)); }); });   // (both begin level with each other)
        nd.w.forEach(function (q) { var lo = q[1], hi = q[1]; legs.forEach(function (a) { if (a.w !== q[0] || a.s !== q[1]) return; if (a.sg > 0) hi = Math.min(a.w.L, a.s + a.cut); else lo = Math.max(0, a.s - a.cut); }); q[0].cuts.push([lo, hi, i, nd.cross, q[1]]); }); }
      yield;
      bars(W, par, find, cx, cz, RR);
      W.forEach(function (w) { if (!w.cuts.length) return; w.cuts.sort(function (a, b) { return a[0] - b[0]; }); var out = [w.cuts[0].slice()];
        for (var i = 1; i < w.cuts.length; i++) { var c = w.cuts[i], l = out[out.length - 1];
          if (!c[5] !== !l[5] && (c[5] ? l[1] - l[0] : c[1] - c[0]) < 90) {   // a turn lane that leaves just before a painted bar (or joins just behind one) stays a place of its own, so the queue stands at the bar and the turn lane is driven
            if (c[5] && l[4] > 6 && Math.max(l[0], l[4]) + 4 < c[0] - 15) { l[1] = Math.min(l[1], c[0] - 15); out.push(c.slice()); continue; } if (l[5] && c[4] < w.L - 6 && Math.min(c[1], c[4]) - 4 > l[1] + 15) { c = c.slice(); c[0] = Math.max(c[0], l[1] + 15); out.push(c); continue; } }
          if (c[0] - l[1] < (c[3] && l[3] ? 18 : 8)) { l[1] = Math.max(l[1], c[1]); l[3] = l[3] || c[3]; l[4] = c[4]; if (c[5]) l[5] = true; par[find(c[2])] = find(l[2]); } else out.push(c.slice()); }
        if (out[0][0] < 4) out[0][0] = 0; w.cuts = out; });

      /* lanes between the cuts, and each junction's ways in and out */
      var J = {}, lanes = [], N = { x: cx, z: cz, ways: W, grid: grid, CELL: CELL, lanes: lanes, J: [], paths: [], pk: {} };
      function junction(r) { return J[r] || (J[r] = { ins: [], outs: [], paths: [], cross: false, x: 0, z: 0, n: 0, sig: 0 }); }
      nodes.forEach(function (nd) { var c = junction(find(nd.id)); c.x += nd.x; c.z += nd.z; c.n++; if (nd.cross) c.cross = true; nd.w.forEach(function (q) { if (q[0].rb) c.rb = q[0]; }); });
      W.forEach(function (w) { var edges = [], s = 0, last; w.edges = edges;
        w.cuts.forEach(function (c) { var r = find(c[2]); if (c[0] - s > 3) edges.push({ a: s, b: c[0], ja: last, jb: r }); last = r; s = c[1]; });
        if (w.L - s > 3) edges.push({ a: s, b: w.L, ja: last, jb: undefined });
        edges.forEach(function (e) { e.w = w; e.lane = {};
          [1, -1].forEach(function (dir) { if (!(w.dirs & (dir > 0 ? 1 : 2))) return; var L = e.lane[dir] = [];
            for (var l = 0; l < w.lpd; l++) { var ln = { w: w, e: e, dir: dir, l: l, len: e.b - e.a, cars: [], next: [], src: (dir > 0 ? e.ja : e.jb) === undefined, id: lanes.length }; lanes.push(ln); L.push(ln); }
            var ji = dir > 0 ? e.jb : e.ja, jo = dir > 0 ? e.ja : e.jb;
            if (ji !== undefined) { var p = at(w, dir > 0 ? e.b : e.a, {}); junction(ji).ins.push({ L: L, w: w, dir: dir, x: p.x, z: p.z, dx: p.tx * dir, dz: p.tz * dir }); }
            if (jo !== undefined) { var q = at(w, dir > 0 ? e.a : e.b, {}); junction(jo).outs.push({ L: L, w: w, dir: dir, x: q.x, z: q.z, dx: q.tx * dir, dz: q.tz * dir }); } }); }); });
      yield;
      /* two roads drawn wider than they lie apart (a freeway's two sides often are): the lanes that lie on each other stay empty, on both */
      for (i = 0; i < W.length; i++) { w = W[i]; if (i % 25 === 24) yield;
        w.edges.forEach(function (e) { for (var m = 1; m < w.n; m++) if (w.S[m] > e.a && w.S[m - 1] < e.b && Math.abs(w.y[m] - w.y[m - 1]) > .3 * (w.S[m] - w.S[m - 1]) + .3) { [1, -1].forEach(function (d) { (e.lane[d] || []).forEach(function (l) { l.off = true; }); }); return; }   // drawn as a wall (a deck that ends in the air): no cars there
          var lose = [0, 0], p = {}, n = cl(Math.ceil((e.b - e.a) / 20), 1, 80), wl = (w.one ? 2 : 1) * w.h[0] / w.lpd;
          for (var k = 0; k <= n; k++) { at(w, e.a + (e.b - e.a) * k / n, p); var g = grid[Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL)] || [];
            for (var q = 0; q < g.length; q += 2) { var B = g[q], b = g[q + 1]; if (B === w) continue; var vx = B.x[b + 1] - B.x[b], vz = B.z[b + 1] - B.z[b], L = hyp(vx, vz) || 1, t = ((p.x - B.x[b]) * vx + (p.z - B.z[b]) * vz) / (L * L); if (t < 0 || t > 1 || Math.abs(p.tx * vx + p.tz * vz) / L < .9) continue;
              var ox = B.x[b] + vx * t - p.x, oz = B.z[b] + vz * t - p.z, ov = p.h + B.h[b] - hyp(ox, oz); if (ov < 1.4 || Math.abs(B.y[b] + (B.y[b + 1] - B.y[b]) * t - p.y) > 2) continue; var sd = p.tx * oz - p.tz * ox > 0 ? 0 : 1; lose[sd] = Math.max(lose[sd], Math.ceil((ov - 1.4) / (2 * wl))); } }
          [0, 1].forEach(function (sd) { var L = w.one ? e.lane[1] : e.lane[sd ? -1 : 1]; if (!L) return; for (var k = 0; k < Math.min(lose[sd], L.length - 1); k++) L[w.one && sd ? L.length - 1 - k : k].off = true; }); }); }
      yield;
      function open(L, l) { for (var d = 0; d < L.length; d++) { if (L[l - d] && !L[l - d].off) return l - d; if (L[l + d] && !L[l + d].off) return l + d; } return -1; }
      function rank(p) { return (4 - p.w.gc) * 10 + p.w.lpd - (p.w.ramp ? 25 : 0) + (p.w.rb ? 40 : 0); }
      /* a path through a junction: along the road itself where it goes on, blending from one road's lane to the other's where they run together,
         a round turn otherwise */
      function path(c, I, O, il, ol, ang, wt) {
        ol = open(O.L, ol); if (I.L[il].off || ol < 0) return null; for (var z0 = 0; z0 < I.L[il].next.length; z0++) if (I.L[il].next[z0].b === O.L[ol]) return null;
        var A = I.L[il], B = O.L[ol], n, i, k, p = { a: A, b: B, x: [], y: [], z: [], S: [0], cars: [], res: [], hard: [], soft: [], split: [], ang: ang, wt: wt, j: c, I: I, vmax: 99 };
        var sa = I.dir > 0 ? A.e.b : A.e.a, sb = O.dir > 0 ? B.e.a : B.e.b, a = laneAt(I.w, I.dir, il, sa, {}), b = laneAt(O.w, O.dir, ol, sb, {}), ch = hyp(b.x - a.x, b.z - a.z), qa = {}, qb = {}, t, f;
        if (ch < .5) return null;
        if (Math.abs(ang) < .62) {
          var ca = null, cb = null; I.w.cuts.forEach(function (q) { if (Math.abs((I.dir > 0 ? q[0] : q[1]) - sa) < .01) ca = q; }); O.w.cuts.forEach(function (q) { if (Math.abs((O.dir > 0 ? q[1] : q[0]) - sb) < .01) cb = q; });
          var la = ca ? ca[1] - ca[0] : 0, lb = cb ? cb[1] - cb[0] : 0, LT = I.w === O.w ? la : Math.max(ch, Math.min(la, ch * 1.3), Math.min(lb, ch * 1.3)); n = cl(Math.ceil(LT / 2.5), 3, 64);
          var on = lb >= la, off = [], along = [], ref = [], y = [];   // the road that goes on is the line; the other one's distance from it only ever shrinks towards the join, so a car never swings over a lane beyond its own
          for (i = 0; i <= n; i++) { t = i / n; var da = t * LT, db = (1 - t) * LT, xa = Math.min(da, la), xb = Math.min(db, lb);
            laneAt(I.w, I.dir, il, sa + I.dir * xa, qa); laneAt(O.w, O.dir, ol, sb - O.dir * xb, qb); da -= xa; db -= xb; f = I.w === O.w ? t : sm((t - .05) / .9);
            var ax = qa.x + qa.tx * da, az = qa.z + qa.tz * da, bx = qb.x - qb.tx * db, bz = qb.z - qb.tz * db, m = on ? qb : qa, ex = on ? ax - bx : bx - ax, ez = on ? az - bz : bz - az;
            ref.push(on ? bx : ax, on ? bz : az, m.tx, m.tz); off.push(m.tx * ez - m.tz * ex); along.push(m.tx * ex + m.tz * ez); y.push(qa.y * (1 - f) + qb.y * f); }
          var o0 = on ? off[0] : off[n], last = o0;
          for (k = 0; k <= n; k++) { i = on ? k : n - k; t = i / n; f = I.w === O.w ? t : sm((t - .05) / .9); last = o0 > 0 ? Math.max(0, Math.min(last, off[i])) : Math.min(0, Math.max(last, off[i])); off[i] = last * (on ? 1 - f : f); along[i] *= on ? 1 - f : f; }
          for (i = 0; i <= n; i++) { p.x.push(ref[4 * i] + ref[4 * i + 2] * along[i] - ref[4 * i + 3] * off[i]); p.z.push(ref[4 * i + 1] + ref[4 * i + 3] * along[i] + ref[4 * i + 2] * off[i]); p.y.push(y[i]); }
        } else if (ang > 0 && ang < 2 && (k = slip(I.w, O.w))) {   // right round by the turn lane that is mapped between the two: along it, corners smoothed
          var q = [[a.x, a.z]], m, e; if (Math.abs(k[1] - sa) > 9) { laneAt(I.w, I.dir, il, k[1] - I.dir * 3, qa); q.push([qa.x, qa.z]); }
          for (i = 0, m = cl(Math.ceil(k[0].L / 9), 3, 20), e = Math.min(13, k[0].L * .25); i <= m; i++) { at(k[0], e + (k[0].L - 2 * e) * i / m, qa); q.push([qa.x, qa.z]); }
          if (Math.abs(k[2] - sb) > 9) { laneAt(O.w, O.dir, ol, k[2] + O.dir * 3, qb); q.push([qb.x, qb.z]); } q.push([b.x, b.z]);
          for (t = 0; t < 3; t++) { var r2 = [q[0]]; for (i = 0; i + 1 < q.length; i++) { var u0 = q[i], u1 = q[i + 1]; if (i) r2.push([u0[0] * .75 + u1[0] * .25, u0[1] * .75 + u1[1] * .25]); if (i + 2 < q.length) r2.push([u0[0] * .25 + u1[0] * .75, u0[1] * .25 + u1[1] * .75]); } r2.push(q[q.length - 1]); q = r2; }
          for (i = 0, m = [q[0]]; i < q.length; i++) if (hyp(q[i][0] - m[m.length - 1][0], q[i][1] - m[m.length - 1][1]) > 1.8) m.push(q[i]); if (hyp(m[m.length - 1][0] - b.x, m[m.length - 1][1] - b.z) < 1) m.pop(); m.push([b.x, b.z]);
          n = m.length - 1; for (i = 0; i <= n; i++) { p.x.push(m[i][0]); p.z.push(m[i][1]); p.y.push(a.y + (b.y - a.y) * i / n); } p.vmax = 9;
        } else {
          n = cl(Math.ceil(ch / 2), 5, 40); var hd = ch * (Math.abs(ang) > 2.4 ? .62 : Math.abs(ang) > 1 ? .42 : .36);
          for (i = 0; i <= n; i++) { t = i / n; var u = 1 - t, c0 = u * u * u, c1 = 3 * u * u * t, c2 = 3 * u * t * t, c3 = t * t * t;
            p.x.push(c0 * a.x + c1 * (a.x + a.tx * hd) + c2 * (b.x - b.tx * hd) + c3 * b.x); p.z.push(c0 * a.z + c1 * (a.z + a.tz * hd) + c2 * (b.z - b.tz * hd) + c3 * b.z); p.y.push(a.y + (b.y - a.y) * t); }
          p.vmax = cl(Math.sqrt(2.6 * ch / (2 * Math.sin(Math.min(3.1, Math.abs(ang)) / 2))), 4, 13);
        }
        if (c.rb) n = round(p, c.rb, n);
        for (i = 1; i <= n; i++) p.S.push(p.S[i - 1] + (hyp(p.x[i] - p.x[i - 1], p.z[i] - p.z[i - 1]) || 1e-3));
        p.n = n + 1; p.len = p.S[n]; p.ends = [a.x, a.z, b.x, b.z]; A.next.push(p); c.paths.push(p); N.paths.push(p); var k = Math.round(a.x) + ',' + Math.round(a.z); (N.pk[k] = N.pk[k] || []).push(p); return p;
      }
      /* turn lanes too short to have a stretch of their own: [the lane, where it leaves the one road, where it joins the other] */
      var slips = [], told = false; for (key in tiles) if (tiles[key].b) told = true; if (told) W.forEach(function (w) { if (!w.ramp || w.edges.length || w.L > 160 || w.L < 12) return; var A = [], B = []; nodes.forEach(function (nd) { var s = -1; nd.w.forEach(function (q) { if (q[0] === w) s = q[1]; }); if (s < 0) return; nd.w.forEach(function (q) { if (q[0] === w) return; if (s < 4) A.push(q); if (s > w.L - 4) B.push(q); }); }); A.forEach(function (a) { B.forEach(function (b) { slips.push([w, a[1], b[1], a[0], b[0]]); }); }); });
      function slip(a, b) { for (var i = 0; i < slips.length; i++) if (slips[i][3] === a && slips[i][4] === b) return slips[i]; return null; }
      /* on a roundabout: where a path would cut across the island it follows the ring instead, anticlockwise */
      function round(p, w, n) {
        if (!w.mid) { var X = 0, Z = 0, r = 0, k, o = {}; for (k = 0; k < 24; k++) { at(w, w.L * k / 24, o); X += o.x / 24; Z += o.z / 24; } for (k = 0; k < 24; k++) { at(w, w.L * k / 24, o); r += hyp(o.x - X, o.z - Z) / 24; } w.mid = [X, Z, r + w.h[0] * .3, r - w.h[0] - 2.5]; }
        var M = w.mid, i0 = -1, i1 = -1, near = 1e9; for (var i = 0; i <= n; i++) { var d = hyp(p.x[i] - M[0], p.z[i] - M[1]); near = Math.min(near, d); if (d < M[2] + 1) { if (i0 < 0) i0 = i; i1 = i; } }
        if (near > M[3] || i0 < 1 || i1 > n - 1) return n;
        var a = Math.atan2(p.z[i0] - M[1], p.x[i0] - M[0]), b = Math.atan2(p.z[i1] - M[1], p.x[i1] - M[0]), da = a - b; if (da < 0) da += 2 * Math.PI; var m = cl(Math.ceil(da * M[2] / 2.5), 2, 90), ax = [], az = [];
        for (i = 0; i <= m; i++) { var g = a - da * i / m; ax.push(M[0] + Math.cos(g) * M[2]); az.push(M[1] + Math.sin(g) * M[2]); }
        p.x = p.x.slice(0, i0).concat(ax, p.x.slice(i1 + 1)); p.z = p.z.slice(0, i0).concat(az, p.z.slice(i1 + 1)); var y0 = p.y[0], y1 = p.y[n]; n = p.x.length - 1;
        for (var t = 0; t < 3; t++) for (i = 1; i < n; i++) { p.x[i] = (p.x[i - 1] + 2 * p.x[i] + p.x[i + 1]) / 4; p.z[i] = (p.z[i - 1] + 2 * p.z[i] + p.z[i + 1]) / 4; }
        p.y = p.x.map(function (_, i) { return y0 + (y1 - y0) * i / n; }); p.vmax = Math.min(p.vmax, 9); return n;
      }
      var jn = 0;
      for (key in J) { var c = J[key]; c.x /= c.n; c.z /= c.n; N.J.push(c); if (++jn % 6 === 0) yield;
        c.ins.forEach(function (I) {
          var st = null, sc = 1e9, near = [], rt = null, rd = 1e9, lt = null, ld = 1e9, nI = I.L.length;
          c.outs.forEach(function (O) { if (O.w === I.w && O.dir !== I.dir) return; var dx = O.x - I.x, dz = O.z - I.z, fw = dx * I.dx + dz * I.dz, la = I.dx * dz - I.dz * dx, an = Math.atan2(I.dx * O.dz - I.dz * O.dx, I.dx * O.dx + I.dz * O.dz), d = hyp(dx, dz), back = Math.abs(an) > 2.4; if (d < 1 || (back ? la > -2 || fw < -25 : fw < -1)) return;
            if (back) { if (d + 60 < ld) { ld = d + 60; lt = [O, an > 0 ? an - 6.2832 : an]; } }   // round to the other carriageway, always to the left
            else if (Math.abs(an) < .62) { if (Math.abs(la) > .7 * fw + 9) return; near.push([O, an, la]); var co = Math.abs(an) * 40 + Math.abs(la) - (O.w === I.w ? 60 : 0) + (O.w.ramp && !I.w.ramp ? 30 : 0) + Math.abs(O.w.gc - I.w.gc) * 4; if (co < sc) { sc = co; st = near[near.length - 1]; } }
            else if (an > 0) { if (la > 0 && d < rd) { rd = d; rt = [O, an]; } }
            else { if (la < 0 && d < ld) { ld = d; lt = [O, an]; } } });
          var l, m;
          if (st) { m = st[0].L.length; var join = I.w.ramp && !st[0].w.ramp && m > nI, left = join && ((I.x - st[0].x) * st[0].dz - (I.z - st[0].z) * st[0].dx) > 1;   // a ramp that comes in from the left takes the left lane
            for (l = 0; l < nI; l++) path(c, I, st[0], l, join ? (left ? m - 1 : 0) : Math.min(l, m - 1), st[1], 1);
            if (!join) for (l = nI; l < m; l++) path(c, I, st[0], nI - 1, l, st[1], .8);
            near.forEach(function (q) { if (q === st) return; var mm = q[0].L.length, lf = q[2] < st[2] - 1, il = lf ? nI - 1 : 0; for (var k = 0; k < Math.min(mm, 2); k++) path(c, I, q[0], il, lf ? mm - 1 - k : k, q[1], (I.w.gc < 2 ? .2 : .1) / Math.min(mm, 2)); }); }
          if (rt && I.w.gc > 0 && rt[0].w.gc > 0) { m = rt[0].L.length; if (st) path(c, I, rt[0], 0, 0, rt[1], .16); else for (l = 0; l < (lt ? Math.max(1, Math.ceil(nI / 2)) : nI); l++) path(c, I, rt[0], l, Math.min(l, m - 1), rt[1], 1); }
          if (c.rb && (st || rt)) lt = null;   // on a roundabout nobody turns left across the island
          if (lt && !st) { m = lt[0].L.length; for (l = rt ? Math.floor(nI / 2) : 0; l < nI; l++) path(c, I, lt[0], l, Math.max(0, m - 1 - (nI - 1 - l)), lt[1], 1); }
        });
        // which paths may not be used at the same time
        yield; var P = c.paths; P.forEach(function (p) { p.bx = [Math.min.apply(null, p.x) - 1.4, Math.min.apply(null, p.z) - 1.4, Math.max.apply(null, p.x) + 1.4, Math.max.apply(null, p.z) + 1.4]; });
        for (i = 0; i < P.length; i++) { if (i % 6 === 5) yield; for (j = i + 1; j < P.length; j++) { var p = P[i], r = P[j];
          if (p.a === r.a) { p.split.push(r, apart(p, r)); r.split.push(p, apart(r, p)); continue; }
          if (p.bx[0] > r.bx[2] || p.bx[2] < r.bx[0] || p.bx[1] > r.bx[3] || p.bx[3] < r.bx[1]) continue;
          var close = false, shallow = p.I.dx * r.I.dx + p.I.dz * r.I.dz > .8 && Math.abs(p.ang) < .62 && Math.abs(r.ang) < .62, dl = shallow ? 6.3 : 7.3; for (k = 0; k < p.n && !close; k++) for (q = 0; q < r.n; q++) { var ddx = p.x[k] - r.x[q], ddz = p.z[k] - r.z[q]; if (ddx * ddx + ddz * ddz < dl) { close = true; break; } }
          if (!close) continue;
          if (p.b === r.b && p.I.dx * r.I.dx + p.I.dz * r.I.dz > .62) { p.soft.push(r); r.soft.push(p); } else { p.hard.push(r); r.hard.push(p); } } }
        /* a signal where two streets cross; a lone ramp or turning lane that meets a street gives way instead */
        var top = null; c.ins.forEach(function (I) { I.rank = rank(I); if (!top || I.rank > top.rank) top = I; });
        var g1 = 0, full = false; c.ins.forEach(function (I) { var d = Math.abs(I.dx * top.dx + I.dz * top.dz); I.g = d > .7 ? 0 : 1; if (I.g) { g1++; if (!I.w.ramp || I.w.cls <= 1) full = true; } });
        c.major = top ? top.rank : 0;
        if (c.cross && g1 && full && P.some(function (p) { return p.hard.length; })) { var even = c.ins.some(function (I) { return I.g && I.w.gc <= top.w.gc; });
          c.sig = even ? [27, 24] : [33, 16]; c.C = c.sig[0] + c.sig[1] + 10; var hx = Math.round((c.x + 40000) / 40), hz = Math.round((c.z + 40000) / 40); c.off = ((hx * 7919 + hz * 104729) % 1000) / 1000 * c.C;
          if (net) for (q = 0; q < net.J.length; q++) { var oj = net.J[q]; if (oj.sig && hyp(oj.x - c.x, oj.z - c.z) < 25) { c.off = oj.off; c.sig = oj.sig; c.C = oj.C; break; } } }
      }
      yield;
      /* the lanes that count: those that reach into the circle, with how many cars each should hold */
      var tot = 0; lanes.forEach(function (l) { var a = at(l.w, l.e.a, {}), b = at(l.w, l.e.b, {}), m = at(l.w, (l.e.a + l.e.b) / 2, {}), dd = hyp(a.x - b.x, a.z - b.z);
        l.on = Math.min(hyp(a.x - cx, a.z - cz), hyp(b.x - cx, b.z - cz), hyp(m.x - cx, m.z - cz) - dd / 4) < RR; l.v0 = l.w.blvd ? 10 : SPEED[l.w.gc]; l.wt = 0;
        if (l.on && !l.off) { var inn = 0; for (var k = 0; k < 8; k++) { at(l.w, l.e.a + (k + .5) / 8 * l.len, m); if (hyp(m.x - cx, m.z - cz) < RR && O.inBox(m.x, m.z) < 250) inn++; } l.wt = l.len * inn / 8 / (l.w.blvd ? 37 : GAP[l.w.gc]); tot += l.wt; } });
      /* where new cars come in, all of them out of sight: on every road that crosses a line 34 m outside the circle (inwards), where a road
         begins on the map, and 170 m inside the Strip's box (outwards) */
      N.gates = []; W.forEach(function (w) { var n = Math.ceil(w.L / 10); [1, -1].forEach(function (dir) { if (!(w.dirs & (dir > 0 ? 1 : 2))) return; var was = null, o = {};
        for (var k = 0; k <= n; k++) { var s = dir > 0 ? w.L * k / n : w.L * (1 - k / n); at(w, s, o); var far = hyp(o.x - cx, o.z - cz), out = far > R + 34 || O.inBox(o.x, o.z) > 170;
          if (was && !out && was !== out) { var E = null; w.edges.forEach(function (e) { if (dir > 0 ? s < e.b - 12 && (!E || e.a < E.a) : s > e.a + 12 && (!E || e.b > E.b)) E = e; });
            if (E) { var p = dir > 0 ? s - E.a : E.b - s, d = hyp(at(w, dir > 0 ? E.a : E.b, o).x - cx, o.z - cz); if (p >= 9 || d > R - 40 || O.inBox(o.x, o.z) > 120) gate(E, dir, Math.max(9, p)); } }
          was = out; }
        var f = w.edges[dir > 0 ? 0 : w.edges.length - 1]; if (f && f.lane[dir] && f.lane[dir][0].src) { at(w, dir > 0 ? f.a : f.b, o); if (hyp(o.x - cx, o.z - cz) < R + 34 && O.inBox(o.x, o.z) < 170) gate(f, dir, 3); } }); });
      function gate(e, dir, p) { (e.lane[dir] || []).forEach(function (l) { if (l.on && !l.off && l.len > p + 8) N.gates.push({ l: l, p: p, w: (l.w.blvd ? 37 : GAP[l.w.gc]) / l.v0 / O.dense, t: 0 }); }); }
      N.gates.forEach(function (g) { g.t = rnd() * g.w; });
      N.tot = tot; return N;
    }
    /* roads2: the junctions as the worker drew them (tb: five numbers a bar: junction, place, direction outwards). On each road the cut from bar
       to bar takes the place of the cuts at the meeting points inside it, and those are one junction, so cars stand at the painted bars */
    function bars(W, par, find, cx, cz, RR) {
      var B = [], seen = {}, g = {}, key, i;
      for (key in tiles) { var T = tiles[key], b = T.b; if (!b) continue; for (i = 0; i + 4 < b.length; i += 5) { var x = T.wx + T.kx * b[i + 1], z = T.wz + T.kz * b[i + 2]; if (Math.abs(x - cx) > RR + 160 || Math.abs(z - cz) > RR + 160) continue;
        var k = Math.round(x) + ',' + Math.round(z) + ',' + Math.round(b[i + 3] * 2) + ',' + Math.round(b[i + 4] * 2); if (seen[k]) continue; seen[k] = 1; B.push([key + ':' + b[i], x, z, b[i + 3], b[i + 4]]); } }
      B.forEach(function (q) { var k = Math.floor(q[1] / 60) + ',' + Math.floor(q[2] / 60); (g[k] = g[k] || []).push(q); });
      W.forEach(function (w) { if (!w.cuts.length) return; var on = {}, done = {};
        for (var i = 0; i + 1 < w.n; i++) { var i0 = Math.floor((Math.min(w.x[i], w.x[i + 1]) - 1) / 60), i1 = Math.floor((Math.max(w.x[i], w.x[i + 1]) + 1) / 60), j0 = Math.floor((Math.min(w.z[i], w.z[i + 1]) - 1) / 60), j1 = Math.floor((Math.max(w.z[i], w.z[i + 1]) + 1) / 60), ux = w.x[i + 1] - w.x[i], uz = w.z[i + 1] - w.z[i], l = hyp(ux, uz) || 1;
          for (var a = i0; a <= i1; a++) for (var c = j0; c <= j1; c++) (g[a + ',' + c] || []).forEach(function (q) { var t = ((q[1] - w.x[i]) * ux + (q[2] - w.z[i]) * uz) / (l * l); if (t < -.01 || t > 1.01) return; var cs = (ux * q[3] + uz * q[4]) / l; if (Math.abs(cs) < .85 || hyp(w.x[i] + ux * t - q[1], w.z[i] + uz * t - q[2]) > 1.3) return;
            var id = q[0] + (cs > 0 ? '+' : '-'); if (done[id]) return; done[id] = 1; (on[q[0]] = on[q[0]] || {})[cs > 0 ? 'hi' : 'lo'] = w.S[i] + t * l; }); }
        for (var id in on) { var o = on[id], lo = o.lo, hi = o.hi; if (lo === undefined) lo = hi < 60 ? 0 : hi - 45; if (hi === undefined) hi = w.L - lo < 60 ? w.L : lo + 45; if (hi - lo < 4 || hi - lo > 140) continue;
          var inn = [], out = []; w.cuts.forEach(function (c) { var s = (c[0] + c[1]) / 2, m = c[4]; (m > lo && m < hi ? inn : out).push(c); }); if (!inn.length) continue;
          inn.forEach(function (c) { par[find(c[2])] = find(inn[0][2]); }); out.push([lo, hi, inn[0][2], inn.some(function (c) { return c[3]; }), (lo + hi) / 2, true]); w.cuts = out; } });
    }
    function apart(p, r) {   // two paths out of one lane: how far along the first one the second is last near it
      for (var k = p.n - 1; k > 0; k--) for (var q = 0; q < r.n; q++) { var dx = p.x[k] - r.x[q], dz = p.z[k] - r.z[q]; if (dx * dx + dz * dz < 8.4) return p.S[k]; }
      return 0; }
    function xAt(p, u, c) { var S = p.S, a = 0, b = p.n - 1; while (b - a > 1) { var m = (a + b) >> 1; if (S[m] <= u) a = m; else b = m; } var t = cl((u - S[a]) / (S[b] - S[a]), 0, 1), A = c === 0 ? p.x : c === 1 ? p.z : p.y; return A[a] + (A[b] - A[a]) * t; }

    /* ---------- cars ---------- */
    function pick(l) { var n = l.next, t = 0, i; if (!n.length) return null; for (i = 0; i < n.length; i++) t += n[i].wt; t *= rnd(); for (i = 0; i < n.length; i++) { t -= n[i].wt; if (t <= 0) return n[i]; } return n[n.length - 1]; }
    function put(l, c) { var L = l.cars, i = L.length; while (i > 0 && L[i - 1].p < c.p) i--; L.splice(i, 0, c); }   // front car first
    function drop(L, c) { var i = L.indexOf(c); if (i >= 0) L.splice(i, 1); }
    function kill(c) { c.gone = true; if (c.lane) drop(c.lane.cars, c); if (c.path) drop(c.path.cars, c); if (c.res) drop(c.res.res, c); if (c.old) drop(c.old.res, c); }
    function place(c) { var o = c.o; if (c.path) { var p = c.path; o.x = xAt(p, c.p, 0); o.z = xAt(p, c.p, 1); o.y = xAt(p, c.p, 2); var x0 = xAt(p, c.p - 1.2, 0), z0 = xAt(p, c.p - 1.2, 1), x1 = xAt(p, c.p + 1.2, 0), z1 = xAt(p, c.p + 1.2, 1), l = hyp(x1 - x0, z1 - z0) || 1; o.tx = (x1 - x0) / l; o.tz = (z1 - z0) / l; o.g = (xAt(p, c.p + 1.2, 2) - xAt(p, c.p - 1.2, 2)) / l; }
      else { var L = c.lane; laneAt(L.w, L.dir, L.l, L.dir > 0 ? L.e.a + c.p : L.e.b - c.p, o); } }
    function spawn(l, p) {
      var L = l.cars, i, v = Math.min(l.v0 * .8, Math.sqrt(6 * Math.max(0, l.len - p - 3))); for (i = 0; i < L.length; i++) { var d = L[i].p - p; if (d > 0 ? d < 13 : -d < 13 + Math.max(0, L[i].v * L[i].v - v * v) / 5) return null; if (d > 0) v = Math.min(v, Math.sqrt(L[i].v * L[i].v + 5 * (d - 7))); }
      if (p < 9) for (i = 0; i < N_in(l).length; i++) if (N_in(l)[i].res.length) return null;
      var h = rnd(), k = 0; while (k < 7 && h >= O.CARP[k]) k++;
      var c = { id: ++idN, lane: l, path: null, p: p, v: v, f: .86 + rnd() * .26, a: 0, res: null, old: null, col: O.CARCOL[k], sz: rnd() > .8 ? 1.1 : 1, tint: rnd(), br: 0, o: {} }; c.nx = pick(l); put(l, c); cars.push(c); place(c); return c;
    }
    function N_in(l) { if (!l.inp) { l.inp = net.paths.filter(function (p) { return p.b === l; }); } return l.inp; }
    function green(j, g, t) { var c = (t + j.off) % j.C; return g === 0 ? c < j.sig[0] : c >= j.sig[0] + 5 && c < j.sig[0] + 5 + j.sig[1]; }
    /* may this car have its path? */
    function claim(c, pt, t, D) {
      var j = pt.j, i, k, q, h; if (j.sig && !green(j, pt.I.g, t)) return false;
      for (i = 0; i < pt.hard.length; i++) if (pt.hard[i].res.length) return false;
      if (!j.sig && pt.hard.length && pt.I.rank < j.major) for (i = 0; i < pt.hard.length; i++) { h = pt.hard[i]; if (h.I.rank <= pt.I.rank) continue; q = h.a.cars[0]; if (q && q.nx === h && h.a.len - q.p < q.v * (4 + Math.min(pt.len, 30) / 8) + 8) return false; }   // give way: a gap of some seconds
      q = pt.b.cars[pt.b.cars.length - 1]; var need = 6; for (k = 0; k < pt.res.length; k++) need += 7; for (i = 0; i < pt.soft.length; i++) need += 7 * pt.soft[i].res.length;
      if (q ? (q.p - HALF < need && q.v < 5) : pt.b.len < Math.min(need, 7)) return false;   // no room behind the junction: do not stop on it
      c.res = pt; pt.res.push(c); return true;
    }
    function follow(v2, gap, vl) {   // the speed that keeps clear of a car (or line) gap metres ahead going vl
      var g = Math.max(0, gap - 1.7), a = Math.sqrt(vl * vl + 6 * g), b = g / 1.0 + vl * .1; return Math.min(v2, a, b);
    }
    function step(dt, t) {
      if (!net) return; var i, k, c, l, n;
      for (var li = 0; li < net.lanes.length; li++) { l = net.lanes[li]; var L = l.cars;
        for (i = 0; i < L.length; i++) { c = L[i]; var D = l.len - c.p, vt = l.v0 * c.f, pt = c.nx, ld = i ? L[i - 1] : null;
          if (!c.res && pt && D - HALF < c.v * c.v / 6 + 9 && (!ld || (ld.res))) claim(c, pt, t, D);
          if (ld) vt = follow(vt, ld.p - c.p - CL - .1, ld.v);
          if (pt && !c.res) vt = follow(vt, D - HALF + 1.2, 0);
          else if (pt) { vt = Math.min(vt, Math.sqrt(pt.vmax * pt.vmax + 4.4 * Math.max(0, D))); vt = through(c, pt, -D, vt, !ld); }
          c.vt = vt; } }
      for (i = 0; i < net.paths.length; i++) { var p = net.paths[i]; for (k = 0; k < p.cars.length; k++) { c = p.cars[k]; vt = Math.min(p.b.v0 * c.f, p.vmax); if (k) vt = follow(vt, p.cars[k - 1].p - c.p - CL - .1, p.cars[k - 1].v); c.vt = through(c, p, c.p, vt, !k); } }
      for (i = cars.length - 1; i >= 0; i--) { c = cars[i]; var v0 = c.v; if (c.vt < c.v) c.v = Math.max(c.vt, c.v - 8 * dt, 0); else c.v = Math.min(c.vt, c.v + 2.6 * dt); if (c.v < .05 && c.vt < .3) c.v = 0;
        c.br += ((c.v < v0 - .9 * dt || c.v < .5 ? 1 : 0) - c.br) * Math.min(1, dt * 7);
        c.p += c.v * dt;
        if (c.old && c.lane && c.p > HALF + .5) { drop(c.old.res, c); c.old = null; }
        if (c.lane && c.p >= c.lane.len) {
          if (c.res) { c.p -= c.lane.len; drop(c.lane.cars, c); c.lane = null; if (c.old) { drop(c.old.res, c); c.old = null; } c.path = c.res; c.path.cars.push(c); }
          else if (!c.nx) { kill(c); } else { c.p = c.lane.len - .01; c.v = 0; } }
        if (c.path && c.p >= c.path.len) { c.p -= c.path.len; drop(c.path.cars, c); c.old = c.path; c.res = null; c.lane = c.path.b; c.path = null; c.nx = pick(c.lane); put(c.lane, c); }
        c.a = Math.min(1, c.a + dt * 1.6);
        if (!c.gone) { place(c); if (hyp(c.o.x - net.x, c.o.z - net.z) > R + RING + 12 || (c.lane && !c.lane.on) || O.inBox(c.o.x, c.o.z) > 246) kill(c); }
        if (c.gone) { cars[i] = cars[cars.length - 1]; cars.pop(); } }
      /* new cars come in at the gates, each road as many as its kind carries */
      want = net.tot * O.dense; n = Math.min(O.cap, want * 1.3 + 8);
      for (i = 0; i < net.gates.length; i++) { var gt = net.gates[i]; gt.t -= dt; if (gt.t > 0) continue; if (cars.length >= n || !spawn(gt.l, gt.p)) { gt.t = .7; continue; } gt.t = gt.w * (.35 + 1.3 * rnd()); }
    }
    function some() { var x = rnd() * net.tot, L = net.lanes; for (var i = 0; i < L.length; i++) { x -= L[i].wt; if (x <= 0 && L[i].wt) return L[i]; } return null; }
    /* ahead of a car on its claimed path, u metres into it (less than 0: still before it) */
    function through(c, p, u, vt, first) {
      var i, k, q, rem = p.len - u;
      if (first) { q = null; for (k = p.cars.length - 1; k >= 0; k--) if (p.cars[k] !== c && p.cars[k].p > u) { q = p.cars[k]; break; }
        if (q) vt = follow(vt, q.p - u - CL - .1, q.v); else { q = p.b.cars[p.b.cars.length - 1]; if (q && q !== c) vt = follow(vt, rem + q.p - CL - .1, q.v);
          else if (rem + p.b.len < c.v * c.v / 5 + 14) { var nx = p.b.next, stop = false;   // a short lane next: look past it, at its bar and at the cars beyond
            for (i = 0; i < nx.length; i++) { if (nx[i].hard.length) stop = true; q = nx[i].cars[nx[i].cars.length - 1]; if (q && q !== c) vt = follow(vt, rem + p.b.len + q.p - CL - .1, q.v); }
            if (stop) vt = follow(vt, rem + p.b.len - HALF + 1.2, 0); } } }
      for (i = 0; i < p.split.length; i += 2) { q = p.split[i].cars; for (k = 0; k < q.length; k++) if (q[k].p > u && q[k].p - HALF - .5 < p.split[i + 1]) vt = follow(vt, q[k].p - u - CL - .1, q[k].v); }
      for (i = 0; i < p.soft.length; i++) { q = p.soft[i].res; for (k = 0; k < q.length; k++) { var o = q[k], ro = o.path === p.soft[i] ? o.path.len - o.p : o.res === p.soft[i] ? o.res.len + o.lane.len - o.p : -o.p; if (ro > rem || (ro === rem && o.id > c.id)) continue; var g = rem - ro - CL - .6;
        vt = Math.min(vt, rem < 30 || g > 25 ? follow(vt, g, o.v) : Math.max(1.5, o.v + (g - 5) * .3)); } }
      return vt;
    }
    /* the new network takes over: every car goes on from where it is */
    function adopt(N, t, fresh) {
      var old = cars, was = net; cars = []; net = N;
      function twin(p) { var x = Math.round(p.ends[0]), z = Math.round(p.ends[1]); for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var L = N.pk[(x + a) + ',' + (z + b)] || []; for (var i = 0; i < L.length; i++) { var e = L[i].ends; if (Math.abs(e[0] - p.ends[0]) + Math.abs(e[1] - p.ends[1]) < 1 && Math.abs(e[2] - p.ends[2]) + Math.abs(e[3] - p.ends[3]) < 1) return L[i]; } } return null; }
      if (!fresh) old.forEach(function (c) {
        var r = c.res && twin(c.res), od = c.old && twin(c.old); c.nx = null; c.old = null; c.res = null;
        if (c.path) { if (!r) return; c.path = r; c.res = r; r.res.push(c); r.cars.push(c); c.p = Math.min(c.p, r.len - .01); cars.push(c); return; }
        var o = c.o, g = N.grid[Math.floor(o.x / N.CELL) + ',' + Math.floor(o.z / N.CELL)] || [], best = null, bd = 1.2;
        for (var i = 0; i < g.length; i += 2) { var w = g[i], k = g[i + 1], vx = w.x[k + 1] - w.x[k], vz = w.z[k + 1] - w.z[k], L = hyp(vx, vz) || 1, tt = cl(((o.x - w.x[k]) * vx + (o.z - w.z[k]) * vz) / (L * L), 0, 1), dir = o.tx * vx + o.tz * vz > 0 ? 1 : -1; if (Math.abs(o.tx * vx + o.tz * vz) / L < .8 || Math.abs(w.y[k] + (w.y[k + 1] - w.y[k]) * tt - o.y) > 2) continue;
          var s = w.S[k] + tt * L; for (var e = 0; e < w.edges.length; e++) { var E = w.edges[e]; if (s < E.a - .5 || s > E.b + .5 || !E.lane[dir]) continue; for (var l = 0; l < E.lane[dir].length; l++) { laneAt(w, dir, l, s, P0); var d = hyp(P0.x - o.x, P0.z - o.z); if (d < bd) { bd = d; best = [E.lane[dir][l], dir > 0 ? s - E.a : E.b - s]; } } } }
        if (!best || !best[0].on) return; c.lane = best[0]; c.p = cl(best[1], 0, c.lane.len - .01); put(c.lane, c); cars.push(c);
        if (r && r.a === c.lane) { c.nx = r; c.res = r; r.res.push(c); } else c.nx = pick(c.lane);
        if (od && od.b === c.lane && c.p <= HALF + .5) { c.old = od; od.res.push(c); } });
      N.paths.forEach(function (p) { p.cars.sort(function (a, b) { return b.p - a.p; }); });
      /* a car whose new lane begins a little elsewhere may touch the one ahead: moved back a hand's breadth, or left out */
      if (!fresh) { N.lanes.forEach(function (l) { for (var i = 1; i < l.cars.length; i++) { var d = l.cars[i - 1].p - l.cars[i].p; if (d < 4.7 && d > 3 && l.cars[i].p > 5) l.cars[i].p = l.cars[i - 1].p - 4.7; } });
        cars.forEach(place); audit().list.forEach(function (q) { if (!q[0].gone && !q[1].gone) kill(q[1]); }); cars = cars.filter(function (c) { return !c.gone; }); }
      // roads that were not there before get their cars at once
      want = Math.min(O.cap, N.tot * O.dense); var sc = want / Math.max(1, N.tot);
      function known(x, z) { if (fresh || !was || hyp(x - was.x, z - was.z) > R + RING) return false; var g = was.grid[Math.floor(x / was.CELL) + ',' + Math.floor(z / was.CELL)] || [];
        for (var i = 0; i < g.length; i += 2) { var w = g[i], k = g[i + 1], vx = w.x[k + 1] - w.x[k], vz = w.z[k + 1] - w.z[k], t = cl(((x - w.x[k]) * vx + (z - w.z[k]) * vz) / (vx * vx + vz * vz || 1), 0, 1); if (hyp(w.x[k] + vx * t - x, w.z[k] + vz * t - z) < 2) return true; } return false; }
      var by = {}; N.lanes.forEach(function (l) { var k = l.w.id * 2 + (l.dir > 0 ? 1 : 0), b = by[k] = by[k] || [0, 0]; b[0] += l.cars.length; b[1] += l.wt * sc; l.by = b; });
      N.lanes.forEach(function (l) { if (!l.wt) return; var bare = l.by[1] > 4 && l.by[0] < l.by[1] * .35;   // (a road that was there but nearly empty is filled too)
        for (var k = 0; k < 8; k++) { at(l.w, l.dir > 0 ? l.e.a + (k + .5) / 8 * l.len : l.e.b - (k + .5) / 8 * l.len, P0); if ((!bare && known(P0.x, P0.z)) || hyp(P0.x - N.x, P0.z - N.z) > R + RING) continue;
        for (var g = 0, m = l.wt * sc / 8 + rnd(); g < 6 && m >= 1 && cars.length < O.cap; g++) { var p = (k + rnd()) / 8 * l.len; if (p > 4 && p < l.len - 10 && spawn(l, p)) m--; } } });
    }
    /* two car bodies in each other: how many pairs now, for checking (the page's own test and the picture tool) */
    function audit() { var V = cars.filter(function (c) { return !c.gone; }), n = 0, list = [], g = {}, i, k;
      function hit(a, b) { var s, q, ax = [[a.tx, a.tz], [-a.tz, a.tx], [b.tx, b.tz], [-b.tz, b.tx]], dx = b.x - a.x, dz = b.z - a.z; for (s = 0; s < 4; s++) { q = ax[s]; var e = 2.2 * Math.abs(a.tx * q[0] + a.tz * q[1]) + .88 * Math.abs(-a.tz * q[0] + a.tx * q[1]) + 2.2 * Math.abs(b.tx * q[0] + b.tz * q[1]) + .88 * Math.abs(-b.tz * q[0] + b.tx * q[1]); if (Math.abs(dx * q[0] + dz * q[1]) > e) return false; } return true; }
      for (i = 0; i < V.length; i++) for (k = i + 1; k < V.length; k++) { var a = V[i].o, b = V[k].o; if (Math.abs(a.x - b.x) > 5 || Math.abs(a.z - b.z) > 5 || Math.abs(a.y - b.y) > 1.5) continue; if (hit(a, b)) { n++; list.push([V[i], V[k]]); } }
      return { cars: V.length, inside: n, list: list, still: V.filter(function (c) { return c.v < .3; }).length, signals: net ? net.J.filter(function (j) { return j.sig; }).length : 0 }; }
    return { setTile: setTile, build: build, adopt: adopt, step: step, audit: audit, tiles: tiles, net: function () { return net; }, cars: function () { return cars; }, green: green, R: R };
  }
  /* ---------- the cars on screen: one instanced mesh of bodies (the Strip's own shape, sizes and paints: base/js/strip.js carGeo, carMesh, CARCOL)
     and one of lamps (the Guide's car lamps). Both read the same list of places, so a body and its lamps are one thing in every frame. ---------- */
  function trafficLook(ctx, U, carsOn, O) {
    var T = ctx.THREE, LOW = O.low, box = O.box, CAP = LOW ? 170 : 620, D1 = LOW ? 1000 : 1700, D0 = D1 * .75, BF0 = LOW ? 300 : 620, BF1 = LOW ? 400 : 820;
    function inBox(x, z) { return box ? Math.min(x - box.x0, box.x1 - x, z - box.z0, box.z1 - z) : -1e9; }   // metres inside the Strip's box (less than 0: outside)
    var sim = trafficSim({ R: LOW ? 560 : 900, cap: CAP, dense: LOW ? .7 : 1, inBox: inBox, CARCOL: [[.5, .5, .49], [.3, .31, .32], [.13, .135, .14], [.025, .025, .028], [.03, .05, .11], [.22, .03, .025], [.3, .26, .2], [.03, .06, .04]], CARP: [.24, .44, .61, .81, .88, .94, .98, 1.01] });
    function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
    function dyn(n) { var a = new T.InstancedBufferAttribute(new Float32Array(CAP * n), n); a.setUsage(T.DynamicDrawUsage); return a; }
    var iP = dyn(4), iQ = dyn(4), iC = dyn(4), iT = dyn(1);   // place and heading; climb, lamp strength, body share, brake; paint and size; tint
    function mesh(P, extra, I, mat, name) { var g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); for (var k in extra) g.setAttribute(k, extra[k]); if (I) g.setIndex(I);
      g.setAttribute('iP', iP); g.setAttribute('iQ', iQ); g.setAttribute('iC', iC); g.setAttribute('iT', iT); g.instanceCount = 0; var m = new T.Mesh(g, mat); m.name = name; m.frustumCulled = false; m.visible = false; m.raycast = function () {}; ctx.scene.add(m); return m; }
    var P = [], N = [], A = [];
    function quad(a, b, c, d, part) { var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; [a, b, c, a, c, d].forEach(function (p) { P.push(p[0], p[1], p[2]); N.push(nx / l, ny / l, nz / l); A.push(part); }); }
    function prism(x0, x1, y0, y1, z, tx0, tx1, tz, side, top) { var b = [[x0, y0, -z], [x1, y0, -z], [x1, y0, z], [x0, y0, z]], t = [[tx0, y1, -tz], [tx1, y1, -tz], [tx1, y1, tz], [tx0, y1, tz]];
      quad(t[0], t[3], t[2], t[1], top); quad(b[0], t[0], t[1], b[1], side); quad(b[2], t[2], t[3], b[3], side); quad(b[1], t[1], t[2], b[2], side); quad(b[3], t[3], t[0], b[0], side); }
    prism(-2.2, 2.2, .32, .92, .88, -2.15, 2.12, .84, 0, 0); prism(-1.35, 1.0, .92, 1.4, .8, -1.05, .55, .66, 1, 2);
    var bodyMat = new T.ShaderMaterial({ uniforms: O.uni(), fog: true,
      vertexShader: ['#include <fog_pars_vertex>', O.common, 'attribute float part;attribute vec4 iP;attribute vec4 iQ;attribute vec4 iC;varying vec3 vN;varying vec3 vW;varying vec3 vC;varying float vPart;varying float vY;varying float vA;',
        'void main(){if(iQ.z<=.01){gl_Position=vec4(2.,2.,2.,1.);return;}',
        ' float c=cos(iP.w),s=sin(iP.w),cp=cos(iQ.x),sp=sin(iQ.x);vec3 f=vec3(c*cp,sp,s*cp),u=vec3(-c*sp,cp,-s*sp),r=vec3(-s,0.,c);vec3 lp=position*vec3(iC.w,1.+(iC.w-1.)*1.6,1.);',
        ' vec4 w=modelMatrix*vec4(iP.xyz+f*lp.x+u*lp.y+r*lp.z,1.);vN=f*normal.x+u*normal.y+r*normal.z;vW=w.xyz;vC=iC.rgb;vPart=part;vY=lp.y;vA=iQ.z;',
        ' vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;', '#include <fog_vertex>', '}'].join('\n'),
      fragmentShader: ['#include <fog_pars_fragment>', O.common, O.sky, 'varying vec3 vN;varying vec3 vW;varying vec3 vC;varying float vPart;varying float vY;varying float vA;',
        'void main(){if(vA<.99){vec2 q=mod(floor(gl_FragCoord.xy),4.);float n=mod(q.x*7.+q.y*5.+q.x*q.y*3.,16.)/16.+.03;if(n>vA)discard;}',   // far off a body comes in as a screen of points, so nothing pops
        ' vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);bool glass=vPart>.5&&vPart<1.5;vec3 alb=glass?vec3(.016,.018,.022):vC;',
        ' vec3 c=alb*skyLight(N)*.95*(.55+.45*smoothstep(.3,.7,vY));float fr=.04+.96*pow(1.-clamp(dot(N,V),0.,1.),5.);c+=skyRefl(reflect(-V,N))*fr*(glass?.9:.35);',
        ' gl_FragColor=vec4(c,1.);', '#include <fog_fragment>', '#include <tonemapping_fragment>', '}'].join('\n') });
    var lampMat = new T.ShaderMaterial({ uniforms: O.uni(), fog: true, transparent: true, depthWrite: false, side: T.DoubleSide,
      blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      vertexShader: ['#include <fog_pars_vertex>', O.common, 'uniform float fogDensity;attribute vec4 iP;attribute vec4 iQ;attribute float iT;uniform vec2 uRes;uniform vec3 uUp;varying vec3 vHC;varying vec3 vTC;varying vec3 vBlob;varying float vSharp;varying vec2 vHW;varying float vBeam;varying vec2 vL;',
        'float px1(vec3 w){mat4 VP=projectionMatrix*viewMatrix;vec4 a=VP*vec4(w,1.),b=VP*vec4(w+uUp,1.);return length((b.xy/b.w-a.xy/a.w)*uRes*.5);}',
        'void main(){vec2 cn=position.xy;if(iQ.y<=.01){gl_Position=vec4(2.,2.,2.,1.);return;}',
        ' vec3 ip=(modelMatrix*vec4(iP.xyz,1.)).xyz+vec3(0.,.66,0.);float sp=sin(iQ.x);vec3 d=vec3(cos(iP.w),0.,sin(iP.w));vec3 r=vec3(-d.z,0.,d.x);float D2=length(uCam-ip);',
        ' float pxm=px1(ip);vec3 vd=normalize(ip-uCam);float fs=max(.4,abs(vd.y));float minM=1.3/pxm/fs;float HL=max(2.3,minM*.5),HW=max(.95,minM*.5);',
        ' float beam=clamp((pxm-1.)/2.5,0.,1.);float front=HL+11.*beam,wq2=max(HW,1.7*beam);',
        ' float a=cn.x>0.?front:-HL;vec3 wp=ip+d*a+r*cn.y*wq2+vec3(0.,a*sp,0.);vL=vec2(a,cn.y*wq2);vHW=vec2(HL,HW);',
        ' vec2 hz=normalize(vd.xz+1e-5);float f=dot(d.xz,hz);float wh=.05+.95*smoothstep(-.2,.6,-f),wt=(.07+.93*smoothstep(-.2,.6,f))*(1.+1.3*iQ.w);',
        ' float al=.75+.5*iT;vHC=vec3(1.,.86,.66)*wh*al*2.;vTC=vec3(1.,.07,.035)*wt*al*2.4;vBeam=beam*al*wh;',
        ' vSharp=smoothstep(2.,5.,pxm)*smoothstep(.45,.95,(2.3*.95)/(HL*HW));float E=.565*(1.+3.*(1.-vSharp));vBlob=(vHC+vTC)*E*2.5/(3.1416*HL*HW);',
        ' float fk=(1.-smoothstep(0.,1.,1.-exp(-fogDensity*fogDensity*D2*D2)))*iQ.y;vHC*=fk;vTC*=fk;vBlob*=fk;vBeam*=fk;',
        ' wp+=(uCam-wp)/max(length(uCam-wp),1.)*(.3+D2*D2*4e-8*uLiftK);',
        ' vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;', ' #include <fog_vertex>', '}'].join('\n'),
      fragmentShader: ['#include <fog_pars_fragment>', 'varying vec3 vHC;varying vec3 vTC;varying vec3 vBlob;varying float vSharp;varying vec2 vHW;varying float vBeam;varying vec2 vL;', 'float g(vec2 q,float r){return exp(-dot(q,q)/(r*r));}',
        'void main(){vec2 q=vL;vec2 sy=vec2(q.x,abs(q.y));vec3 det=vHC*g(sy-vec2(2.3,.66),.28)+vTC*g(sy-vec2(-2.3,.64),.26);',
        ' det+=vec3(1.,.82,.6)*vBeam*.05*smoothstep(2.,4.,q.x)*(1.-smoothstep(5.,13.,q.x))*exp(-q.y*q.y/(.8+q.x*.12));',
        ' vec3 blob=vBlob*exp(-2.5*(q.x*q.x/(vHW.x*vHW.x)+q.y*q.y/(vHW.y*vHW.y)));gl_FragColor=vec4(mix(blob,det,vSharp),1.);', ' #include <tonemapping_fragment>', '}'].join('\n') });
    var body = mesh(P, { normal: new T.Float32BufferAttribute(N, 3), part: new T.Float32BufferAttribute(A, 1) }, null, bodyMat, 'city-cars'), lamp = mesh([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], {}, [0, 1, 2, 0, 2, 3], lampMat, 'city-car-lamps'); lamp.renderOrder = 6;

    /* ---------- when: worked out while the camera is within D1 of the point looked at; a new network when that point has moved a fifth of the
       circle's radius or a tile came or went; its building is spread over frames (2 to 3 ms each), the old one going on meanwhile ---------- */
    var dirty = 0, job = null, jobAt = 0, has = false, K = 0, S = U.uSim.value, bx = 0, bz = 0, own = {}, clock = 0; S.z = sim.R;
    function tile(key, d, t, b) { own[key] = d; sim.setTile(key, d, t.wx, t.wz, t.kx, t.kz, b); if (!dirty) dirty = performance.now(); }
    function gone(key, d) { if (own[key] !== d) return; delete own[key]; sim.setTile(key, null); if (!dirty) dirty = performance.now(); }   // (a tile built again has already put its new list in the place of the old)
    function warm(t) { var n = 120; for (var i = n; i > 0; i--) sim.step(.25, t - i * .25); }
    function off() { K = 0; S.w = 0; body.visible = lamp.visible = false; }
    function frame(ctx, dt, on) {
      var V = ctx.view, now = performance.now(), t = ctx.time(), want = on && V.dist < D1 && carsOn.value > .5 ? 1 - sm(D0, D1, V.dist) : 0;
      if (want <= 0) { off(); job = null; return; }
      var tx = V.target.x, tz = V.target.z, far = !has || Math.sqrt((tx - bx) * (tx - bx) + (tz - bz) * (tz - bz)) > sim.R * .2;
      if (!job && ((dirty && (ctx.shot || now - dirty > 300)) || far) && (ctx.shot || now - jobAt > 400)) { dirty = 0; job = { g: sim.build(tx, tz), x: tx, z: tz, fresh: !has || Math.sqrt((tx - bx) * (tx - bx) + (tz - bz) * (tz - bz)) > sim.R * 1.2, warm: 0 }; }
      if (job) {
        var end = now + (LOW ? 2 : 3), r;
        if (!job.net) for (var i = 0; i < 4000; i++) { r = job.g.next(); if (r.done) { job.net = r.value; break; } if (!ctx.shot && performance.now() > end) break; }
        if (job.net) { var J = job, N0 = sim.net(); job = null; jobAt = now; if (ctx.shot || !N0 || !N0.tot) J.fresh = true;   // (a picture always shows settled traffic; the first tiles may hold no road at all)
          if (J.fresh) K = 0; sim.adopt(J.net, t, J.fresh); if (J.fresh) { S.x = J.x; S.y = J.z; warm(t); } bx = J.x; bz = J.z; has = true; ctx.requestFrame(); }
      }
      if (!has) { off(); return; }
      dt = Math.min(.1, Math.max(0, dt || 0)); if (ctx.shot) { K = want; S.x = bx; S.y = bz; } else {
        for (var q = 0, m = dt > .05 ? 2 : 1; q < m; q++) sim.step(dt / m, t);
        K += Math.max(-dt * 1.5, Math.min(dt * 1.5, want - K)); var e = 1 - Math.exp(-dt * 4); S.x += (bx - S.x) * e; S.y += (bz - S.y) * e; }
      S.w = K; draw(V);
    }
    function draw(V) {
      var C = sim.cars(), n = 0, p = iP.array, q = iQ.array, c = iC.array, tn = iT.array, R = sim.R, E = V.eye;
      for (var i = 0; i < C.length && n < CAP; i++) {
        var k = C[i], o = k.o, dx = o.x - S.x, dz = o.z - S.y, a = k.a * K * (1 - sm(R - 150, R, Math.sqrt(dx * dx + dz * dz))); if (a <= .01) continue;
        if (k.lane) { var L = k.lane; if (!L.next.length) a *= sm(0, 25, L.len - k.p); if (L.src) a *= sm(0, 25, k.p); }   // where a road starts or ends on the map
        var ib = inBox(o.x, o.z), ba = a * (ib > 90 ? 1 - sm(94, 108, ib) : 1), la = ib > 0 ? a * (1 - sm(0, 250, ib)) : a, ex = o.x - E.x, ey = o.y - E.y, ez = o.z - E.z;   // in the Strip's box: its own bodies begin 108 m in, its lamps grow from 0 to 250 m
        ba *= 1 - sm(BF0, BF1, Math.sqrt(ex * ex + ey * ey + ez * ez));
        p[4 * n] = dx; p[4 * n + 1] = o.y + .04; p[4 * n + 2] = dz; p[4 * n + 3] = Math.atan2(o.tz, o.tx);
        q[4 * n] = Math.atan(o.g || 0); q[4 * n + 1] = la; q[4 * n + 2] = ba; q[4 * n + 3] = k.br;
        c[4 * n] = k.col[0]; c[4 * n + 1] = k.col[1]; c[4 * n + 2] = k.col[2]; c[4 * n + 3] = k.sz; tn[n] = k.tint; n++;
      }
      iP.needsUpdate = iQ.needsUpdate = iC.needsUpdate = iT.needsUpdate = true;
      [body, lamp].forEach(function (m) { m.geometry.instanceCount = n; m.visible = n > 0; m.position.set(S.x, 0, S.y); m.updateMatrixWorld(); });
    }
    return VDM.cityTraffic = { tile: tile, gone: gone, frame: frame, sim: sim, own: own, state: function () { return { cars: sim.cars().length, on: K, x: S.x, z: S.y, building: !!job }; } };
  }
  VDM.use({ id: 'ground', state: { tiles: 0 },
    init: function (ctx) {
      var T = ctx.THREE, self = this, Q = ctx.quality, LOW = Q.tier === 'low' || !!Q.phone, VX = window.VX;
      var SCRIPT = (CFG.base || '../modules/') + 'ground.worker.js';
      var GB = ctx.guideBox, boxOn = !!GB && ctx.query.get('gbox') !== '0' && CFG.box !== null;
      var GV = (VX && VX.ground) || null;
      function V3(a) { return new T.Vector3(a[0], a[1], a[2]); }
      /* the light: shared uniform objects */
      var U = {
        uTime: ctx.uniforms.uTime, uCam: ctx.uniforms.uCam,
        uTgt: { value: new T.Vector2() },
        uAmbOut: { value: new T.Vector3(0.26, 0.32, 0.46) },          // the Guide's ground light at and beyond its box edge (strip.js)
        uLampK: { value: CFG.lampK != null ? CFG.lampK : 0.7 }, uHeadK: { value: CFG.headK != null ? CFG.headK : 0.45 },
        uLiftK: { value: +(ctx.query.get('lift') || CFG.lift || 1) }, uTintK: { value: CFG.tintK != null ? CFG.tintK : 0 },
        uBox: { value: new T.Vector4(GB ? GB.x0 : 0, GB ? GB.z0 : 0, GB ? GB.x1 : 0, GB ? GB.z1 : 0) }, uBoxOn: { value: boxOn ? 1 : 0 }, uLow: { value: LOW ? 1 : 0 },
        // the far view's street glow, matched on our main roads as they near its distance: (its ribbon gain, its box band, ease in from, full at)
        uRib: { value: new T.Vector4(0, 600, 4000, 7000) },
        uRes: { value: new T.Vector2(1, 1) }, uUp: { value: new T.Vector3(0, 1, 0) }, uRight: { value: new T.Vector3(1, 0, 0) },
        // the Guide's ground light map (its box only), so our light meets its light at the box edge
        uLM: { value: GV ? GV.lm : null }, uAO: { value: GV ? GV.ao : null }, uLMBox: { value: GV ? GV.box : new T.Vector4(0, 0, 1, 1) },
        uLMS: { value: GV ? GV.lms : 3 }, uAmb: { value: GV ? GV.amb : V3(ctx.DUSK.amb) }, uCtxK: { value: 1 }
      };
      VDM.groundLook = { uniforms: U };
      /* the traffic worked out car by car round the point looked at: uSim = the circle's middle (world x, z), its radius, and how far it has
         taken over (0 to 1). Inside it the moving lamps and the painted car roofs of the old traffic give way. */
      var T2 = ctx.query.get('traffic2') !== '0'; if (T2) U.uSim = { value: new T.Vector4(0, 0, 900, 0) };
      var R2 = ctx.query.get('roads2') !== '0';   // the roads as rebuilt on 2026-12-25 (ground.worker.js, roads2); &roads2=0: as before
      var SIMF = 'uniform vec4 uSim;float simK(vec2 p){return 1.-uSim.w*(1.-smoothstep(uSim.z-150.,uSim.z,length(p-uSim.xy)));}\n';
      var cutN = { value: new T.Vector2(2600, 1) }, cutM = { value: new T.Vector2(2600, 0) };
      var SKY = (VX && VX.sky && VX.sky.glsl) || 'vec3 skyLight(vec3 N){float up=clamp(N.y*.5+.5,0.,1.);return mix(vec3(.04,.045,.06),vec3(.32,.43,.7),up*up*(3.-2.*up));}\nvec3 skyRefl(vec3 R){return vec3(.1,.12,.2);}\n';
      var GG = GV ? GV.glsl : 'uniform sampler2D uLM;uniform sampler2D uAO;uniform vec4 uLMBox;uniform float uLMS;uniform vec3 uAmb;uniform float uCtxK;vec3 gLight(vec2 p){return vec3(0.);}\n';
      if (!/uCtxK/.test(GG)) GG = 'uniform float uCtxK;\n' + GG;
      function FOGU(u) { var m = T.UniformsUtils.merge([T.UniformsLib.fog, {}]); for (var k in u) m[k] = u[k]; return m; }

      var COMMON = [
        'uniform vec3 uCam;uniform vec2 uTgt;uniform vec3 uAmbOut;uniform float uLampK;uniform float uHeadK;uniform vec4 uBox;uniform float uBoxOn;uniform float uTime;uniform float uLiftK;uniform float uTintK;uniform vec4 uRib;',
        'float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
        'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}',
        'float bn(vec2 p,float s,float fw){return mix(vn(p/s),.5,smoothstep(.15,.5,fw/s));}',
        'float ih(vec2 c,float s){float x=mod(c.x*71.+c.y*233.+s*17.+5.,1021.);x=mod(x*x+c.x*3.+s,1021.);x=mod(x*37.+c.y*11.+7.,1021.);return x/1021.;}',
        'float ln(float d,float w,float fw){float we=max(w,fw);return (1.-smoothstep(we*.4,we,abs(d)))*w/we;}',
        'float rbox(vec2 f,vec2 b,float r){vec2 e=abs(f)-b+r;return length(max(e,0.))+min(max(e.x,e.y),0.)-r;}',
        'float dsh(float u,float on,float per,float fu){return mix(step(fract(u/per),on/per),on/per,clamp(fu/(per*.5),0.,1.));}',
        'bool inGuide(vec3 w){return uBoxOn>.5&&w.x>uBox.x&&w.x<uBox.z&&w.z>uBox.y&&w.z<uBox.w;}',
        'float boxOut(vec3 w){return max(max(uBox.x-w.x,w.x-uBox.z),max(uBox.y-w.z,w.z-uBox.w));}',
        'vec3 tmap(vec3 c){\n#ifdef TONE_MAPPING\nreturn toneMapping(c);\n#else\nreturn c;\n#endif\n}', ''].join('\n');

      /* ---------------- ground: drape, roads, lots, structures, airport surfaces ---------------- */
      var GVS = ['#include <fog_pars_vertex>', COMMON, 'attribute vec4 aA;attribute vec4 aB;attribute vec4 aC;varying vec4 vA;varying vec4 vB;varying vec4 vC;varying vec3 vW;varying vec3 vN;varying vec2 vL;',
        'float liftOf(float c){return c<.5?.13:c<1.5?.125:c<2.5?.12:c<3.5?.115:c<4.5?.11:c<5.5?.1:c<6.5?.09:c<7.5?.06:c<8.5?.07:c<9.5?.1:c<10.5?.085:c<11.5?.05:c<12.5?0.:c<13.5?.1:c<14.5?.03:0.;}',
        'void main(){vA=aA;vB=aB;vC=aC;vL=position.xz;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);',
        ' vec3 tc=uCam-w.xyz;float d=length(tc);float lf=liftOf(floor(aA.w+.5));' + (R2 ? 'float pull=0.;if(aC.w>.001){lf=aC.w;pull=lf<.08?0.:(lf-.08)*2.+.05;}' : '') + 'if(lf>0.){w.y+=lf;w.xyz+=tc/d*(d*d*4e-8*uLiftK' + (R2 ? '+pull' : '') + ');}',
        ' vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;',
        '#include <fog_vertex>', '}'].join('\n');
      var GFS = ['#include <fog_pars_fragment>', COMMON, T2 ? SIMF : '', SKY, GG, 'uniform sampler2D uTLM;uniform sampler2D uTint;uniform float uTS;uniform vec2 uCut;uniform float uNowG;uniform float uBornG;',
        'varying vec4 vA;varying vec4 vB;varying vec4 vC;varying vec3 vW;varying vec3 vN;varying vec2 vL;uniform float uLow;',
        'const vec3 PAINT=vec3(.64,.64,.61);const vec3 YEL=vec3(.62,.46,.1);',
        'vec3 carCol(float h){return h<.24?vec3(.5,.5,.49):h<.44?vec3(.3,.31,.32):h<.61?vec3(.13,.135,.14):h<.81?vec3(.025,.025,.028):h<.88?vec3(.03,.05,.11):h<.94?vec3(.22,.03,.025):h<.98?vec3(.3,.26,.2):vec3(.03,.06,.04);}',
        'void main(){',
        ' float hd=length(vW.xz-uTgt);if(uCut.y>.5){if(hd>uCut.x)discard;}else if(hd<uCut.x)discard;',
        ' if(inGuide(vW))discard;',
        ' float dist=length(vW-uCam);float far=1.-smoothstep(7000.,10000.,dist);if(far<=0.)discard;',   // the contract's 7 to 10 km: the far street glow (drawn before the mid tiles) shows through as this goes
        ' float c=floor(vA.w+.5);vec2 luv=vL/uTS+.5;vec4 lm=texture2D(uTLM,luv);vec2 p=vec2(vW.x,-vW.z);vec2 fp=fwidth(p);float fw=max(fp.x,fp.y);',
        // lamp light: this tile's map in the Guide's encoding; at the Guide's box it becomes the Guide's own light there
        ' vec3 Lm=lm.rgb*lm.rgb*3.*1.15*uLampK;',
        ' float dOut=boxOut(vW);if(uBoxOn>.5&&dOut<400.)Lm=mix(max(gLight(p)*1.15,Lm),Lm,smoothstep(0.,400.,dOut));',
        ' Lm*=1.-smoothstep(7000.,10000.,dist);',
        ' vec3 N=normalize(vN);vec3 amb=N.y>.7?uAmbOut:skyLight(N)*.9;',
        ' vec3 alb=vec3(.1);',
        ' if(c>13.5&&c<14.5){', // the drape: a quiet land-use tint, and lamp light on the open ground between everything
        '  vec4 t=texture2D(uTint,luv);float m=lm.a;float n=bn(p,9.,fw)*.5+bn(p+31.,47.,fw)*.5;',
        '  float a=t.a*m*uTintK*(uBoxOn>.5?smoothstep(0.,260.,dOut):1.);vec3 ta=t.rgb/max(4.*t.a,1e-3)*(.8+.4*n);',
        '  gl_FragColor=vec4(ta*(amb+Lm),1.);',
        '  #include <fog_fragment>',
        '  #include <tonemapping_fragment>',
        '  float ff=0.;\n#ifdef USE_FOG\n  ff=1.-exp(-fogDensity*fogDensity*vFogDepthG*vFogDepthG);\n#endif',
        '  vec3 add=tmap(vec3(.1,.095,.086)*Lm*m)*(1.-a)*(1.-ff);',
        '  gl_FragColor=vec4((gl_FragColor.rgb*a+add)*far,a*far);return;}',
        ' float u=vA.x,v=vA.y,hw=vA.z,av=abs(v);float lanes=vB.x,fl=vB.y,jA=vB.z,jB=vB.w;float gc=floor(vC.x+.5);',
        ' float one=mod(fl,2.),cwA=mod(floor(fl/2.),2.),cwB=mod(floor(fl/4.),2.),brg=mod(floor(fl/8.),2.),bulb=mod(floor(fl/32.),2.),blvd=mod(floor(fl/64.),2.),dirt=mod(floor(fl/128.),2.);',
        ' float fv=max(fwidth(v),1e-3),fu=max(fwidth(u),1e-3),fr=max(fu,fv);float jm=min(jA,jB);bool box=jm<0.&&bulb<.5;bool ow=one>.5;',
        ' float pf=1.-smoothstep(2500.,4000.,dist);',
        // roads2: what lies beside a road is a layer of its own (und), a median (med), a junction's one shape (plain), paint laid over it (class 16)
        R2 ? ' float und=mod(floor(fl/512.),2.),med=mod(floor(fl/1024.),2.),plain=mod(floor(fl/2048.),2.),pa=1.;if(und>.5){if(av<hw-.25)discard;box=false;}' : '',
        R2 ? ' if(c>15.5){float cov=lanes<.5?mix(ln(abs(fract(v/1.2)-.5)*1.2,.6,fv),.5,smoothstep(.3,.8,fv)):1.;cov*=(.8+.2*bn(p*2.,3.,fw))*mix(.4,1.,pf)*(1.-.6*smoothstep(.5,2.,fr))*.9;if(cov<.02)discard;pa=cov;alb=PAINT;}else' : '',
        ' if(c<6.5||c>12.5&&c<13.5){',
        '  if(av>hw&&(!box||bulb>.5)' + (R2 ? '&&(vC.w<.001||und>.5||bulb>.5)' : '') + '){', // verges: concrete sidewalks with a kerb; the Boulevard's planted median (js/strip.js k=8)
        '   float dv=av-hw;',
        '   if(blvd>.5&&ow&&v>0.){alb=vec3(.035,.042,.03)*(.8+.4*bn(vec2(u,dv),2.2,fr));',
        '    float sh=1.-smoothstep(.6,1.1,length(vec2((fract(u/3.2+.5)-.5)*3.2,dv-2.6+.8*sin(u*.7))));alb=mix(alb,vec3(.025,.045,.022),sh*(1.-smoothstep(.3,.9,fu)));',
        '    alb=mix(alb,vec3(.26,.25,.24),ln(dv-.18,.18,fv));',
        R2 ? '   }else if(med>.5&&v>0.){alb=vec3(.26,.24,.205)*(.86+.28*bn(p,4.,fw));alb=mix(alb,vec3(.1,.1,.104),ln(dv-.02,.04,fv)*.8);alb=mix(alb,vec3(.46,.45,.43),ln(dv-.25,.17,fv));' : '',
        '   }else{',
        '    alb=blvd>.5?vec3(.42,.4,.37):vec3(.38,.37,.355);alb*=.92+.16*bn(vec2(u,dv)*1.3,9.,fr);',
        '    float j=ln(abs(fract(u/1.6+.5)-.5)*1.6,.02,fu);alb*=1.-.3*j*(1.-smoothstep(.2,.6,fu));',
        '    alb=mix(alb,vec3(.1,.1,.104),ln(dv-.02,.04,fv)*.8);alb=mix(alb,vec3(.46,.45,.43),ln(dv-.3,.13,fv));',
        '   }',
        '   if(uBoxOn>.5&&dOut<150.&&!(blvd>.5&&ow&&v>0.)){vec3 ga=blvd>.5?vec3(.24,.225,.205):vec3(.2,.195,.185);ga*=.92+.16*bn(vec2(u,dv)*1.3,9.,fr);ga=mix(ga,vec3(.07,.07,.072),ln(dv-.02,.04,fv)*.8);ga=mix(ga,vec3(.3,.295,.285),ln(dv-.3,.13,fv));alb=mix(ga,alb,smoothstep(0.,150.,dOut));}',
        '   alb=mix(alb,vec3(.14,.137,.132),smoothstep(.12,.7,fv));',   // far off: a verge is a soft edge of the ribbon, not a white line
        '  }else{', // asphalt (js/strip.js k=7): concrete freeways and ramps, resurfaced stretches, crack seal, oil and wheel paths
        '   bool conc=gc<1.5&&gc>-.5;float nearBox=uBoxOn>.5?1.-smoothstep(60.,450.,dOut):0.;alb=conc?mix(vec3(.17,.168,.162),vec3(.13,.128,.125),nearBox):mix(gc>3.5?vec3(.135,.134,.132):vec3(.098,.102,.112),vec3(.088,.088,.092),nearBox);',
        '   alb*=(.9+.2*bn(' + (R2 ? 'bulb>.5?p:' : '') + 'vec2(u*.25,v),8.,fr))*(.96+.08*bn(' + (R2 ? 'bulb>.5?p:' : '') + 'vec2(u,v)+7.,1.5,fr));',
        '   if(!box' + (R2 ? '&&bulb<.5' : '') + '){float sl=40.+90.*hh(vec2(gc,floor(u/2000.)));float si=floor(u/sl);float sh=hh(vec2(si,gc*3.+floor(u/2000.)));',
        '    float tone=sh<.25?.72:sh<.6?1.:sh<.85?1.2:.88;float se=clamp(min(fract(u/sl),1.-fract(u/sl))*sl/max(fu,.01),0.,1.);alb*=mix(1.,tone,mix(.6,1.,se));}',
        '   if(fr<.45' + (R2 ? '&&bulb<.5' : '') + '){vec2 cq=vec2(u*.06,v*1.1);float cn=bn(cq+vec2(gc*13.,7.),6.,fr*.35);float cline=1.-smoothstep(0.,.035+fr*.12,abs(cn-.5));',
        '    alb*=1.-.45*cline*step(.45,bn(vec2(u,v)*.05+3.,1.,fr*.05))*(1.-smoothstep(.15,.45,fr));}',
        '   float lpd=ow?max(lanes,1.):max(1.,floor(max(lanes,1.)*.5));float lw=ow?2.*hw/lpd:hw/lpd;float off=ow?v+hw:av;float kk=off/lw;float lf=(fract(kk)-.5)*lw;',
        '   if(!box' + (R2 ? '&&bulb<.5' : '') + '){float wear=(-.13*exp(-lf*lf/.3)+.14*exp(-pow(abs(lf)-.95,2.)/.12))*(1.-smoothstep(.25,1.,fv))+.03*smoothstep(.25,1.,fv);alb*=1.+wear;',
        '    vec2 pc=vec2(floor(u/19.),floor(kk));float ph=hh(pc+gc*7.+11.);',
        '    if(ph>.84&&kk>0.&&kk<lpd){vec2 pf2=vec2((fract(u/19.)-.5)*19.,lf);float pr=rbox(pf2,vec2(2.+5.*hh(pc+1.),lw*.4),.2);alb*=1.-clamp(.5-pr/fr,0.,1.)*(1.-smoothstep(.8,2.5,fr))*(ph>.93?-.1:.2);}}',
        '   if(conc){float jd=abs(fract(u/4.6+.5)-.5)*4.6;alb*=1.-.25*ln(jd,.03,fu);}',
        '   alb=mix(alb,max(alb,vec3(.128,.126,.122)),smoothstep(.45,2.,fv));',   // far off a street is a soft ribbon a little lighter than the ground
        '   if(brg>.5){float jd=abs(fract(u/32.+.5)-.5)*32.;alb*=1.-.35*ln(jd,.06,fu);}',
        '   if(dirt>.5){alb=vec3(.27,.22,.17)*(.88+.24*bn(p,3.,fw))*(.94+.12*bn(p+9.,.9,fw));float rt=abs(abs(v)-.85);alb*=1.-.12*exp(-rt*rt/.05)*(1.-smoothstep(.3,1.,fv));alb=mix(alb,vec3(.24,.2,.16),smoothstep(-.6,0.,av-hw));}',
        '   float m=0.,ym=0.;',
        '   if(!box&&bulb<.5&&dirt<.5){',
        '    if(gc<3.5&&gc>-.5&&hw>4.){m+=ln(av-(hw-.55),.08,fv);',
        '     float dash=dsh(u,3.,12.,fu);float dk=abs(fract(kk+.5)-.5)*lw;float inside=step(.5,kk)*step(kk,lpd-.5);',
        '     m+=ln(dk,.06,fv)*dash*inside;if(!ow)ym=ln(av-.18,.06,fv);}',
        // crossings and stop bars where two signalised streets meet
        '    if(cwA>.5&&jB>8.){float z=step(.4,jA)*step(jA,3.4)*step(av,hw-.2);float bars=ln(abs(fract(v/1.2)-.5)*1.2,.6,fv);m+=z*mix(bars,.5,smoothstep(.3,.8,fv));m+=ln(jA-4.,.45,fu)*(ow?0.:step(0.,v))*step(av,hw-.2);}',
        '    if(cwB>.5&&jA>8.){float z=step(.4,jB)*step(jB,3.4)*step(av,hw-.2);float bars=ln(abs(fract(v/1.2)-.5)*1.2,.6,fv);m+=z*mix(bars,.5,smoothstep(.3,.8,fv));m+=ln(jB-4.,.45,fu)*(ow?1.:step(v,0.))*step(av,hw-.2);}',
        '   }',
        '   if(' + (R2 ? 'plain<.5&&' : '') + 'pf>0.&&(gc<3.5&&gc>-.5||blvd>.5)&&av<hw){',
        '    float uT=vC.z,V=blvd>.5?10.:gc<.5?28.:gc<1.5?16.:gc<2.5?14.:12.,gp=(blvd>.5?24.:gc<.5?48.:gc<1.5?192.:gc<2.5?96.:192.)*(uLow>.5?2.:1.);',
        '    if(uLow<.5||gc<.5||blvd>.5){float lpd2=ow?max(lanes,1.):max(1.,floor(max(lanes,1.)*.5));float lw2=clamp((ow?2.*hw:hw)/lpd2,2.6,3.7);',
        '    float dir=ow?1.:(v<0.?1.:-1.);float o=-dir*v;float l=floor((hw-.3-o)/lw2);',
        '    if(l>=0.&&l<lpd2){float vc=-dir*(hw-lw2*(l+.5)-.3);float di=dir>0.?0.:1.;',
        '     float vl=V*dir*(.92+.16*ih(vec2(l,gc),5.));float ph=ih(vec2(gc*16.+l*2.+di,7.),3.)*gp;',
        '     float k=floor((uT-ph-vl*uTime)/gp+.5);float x=uT-(ph+vl*uTime+k*gp);float id=mod(k,192./gp);',
        '     float tint=ih(vec2(id,di*8.+l),gc);',
        '     if(tint>=.35){vec2 f=vec2(x*dir,v-vc);float cr=max(fr,.02);float sd=rbox(f,vec2(2.25,.88),.4);float cov=clamp(.5-sd/cr,0.,1.);',
        '      vec3 cb=carCol(ih(vec2(id,di*8.+l),gc+5.));vec3 car=mix(cb,vec3(.02,.022,.028),clamp(.5-rbox(f-vec2(-.15,0.),vec2(1.15,.7),.25)/cr,0.,1.));car=mix(car,cb*1.1,clamp(.5-rbox(f-vec2(-.25,0.),vec2(.65,.62),.2)/cr,0.,1.));',
        '      float sh=exp(-max(sd,0.)/.3)*.45*(1.-cov);float kc=(1.-smoothstep(.35,.9,fr))*pf*(uBoxOn>.5?smoothstep(0.,250.,dOut):1.)' + (T2 ? '*simK(vW.xz)' : '') + ';',
        '      alb*=1.-sh*kc;alb=mix(alb,car,cov*kc);',
        '      alb=mix(alb,alb*mix(1.,.85,4.5/gp),smoothstep(.35,.9,fr)*pf*step(abs(v-vc),.9));}}}',
        '   }',
        '   float wornP=(.8+.2*bn(vec2(u,v)*2.,3.,fr))*mix(.4,1.,pf)*(1.-.85*smoothstep(.35,1.6,fv));',
        '   alb=mix(alb,PAINT,clamp(m*wornP,0.,1.)*.9);alb=mix(alb,YEL,clamp(ym*wornP,0.,1.)*.9);',
        '  }',
        ' }else if(c<7.5){', // parking lot along an aisle (js/strip.js lots): aged asphalt, stalls, parked cars (the same hash as the 3D cars)
        '  float seed=lanes;alb=vec3(.118,.118,.122)*(.88+.24*bn(p+seed*7.,17.,fw))*(.95+.1*bn(p+5.,2.6,fw));',
        '  float cx=floor(u/2.75);float fx=u-(cx+.5)*2.75;float row=av>3.6?1.:0.;',
        '  float jc=min(jA+(cx+.5)*2.75-u,jB-(cx+.5)*2.75+u);float ok=step(3.,jc)*step(0.,jm);',
        '  float pnt=row*ln(abs(fx)-1.375,.05,fu)*step(av,9.)*ok;pnt=mix(pnt,.026*ok*row,smoothstep(.45,1.3,fr));',
        '  alb=mix(alb,PAINT,clamp(pnt,0.,1.)*.85);',
        '  float ai=1.-clamp(av/1.4,0.,1.);alb*=1.-.12*ai*(1.-smoothstep(.8,2.,fr));',
        '  float sdI=v>0.?1.:0.;float occ=.42+.3*hh(vec2(seed,7.));float has=row*ok*step(ih(vec2(cx,sdI),seed),occ);',
        '  vec2 f=vec2(fx,av-6.3);float sdd=rbox(f,vec2(.88,2.2),.35);float cov=clamp(.5-sdd/max(fr,1e-3),0.,1.)*has;',
        '  vec3 cb=carCol(ih(vec2(cx,sdI),seed+3.));vec3 car=mix(cb,vec3(.018,.02,.026),clamp(.5-rbox(f,vec2(.72,1.2),.25)/fr,0.,1.));',
        '  alb*=1.-has*.5*exp(-max(sdd,0.)/.28)*(1.-cov);alb=mix(alb,car,cov);',
        '  float rw=clamp((2.2-abs(av-6.3))/fv+.5,0.,1.);rw=mix(rw,.473,smoothstep(.25,.7,fv/18.6));vec3 cm=mix(vec3(.17,.17,.175),vec3(.09,.085,.08),bn(vec2(u,sdI*3.)+seed,5.,fu));',
        '  alb=mix(alb,mix(alb,cm,clamp(rw*.66*occ,0.,1.)),smoothstep(.45,1.25,fr));',
        ' }else if(c<8.5){', // rail: ballast, sleepers, two rails
        '  alb=vec3(.14,.128,.115)*(.85+.3*bn(p,1.3,fw));float sl=ln(abs(fract(u/.65+.5)-.5)*.65,.24,fu)*step(av,1.3);alb=mix(alb,vec3(.07,.06,.052),sl*.8);',
        '  alb=mix(alb,vec3(.3,.29,.29),ln(av-.72,.08,fv));',
        ' }else if(c<10.5){', // runway and taxiway (the Guide's: .125 concrete, white centreline dashes, edge lines)
        '  alb=vec3(.125,.125,.13)*(.9+.2*bn(p,40.,fw))*(.96+.08*bn(p,4.,fw));',
        '  if(c<9.5){float m=ln(av-(hw-1.),.9,fv)+ln(v,.45,fv)*dsh(u,30.,60.,fu);',
        '   float th=min(jA,jB);m+=step(6.,th)*step(th,51.)*step(av,hw-3.)*step(1.8,av)*ln(abs(fract(av/3.6)-.5)*3.6,1.8,fv);',
        '   m+=step(300.,th)*step(th,345.)*ln(av-9.5,4.5,fv);',
        '   m+=(step(150.,th)*step(th,172.)+step(450.,th)*step(th,472.))*ln(av-7.,2.,fv);',
        '   alb*=1.-.3*exp(-v*v/40.)*smoothstep(150.,300.,th)*(1.-smoothstep(700.,1100.,th))*(.6+.8*bn(p,6.,fw));',
        '   alb=mix(alb,vec3(.55),clamp(m,0.,1.)*.9);alb*=1.+.15*step(hw,av);}',
        '  else{alb=mix(alb,vec3(.5,.42,.1),clamp(ln(v,.2,fv),0.,1.)*.9);alb=mix(alb,vec3(.5,.42,.1),clamp(ln(av-(hw-.3),.15,fv),0.,1.)*.8);alb*=1.+.12*step(hw,av);}',
        ' }else if(c<11.5){', // apron: concrete slabs (the Guide's)
        '  alb=vec3(.15,.15,.148)*(.9+.2*bn(p,40.,fw))*(.96+.08*bn(p,5.,fw));vec2 jd=abs(fract(p/7.5+.5)-.5)*7.5;alb*=1.-.3*max(ln(jd.x,.04,fp.x),ln(jd.y,.04,fp.y));',
        ' }else if(c<12.5){', // walls, parapets, piers, deck undersides: weathered concrete (the Guide's wall albedo)
        '  alb=vec3(.3,.27,.23)*.72*(.85+.3*bn(vec2(u,vW.y)*vec2(.3,1.),4.,fr));if(lanes>2.5)alb*=.6;',
        '  amb=skyLight(N)*.9;',
        ' }else{', // monorail beam
        '  alb=vec3(.3,.29,.28)*(.9+.2*bn(p,3.,fw));amb=skyLight(N)*.9;',
        ' }',
        ' gl_FragColor=vec4(alb*(amb+Lm),1.);',
        ' #include <fog_fragment>',
        ' #include <tonemapping_fragment>',
        // the warm wash of a lit main road seen from a few km: the far view's own street glow ribbon (farview.worker.js ribbon(): the same
        // width, strength and colour by class, its pools averaged), eased in from 4 to 7 km, so by the time these roads fade out (7 to 10 km)
        // and its ribbon shows through, the two are the same light and no line shows where they hand over
        ' if(c<4.5&&uRib.x>0.){float rmp=mod(floor(fl/16.),2.),tone=mod(floor(fl/256.),2.);',
        '  float rh=c<.5?(rmp>.5?9.:tone>.5?18.:30.):c<2.5?16.:9.,ik=c<.5?(rmp>.5?.13:.8):c<2.5?.4:.13;vec3 rc=c<.5&&rmp<.5?vec3(1.,.6,.3):vec3(1.,.58,.28);',
        '  float q=av/rh;float gw=q<1.?exp(-q*q*3.2)*(1.-q*q):0.;float mw=mix(.83,1.,smoothstep(4.,14.,fu));float bw=uBoxOn>.5?mix(.4,1.,smoothstep(0.,uRib.y,dOut)):1.;',
        '  vec3 wc=rc*ik*uRib.x*gw*mw*bw*smoothstep(uRib.z,uRib.w,dist);',
        '  #ifdef USE_FOG\n  wc*=1.-.55*(1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth));\n  #endif',
        '  gl_FragColor.rgb+=tmap(wc);}',
        // a landing tile fades in over half a second (uBornG: when it arrived), never a hard square of roads
        ' float gin=clamp((uNowG-uBornG)/.5,0.,1.);gin*=gin*(3.-2.*gin);if(gin<.01)discard;',   // (not yet begun: no depth either, so the sun pass never sees an unseen road)
        ' gl_FragColor=vec4(gl_FragColor.rgb*far,far)*gin' + (R2 ? '*pa' : '') + ';}'].join('\n');
      // the fog chunk's depth is a varying in r128 ("fogDepth"): read it under another name for the drape's added light
      GFS = GFS.replace(/vFogDepthG/g, 'fogDepth');

      var shared = ['uRib', 'uLow', 'uTime', 'uCam', 'uTgt', 'uAmbOut', 'uLampK', 'uHeadK', 'uLiftK', 'uBox', 'uBoxOn', 'uRes', 'uUp', 'uRight', 'uLM', 'uAO', 'uLMBox', 'uLMS', 'uAmb', 'uCtxK']; if (T2) shared.push('uSim');
      /* a tile's first appearance: the road surface fades in over half a second from its arrival (and again when a kept tile
         comes back on screen) */
      var NOWG = { value: performance.now() / 1000 }, fadeUntil = 0;
      this.fadeTick = function () { NOWG.value = performance.now() / 1000; if (performance.now() < fadeUntil) ctx.requestFrame(); };
      function refade(g) { if (ctx.shot) return; var t = performance.now() / 1000; g.children.forEach(function (m) { if (m.name !== 'ground') return; (Array.isArray(m.material) ? m.material : [m.material]).forEach(function (x) { if (x.uniforms && x.uniforms.uBornG) x.uniforms.uBornG.value = t; }); }); fadeUntil = performance.now() + 550; ctx.requestFrame(); }
      function withShared(u) { shared.forEach(function (k) { u[k] = U[k]; }); return u; }
      function groundMat(tlm, tint, size, mid, solid) {
        var u = withShared(FOGU({ uTLM: { value: tlm }, uTint: { value: tint }, uTS: { value: size }, uCut: mid ? cutM : cutN, uNowG: NOWG,
          uBornG: { value: solid || ctx.shot ? -100 : performance.now() / 1000 } }));
        if (!solid && !ctx.shot) fadeUntil = performance.now() + 550;
        var o = { uniforms: u, vertexShader: GVS, fragmentShader: GFS, fog: true, side: T.FrontSide, extensions: { derivatives: true } };
        if (solid) { o.transparent = false; o.depthWrite = true; o.side = T.DoubleSide; }
        else { o.transparent = true; o.depthWrite = true; o.blending = T.CustomBlending; o.blendSrc = T.OneFactor; o.blendDst = T.OneMinusSrcAlphaFactor; o.blendSrcAlpha = T.ZeroFactor; o.blendDstAlpha = T.OneFactor; }
        return new T.ShaderMaterial(o);
      }

      /* ---------------- boxes: lamp poles (the Guide's .2 grey), parked cars ---------------- */
      var boxGeo = (function () {
        var P = [], N = [], part = [], I = [];
        function bx(pt, slim) {
          var F = [[[1, 0, 0], [[.5, 0, .5], [.5, 0, -.5], [.5, 1, -.5], [.5, 1, .5]]], [[-1, 0, 0], [[-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, .5], [-.5, 1, -.5]]],
            [[0, 0, 1], [[-.5, 0, .5], [.5, 0, .5], [.5, 1, .5], [-.5, 1, .5]]], [[0, 0, -1], [[.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, -.5], [.5, 1, -.5]]],
            [[0, 1, 0], [[-.5, 1, .5], [.5, 1, .5], [.5, 1, -.5], [-.5, 1, -.5]]]];
          F.forEach(function (f) { if (slim && f[0][2] !== 0) return; var b = P.length / 3; f[1].forEach(function (v) { P.push(v[0], v[1], v[2]); N.push(f[0][0], f[0][1], f[0][2]); part.push(pt); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); });
        }
        bx(0); bx(1, true);
        var g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
        g.setAttribute('part', new T.Float32BufferAttribute(part, 1)); g.setIndex(I); return g;
      })();
      var boxMat = new T.ShaderMaterial({ uniforms: withShared(FOGU({})), fog: true, extensions: { derivatives: true },
        vertexShader: ['#include <fog_pars_vertex>', COMMON, 'attribute float part;attribute vec4 iP;attribute vec4 iA;attribute vec4 iB;attribute vec4 iO;attribute vec3 iC;',
          'varying vec3 vN;varying vec3 vW;varying vec3 vC;varying float vK;varying float vPart;varying float vY;',
          'void main(){vec3 lp=position;float k=iA.w;',
          ' if(part<.5){lp*=iA.xyz;lp.y+=iO.y;}else{lp*=iB.xyz;lp.y+=iB.w;lp.z+=iO.x;}',
          ' float cr=cos(iP.w),sr=sin(iP.w);vec3 r=vec3(lp.x*cr+lp.z*sr,lp.y,-lp.x*sr+lp.z*cr);vec3 n=vec3(normal.x*cr+normal.z*sr,normal.y,-normal.x*sr+normal.z*cr);',
          ' vec4 w=modelMatrix*vec4(iP.xyz+r,1.);vec4 b=modelMatrix*vec4(iP.xyz,1.);float d=length(b.xyz-uCam);',
          ' float fd=k<.5?1.-smoothstep(350.,500.,d):1.-smoothstep(650.,900.,d);',
          ' if(fd<=0.||inGuide(b.xyz)){gl_Position=vec4(2.,2.,2.,1.);return;}',
          ' w.xyz=mix(b.xyz,w.xyz,fd);w.y+=.06;vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vC=iC;vK=k;vPart=part;vY=lp.y;',
          ' vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;', '#include <fog_vertex>', '}'].join('\n'),
        fragmentShader: ['#include <fog_pars_fragment>', COMMON, SKY, 'varying vec3 vN;varying vec3 vW;varying vec3 vC;varying float vK;varying float vPart;varying float vY;',
          'void main(){vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);float cv=clamp(dot(N,V),0.,1.);float fr=.04+.96*pow(1.-cv,5.);',
          ' vec3 alb=vC;vec3 c;',
          ' if(vK<.5)c=alb*skyLight(vec3(.6,.4,0.))*.8;',   // a pole (js/strip.js lampPoles)
          ' else{bool glass=vPart>.5&&N.y<.5;alb=glass?vec3(.02,.022,.028):vC;c=alb*skyLight(N)*.9+skyRefl(reflect(-V,N))*fr*(glass?.9:.35);}',
          ' gl_FragColor=vec4(c,1.);', '#include <fog_fragment>', '#include <tonemapping_fragment>', '}'].join('\n')
      });

      /* ---------------- lights: traffic (the Guide's car lamps), lamp heads (the Guide's beads), airport lights ---------------- */
      var lightGeo = (function () {
        var P = [], I = [];
        for (var s = 0; s < 3; s++) { var b = P.length / 3; P.push(-1, -1, s, 1, -1, s, 1, 1, s, -1, 1, s); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
        var g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
      })();
      function lightMaterial(cut) { return new T.ShaderMaterial({ uniforms: withShared(FOGU(cut ? { uCut: cut } : {})), fog: true, transparent: true, depthWrite: false, side: T.DoubleSide,
        blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
        vertexShader: ['#include <fog_pars_vertex>', COMMON, T2 ? SIMF + 'uniform vec2 uCut;' : '', 'uniform float fogDensity;uniform float uCars;attribute vec4 tA;attribute vec4 tB;attribute vec4 tC;attribute vec4 tD;uniform vec2 uRes;uniform vec3 uUp;uniform vec3 uRight;',
          'varying vec3 vHC;varying vec3 vTC;varying vec3 vBlob;varying float vSharp;varying vec2 vHW;varying float vBeam;varying vec2 vL;varying float vMode;varying float vR;varying vec3 vCol;',
          'float px1(vec3 w){mat4 VP=projectionMatrix*viewMatrix;vec4 a=VP*vec4(w,1.),b=VP*vec4(w+uUp,1.);return length((b.xy/b.w-a.xy/a.w)*uRes*.5);}',
          'void main(){float slot=position.z;vec2 cn=position.xy;vec4 hide=vec4(2.,2.,2.,1.);vMode=0.;vHC=vTC=vBlob=vCol=vec3(0.);vSharp=0.;vHW=vec2(1.);vBeam=0.;vL=vec2(0.);vR=.5;',
          ' if(tD.w<0.){', // a static light, up to three per instance: the Guide's lamp-head bead (js/strip.js lampHeads)
          '  if(slot>tC.w-.5){gl_Position=hide;return;}',
          '  vec3 P=slot<.5?tA.xyz:slot<1.5?tB.xyz:tC.xyz;vec3 col=tD.rgb*uHeadK;float aS=-tD.w;',
          '  if(tA.w>0.){float ph=fract(uTime/tA.w-tB.w);col*=smoothstep(.0,.02,ph)*(1.-smoothstep(.02,.09,ph));}',
          '  vec4 w=modelMatrix*vec4(P,1.);if(inGuide(w.xyz)){gl_Position=hide;return;}float d=length(uCam-w.xyz);if(d>10000.){gl_Position=hide;return;}',
          '  w.xyz+=(uCam-w.xyz)/d*(.3+d*d*4e-8*uLiftK);',
          '  float pm=px1(w.xyz);float px=aS*pm;float ps=min(max(px*2.4,1.25*2.2),64.);vR=max(px/ps,.42);float a=clamp(px/1.2,0.,1.);float fc=tA.w>0.?2.:tB.w;float K=mix(.85,1.,a)*mix(1.,.55,smoothstep(1400.,5200.,d))*(fc<.5?1.-smoothstep(450.,1100.,d):fc<1.5?mix(1.,.15,smoothstep(700.,3500.,d)):mix(1.,.35,smoothstep(1500.,6000.,d)));if(K<.004){gl_Position=hide;return;}',
          '  vCol=col*K*(1.-smoothstep(0.,1.,1.-exp(-fogDensity*fogDensity*d*d)))*(1.-smoothstep(7000.,10000.,d));vMode=1.;vL=cn;',
          '  vec4 mvPosition=viewMatrix*w;vec4 c0=projectionMatrix*mvPosition;gl_Position=vec4(c0.xy+cn*ps/uRes*c0.w,c0.z,c0.w);',
          '  #include <fog_vertex>',
          '  return;}',
          // a car: positions along a straight chunk in a flow anchored at tile edges, so cars run on across them
          ' if(uCars<.5){gl_Position=hide;return;}',   /* site controls */
          ' float s0=tA.w,s1=tB.w,gap=tC.z,v=tC.y;float L=max(s1-s0,.01);',
          ' float q=s0+mod(tC.w+v*uTime-s0+slot*gap,3.*gap);if(q>s1){gl_Position=hide;return;}',
          ' float id=mod(floor((q-tC.w-v*uTime)/gap+.5),max(tD.x,1.));float tint=ih(vec2(id,tD.z),tD.y);',
          ' if(tint<.35){gl_Position=hide;return;}',
          ' vec3 D=(tB.xyz-tA.xyz)/L;vec3 P=tA.xyz+D*(q-s0);vec3 nL=normalize(vec3(D.z,0.,-D.x));P+=nL*tC.x;',
          ' vec4 wq=modelMatrix*vec4(P,1.);if(inGuide(wq.xyz)){gl_Position=hide;return;}',
          // the near and the mid tiles each keep to their side of the circle where they meet (both drew the freeways' cars there), and both give way to the cars worked out near the eye
          T2 ? ' float hd=length(ip0-uTgt);if(uCut.y>.5?hd<=uCut.x:hd>uCut.x){gl_Position=hide;return;}float sk=simK(ip0);if(sk<=0.){gl_Position=hide;return;}'.replace(/ip0/g, 'wq.xz') : '',
          ' vec3 d=normalize(mat3(modelMatrix)*D)*sign(v);vec3 r=vec3(-d.z,0.,d.x);vec3 ip=wq.xyz;',
          ' float D2=length(uCam-ip);if(D2>10000.){gl_Position=hide;return;}',
          ' float pxm=px1(ip);vec3 vd=normalize(ip-uCam);float fs=max(.4,abs(vd.y));',
          ' float minM=1.3/pxm/fs;float HL=max(2.3,minM*.5),HW=max(.95,minM*.5);',
          ' float beam=clamp((pxm-1.)/2.5,0.,1.);float front=HL+11.*beam,wq2=max(HW,1.7*beam);',
          ' float a=cn.x>0.?front:-HL;vec3 wp=ip+d*a+r*cn.y*wq2;vL=vec2(a,cn.y*wq2);vHW=vec2(HL,HW);',
          ' vec2 hz=normalize(vd.xz+1e-5);float f=dot(d.xz,hz);float wh=.05+.95*smoothstep(-.2,.6,-f),wt=.07+.93*smoothstep(-.2,.6,f);',
          ' float al=.75+.5*tint;vHC=vec3(1.,.86,.66)*wh*al*2.;vTC=vec3(1.,.07,.035)*wt*al*2.4;vBeam=beam*al*wh;',
          ' vSharp=smoothstep(2.,5.,pxm)*smoothstep(.45,.95,(2.3*.95)/(HL*HW));float E=.565*(1.+3.*(1.-vSharp));vBlob=(vHC+vTC)*E*2.5/(3.1416*HL*HW);',
          ' float fk=(1.-smoothstep(0.,1.,1.-exp(-fogDensity*fogDensity*D2*D2)))*(1.-smoothstep(7000.,10000.,D2))*(uBoxOn>.5?smoothstep(0.,250.,boxOut(ip)):1.);' + (T2 ? 'fk*=sk;' : '') + 'vHC*=fk;vTC*=fk;vBlob*=fk;vBeam*=fk;',
          ' wp+=(uCam-wp)/max(length(uCam-wp),1.)*(.3+D2*D2*4e-8*uLiftK);',
          ' vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;',
          ' #include <fog_vertex>', '}'].join('\n'),
        fragmentShader: ['#include <fog_pars_fragment>', 'varying vec3 vHC;varying vec3 vTC;varying vec3 vBlob;varying float vSharp;varying vec2 vHW;varying float vBeam;varying vec2 vL;varying float vMode;varying float vR;varying vec3 vCol;',
          'float g(vec2 q,float r){return exp(-dot(q,q)/(r*r));}',
          'void main(){',
          ' if(vMode>.5){vec2 q=vL*.5;float d=length(q)*2.;float r=vR;float core=mix(exp(-d*d*5.5),1.-smoothstep(r*.45,r,d),smoothstep(.43,.6,r));float halo=exp(-d*d*14.)*(1.-d)*.12;',
          '  float a=max(core,halo);if(d>1.)discard;gl_FragColor=vec4(vCol*a,1.);}',
          ' else{vec2 q=vL;vec2 sy=vec2(q.x,abs(q.y));',
          '  vec3 det=vHC*g(sy-vec2(2.3,.66),.28)+vTC*g(sy-vec2(-2.3,.64),.26);',
          '  det+=vec3(1.,.82,.6)*vBeam*.05*smoothstep(2.,4.,q.x)*(1.-smoothstep(5.,13.,q.x))*exp(-q.y*q.y/(.8+q.x*.12));',
          '  vec3 blob=vBlob*exp(-2.5*(q.x*q.x/(vHW.x*vHW.x)+q.y*q.y/(vHW.y*vHW.y)));',
          '  gl_FragColor=vec4(mix(blob,det,vSharp),1.);}',
          ' #include <tonemapping_fragment>', '}'].join('\n')
      }); }
      var CARSON = (window.VDMSite && VDMSite.cars) || { value: 1 }, lightMat = lightMaterial(T2 ? cutN : null), lightMatM = T2 ? lightMaterial(cutM) : lightMat;
      /* site controls */ lightMat.uniforms.uCars = lightMatM.uniforms.uCars = CARSON;
      if (T2) this.traffic = trafficLook(ctx, U, CARSON, { low: LOW, box: boxOn ? GB : null, common: COMMON, sky: SKY, uni: function () { return withShared(FOGU({})); } });
      var TR = this.traffic;

      /* ---------------- the Guide's roads at its box edge, for the worker (world metres; 14 numbers a segment) ---------------- */
      var groads = null;
      function guideRoads() {
        if (groads) return groads;
        var S = VX && VX.strip, L = S && S.roadList, b = S && S.bbox; if (!L || !b) return [];
        var out = [];
        L.forEach(function (r) {
          if (!r.p || r.p.length < 2) return;
          for (var i = 1; i < r.p.length; i++) {
            var a = r.p[i - 1], c = r.p[i], near = false;
            [a, c].forEach(function (q) { var dx = Math.min(Math.abs(q[0] - b.x0), Math.abs(q[0] - b.x1)), dy = Math.min(Math.abs(q[1] - b.y0), Math.abs(q[1] - b.y1)); if (dx < 160 || dy < 160) near = true; });
            if (!near) continue;
            out.push(a[0], -a[1], c[0], -c[1], r.cum[i - 1], r.cum[i], r.w, r.lanes, r.oneway ? 1 : 0, r.c, r.blvd ? 1 : 0, r.level || 0, 0, 0);
          }
        });
        return (groads = out);
      }

      function edgeDecks() { var o = []; (ctx.edgeDecks || []).forEach(function (d) { o.push(d.x, d.z, d.height, d.width); }); return o; }
      /* ---------------- tiles ---------------- */
      function tex(data, n) {
        var t = new T.DataTexture(data, n, n, T.RGBAFormat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true;
        t.anisotropy = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; if (VX && VX.freeTex) VX.freeTex(t); return t;
      }
      function sphere(size) { return new T.Sphere(new T.Vector3(0, 0, 0), size * 0.75 + 60); }
      function geom(d, pre) {
        var g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(d[pre + 'position'], 3)); g.setAttribute('normal', new T.BufferAttribute(d[pre + 'normal'], 3));
        g.setAttribute('aA', new T.BufferAttribute(d[pre + 'aA'], 4)); g.setAttribute('aB', new T.BufferAttribute(d[pre + 'aB'], 4)); g.setAttribute('aC', new T.BufferAttribute(d[pre + 'aC'], 4));
        g.setIndex(new T.BufferAttribute(d[pre + 'index'], 1)); return g;
      }
      /* only the cells of a mesh that are in view are sent (VDM.drawCells, buildings.js), and of those not the ones the shader would throw away
         whole: near cells wholly outside the circle where the near and mid tiles meet, mid ones wholly inside it, anything past 10 km. Other
         cameras (the sun's) leave out only what they do not see. &cells=0 draws whole meshes in the order they were written, to compare */
      function inView(mesh, cells, mid) {
        if (!VDM.drawCells || !cells) return; var main = false, W = null;
        mesh.onBeforeRender = function (r, s, cam) { main = cam === ctx.camera; };
        VDM.drawCells(mesh, cells, function (i, near) {
          if (!main) return 1; if (near > 10010) return 0;
          if (!W) { var e = mesh.matrixWorld.elements, n = cells.length / 9; W = new Float64Array(n * 4); for (var k = 0; k < n; k++) { W[4 * k] = cells[9 * k + 3] * e[0] + e[12]; W[4 * k + 1] = cells[9 * k + 5] * e[10] + e[14]; W[4 * k + 2] = cells[9 * k + 6] * e[0] + e[12]; W[4 * k + 3] = cells[9 * k + 8] * e[10] + e[14]; } }
          var R = cutN.value.x; if (R <= 0) return mid ? 1 : 0;
          var tx = U.uTgt.value.x, tz = U.uTgt.value.y, x0 = W[4 * i] - tx, z0 = W[4 * i + 1] - tz, x1 = W[4 * i + 2] - tx, z1 = W[4 * i + 3] - tz;
          if (mid) return Math.hypot(Math.max(-x0, x1), Math.max(-z0, z1)) < R - 20 ? 0 : 1;
          return Math.hypot(Math.max(x0, 0, -x1), Math.max(z0, 0, -z1)) > R + 20 ? 0 : 1; });
      }
      function build(mid) { return function (tile, d) {
        var g = new T.Group(), sz = tile.size, lm = tex(d.lm, d.lmN), ti = tex(d.tint, d.tN);
        g.userData = { size: sz, tex: [lm, ti], mid: mid };
        if (d.index && d.index.length) {
          var geo = geom(d, ''); geo.boundingSphere = sphere(sz);
          var mat = groundMat(lm, ti, sz, mid, false), m;
          if (mid && d.groups) { m = new T.Mesh(geo, [mat]); m.userData.quads = d.groups; geo.clearGroups(); geo.addGroup(0, d.index.length, 0); }
          else { m = new T.Mesh(geo, mat); inView(m, d.cells, mid); }
          // mid tiles draw after the far view's street glow ribbons (renderOrder 4) and cover them by their alpha, so the glow takes over
          // smoothly as the roads fade out from 7 to 10 km; near tiles keep the old order (the glow is under their opaque roads anyway)
          m.renderOrder = mid ? MIDRO : 2; m.name = 'ground'; g.add(m);
        }
        if (d.s_index && d.s_index.length) {
          var sg = geom(d, 's_'); sg.computeBoundingSphere();
          var sm = new T.Mesh(sg, groundMat(lm, ti, sz, mid, true)); sm.name = 'context-ground-decks'; inView(sm, d.s_cells, mid); g.add(sm);
        }
        if (d.nBox) {
          var bg = new T.InstancedBufferGeometry(); bg.index = boxGeo.index; ['position', 'normal', 'part'].forEach(function (k) { bg.setAttribute(k, boxGeo.attributes[k]); });
          bg.setAttribute('iP', new T.InstancedBufferAttribute(d.bP, 4)); bg.setAttribute('iA', new T.InstancedBufferAttribute(d.bA, 4)); bg.setAttribute('iB', new T.InstancedBufferAttribute(d.bB, 4));
          bg.setAttribute('iO', new T.InstancedBufferAttribute(d.bO, 4)); bg.setAttribute('iC', new T.InstancedBufferAttribute(d.bC, 3)); bg.instanceCount = d.nBox; bg.boundingSphere = sphere(sz);
          bg.userData = { all: d.nBox, cars: d.nBox - (d.nPost || 0) };
          var bm = new T.Mesh(bg, boxMat); bm.name = 'boxes'; g.add(bm);
        }
        if (d.nLight) {
          var lg = new T.InstancedBufferGeometry(); lg.index = lightGeo.index; lg.setAttribute('position', lightGeo.attributes.position);
          ['tA', 'tB', 'tC', 'tD'].forEach(function (k) { lg.setAttribute(k, new T.InstancedBufferAttribute(d[k], 4)); }); lg.instanceCount = d.nLight; lg.boundingSphere = sphere(sz);
          var lmsh = new T.Mesh(lg, mid ? lightMatM : lightMat); lmsh.renderOrder = 6; lmsh.name = 'lights'; g.add(lmsh);
        }
        if (TR && d.tw) { g.userData.tw = [tile.key, d.tw]; TR.tile(tile.key, d.tw, tile, d.tb); }
        self.state.tiles++;
        if (ctx.sunDirty && d.s_index && d.s_index.length) ctx.sunDirty();
        ctx.requestFrame();
        return g;
      }; }
      function drop(tile, g) {
        g.children.forEach(function (m) { m.geometry.dispose(); if (m.name === 'ground' || m.name === 'context-ground-decks') { (Array.isArray(m.material) ? m.material : [m.material]).forEach(function (x) { x.dispose(); }); } });
        g.userData.tex.forEach(function (t) { t.dispose(); });
        if (TR && g.userData.tw) TR.gone(g.userData.tw[0], g.userData.tw[1]);
        self.state.tiles--;
      }
      var nearR = LOW ? 1100 : 2200, MIDRO = +(ctx.query.get('gro') || 4.5);   // &gro=2: the mid tiles' old draw order (for comparison pictures)
      function P(mode) { return function () { return { mode: mode, tier: LOW ? 'low' : Q.tier, whole: !VDM.drawCells, box: boxOn ? [GB.x0, GB.z0, GB.x1, GB.z1] : null, groads: boxOn ? guideRoads() : [], edecks: boxOn ? edgeDecks() : [], traffic2: T2, roads2: R2 }; }; }
      function nearOn(V) { return V.dist < (LOW ? 2200 : 3300); }
      ctx.tiles.addLayer({ id: 'ground-near', source: 'omt', zoom: 14, groundZoom: CFG.groundZoom || 13, demPad: 0.35, usesMask: true, maxTiles: LOW ? 6 : 16,
        range: function (V) { return nearOn(V) ? nearR + 150 : 0; },
        worker: { script: SCRIPT, fn: 'vdm-ground' }, params: P('near'), onTile: build(false), onRemove: drop, onShow: function (tile, g) { refade(g); } });
      ctx.tiles.addLayer({ id: 'ground-mid', source: 'omt', zoom: 13, groundZoom: CFG.groundZoom || 13, demPad: 0.18, usesMask: true, maxTiles: LOW ? 6 : 16,
        range: function () { return LOW ? 8000 : 10000; }, minRange: function (V) { return nearOn(V) ? nearR : 0; },
        worker: { script: SCRIPT, fn: 'vdm-ground' }, params: P('mid'), onTile: build(true), onRemove: drop, onShow: function (tile, g) { refade(g); } });
      this.nearOn = nearOn; this.nearR = nearR; this.cutN = cutN; this.cutM = cutM; this.U = U; this.v3 = new T.Vector3(); this.v4 = new T.Vector3();
    },
    frame: function (ctx, dt) {
      var U = this.U, V = ctx.view; if (!U) return; if (this.fadeTick) this.fadeTick();
      U.uTgt.value.set(V.target.x, V.target.z);
      var on = this.nearOn(V), R = on ? this.nearR : 0; this.cutN.value.x = R; this.cutM.value.x = R;
      var r = ctx.renderer; if (r) { var sz = r.getDrawingBufferSize ? r.getDrawingBufferSize(this.v4) : null; if (sz) U.uRes.value.set(sz.x, sz.y); }
      U.uUp.value.copy(V.up); U.uRight.value.copy(V.right);
      var FU = ctx.farview && ctx.farview.U; if (FU && FU.uRibGain && ctx.query.get('wash') !== '0') { U.uRib.value.x = FU.uRibGain.value; if (FU.uBoxBand) U.uRib.value.y = FU.uBoxBand.value; } else U.uRib.value.x = 0;
      if (this.traffic) this.traffic.frame(ctx, dt, on);
      var cam = V.eye, v3 = this.v3, tx = V.target.x, tz = V.target.z;
      ['ground-near', 'ground-mid'].forEach(function (id) {
        var L = ctx.tiles.layer(id); if (!L) return;
        L.root.children.forEach(function (tg) {
          var g = tg.children[0]; if (!g) return; var e = tg.matrixWorld.elements; v3.setFromMatrixPosition(tg.matrixWorld);
          var hs = (g.userData.size || 2000) / 2, dd = v3.distanceTo(cam) - 1.42 * hs;
          g.children.forEach(function (m) {
            if (m.name === 'boxes') { var ud = m.geometry.userData; m.visible = dd < 900; m.geometry.instanceCount = dd < 500 ? ud.all : ud.cars; }   // cars first, then poles (poles only within 500 m)
            else if (m.name === 'lights') m.visible = dd < 10000;
            else if (m.userData.quads) {   // &cells=0, mid: leave out the quadrants wholly under the near circle
              var qd = m.userData.quads, groups = [], cur = null;
              for (var q = 0; q < 4; q++) {
                var cnt = qd[2 * q + 1]; if (!cnt) continue;
                var qx = (q & 1) ? hs / 2 : -hs / 2, qz = (q & 2) ? hs / 2 : -hs / 2, inside = R > 0;
                for (var c = 0; c < 4 && inside; c++) { var px = e[12] + e[0] * (qx + ((c & 1) ? hs / 2 : -hs / 2)), pz = e[14] + e[10] * (qz + ((c & 2) ? hs / 2 : -hs / 2)); if (Math.hypot(px - tx, pz - tz) > R - 60) inside = false; }
                if (inside) { cur = null; continue; }
                if (cur && cur.start + cur.count === qd[2 * q]) cur.count += cnt; else { cur = { start: qd[2 * q], count: cnt, materialIndex: 0 }; groups.push(cur); }
              }
              m.geometry.groups = groups; m.visible = groups.length > 0;
            }
          });
        });
      });
    }
  });
})();
