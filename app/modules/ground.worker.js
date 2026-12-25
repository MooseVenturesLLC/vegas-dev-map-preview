/* Ground and roads, the worker side (the main-thread side is app/modules/ground.js). On the Guide's base (app/base/LOOK.md).
 * One builder, 'vdm-ground', for two levels of detail:
 *   near (zoom 14 tiles): land-use drape, the tile's lamp light map (the Guide's encoding: street strips and lamp pools),
 *        roads in the Guide's widths, verges and paint with clean junctions, raised decks and ramps with walls and piers
 *        (a separate solid mesh that casts the Guide's shadows), parking lots, rail, the monorail beam, airport surfaces,
 *        lamp posts and parked cars (instanced boxes), lamp heads, traffic and airport lights (instanced lights).
 *        The road network is read from the tile AND its eight neighbours, stitched across tile edges, so bridge heights,
 *        ramps, paint dashes, lamp spacing and traffic come out the same on both sides of every tile edge.
 *   mid  (zoom 13 tiles): drape, simple road ribbons, lamp heads, traffic on the main roads, airport lights.
 * The roads' mesh and the solid mesh are laid out in 8 x 8 cells a tile (inCells), of which the main thread sends the ones in view.
 * (&cells=0: the old layout, the mid tiles' triangles in four quadrant groups.)
 * The near level also sends the centre lines of the roads that carry traffic (tw: trafficWays), from which the main thread builds the network
 * its cars drive on (ground.js trafficSim); with &traffic2=0 it does not, and everything is as before.
 * Everything is in tile-local metres (X east, Y up, Z south), heights from env.ground at each vertex.
 * Road vertices carry aA = (u along: paint phase, v across (+ left of travel), half width, class) and
 * aB = (lanes or lot seed, flags, metres past the junction behind, metres before the junction ahead),
 * aC = (Guide class, sidewalk width, traffic phase coordinate (anchored like the cars' flow), with roads2 the lift of the layer, else 0).
 * roads2 (ROADS-48, 2026-12-25; &roads2=0: the roads as before), the near level only, except that turn lanes are dark in both:
 *   streets()  the map data runs one line round a corner from one street into another: cut at every shared point and joined again straight on,
 *              roundabouts found as rings, ends that lost their shared point tied to the street they touch.
 *   layers     what lies beside a road (sidewalks, medians) is a layer of its own under every road, so where roads meet their asphalt is one
 *              clean shape, a side street opens the main road's kerb, and no sidewalk ever lies on a lane.
 *   knots()    where streets of tertiary class or higher cross, all their meeting points are one junction: every road is cut off square at its
 *              stop bar and patch() lays one asphalt shape with its corners, sidewalks, crossings and bars.
/* global VDMW, Pbf */
(function () {
  'use strict';
  // classes (also read by the shader in ground.js)
  var MOT = 0, TRK = 1, PRI = 2, SEC = 3, TER = 4, MIN = 5, SRV = 6, LOT = 7, RAIL = 8, RWY = 9, TWY = 10, APR = 11, WALL = 12, RACE = 13, DRAPE = 14, MONO = 15;
  var PAINT = 16;            // crossings and stop bars (roads2)
  var RANK = [9, 8, 7, 6, 5, 4, 3, 2, 1, 10, 3, 1, 0, 4, 0, 1];
  var FL_ONE = 1, FL_CWA = 2, FL_CWB = 4, FL_BRG = 8, FL_RAMP = 16, FL_BULB = 32, FL_BLVD = 64, FL_DIRT = 128, FL_TONE = 256, FL_UND = 512, FL_MED = 1024, FL_PLAIN = 2048;   // FL_TONE: one-way in the map data (the mid level draws every main road as one-way)
  var LON0 = -115.1725, LAT0 = 36.115, KX = 89900, KY = 111000;
  var PP = 12, PT = 192;     // the paint period and the traffic period every piece is anchored to at tile and box edges

  /* ---------- road classes in the Guide's terms: carriageway width and lanes (both directions), sidewalks ---------- */
  function spec(p, mid, r2) {
    var c = p['class'], one = p.oneway == 1 || p.oneway === true, ramp = p.ramp == 1, sv = p.service;
    var s = { cls: 0, gc: -1, w: 10, lanes: 2, one: one, ramp: ramp, sw: 0 };
    function set(cls, gc, w1, l1, w2, l2) { s.cls = cls; s.gc = gc; if (s.one) { s.w = w1; s.lanes = l1; } else { s.w = w2; s.lanes = l2; } }
    if (mid && (c === 'primary' || c === 'secondary' || c === 'motorway')) one = s.one = true;
    switch (c) {
      case 'motorway': if (ramp) set(MOT, 1, 7, 2, 7, 2); else set(MOT, 0, 17.5, 5, 35, 10); break;
      case 'trunk': if (ramp) set(TRK, 1, 7, 2, 7, 2); else set(TRK, s.one ? 0 : 2, 10.5, 3, 14, 4); break;
      case 'primary': if (ramp) set(PRI, 1, 7, 2, 7, 2); else set(PRI, 2, mid ? 12 : 10.5, 3, 21, 6); break;
      case 'secondary': if (ramp) set(SEC, 1, 7, 2, 7, 2); else set(SEC, 3, mid ? 9 : 7, 2, 14, 4); break;
      case 'tertiary': if (ramp) set(TER, 1, 7, 2, 7, 2); else set(TER, 3, 7, 2, 10.5, 3); break;
      case 'minor': set(MIN, 4, 6, 2, 10, 3); break;
      case 'busway': set(MIN, 4, 4, 1, 7, 2); break;
      case 'raceway': set(RACE, 4, 12, 3, 12, 3); break;
      case 'service':
        if (mid) return null;
        if (sv === 'parking_aisle') { s.cls = LOT; s.gc = -1; s.w = 18.5; s.lanes = 0; }
        else { s.cls = SRV; s.gc = 5; s.w = sv === 'driveway' ? 4 : sv === 'alley' ? 5 : 6; s.lanes = s.w > 5 ? 2 : 1; }
        break;
      case 'track': if (mid) return null; s.cls = SRV; s.gc = 5; s.w = 4.5; s.lanes = 1; s.dirt = true; break;
      case 'rail': s.cls = RAIL; s.w = sv ? 3.8 : 4.8; s.lanes = 0; break;
      case 'transit': s.cls = MONO; s.w = 1.8; s.lanes = 0; break;
      default: return null;
    }
    if ((s.cls === SRV || s.cls === MIN) && /unpaved|gravel|dirt|ground|compacted|sand|earth/.test(p.surface || '')) { s.dirt = true; s.gc = 5; }
    s.dgc = s.gc; if (r2 && ramp && s.gc === 1 && (c === 'primary' || c === 'secondary' || c === 'tertiary')) { s.link = true; s.dgc = c === 'primary' ? 2 : 3; }   // a turn lane or slip road of a street: the street's own asphalt (dgc), not a freeway ramp's concrete
    finish(s, false); if (s.dirt) { s.sw = 0; s.wl = s.wr = s.hw; }
    return s;
  }
  /* the Guide's verges: sidewalks along primary and secondary roads and wide minor streets; the Boulevard's wide sidewalk and
     planted median */
  function finish(s, blvd) {
    s.hw = s.w / 2; s.blvd = !!blvd;
    s.sw = blvd ? 7 : s.gc === 2 ? 3.4 : s.gc === 3 ? 2.6 : s.gc === 4 && s.w >= 8 ? 1.8 : 0;
    if (s.ramp || s.gc <= 1) s.sw = 0;
    s.wl = s.hw + (blvd && s.one ? 6.5 : s.sw); s.wr = s.hw + s.sw;
    return s;
  }

  /* the Guide's lamp kinds (js/strip.js LK): pool radius, peak (0..255, square-root encoded), colour, sodium colour, head size,
     head gain; plus our pole height */
  var LK = [
    { r: 16, pk: 64, c: [1, .86, .68], sc: [1, .7, .42], hs: .7, hg: 2.6, h: 10 },       // 0 arterial
    { r: 20, pk: 100, c: [1, .93, .82], sc: [1, .93, .82], hs: .9, hg: 4.5, h: 12 },     // 1 Boulevard median LED
    { r: 10, pk: 58, c: [1, .8, .56], sc: [1, .8, .56], hs: .6, hg: 2.6, h: 6.5 },       // 2 Boulevard sidewalk lantern
    { r: 34, pk: 17, c: [1, .92, .8], sc: [1, .8, .58], hs: .8, hg: 1.3, h: 10 },        // 3 lot pole
    { r: 60, pk: 56, c: [1, .86, .7], sc: [1, .72, .44], hs: .8, hg: 3.0, h: 26 },       // 4 high mast
    { r: 13, pk: 66, c: [1, .84, .64], sc: [1, .72, .46], hs: .55, hg: 2.0, h: 8 },      // 5 local street
    { r: 19, pk: 58, c: [1, .9, .76], sc: [1, .72, .44], hs: .8, hg: 2.6, h: 12 }        // 6 freeway
  ];
  // the Guide's even light along each carriageway (its light map's sharp strips), by Guide class, 0..255 encoded
  var STRIP = [[24, 22, 19], [19, 17, 15], [28, 25, 21], [27, 24, 20], [16, 14, 12], [4, 4, 3]];
  /* parked-car paint (linear albedo) and how common each is: the Guide's table */
  var CARCOL = [[.5, .5, .49], [.3, .31, .32], [.13, .135, .14], [.025, .025, .028], [.03, .05, .11], [.22, .03, .025], [.3, .26, .2], [.03, .06, .04]];
  var CARP = [.24, .44, .61, .81, .88, .94, .98, 1.01];

  /* land-use tints: albedo (linear) and coverage, priority. Quiet: close to the valley floor (.1,.095,.086), a faint shift. */
  var LU = {
    residential: [[.105, .096, .084], .45, 1], commercial: [[.12, .116, .11], .5, 2], retail: [[.12, .116, .11], .5, 2],
    industrial: [[.115, .104, .088], .5, 3], railway: [[.095, .086, .074], .45, 3], garages: [[.12, .114, .108], .45, 2],
    school: [[.085, .098, .07], .4, 4], university: [[.085, .098, .07], .4, 4], college: [[.085, .098, .07], .4, 4], kindergarten: [[.085, .098, .07], .4, 4],
    hospital: [[.13, .127, .122], .45, 4], stadium: [[.11, .108, .1], .35, 4], military: [[.1, .092, .078], .3, 1], cemetery: [[.06, .085, .05], .45, 4],
    theme_park: [[.11, .104, .096], .35, 3], zoo: [[.075, .092, .06], .35, 3], aerodrome: [[.115, .11, .1], .4, 1]
  };

  /* ---------- small helpers ---------- */
  function pmod(a, m) { return ((a % m) + m) % m; }
  function ihJ(cx, cy, s) { var x = pmod(cx * 71 + cy * 233 + s * 17 + 5, 1021); x = pmod(x * x + cx * 3 + s, 1021); x = pmod(x * 37 + cy * 11 + 7, 1021); return x / 1021; }
  function hash2(a, b) { var h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1); h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function latOfMerc(my) { return (360 / Math.PI) * Math.atan(Math.exp((180 - my * 360) * Math.PI / 180)) - 90; }
  /* share of the street lamps still on old sodium: more in the old core round Downtown, fewer in the newer suburbs */
  function sodiumShare(lng, lat) {
    var dx = (lng + 115.14) * 90, dy = (lat - 36.17) * 111, d = Math.sqrt(dx * dx + dy * dy);
    if (lng > -114.8 || lat > 36.45 || lat < 35.85) return 0.35;
    return d < 7 ? 0.62 : d < 16 ? 0.62 - (d - 7) / 9 * 0.47 : 0.15;
  }
  function segX(ax, az, bx, bz, cx, cz, dx, dz) {   // proper crossing of two segments
    var d1 = (dx - cx) * (az - cz) - (dz - cz) * (ax - cx), d2 = (dx - cx) * (bz - cz) - (dz - cz) * (bx - cx);
    if ((d1 > 0) === (d2 > 0) || d1 === 0 || d2 === 0) return false;
    var d3 = (bx - ax) * (cz - az) - (bz - az) * (cx - ax), d4 = (bx - ax) * (dz - az) - (bz - az) * (dx - ax);
    return (d3 > 0) !== (d4 > 0) && d3 !== 0 && d4 !== 0;
  }
  /* ---------- a mesh laid out in n x n cells of the tile, so the main thread sends only the ones in view (VDM.drawCells in buildings.js):
     { index, cells }, nine numbers a cell: first index, indices, 0, box. A road lies on another at a junction and the later one wins, so the
     order must hold there: a triangle goes to its own cell, or to a later cell where a triangle written before it, which it lies over (seen
     from above), already is. So whatever overlaps is still drawn in the order it was written; inside a cell the order is the old one ---------- */
  function overlap(P, a, b) {   // do two triangles (their three vertex numbers) share more than an edge, seen from above?
    for (var s = 0; s < 2; s++) { var T = s ? b : a;
      for (var k = 0; k < 3; k++) { var p = 3 * T[k], q = 3 * T[(k + 1) % 3], nx = P[q + 2] - P[p + 2], nz = P[p] - P[q], l = Math.hypot(nx, nz); if (l < 1e-4) continue; nx /= l; nz /= l;
        var a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (var j = 0; j < 3; j++) { var u = P[3 * a[j]] * nx + P[3 * a[j] + 2] * nz, v = P[3 * b[j]] * nx + P[3 * b[j] + 2] * nz; if (u < a0) a0 = u; if (u > a1) a1 = u; if (v < b0) b0 = v; if (v > b1) b1 = v; }
        if (a1 - b0 < .02 || b1 - a0 < .02) return false; } }
    return true;
  }
  function inCells(I, P, TS, n) {
    var E = TS / 2, sc = n / TS, nt = I.length / 3, cell = new Uint8Array(nt), B = [], BK = 32, bn = Math.ceil(TS / BK) + 8, grid = {}, i, k, c, t;
    for (i = 0; i < n * n; i++) B.push([]);
    function at(v) { return Math.max(0, Math.min(n - 1, Math.floor((v / 3 + E) * sc))); }
    function bk(v) { return Math.max(0, Math.min(bn - 1, Math.floor((v + E) / BK) + 4)); }   // whatever hangs out past the tile's edge shares the outermost bucket
    for (t = 0; t < nt; t++) {
      var T = [I[3 * t], I[3 * t + 1], I[3 * t + 2]], xa = P[3 * T[0]], xb = P[3 * T[1]], xc = P[3 * T[2]], za = P[3 * T[0] + 2], zb = P[3 * T[1] + 2], zc = P[3 * T[2] + 2];
      c = at(za + zb + zc) * n + at(xa + xb + xc);
      var i0 = bk(Math.min(xa, xb, xc)), i1 = bk(Math.max(xa, xb, xc)), j0 = bk(Math.min(za, zb, zc)), j1 = bk(Math.max(za, zb, zc)), gi, gj, L;
      for (gj = j0; gj <= j1; gj++) for (gi = i0; gi <= i1; gi++) { L = grid[gj * bn + gi]; if (L) for (k = 0; k < L.length; k++) { var o = L[k]; if (cell[o] > c && overlap(P, T, [I[3 * o], I[3 * o + 1], I[3 * o + 2]])) c = cell[o]; } }
      for (gj = j0; gj <= j1; gj++) for (gi = i0; gi <= i1; gi++) (grid[gj * bn + gi] = grid[gj * bn + gi] || []).push(t);
      cell[t] = c; B[c].push(T[0], T[1], T[2]);
    }
    var out = new Uint32Array(I.length), cells = [], m = 0;
    for (i = 0; i < B.length; i++) { var Q = B[i]; if (!Q.length) continue; var b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
      for (k = 0; k < Q.length; k++) for (c = 0; c < 3; c++) { var v = P[3 * Q[k] + c]; if (v < b[c]) b[c] = v; if (v > b[c + 3]) b[c + 3] = v; }
      cells.push(m, Q.length, 0, b[0], b[1] - 1, b[2], b[3], b[4] + 2, b[5]); out.set(Q, m); m += Q.length; }   // (the shaders lift a road by up to .13 m, and towards the eye, which keeps its place on the screen)
    return { index: out, cells: new Float64Array(cells) };
  }

  /* the parameter range [t0, t1] of segment a-b inside the box B = [x0, z0, x1, z1], or null (Liang-Barsky) */
  function lb(ax, az, bx, bz, B) {
    var dx = bx - ax, dz = bz - az, t0 = 0, t1 = 1, P = [-dx, dx, -dz, dz], Q = [ax - B[0], B[2] - ax, az - B[1], B[3] - az];
    for (var k = 0; k < 4; k++) {
      if (P[k] === 0) { if (Q[k] < 0) return null; }
      else { var t = Q[k] / P[k]; if (P[k] < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; } }
    }
    return t1 > t0 ? [t0, t1] : null;
  }
  /* even-odd scanline fill of rings (tile-local metres) into an N x N grid covering the tile; fn(index) per cell */
  function fillRings(rings, N, TS, fn) {
    var sc = N / TS, h = TS / 2, z0 = 1e9, z1 = -1e9, xs = [];
    for (var r = 0; r < rings.length; r++) { var R = rings[r]; for (var i = 1; i < R.length; i += 2) { if (R[i] < z0) z0 = R[i]; if (R[i] > z1) z1 = R[i]; } }
    var j0 = Math.max(0, Math.floor((z0 + h) * sc - 0.5)), j1 = Math.min(N - 1, Math.ceil((z1 + h) * sc - 0.5));
    for (var j = j0; j <= j1; j++) {
      var zc = (j + 0.5) / sc - h; xs.length = 0;
      for (var q = 0; q < rings.length; q++) {
        var Rq = rings[q], n = Rq.length;
        for (var a = 0, b = n - 2; a < n; b = a, a += 2) { var az = Rq[a + 1], bz = Rq[b + 1]; if ((az > zc) !== (bz > zc)) xs.push(Rq[a] + (zc - az) * (Rq[b] - Rq[a]) / (bz - az)); }
      }
      if (xs.length < 2) continue; xs.sort(function (p, q2) { return p - q2; });
      for (var k = 0; k + 1 < xs.length; k += 2) {
        var i0 = Math.max(0, Math.ceil((xs[k] + h) * sc - 0.5)), i1 = Math.min(N - 1, Math.floor((xs[k + 1] + h) * sc - 0.5));
        for (var ii = i0; ii <= i1; ii++) fn(j * N + ii);
      }
    }
  }
  /* clip a ring to the box [x0,x1] x [z0,z1] */
  function clipBox(r, x0, z0, x1, z1) {
    var pts = r;
    for (var s = 0; s < 4; s++) {
      var o = [], n = pts.length; if (!n) break;
      for (var i = 0; i < n; i += 2) {
        var j = (i + 2) % n, ax = pts[i], az = pts[i + 1], bx = pts[j], bz = pts[j + 1];
        var da = s === 0 ? x1 - ax : s === 1 ? ax - x0 : s === 2 ? z1 - az : az - z0, db = s === 0 ? x1 - bx : s === 1 ? bx - x0 : s === 2 ? z1 - bz : bz - z0;
        if (da >= 0) o.push(ax, az);
        if ((da >= 0) !== (db >= 0)) { var t = da / (da - db); o.push(ax + (bx - ax) * t, az + (bz - az) * t); }
      }
      pts = o;
    }
    return pts.length >= 6 ? pts : null;
  }
  /* Douglas-Peucker: which points of a polyline to keep within tol metres. On a closed loop both ends are one spot, so the line
     between them has no length: there a point's distance is taken from that spot (or every point falls away and the loop vanishes) */
  function dp(xs, zs, tol) {
    var n = xs.length, keep = new Uint8Array(n), st = [0, n - 1]; keep[0] = keep[n - 1] = 1;
    while (st.length) {
      var b = st.pop(), a = st.pop(), ax = xs[a], az = zs[a], dx = xs[b] - ax, dz = zs[b] - az, l = Math.hypot(dx, dz), ring = l < 0.5, md = -1, mi = -1;
      for (var i = a + 1; i < b; i++) { var d = ring ? Math.hypot(xs[i] - ax, zs[i] - az) : Math.abs((xs[i] - ax) * dz - (zs[i] - az) * dx) / l; if (d > md) { md = d; mi = i; } }
      if (md > tol) { keep[mi] = 1; st.push(a, mi, mi, b); }
    }
    return keep;
  }

  /* ---------- geometry accumulator ---------- */
  function Geo() { this.P = []; this.N = []; this.A = []; this.B = []; this.C = []; this.I = []; }
  Geo.prototype.v = function (x, y, z, nx, ny, nz, a0, a1, a2, a3, b0, b1, b2, b3, c0, c1, c2, c3) {
    this.P.push(x, y, z); this.N.push(nx, ny, nz); this.A.push(a0, a1, a2, a3); this.B.push(b0, b1, b2, b3); this.C.push(c0 === undefined ? -1 : c0, c1 || 0, c2 || 0, c3 || 0); return this.P.length / 3 - 1;
  };
  /* a triangle whose face points the way its first vertex's normal does */
  Geo.prototype.t = function (a, b, c) {
    var P = this.P, N = this.N, ax = P[3 * a], ay = P[3 * a + 1], az = P[3 * a + 2];
    var ux = P[3 * b] - ax, uy = P[3 * b + 1] - ay, uz = P[3 * b + 2] - az, vx = P[3 * c] - ax, vy = P[3 * c + 1] - ay, vz = P[3 * c + 2] - az;
    var cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    if (cx * N[3 * a] + cy * N[3 * a + 1] + cz * N[3 * a + 2] < 0) this.I.push(a, c, b); else this.I.push(a, b, c);
  };
  Geo.prototype.quad = function (a, b, c, d) { this.t(a, b, c); this.t(b, d, c); };   // a b / c d
  Geo.prototype.pack = function (d, pre) {
    d[pre + 'position'] = new Float32Array(this.P); d[pre + 'normal'] = new Float32Array(this.N); d[pre + 'aA'] = new Float32Array(this.A);
    d[pre + 'aB'] = new Float32Array(this.B); d[pre + 'aC'] = new Float32Array(this.C); d[pre + 'index'] = new Uint32Array(this.I);
  };

  /* ---------- the eight neighbouring tiles (our own small reader: the tile system hands a builder its own tile only) ---------- */
  var TJ = null, NB = {}, NBO = [];
  function template() {
    if (!TJ) TJ = fetch('https://tiles.openfreemap.org/planet').then(function (r) { return r.json(); }).then(function (j) { return j.tiles[0]; }, function () { TJ = null; return null; });
    return TJ;
  }
  function ungzip(buf) {
    var u = new Uint8Array(buf);
    if (u[0] !== 0x1f || u[1] !== 0x8b || typeof DecompressionStream === 'undefined') return Promise.resolve(buf);
    return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  function readVal(p) { var v = null, end = p.readVarint() + p.pos; while (p.pos < end) { var t = p.readVarint() >> 3; v = t === 1 ? p.readString() : t === 2 ? p.readFloat() : t === 3 ? p.readDouble() : t === 4 ? p.readVarint64() : t === 5 ? p.readVarint() : t === 6 ? p.readSVarint() : t === 7 ? p.readBoolean() : null; } return v; }
  /* lines of the wanted layers; a ring is one flat list: lng, lat, lng, lat (the same flat form as the tile system's x, z rings) */
  function decode(buf, z, x, y, want) {
    var pbf = new Pbf(new Uint8Array(buf)), out = {}, n = Math.pow(2, z);
    pbf.readFields(function (tag, o, p) {
      if (tag !== 3) return;
      var L = { name: '', extent: 4096, keys: [], values: [], feats: [] }, end = p.readVarint() + p.pos;
      while (p.pos < end) { var v = p.readVarint(), t = v >> 3; if (t === 1) L.name = p.readString(); else if (t === 2) { L.feats.push(p.pos); var len = p.readVarint(); p.pos += len; } else if (t === 3) L.keys.push(p.readString()); else if (t === 4) L.values.push(readVal(p)); else if (t === 5) L.extent = p.readVarint(); else p.skip(v); }
      if (want.indexOf(L.name) < 0) { p.pos = end; return; }
      var fs = out[L.name] = [], ext = L.extent;
      for (var i = 0; i < L.feats.length; i++) {
        p.pos = L.feats[i]; var f = { type: 0, rings: [], props: {} }, fe = p.readVarint() + p.pos, geom = -1;
        while (p.pos < fe) { var v2 = p.readVarint(), t2 = v2 >> 3; if (t2 === 2) { var e2 = p.readVarint() + p.pos; while (p.pos < e2) { f.props[L.keys[p.readVarint()]] = L.values[p.readVarint()]; } } else if (t2 === 3) f.type = p.readVarint(); else if (t2 === 4) { geom = p.pos; var l4 = p.readVarint(); p.pos += l4; } else p.skip(v2); }
        if (f.type !== 2 || geom < 0) continue;
        p.pos = geom; var ge = p.readVarint() + p.pos, cmd = 1, len2 = 0, gx = 0, gy = 0, cur = null;
        while (p.pos < ge) {
          if (len2 <= 0) { var c = p.readVarint(); cmd = c & 7; len2 = c >> 3; } len2--;
          if (cmd === 1 || cmd === 2) { gx += p.readSVarint(); gy += p.readSVarint(); if (cmd === 1) { if (cur && cur.length > 2) f.rings.push(cur); cur = []; }
            cur.push((x + gx / ext) / n * 360 - 180, latOfMerc((y + gy / ext) / n)); }
        }
        if (cur && cur.length > 2) f.rings.push(cur);
        fs.push(f);
      }
      p.pos = end;
    }, null);
    return out;
  }
  function neighbour(z, x, y) {
    var k = z + '/' + x + '/' + y; if (NB[k]) return NB[k];
    NB[k] = template().then(function (tp) {
      if (!tp) return null;
      return fetch(tp.replace('{z}', z).replace('{x}', x).replace('{y}', y)).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (b) { return b ? ungzip(b) : null; })
        .then(function (b) { return b ? decode(b, z, x, y, ['transportation', 'transportation_name']) : null; }, function () { return null; });
    });
    NBO.push(k); while (NBO.length > 48) delete NB[NBO.shift()];
    return NB[k];
  }

  /* ================================================================ the builder ================================================================ */
  VDMW.define('vdm-ground', function (tile, env, params) {
    if (params.mode === 'mid') return gorgeNear(tile, env).then(function (far) { return build(tile, env, params, null, far); });
    var L = [];
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (dx || dy) L.push(neighbour(tile.z, tile.x + dx, tile.y + dy));
    return Promise.all(L).then(function (nb) { return build(tile, env, params, nb); });
  }, { layers: ['transportation', 'transportation_name', 'landuse', 'aeroway'] });

  /* Black Canyon, the mid level: a tile's edge may cut a bridge in two. The rest of it is read from the neighbour on that side (a tile
     the same level shows anyway), so both tiles know both ends of the bridge: [{ x: [], z: [], c: class }], tile-local, bridges only.
     A tile without a cut bridge asks for nothing. */
  function gorgeNear(tile, env) {
    if (!env.canyon) return Promise.resolve(null);
    var E = tile.size / 2, ask = {}, L = [];
    (tile.layers.transportation || []).forEach(function (f) { if (f.type !== 2 || f.props.brunnel !== 'bridge') return;
      f.rings.forEach(function (R) { for (var i = 0; i < R.length; i += 2) { var dx = R[i] > E ? 1 : R[i] < -E ? -1 : 0, dy = R[i + 1] > E ? 1 : R[i + 1] < -E ? -1 : 0; if (dx || dy) ask[dx + ',' + dy] = [dx, dy]; } }); });
    for (var k in ask) L.push(neighbour(tile.z, tile.x + ask[k][0], tile.y + ask[k][1]).then((function (d) { return function (t) { return { d: d, t: t }; }; })(ask[k])));
    if (!L.length) return Promise.resolve(null);
    return Promise.all(L).then(function (list) { var out = [], S = 2 * E;
      list.forEach(function (q) { var x0 = q.d[0] * S - E, z0 = q.d[1] * S - E, a = env.toLocal(env.toLngLat(0, 0)[0], env.toLngLat(0, q.d[1] * S - E)[1]); z0 = a[1];
        ((q.t && q.t.transportation) || []).forEach(function (f) { if (f.props.brunnel !== 'bridge') return;
          f.rings.forEach(function (R) { var cur = null, p = null;
            for (var i = 0; i < R.length; i += 2) { var n = env.toLocal(R[i], R[i + 1]);
              if (p) { var t = lb(p[0], p[1], n[0], n[1], [x0, z0, x0 + S, z0 + S]);
                if (t) { if (!cur) { cur = { x: [p[0] + (n[0] - p[0]) * t[0]], z: [p[1] + (n[1] - p[1]) * t[0]], c: f.props['class'] }; out.push(cur); } cur.x.push(p[0] + (n[0] - p[0]) * t[1]); cur.z.push(p[1] + (n[1] - p[1]) * t[1]); if (t[1] < 1) cur = null; } else cur = null; }
              p = n; } }); }); });
      return out; });
  }

  function build(tile, env, params, NBS, GFAR) {
    var R2 = !!params.roads2, NEAR = params.mode !== 'mid', LOW = params.tier === 'low', TS = tile.size, E = TS / 2;
    var center = env.toLngLat(0, 0), sodP = sodiumShare(center[0], center[1]);
    var tseed = (tile.x * 7919 + tile.y * 104729) | 0;
    function toLocalW(X, Z) { return env.toLocal(X / KX + LON0, LAT0 - Z / KY); }
    // the Guide's box in tile metres (the box itself or nothing); our ways stop at its edge
    var GR = null;
    if (params.box) { var g0 = toLocalW(params.box[0], params.box[1]), g1 = toLocalW(params.box[2], params.box[3]); GR = [Math.min(g0[0], g1[0]), Math.min(g0[1], g1[1]), Math.max(g0[0], g1[0]), Math.max(g0[1], g1[1])]; }
    function inGuide(x, z, m) { m = m || 0; return GR && x > GR[0] + m && x < GR[2] - m && z > GR[1] + m && z < GR[3] - m; }
    /* the ground: real elevation, eased to the Guide's flat floor (y = 0) over the last 200 m before its box */
    /* A road keeps the height it has without the cut while it is within 12 m of a ground cut's edge (a road along the crest of a dam whose
       wall stands in the cut); one that goes farther in lies on the cut's floor. Without cuts in this tile: env.ground as it is. */
    var CUTG = env.cuts && function (x, z) {
      if (env.inCut(x, z)) for (var c = 0; c < env.cuts.length; c++) { var r = env.cuts[c].ring, n = r.length;
        for (var i = 0, j = n - 2; i < n; j = i, i += 2) { var dx = r[j] - r[i], dz = r[j + 1] - r[i + 1], t = Math.max(0, Math.min(1, ((x - r[i]) * dx + (z - r[i + 1]) * dz) / (dx * dx + dz * dz || 1))), ex = r[i] + dx * t - x, ez = r[i + 1] + dz * t - z; if (ex * ex + ez * ez < 144) return env.uncut(x, z); } }
      return env.ground(x, z); };
    function gnd(x, z) { var h = CUTG ? CUTG(x, z) : env.ground(x, z); if (!GR) return h; var d = Math.max(GR[0] - x, x - GR[2], GR[1] - z, z - GR[3]); return d >= 200 ? h : d <= 0 ? 0 : h * sm(d / 200); }
    var tileInBox = GR && inGuide(-E, -E, -1) && inGuide(E, E, -1);
    // the Guide's own roads that cross its box edge (main thread, world metres): converted once
    var GRD = [];
    if (GR && params.groads && params.groads.length) {
      var gr = params.groads;
      for (var gi0 = 0; gi0 + 13 < gr.length; gi0 += 14) {
        var ga = toLocalW(gr[gi0], gr[gi0 + 1]), gb = toLocalW(gr[gi0 + 2], gr[gi0 + 3]);
        if (Math.max(ga[0], gb[0]) < -E - 300 || Math.min(ga[0], gb[0]) > E + 300 || Math.max(ga[1], gb[1]) < -E - 300 || Math.min(ga[1], gb[1]) > E + 300) continue;
        GRD.push({ ax: ga[0], az: ga[1], bx: gb[0], bz: gb[1], ua: gr[gi0 + 4], ub: gr[gi0 + 5], w: gr[gi0 + 6], lanes: gr[gi0 + 7], one: gr[gi0 + 8] > 0.5, gc: gr[gi0 + 9], blvd: gr[gi0 + 10] > 0.5, level: gr[gi0 + 11] });
      }
    }

    var G = new Geo(), GS = new Geo(), W = [], NODE = {}, nodeFix = {};
    var LAMPS = [];
    var BOX = { P: [], A: [], B: [], O: [], C: [] }, BOXP = { P: [], A: [], B: [], O: [], C: [] }, nPost = 0, nBox = 0, LIGHT = { A: [], B: [], C: [], D: [] }, nLight = 0;
    var STEP = NEAR ? 22 : 70, carCap = LOW ? 0 : 900, nCars = 0, OUT = 3 * E;
    function key(x, z) { return Math.round(x * 20) + ',' + Math.round(z * 20); }
    function inTile(x, z) { return x >= -E && x <= E && z >= -E && z <= E; }

    /* ---------- 1. the network: this tile and its neighbours, each clipped to its own square, stitched where they meet ---------- */
    var raw = [], fromNb = false;   // {x: [], z: [], p: props, sig, nb: read from a neighbouring tile}
    function sigOf(p) { return [p['class'], p.brunnel || '', p.layer || 0, p.oneway || 0, p.ramp || 0, p.service || ''].join('|'); }
    function addRaw(xs, zs, p) { if (xs.length >= 2) raw.push({ x: xs, z: zs, p: p, sig: sigOf(p), nb: fromNb }); }
    function clipAdd(R, p, sq, conv) {   // R: flat local coords; sq: [x0,z0,x1,z1] in local metres
      var cur = null;
      for (var i = 0; i + 3 < R.length; i += 2) {
        var ax = R[i], az = R[i + 1], bx = R[i + 2], bz = R[i + 3], t = lb(ax, az, bx, bz, sq);
        if (!t) { if (cur) { addRaw(cur.x, cur.z, p); cur = null; } continue; }
        if (!cur) cur = { x: [ax + (bx - ax) * t[0]], z: [az + (bz - az) * t[0]] };
        cur.x.push(ax + (bx - ax) * t[1]); cur.z.push(az + (bz - az) * t[1]);
        if (t[1] < 1) { addRaw(cur.x, cur.z, p); cur = null; }
      }
      if (cur) addRaw(cur.x, cur.z, p);
      void conv;
    }
    var nameLines = [];
    var BLVD = /las vegas (boulevard|blvd)/i;
    (tile.layers.transportation || []).forEach(function (f) { if (f.type !== 2) return; f.rings.forEach(function (R) { clipAdd(R, f.props, [-E, -E, E, E]); }); });
    (tile.layers.transportation_name || []).forEach(function (f) { if (f.type === 2 && BLVD.test(f.props.name || '')) f.rings.forEach(function (R) { nameLines.push(R); }); });
    function blvdShare(xs, zs) {   // the share of a way's segments that lie within 20 m of a Boulevard name line
      if (!nameLines.length) return 0;
      var hits = 0, tries = 0;
      for (var i = 0; i + 1 < xs.length; i++) {
        var mx = (xs[i] + xs[i + 1]) / 2, mz = (zs[i] + zs[i + 1]) / 2; tries++;
        for (var q = 0; q < nameLines.length; q++) { var R = nameLines[q], hit = false;
          for (var k = 0; k + 3 < R.length; k += 2) { var ax = R[k], az = R[k + 1], dx = R[k + 2] - ax, dz = R[k + 3] - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((mx - ax) * dx + (mz - az) * dz) / l2)), ex = ax + dx * t - mx, ez = az + dz * t - mz; if (ex * ex + ez * ez < 400) { hit = true; break; } }
          if (hit) { hits++; break; } }
      }
      return tries ? hits / tries : 0;
    }
    if (NBS) {
      var nI = 0; fromNb = true;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; var nb = NBS[nI++]; if (!nb) continue;
        var sq = [-E + dx * TS, -E + dy * TS, E + dx * TS, E + dy * TS];
        (nb.transportation || []).forEach(function (f) {
          f.rings.forEach(function (R) {
            var flat = new Float64Array(R.length), any = false;
            for (var i = 0; i + 1 < R.length; i += 2) { var q = env.toLocal(R[i], R[i + 1]); flat[i] = q[0]; flat[i + 1] = q[1]; if (Math.abs(q[0]) < E + 800 && Math.abs(q[1]) < E + 800) any = true; }
            if (any) clipAdd(flat, f.props, sq);
          });
        });
        (nb.transportation_name || []).forEach(function (f) { if (BLVD.test(f.props.name || '')) f.rings.forEach(function (R) { var flat = new Float64Array(R.length); for (var i = 0; i + 1 < R.length; i += 2) { var q = env.toLocal(R[i], R[i + 1]); flat[i] = q[0]; flat[i + 1] = q[1]; } nameLines.push(flat); }); });
      }
      // stitch: a piece that ends where another of the same kind starts continues in it
      var starts = {};
      /* a loop street that crosses a tile edge is not joined all the way round: its pieces simply meet at the edges */
      function closes(a, b) { return Math.abs(a.x[0] - b.x[b.x.length - 1]) < 1.2 && Math.abs(a.z[0] - b.z[b.z.length - 1]) < 1.2; }
      /* nor is a stretch of the Boulevard joined to a neighbour's road that is not: the look is chosen for a whole way by its share */
      function isBl(a) { if (a.bl === undefined) a.bl = blvdShare(a.x, a.z) > 0.6; return a.bl; }
      function sk(x, z) { return Math.round(x) + ',' + Math.round(z); }
      raw.forEach(function (r, i) { var k = sk(r.x[0], r.z[0]); (starts[k] = starts[k] || []).push(i); });
      var dead = new Uint8Array(raw.length);
      for (var pass = 0; pass < 4; pass++) {
        var joined = 0;
        for (var i = 0; i < raw.length; i++) {
          if (dead[i]) continue; var r = raw[i], n = r.x.length, ex = r.x[n - 1], ez = r.z[n - 1], best = -1;
          for (var ox = -1; ox <= 1 && best < 0; ox++) for (var oz = -1; oz <= 1 && best < 0; oz++) {
            var L2 = starts[(Math.round(ex) + ox) + ',' + (Math.round(ez) + oz)]; if (!L2) continue;
            for (var q = 0; q < L2.length; q++) { var j = L2[q]; if (j === i || dead[j] || raw[j].sig !== r.sig || ((r.nb || raw[j].nb) && (closes(r, raw[j]) || isBl(r) !== isBl(raw[j])))) continue; if (Math.abs(raw[j].x[0] - ex) < 1.2 && Math.abs(raw[j].z[0] - ez) < 1.2) { best = j; break; } }
          }
          if (best < 0) continue;
          var o = raw[best]; if (!r.nb && !o.nb) r.bl = undefined; r.nb = r.nb || o.nb; r.x = r.x.concat(o.x.slice(1)); r.z = r.z.concat(o.z.slice(1)); dead[best] = 1; joined++;
          var kk = sk(o.x[0], o.z[0]), Ls = starts[kk]; if (Ls) Ls.splice(Ls.indexOf(best), 1);
          i--;   // the joined piece may continue again
        }
        if (!joined) break;
      }
      raw = raw.filter(function (r, i) { if (dead[i]) return false; for (var k = 0; k < r.x.length; k++) if (Math.abs(r.x[k]) < E + 700 && Math.abs(r.z[k]) < E + 700) return true; return false; });
    }
    if (R2 && NEAR) raw = streets(raw);
    function streets(raw) {
      var RANKC = { motorway: 6, trunk: 5, primary: 4, secondary: 3, tertiary: 2, minor: 1, busway: 0 }, ST = /^(motorway|trunk|primary|secondary|tertiary|minor|busway)$/, DR = /^(motorway|trunk|primary|secondary|tertiary|minor|busway|service|track)$/, cnt = {}, G0 = {}, BK = 40, out = [], ED = [], ends = {}, i, k;
      function dr(r) { return DR.test(r.p['class']) && r.p.brunnel !== 'tunnel'; }
      raw.forEach(function (r) { for (var i = 0; i < r.x.length; i++) { var k = key(r.x[i], r.z[i]); if (!i || k !== key(r.x[i - 1], r.z[i - 1])) cnt[k] = (cnt[k] || 0) + 1; } });
      /* an end that lies on another street without a point in common (simplified away in the map data) is tied to it */
      raw.forEach(function (r, ri) { if (!dr(r)) return; for (var i = 0; i + 1 < r.x.length; i++) { var i0 = Math.floor((Math.min(r.x[i], r.x[i + 1]) - 2) / BK), i1 = Math.floor((Math.max(r.x[i], r.x[i + 1]) + 2) / BK), j0 = Math.floor((Math.min(r.z[i], r.z[i + 1]) - 2) / BK), j1 = Math.floor((Math.max(r.z[i], r.z[i + 1]) + 2) / BK); if ((i1 - i0 + 1) * (j1 - j0 + 1) > 400) continue; for (var a = i0; a <= i1; a++) for (var b = j0; b <= j1; b++) { var c = a + ',' + b; (G0[c] = G0[c] || []).push(ri, i); } } });
      var ins = {};
      raw.forEach(function (r, ri) { if (!dr(r) || r.p.service === 'parking_aisle') return; [0, r.x.length - 1].forEach(function (e) {
        var x = r.x[e], z = r.z[e]; if (cnt[key(x, z)] > 1 || Math.max(Math.abs(x), Math.abs(z)) > E + 650) return;
        var L = G0[Math.floor(x / BK) + ',' + Math.floor(z / BK)] || [], bd = 1.7, best = null;
        for (var q = 0; q < L.length; q += 2) { var o = raw[L[q]], j = L[q + 1]; if (L[q] === ri || (o.p.layer || 0) !== (r.p.layer || 0) || (o.p.brunnel || '') !== (r.p.brunnel || '') || o.p.service === 'parking_aisle') continue;
          var dx = o.x[j + 1] - o.x[j], dz = o.z[j + 1] - o.z[j], l2 = dx * dx + dz * dz; if (l2 < .01) continue; var t = Math.max(0, Math.min(1, ((x - o.x[j]) * dx + (z - o.z[j]) * dz) / l2)), px = o.x[j] + dx * t, pz = o.z[j] + dz * t, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; best = [L[q], j, t, px, pz, Math.sqrt(l2)]; } }
        if (!best) return; var o2 = raw[best[0]], t2 = best[2] * best[5];
        if (t2 < .6 || best[5] - t2 < .6) { var j2 = t2 < .6 ? best[1] : best[1] + 1; r.x[e] = o2.x[j2]; r.z[e] = o2.z[j2]; }
        else { r.x[e] = best[3]; r.z[e] = best[4]; (ins[best[0]] = ins[best[0]] || []).push([best[1], best[2], best[3], best[4]]); }
        k = key(r.x[e], r.z[e]); cnt[k] = (cnt[k] || 0) + 2; }); });
      /* and two streets that cross on the ground without a point in common get one */
      var did = {};
      for (k in G0) { var g = G0[k].slice(), m = g.length; if (m > 400) continue; for (i = 0; i < m; i += 2) { var A = raw[g[i]], ai = g[i + 1]; if (!ST.test(A.p['class']) || A.p['class'] === 'motorway' || A.p.brunnel) continue;
        for (var q = i + 2; q < m; q += 2) { var B = raw[g[q]], bi = g[q + 1]; if (A === B || !ST.test(B.p['class']) || B.p['class'] === 'motorway' || B.p.brunnel || (A.p.layer || 0) !== (B.p.layer || 0)) continue;
          var ax = A.x[ai], az = A.z[ai], ux = A.x[ai + 1] - ax, uz = A.z[ai + 1] - az, bx = B.x[bi], bz = B.z[bi], vx = B.x[bi + 1] - bx, vz = B.z[bi + 1] - bz, den = ux * vz - uz * vx; if (Math.abs(den) < 1e-6) continue;
          var t = ((bx - ax) * vz - (bz - az) * vx) / den, u = ((bx - ax) * uz - (bz - az) * ux) / den, lu = Math.hypot(ux, uz) || 1, lv = Math.hypot(vx, vz) || 1; if (t * lu < -.5 || (t - 1) * lu > .5 || u * lv < -.5 || (u - 1) * lv > .5) continue;   // (a corner that lies on the other line counts)
          var id = g[i] + ':' + ai + ':' + g[q] + ':' + bi; if (did[id]) continue; did[id] = 1; var x = ax + ux * t, z = az + uz * t, na = t * lu < .8 ? ai : (1 - t) * lu < .8 ? ai + 1 : -1, nb = u * lv < .8 ? bi : (1 - u) * lv < .8 ? bi + 1 : -1; if (na >= 0 && nb >= 0) continue;
          if (na >= 0) { x = A.x[na]; z = A.z[na]; } else if (nb >= 0) { x = B.x[nb]; z = B.z[nb]; } var kk = key(x, z); cnt[kk] = Math.max(2, cnt[kk] || 0);
          if (na < 0 && !did[g[i] + '@' + kk]) (did[g[i] + '@' + kk] = 1, ins[g[i]] = ins[g[i]] || []).push([ai, t, x, z]); if (nb < 0 && !did[g[q] + '@' + kk]) (did[g[q] + '@' + kk] = 1, ins[g[q]] = ins[g[q]] || []).push([bi, u, x, z]); } } }
      for (k in ins) { var r0 = raw[k]; ins[k].sort(function (a, b) { return (b[0] - a[0]) || (b[1] - a[1]); }); r0.x = r0.x.slice(); r0.z = r0.z.slice(); ins[k].forEach(function (q) { r0.x.splice(q[0] + 1, 0, q[2]); r0.z.splice(q[0] + 1, 0, q[3]); }); }
      /* the stretches between shared points */
      raw.forEach(function (r) { if (!ST.test(r.p['class'])) { out.push(r); return; }
        var a = 0, n = r.x.length, bl = nameLines.length ? blvdShare(r.x, r.z) > 0.6 : false;
        for (var i = 1; i < n; i++) { if (i < n - 1 && !(cnt[key(r.x[i], r.z[i])] > 1)) continue; var e = { x: r.x.slice(a, i + 1), z: r.z.slice(a, i + 1), p: r.p, sig: r.sig, nb: r.nb, bl: bl, L: 0 }; a = i;
          for (var j = 1; j < e.x.length; j++) e.L += Math.hypot(e.x[j] - e.x[j - 1], e.z[j] - e.z[j - 1]); if (e.L < .06) continue;
          if (nameLines.length && e.L > 70) e.bl = blvdShare(e.x, e.z) > 0.6;
          e.k0 = key(e.x[0], e.z[0]); e.k1 = key(e.x[e.x.length - 1], e.z[e.z.length - 1]); e.d0 = way(e, 0); e.d1 = way(e, 1); (ends[e.k0] = ends[e.k0] || []).push([e, 0]); (ends[e.k1] = ends[e.k1] || []).push([e, 1]); ED.push(e); } });
      function way(e, end) {   // the stretch's own direction at its start or its end, over some 6 m
        var n = e.x.length, d = 0, i = end ? n - 1 : 0, s = end ? -1 : 1, j = i; while (d < 6 && j + s >= 0 && j + s < n) { d += Math.hypot(e.x[j + s] - e.x[j], e.z[j + s] - e.z[j]); j += s; }
        var dx = (e.x[j] - e.x[i]) * s, dz = (e.z[j] - e.z[i]) * s, l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; }
      /* roundabouts: from a stretch always the leftmost way on, back at the start after a short, round, anticlockwise turn. The map data does not
         always mark them one-way; drawn and driven they are */
      function one(r) { return r.p.oneway == 1 || r.p.oneway === true; }
      ED.forEach(function (e0) { [0, 1].forEach(function (rev) {
        if (e0.rb || (rev && one(e0)) || e0.p.ramp == 1 || e0.L > 160 || e0.p.brunnel) return;
        var path = [[e0, rev]], cur = path[0], L = e0.L, closed = e0.k0 === e0.k1, h;
        for (h = 0; h < 20 && !closed; h++) { var f0 = cur[0], din = cur[1] ? [-f0.d0[0], -f0.d0[1]] : f0.d1, best = null, bt = -.5;
          (ends[cur[1] ? f0.k0 : f0.k1] || []).forEach(function (q) { var f = q[0], r = q[1]; if (f === f0 || f.rb || (r && one(f)) || f.p.ramp == 1) return; var o = r ? [-f.d1[0], -f.d1[1]] : f.d0, tn = Math.atan2(din[1] * o[0] - din[0] * o[1], din[0] * o[0] + din[1] * o[1]); if (tn < 1.3 && tn > bt) { bt = tn; best = [f, r]; } });
          if (!best) return; if (best[0] === e0) { if (best[1] !== rev) return; closed = true; break; } for (var j = 0; j < path.length; j++) if (path[j][0] === best[0]) return; path.push(best); L += best[0].L; cur = best; if (L > 440) return; }
        if (!closed) return; var X = [], Z = [], cx = 0, cz = 0, A = 0, n, i, lo = 1e9, hi = 0, top = e0;
        path.forEach(function (q, k) { var f = q[0], m = f.x.length; if (RANKC[f.p['class']] > RANKC[top.p['class']]) top = f; for (var i = k ? 1 : 0; i < m; i++) { X.push(f.x[q[1] ? m - 1 - i : i]); Z.push(f.z[q[1] ? m - 1 - i : i]); } }); n = X.length - 1; if (n < 5) return;
        for (i = 0; i < n; i++) { var cr = X[i] * Z[i + 1] - X[i + 1] * Z[i]; A += cr; cx += (X[i] + X[i + 1]) * cr; cz += (Z[i] + Z[i + 1]) * cr; } if (A > -200) return; cx /= 3 * A; cz /= 3 * A;
        for (i = 0; i < n; i++) for (var t = 0; t < 1; t += .5) { var d = Math.hypot(X[i] + (X[i + 1] - X[i]) * t - cx, Z[i] + (Z[i + 1] - Z[i]) * t - cz); lo = Math.min(lo, d); hi = Math.max(hi, d); }
        if (hi > lo * (hi > 45 ? 1.25 : 1.34) || hi > 70) return;
        path.forEach(function (q) { q[0].rb = true; }); out.push({ x: X, z: Z, p: Object.assign({}, top.p, { oneway: 1 }), sig: top.sig, nb: e0.nb, rb: true }); }); });
      /* joined again where one goes straight on into the other */
      for (k in ends) { var L = ends[k], P = [], live = L.filter(function (q) { return !q[0].rb; });
        live.forEach(function (a) { if (a[1] !== 1) return; live.forEach(function (b) { if (b[1] !== 0 || a[0] === b[0] || a[0].sig !== b[0].sig || a[0].bl !== b[0].bl) return; var dt = a[0].d1[0] * b[0].d0[0] + a[0].d1[1] * b[0].d0[1]; if (dt > .68 || (L.length === 2 && !(cnt[k] > 2) && dt > -.5)) P.push([dt, a[0], b[0]]); }); });
        P.sort(function (a, b) { return b[0] - a[0]; }); P.forEach(function (q) { if (q[1].next || q[2].prev) return; q[1].next = q[2]; q[2].prev = q[1]; }); }
      function chain(e) { var X = e.x.slice(), Z = e.z.slice(), f = e, nb = e.nb; e.done = true; for (i = 0; i < ED.length && f.next && !f.next.done; i++) { f = f.next; f.done = true; nb = nb || f.nb; for (var j = 1; j < f.x.length; j++) { X.push(f.x[j]); Z.push(f.z[j]); } } out.push({ x: X, z: Z, p: e.p, sig: e.sig, nb: nb }); }
      ED.forEach(function (e) { if (!e.rb && !e.prev && !e.done) chain(e); }); ED.forEach(function (e) { if (!e.rb && !e.done) chain(e); });
      return out;
    }
    var RAWN = {};   // how many way points sit on each spot: shared points (junctions) survive simplification
    raw.forEach(function (r) { for (var i = 0; i < r.x.length; i++) { var k = key(r.x[i], r.z[i]); RAWN[k] = (RAWN[k] || 0) + 1; } });

    function addWay(xs0, zs0, sp, p, isAero) {
      var xs = [], zs = [];
      for (var i = 0; i < xs0.length; i++) { var x = xs0[i], z = zs0[i], n = xs.length; if (n && Math.abs(x - xs[n - 1]) + Math.abs(z - zs[n - 1]) < 0.25) continue; xs.push(x); zs.push(z); }
      if (xs.length < 2) return;
      if (xs.length > 2) { var keep = dp(xs, zs, NEAR ? 0.35 : 2.5); for (var kq = 1; kq < xs.length - 1; kq++) if (RAWN[key(xs[kq], zs[kq])] > 1) keep[kq] = 1; xs = xs.filter(function (_, i) { return keep[i]; }); zs = zs.filter(function (_, i) { return keep[i]; }); }
      var w = { sp: sp, p: p, x: xs, z: zs, n: xs.length, id: W.length, bridge: !isAero && p.brunnel === 'bridge', layer: +p.layer || 0, keys: [], S: [0], aero: !!isAero };
      for (var j = 1; j < w.n; j++) w.S.push(w.S[j - 1] + Math.hypot(xs[j] - xs[j - 1], zs[j] - zs[j - 1]));
      w.L = w.S[w.n - 1];
      w.ring = !isAero && w.n > 3 && Math.hypot(xs[0] - xs[w.n - 1], zs[0] - zs[w.n - 1]) < 0.5;   // a closed loop
      for (var k = 0; k < w.n; k++) { var kk2 = key(xs[k], zs[k]); w.keys.push(kk2); (NODE[kk2] = NODE[kk2] || []).push(w.id, k); }
      // where a stitched way stops at the edge of the neighbourhood it really goes on: no cap, no ramp down there
      w.cut = [Math.max(Math.abs(xs[0]), Math.abs(zs[0])) > OUT - 2, Math.max(Math.abs(xs[w.n - 1]), Math.abs(zs[w.n - 1])) > OUT - 2];
      if (!NBS || isAero) w.cut = [Math.max(Math.abs(xs[0]), Math.abs(zs[0])) > E - 1, Math.max(Math.abs(xs[w.n - 1]), Math.abs(zs[w.n - 1])) > E - 1];
      W.push(w);
    }
    raw.forEach(function (r) {
      var pr = r.p; if (pr.brunnel === 'tunnel' || (+pr.layer || 0) < 0) return;
      var sp = spec(pr, !NEAR, R2), n0 = W.length; if (!sp) return; if (r.rb && sp.cls === MIN) { sp.w = 7; sp.hw = 3.5; sp.sw = 1.8; sp.wl = sp.wr = 5.3; }
      addWay(r.x, r.z, sp, pr, false); if (r.rb && W.length > n0) W[n0].rb = true;
    });
    var aero = tile.layers.aeroway || [];
    for (var fa = 0; fa < aero.length; fa++) {
      var af = aero[fa]; if (af.type !== 2) continue; var acl = af.props['class'];
      var asp = acl === 'runway' ? { cls: RWY, gc: -1, w: 45, lanes: 0 } : acl === 'taxiway' ? { cls: TWY, gc: -1, w: 23, lanes: 0 } : null; if (!asp) continue;
      asp.hw = asp.w / 2; asp.sw = 0; asp.wl = asp.wr = asp.hw + (acl === 'runway' ? 3 : 2);
      af.rings.forEach(function (R) { var xs = [], zs = []; for (var i = 0; i < R.length; i += 2) { xs.push(R[i]); zs.push(R[i + 1]); } addWay(xs, zs, asp, af.props, true); });
    }
    for (var wi = 0; wi < W.length; wi++) { var ww = W[wi]; if (ww.bridge) continue; for (var vi = 1; vi < ww.n - 1; vi++) nodeFix[ww.keys[vi]] = 1; }

    /* the Boulevard: arterial ways that run along a "Las Vegas Boulevard" name line take the Guide's Boulevard look */
    if (nameLines.length) W.forEach(function (w) {
      if (w.aero || (w.sp.gc !== 2 && w.sp.gc !== 3 && w.sp.gc !== 0) || w.sp.ramp) return;
      if (blvdShare(w.x, w.z) > 0.6) { var s = Object.assign({}, w.sp); s.gc = 2; finish(s, true); w.sp = s; w.blvd = true; }
    });

    /* the Guide's roads where they cross its box edge: our way takes the Guide's width, lanes and paint phase there and eases
       to its own over 250 m, so a road does not change character at the edge */
    var GDIR = [];   // per way: adoption records
    if (GRD.length && GR) W.forEach(function (w) {
      if (w.aero) return;
      for (var i = 0; i + 1 < w.n; i++) {
        var ax = w.x[i], az = w.z[i], bx = w.x[i + 1], bz = w.z[i + 1], t = lb(ax, az, bx, bz, GR); if (!t) continue;
        [t[0], t[1]].forEach(function (tt) {
          if (tt <= 0 || tt >= 1) return;
          var x = ax + (bx - ax) * tt, z = az + (bz - az) * tt, L = Math.hypot(bx - ax, bz - az) || 1, dx = (bx - ax) / L, dz = (bz - az) / L, best = null, bd = 15;
          for (var q = 0; q < GRD.length; q++) {
            var g = GRD[q], gx = g.bx - g.ax, gz = g.bz - g.az, gl = Math.hypot(gx, gz) || 1, cs = (gx * dx + gz * dz) / gl; if (Math.abs(cs) < 0.8) continue;
            var u = Math.max(0, Math.min(1, ((x - g.ax) * gx + (z - g.az) * gz) / (gl * gl))), ex = g.ax + gx * u - x, ez = g.az + gz * u - z, d = Math.hypot(ex, ez);
            if (d < bd) { bd = d; best = { g: g, u: u, rev: cs < 0 }; }
          }
          if (!best) return;
          var g2 = best.g, gU = g2.ua + (g2.ub - g2.ua) * best.u, s = w.S[i] + L * tt;
          var a = { s: s, w: g2.w, lanes: g2.lanes, gc: g2.gc, blvd: g2.blvd, level: g2.level, ph: pmod(best.rev ? 3 - gU : gU, PP) };
          (w.adopt = w.adopt || []).push(a);
          if (g2.blvd && !w.blvd) { var s2 = Object.assign({}, w.sp); s2.gc = 2; finish(s2, true); w.sp = s2; w.blvd = true; }
          if (w.bridge && g2.level > 0) w.fixLevel = g2.level;
        });
      }
    });
    /* the Guide's decks that end on its box edge at full height (ctx.edgeDecks): the matching way of ours is a deck there, at that
       height and width, and its end inside the box is a cut (no ramp down at the edge) */
    if (GR && params.edecks && params.edecks.length) {
      var ED = []; for (var e0 = 0; e0 + 3 < params.edecks.length; e0 += 4) { var el = toLocalW(params.edecks[e0], params.edecks[e0 + 1]); if (Math.abs(el[0]) < E + 200 && Math.abs(el[1]) < E + 200) ED.push({ x: el[0], z: el[1], H: params.edecks[e0 + 2], w: params.edecks[e0 + 3] }); }
      if (ED.length) W.forEach(function (w) {
        if (w.aero || w.sp.cls > TER) return;
        for (var i = 0; i + 1 < w.n; i++) {
          var t = lb(w.x[i], w.z[i], w.x[i + 1], w.z[i + 1], GR); if (!t) continue;
          [t[0], t[1]].forEach(function (tt) {
            if (tt <= 0 || tt >= 1) return;
            var x = w.x[i] + (w.x[i + 1] - w.x[i]) * tt, z = w.z[i] + (w.z[i + 1] - w.z[i]) * tt, best = null, bd = 14;
            ED.forEach(function (d) { var dd = Math.hypot(d.x - x, d.z - z); if (dd < bd) { bd = dd; best = d; } });
            if (!best) return;
            w.bridge = true; w.fixLevel = Math.max(1, Math.round((best.H - 8) / 6) + 1);
            if (inGuide(w.x[0], w.z[0])) w.cut[0] = true; if (inGuide(w.x[w.n - 1], w.z[w.n - 1])) w.cut[1] = true;
            var s0 = w.S[i] + (w.S[i + 1] - w.S[i]) * tt, a = null;
            (w.adopt || []).forEach(function (q) { if (Math.abs(q.s - s0) < 3) a = q; });
            if (a) a.w = best.w; else (w.adopt = w.adopt || []).push({ s: s0, w: best.w, lanes: Math.max(1, Math.round(best.w / 3.5)), gc: w.sp.gc, blvd: false, level: w.fixLevel, ph: 0 });
          });
        }
      });
    }
    /* the road's section at a point (its width eases to the Guide's near the box edge) */
    function secAt(w, s) {
      var sp = w.sp; if (!w.adopt) return sp;
      var a = null, dmin = 1e9; for (var i = 0; i < w.adopt.length; i++) { var d = Math.abs(w.adopt[i].s - s); if (d < dmin) { dmin = d; a = w.adopt[i]; } }
      if (dmin > 250) return sp;
      var k = sm(dmin / 250), o = { cls: sp.cls, gc: dmin < 125 ? a.gc : sp.gc, one: sp.one, ramp: sp.ramp, link: sp.link, dgc: sp.link ? sp.dgc : dmin < 125 ? a.gc : sp.dgc, lanes: dmin < 125 ? a.lanes || sp.lanes : sp.lanes };
      o.w = a.w + (sp.w - a.w) * k; finish(o, w.blvd); return o;
    }

    if (tile.masks && tile.masks.length) W.forEach(function (w) { if (w.aero) return; var all = true; for (var i = 0; i < w.n && all; i++) { if (Math.abs(w.x[i]) > E + 1 || Math.abs(w.z[i]) > E + 1) continue; if (!env.inMask(w.x[i], w.z[i])) all = false; } w.masked = all && w.n > 1 && w.sp.cls >= TER; });
    /* ---------- 2. bridges: which are raised, how high (the Guide's 8 m, then 6 m a level), and the ramps ---------- */
    function HL(level) { return level > 0 ? 8 + (level - 1) * 6 : 0; }
    var CELL = 64, grid = {}, crossings = [], compLen = {};
    function cellsOf(ax, az, bx, bz, fn) {
      var i0 = Math.floor(Math.min(ax, bx) / CELL), i1 = Math.floor(Math.max(ax, bx) / CELL), j0 = Math.floor(Math.min(az, bz) / CELL), j1 = Math.floor(Math.max(az, bz) / CELL);
      for (var i = i0; i <= i1; i++) for (var j = j0; j <= j1; j++) fn(i + ',' + j);
    }
    var anyBridge = false;
    for (var a1 = 0; a1 < W.length; a1++) if (W[a1].bridge) { anyBridge = true; break; }
    if (anyBridge) {
      W.forEach(function (w) { if (w.aero || w.sp.cls === LOT) return; for (var i = 0; i + 1 < w.n; i++) (function (i) { cellsOf(w.x[i], w.z[i], w.x[i + 1], w.z[i + 1], function (c) { (grid[c] = grid[c] || []).push(w.id, i); }); })(i); });
      var par = {}; var find = function (a) { while (par[a] !== undefined && par[a] !== a) a = par[a]; return a; };
      W.forEach(function (w) { if (w.bridge) par[w.id] = w.id; });
      W.forEach(function (w) { if (!w.bridge) return; [0, w.n - 1].forEach(function (vi2) { var l = NODE[w.keys[vi2]]; for (var q = 0; q < l.length; q += 2) { var o = W[l[q]]; if (o.bridge && o.id !== w.id) { var ra = find(w.id), rb = find(o.id); if (ra !== rb) par[ra] = rb; } } }); });
      var compRaised = {};
      W.forEach(function (w) {
        if (!w.bridge) return; var root = find(w.id); compLen[root] = (compLen[root] || 0) + w.L; w.crossUnder = false;
        for (var i = 0; i + 1 < w.n; i++) {
          var ax = w.x[i], az = w.z[i], bx = w.x[i + 1], bz = w.z[i + 1], seen = {};
          cellsOf(ax, az, bx, bz, function (c) {
            var l = grid[c]; if (!l) return;
            for (var q = 0; q < l.length; q += 2) {
              var o = W[l[q]], j = l[q + 1], skk = o.id + ':' + j; if (o.id === w.id || seen[skk]) continue; seen[skk] = 1;
              if (segX(ax, az, bx, bz, o.x[j], o.z[j], o.x[j + 1], o.z[j + 1])) {
                if (!o.bridge || find(o.id) !== root) w.crossUnder = true;
                if (o.sp.cls === LOT && !o.bridge) continue;
                var ex = bx - ax, ez = bz - az, fx = o.x[j + 1] - o.x[j], fz = o.z[j + 1] - o.z[j], den = ex * fz - ez * fx;
                var tt = den ? ((o.x[j] - ax) * fz - (o.z[j] - az) * fx) / den : 0.5, uu = den ? ((o.x[j] - ax) * ez - (o.z[j] - az) * ex) / den : 0.5;
                if (!o.bridge || o.id > w.id) crossings.push({ w: w, sw: w.S[i] + tt * (w.S[i + 1] - w.S[i]), o: o, so: o.S[j] + uu * (o.S[j + 1] - o.S[j]) });
              }
            }
          });
        }
        if (w.crossUnder) compRaised[root] = 1;
      });
      W.forEach(function (w) { if (!w.bridge) return; var root = find(w.id); w.comp = root; w.level = w.fixLevel || ((compRaised[root] || compLen[root] > 220) ? Math.max(1, w.layer) : 0); });
    }
    var nodeH = {};
    var GRADE = 0.09;   // roads2: a road climbs to a deck no steeper than this where its own length allows
    function heights() {
      nodeH = {};
      W.forEach(function (w) { w.H = w.bridge ? HL(w.level || 0) : w.sp.cls === MONO ? 7.5 : 0; if (w.bridge && w.H > 0) for (var i = 0; i < w.n; i++) nodeH[w.keys[i]] = Math.max(nodeH[w.keys[i]] || 0, w.H); });
      W.forEach(function (w) {
        function endH(k, e) { if (w.cut[e]) return w.H; var h = nodeH[k] || 0; if (nodeFix[k]) h = 0; return w.bridge && !nodeFix[k] ? Math.max(h, w.H) : h; }
        if (w.sp.cls === MONO) { w.hA = w.hB = w.H; }
        else { w.hA = endH(w.keys[0], 0); w.hB = endH(w.keys[w.n - 1], 1); }
        w.rA = Math.min(90, w.L * 0.5 || 1); w.rB = Math.min(90, w.L * 0.5 || 1);
        w.raised = w.H > 0 || w.hA > 0 || w.hB > 0;
      });
      if (R2 && NEAR) {
        var WR = W.filter(function (w) { return !w.aero && w.sp.cls <= SRV; });
        climb(); joins(); lower(); climb(); joins();
        WR.forEach(function (w) { w.sag = !w.bridge && !w.H && w.hA > 0 && w.hB > 0 && lone(w); });
      }
      /* roads2: a road that comes down from a deck is on the ground where the first street crosses it */
      function climb() { WR.forEach(function (w) { if (w.bridge || w.H) return; var a = w.hA > 0 ? level(w, 0) : 0, b = w.hB > 0 ? level(w, 1) : 0; if (a > 0) w.rA = Math.min(90, a); if (b > 0) w.rB = Math.min(90, b); }); }
      /* a ramp that ends on a road which is itself on its way up to a deck ends at that road's height there */
      function joins() { for (var ps = 0; ps < 2; ps++) WR.forEach(function (w) { [0, w.n - 1].forEach(function (v, e) { var k = w.keys[v], m = 0; if (w.cut[e] || !nodeFix[k]) return; var l = NODE[k]; for (var q = 0; q < l.length; q += 2) { var o = W[l[q]], i = l[q + 1]; if (o !== w && i > 0 && i < o.n - 1 && !o.aero && o.sp.cls <= SRV) m = Math.max(m, prof(o, o.S[i])); } if (m < .3) m = 0; if (e) w.hB = m; else w.hA = m; w.raised = w.H > 0 || w.hA > 0 || w.hB > 0; }); }); }
      /* a deck whose road reaches the ground a few metres past its end comes down on its own length, not in one drop behind it */
      function lower() { for (var kn in nodeH) { if (nodeFix[kn]) continue; var l = NODE[kn], decks = 0, lo = 1e9, q, o; for (q = 0; q < l.length; q += 2) { o = W[l[q]]; if (o.aero || o.sp.cls > SRV) continue; if (o.bridge) { if (o.H > 0) decks++; continue; } if (o.n > 1 && isEnd(o, l[q + 1])) { var df = level(o, l[q + 1] ? 1 : 0); if (df > 0) lo = Math.min(lo, Math.max(.6, df * .12)); else if (lone(o)) lo = Math.min(lo, (l[q + 1] === 0 ? o.hB : o.hA) + o.L * .12); } }
          if (decks === 1 && lo < nodeH[kn]) for (q = 0; q < l.length; q += 2) { o = W[l[q]]; if (o.aero || o.sp.cls > SRV || !isEnd(o, l[q + 1])) continue; if (l[q + 1] === 0) o.hA = Math.max(.3, lo); else o.hB = Math.max(.3, lo); } } }
      /* metres from one end of a road to where it must be level, some way before the first street that crosses it on the ground; 0: none does */
      function level(w, e) { for (var j = 1; j < w.n - 1; j++) { var i = e ? w.n - 1 - j : j, l = NODE[w.keys[i]], d = e ? w.L - w.S[i] : w.S[i]; for (var q = 0; q < l.length; q += 2) { var o = W[l[q]]; if (o !== w && !o.aero && !o.bridge && !o.sp.ramp && !o.sp.link && o.sp.cls <= MIN && !isEnd(o, l[q + 1])) return Math.max(d - 18, d * .5); } } return 0; }
      function lone(w) { for (var i = 1; i < w.n - 1; i++) if (NODE[w.keys[i]].length > 2) return false; return true; }
    }
    heights();
    /* where a deck crosses another road it must clear it by a storey: over a road at grade or on its ramp, and over another
       deck by the higher layer, then the ramp, then the longer structure (ties by place, so every tile decides alike) */
    function tieKey(w) { return Math.round(w.x[0] * 7 + w.z[0] * 13 + w.x[w.n - 1] * 3); }
    if (anyBridge) for (var it = 0; it < 5; it++) {
      var changed = false;
      for (var c2 = 0; c2 < crossings.length; c2++) {
        var X = crossings[c2], p1 = X.w, p2 = X.o; if (!p1.level) continue;
        var top = p1, bot = p2, st = X.sw, sb = X.so;
        if (p2.bridge && p2.level) {
          var l1 = compLen[p1.comp], l2 = compLen[p2.comp];
          top = p1.layer !== p2.layer ? (p1.layer > p2.layer ? p1 : p2) : (!!p1.sp.ramp !== !!p2.sp.ramp) ? (p1.sp.ramp ? p1 : p2) : Math.abs(l1 - l2) > 5 ? (l1 > l2 ? p1 : p2) : (tieKey(p1) > tieKey(p2) ? p1 : p2);
          if (top === p2) { bot = p1; st = X.so; sb = X.sw; }
        }
        if (bot.sp.cls === MONO || top.fixLevel) continue;
        var need = prof(bot, sb) + 6;
        if (prof(top, st) < need - 0.5 && top.level < 5) { while (HL(top.level) < need - 0.5 && top.level < 5) top.level++; changed = true; heights(); }
      }
      if (!changed) break;
    }
    function prof(w, s) {
      if (!w.raised) return 0;
      if (w.sag) return Math.abs(w.hA - w.hB) >= w.L * GRADE ? w.hA + (w.hB - w.hA) * s / (w.L || 1) : Math.max(0, w.hA - s * GRADE, w.hB - (w.L - s) * GRADE);   // a short stretch between two decks stays up instead of dipping to the ground
      var y = w.H;
      if (w.hA !== w.H) { var t = s / w.rA; if (t < 1) y += (w.hA - w.H) * (1 - t); }
      if (w.hB !== w.H) { var t2 = (w.L - s) / w.rB; if (t2 < 1) y += (w.hB - w.H) * (1 - t2); }
      var lo = Math.min(w.H, w.hA, w.hB), hi = Math.max(w.H, w.hA, w.hB);
      return y < lo ? lo : y > hi ? hi : y;
    }

    /* Black Canyon only (env.canyon, 2026-12-23): a bridge over a gorge keeps to the straight line between the ground at its two
       ends; anywhere else a deck follows the ground under it, as before. The ends are those of the whole bridge, over all the
       ways it is mapped in (at most 12 each way). Applied only where the ground falls more than 40 m under that line. */
    function bridgeEnd(w, e) {
      var cur = w, at = e, d = 0;
      for (var n = 0; n < 12; n++) {
        var l = NODE[cur.keys[at ? cur.n - 1 : 0]], next = null, na = 0;
        for (var q = 0; q < l.length; q += 2) { var o = W[l[q]], v = l[q + 1]; if (o.id !== cur.id && o.id !== w.id && o.bridge && o.sp.cls === w.sp.cls && isEnd(o, v)) { next = o; na = v === 0 ? 1 : 0; break; } }
        if (!next) break; cur = next; at = na; d += cur.L;
      }
      var i = at ? cur.n - 1 : 0, half = tile.size / 2 - 30, x = cur.x[i], z = cur.z[i], cut = !NEAR && Math.max(Math.abs(x), Math.abs(z)) > half, k = cut ? null : cur.keys[i];
      if (cut && GFAR) for (n = 0; n < 12; n++) {   // on into the neighbouring tile (gorgeNear)
        var g = null, m = 0; for (q = 0; q < GFAR.length && !g; q++) { var f = GFAR[q]; m = f.x.length - 1; if (f.c !== w.p['class'] || f.seen === w) continue; if (Math.hypot(f.x[0] - x, f.z[0] - z) < 3) g = [f, m]; else if (Math.hypot(f.x[m] - x, f.z[m] - z) < 3) g = [f, 0]; }
        if (!g) break; g[0].seen = w; for (var j = 0; j + 1 < g[0].x.length; j++) d += Math.hypot(g[0].x[j + 1] - g[0].x[j], g[0].z[j + 1] - g[0].z[j]);
        x = g[0].x[g[1]]; z = g[0].z[g[1]]; cut = false; }
      return { d: d, x: x, z: z, y: gnd(x, z), cut: cut, k: k };
    }
    var GORGE = [];
    if (env.canyon) W.forEach(function (w) {
      if (!w.bridge || !w.raised || w.aero) return;
      var a = bridgeEnd(w, 0), b = bridgeEnd(w, 1), T = a.d + w.L + b.d, deep = 0;
      /* the mid level reads its own tile only: a bridge cut off at the tile's edge keeps the height of the end it does have */
      if (a.cut && !b.cut) a.y = b.y; else if (b.cut && !a.cut) b.y = a.y;
      for (var i = 0; i + 1 < w.n; i++) for (var k = 0; k < 8; k++) { var t = k / 8, s = w.S[i] + (w.S[i + 1] - w.S[i]) * t;
        deep = Math.max(deep, a.y + (b.y - a.y) * (a.d + s) / T - gnd(w.x[i] + (w.x[i + 1] - w.x[i]) * t, w.z[i] + (w.z[i + 1] - w.z[i]) * t)); }
      if (deep > 40) { w.span = { y: a.y, k: (b.y - a.y) / T, d: a.d }; if (!a.cut && !b.cut) GORGE.push({ w: w, e: a.x < b.x ? [a, b] : [b, a] }); }
    });
    /* One bridge over the gorge that carries two roadways has ONE level deck: roadways of one class whose two ends lie within 60 m of each
       other's share a straight line between the mean of their western ends and the mean of their eastern ends, read at the point's place
       along that line, so straight across the bridge both stand at the same height. The roads that lead onto it rise to it on their own
       ramps (their height at the bridge, hA or hB, takes the difference). farview.worker.js spanOf keeps the lights to the same line. */
    var evened = {};
    GORGE.forEach(function (s) {
      var set = []; GORGE.forEach(function (o) { if (o.w.sp.cls !== s.w.sp.cls || gap(o, s) > 60) return; for (var i = 0; i < set.length; i++) if (gap(set[i], o) < 3) return; set.push(o); });   // (the pieces of one roadway count once)
      if (set.length < 2) return;
      function mean(i, f) { var v = 0; set.forEach(function (o) { v += o.e[i][f]; }); return v / set.length; }
      var x = mean(0, 'x'), z = mean(0, 'z'), y = mean(0, 'y'), dx = mean(1, 'x') - x, dz = mean(1, 'z') - z;
      s.w.span = { x: x, z: z, dx: dx, dz: dz, l2: dx * dx + dz * dz || 1, y: y, dy: mean(1, 'y') - y };
      s.e.forEach(function (e) { if (!e.k || evened[e.k]) return; evened[e.k] = 1; var df = lineY(s.w.span, e.x, e.z) - e.y, l = NODE[e.k];
        for (var q = 0; q < l.length; q += 2) { var o = W[l[q]]; if (o.bridge || !o.raised) continue; if (l[q + 1] === 0 && o.hA > 0) o.hA += df; else if (l[q + 1] === o.n - 1 && o.hB > 0) o.hB += df; } });
    });
    function gap(a, b) { return Math.max(Math.hypot(a.e[0].x - b.e[0].x, a.e[0].z - b.e[0].z), Math.hypot(a.e[1].x - b.e[1].x, a.e[1].z - b.e[1].z)); }
    function lineY(S, x, z) { return S.y + S.dy * Math.max(0, Math.min(1, ((x - S.x) * S.dx + (z - S.z) * S.dz) / S.l2)); }
    function under(w, x, z, s) { var g = gnd(x, z); return !w.span ? g : w.span.l2 ? Math.max(g - w.H + 0.5, lineY(w.span, x, z)) : Math.max(g, w.span.y + w.span.k * (w.span.d + s)); }   // (the level deck itself, w.H above this, only has to clear the ground)

    if (R2 && NEAR) links();
    /* ---------- 3. junctions: where paint stops, crossings and stop bars ---------- */
    function isEnd(w, i) { return i === 0 || i === w.n - 1; }
    W.forEach(function (w) {
      w.jr = new Float32Array(w.n); w.jc = new Uint8Array(w.n); w.endFree = [false, false]; w.seam = false;
      for (var i = 0; i < w.n; i++) {
        var l = NODE[w.keys[i]], others = [], idx = [], deg = 0;
        for (var q = 0; q < l.length; q += 2) { var o = W[l[q]]; deg += isEnd(o, l[q + 1]) ? 1 : 2; if (o.id !== w.id && others.indexOf(o) < 0) { others.push(o); idx.push(l[q + 1]); } }
        if (!others.length && w.ring && isEnd(w, i)) { w.seam = true; continue; }   // a loop that closes on itself, no other road there: it has no ends (no turning circle, no round end)
        if (!others.length) { if (i === 0) w.endFree[0] = true; if (i === w.n - 1) w.endFree[1] = true; continue; }
        if (others.length === 1 && isEnd(w, i) && isEnd(others[0], idx[0]) && others[0].sp.cls === w.sp.cls) continue;   // a way simply continues
        var r = 0, mr = -1;
        for (var k = 0; k < others.length; k++) {
          var os = others[k].sp; mr = Math.max(mr, RANK[os.cls]);
          if (R2 && NEAR && (os.link || others[k].rb || w.rb || w.sp.cls <= TER)) continue;   // (roads2: a turn lane does not break the street it leaves; big junctions are cut out in knots())
          if (os.cls === RAIL || os.cls === MONO || (others[k].bridge !== w.bridge && (others[k].H || 0) !== (w.H || 0))) continue;
          if (RANK[os.cls] >= RANK[w.sp.cls] || w.sp.cls === LOT || w.sp.cls === SRV) r = Math.max(r, Math.max(os.wl, os.wr) + 0.3);
        }
        if (r > 0) { w.jr[i] = r; w.jc[i] = (NEAR && w.sp.cls >= PRI && w.sp.cls <= TER && mr >= 5 && deg >= 3) ? 1 : 0; }
      }
      w.pj = new Int32Array(w.n); w.nj = new Int32Array(w.n); var last = -1;
      for (var a = 0; a < w.n; a++) { if (w.jr[a] > 0) last = a; w.pj[a] = last; }
      last = -1; for (var b = w.n - 1; b >= 0; b--) { if (w.jr[b] > 0) last = b; w.nj[b] = last; }
    });

    /* ---------- 3b. roads2: neighbours, medians and big junctions ---------- */
    function atS(w, s) { var S = w.S, a = 0, b = w.n - 1; s = Math.max(0, Math.min(w.L, s)); while (b - a > 1) { var m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } var L = S[b] - S[a] || 1, t = (s - S[a]) / L; return { x: w.x[a] + (w.x[b] - w.x[a]) * t, z: w.z[a] + (w.z[b] - w.z[a]) * t, tx: (w.x[b] - w.x[a]) / L, tz: (w.z[b] - w.z[a]) / L, s: s, seg: a }; }
    function street(w) { return !w.aero && !w.masked && !w.sp.dirt && w.sp.cls <= MIN && !(w.sp.cls === MOT && !w.sp.ramp); }
    /* the ways that leave a point: [way, index, 1 along or -1 against, direction x, z, metres of way there] */
    function armsAt(k, all) { var l = NODE[k] || [], out = []; for (var q = 0; q < l.length; q += 2) { var w = W[l[q]], i = l[q + 1]; if (all ? w.aero || w.sp.cls > SRV : !street(w)) continue;
      for (var sg = -1; sg <= 1; sg += 2) { var room = sg > 0 ? w.L - w.S[i] : w.S[i]; if (room < .5) continue; var p = atS(w, w.S[i] + sg * Math.min(12, room)), dx = p.x - w.x[i], dz = p.z - w.z[i], d = Math.hypot(dx, dz) || 1; out.push([w, i, sg, dx / d, dz / d, room]); } } return out; }
    var RG;
    function links() {
      RG = {}; W.forEach(function (w) { if (w.aero || w.sp.cls > SRV) return; for (var i = 0; i + 1 < w.n; i++) (function (i) { cellsOf(w.x[i], w.z[i], w.x[i + 1], w.z[i + 1], function (c) { (RG[c] = RG[c] || []).push(w, i); }); })(i); });
      /* how each end of a way goes on: into another way (they share one mitre), into the side of a street, or not at all */
      W.forEach(function (w) { w.mit = [null, null]; w.cap = [false, false]; w.side = [null, null]; });
      for (var k in NODE) { var A = armsAt(k, true); if (A.length < 2) continue; var P = [], used = [], i, j;
        for (i = 0; i < A.length; i++) for (j = i + 1; j < A.length; j++) { var dt = A[i][3] * A[j][3] + A[i][4] * A[j][4], same = A[i][0] === A[j][0] && (A[i][1] === A[j][1] || A[i][0].ring); if (same || dt < (A.length === 2 ? -.3 : -.6)) P.push([same ? -9 : dt, i, j]); }
        /* the two halves of a divided road that end in one undivided road: each comes in on its own side of it, square to it */
        var ST3 = A.filter(function (a) { return a[0].sp.cls <= MIN; }); if (ST3.length === 3) ST3.forEach(function (u) { if (u[0].sp.one || u[0].sp.link) return; var h = ST3.filter(function (a) { return a !== u; }); if (!h.every(function (a) { return a[0] !== u[0] && a[0].sp.one && !a[0].sp.ramp && !a[0].sp.link && !a[0].rb && (a[1] === 0 || a[1] === a[0].n - 1) && a[3] * u[3] + a[4] * u[4] < -.5; }) || h[0][0] === h[1][0] || h[0][2] === h[1][2]) return;
          P = []; A.forEach(function (_, i) { used[i] = 1; }); h.forEach(function (a) { var e = a[2] > 0 ? 0 : 1, sg = e ? 1 : -1; a[0].mit[e] = [u[3], u[4]]; a[0].side[e] = [u[3] * sg, u[4] * sg, Math.max(0, u[0].sp.hw - a[0].sp.hw)]; }); u[0].mit[u[2] > 0 ? 0 : 1] = null; });
        P.sort(function (a, b) { return a[0] - b[0]; }); P.forEach(function (p) { if (used[p[1]] || used[p[2]]) return; used[p[1]] = used[p[2]] = true; if (p[0] === -9) return; [[p[1], p[2]], [p[2], p[1]]].forEach(function (q) { var a = A[q[0]], b = A[q[1]]; a[0].mit[a[2] > 0 ? 0 : 1] = [b[3], b[4]]; }); });
        A.forEach(function (a, i) { if (used[i]) return; A.forEach(function (b, j) { if (b[0] === a[0] || !used[j] || b[0].sp.link || (!a[0].sp.ramp && b[0].H !== a[0].H) || RANK[b[0].sp.cls] < RANK[a[0].sp.cls]) return; var sn = Math.abs(a[3] * b[4] - a[4] * b[3]); if (b[0].rb && sn > .08) { var u = Math.min(28, ((a[0].sp.hw + 4) * Math.sqrt(Math.max(0, 1 - sn * sn)) - b[0].sp.hw + .4) / Math.max(sn, .2)); if (u > 0) (a[0].ugaps = a[0].ugaps || []).push(a[2] > 0 ? [-1, u, null, null] : [a[0].L - u, a[0].L + 1, null, null]); }   // what lies beside an arm stops short of the ring, or its corner stands on the island
          if (sn < (b[0].rb ? .25 : a[0].sp.ramp ? .45 : .6)) return; var cut = (b[0].sp.hw - .8 - (sn < .97 && !b[0].rb ? a[0].sp.hw * Math.sqrt(1 - sn * sn) : 0)) / Math.max(sn, .5); if (cut > .5) (a[0].gaps = a[0].gaps || []).push(a[2] > 0 ? [-1, cut, null, null] : [a[0].L - cut, a[0].L + 1, null, null]); }); });   // a street that ends in the side of another stops at its edge, so its lines never lie on the other's
        if (P.length || used.length) continue; A.forEach(function (a) { if (a[0].sp.gc > 1 || a[0].sp.link) a[0].cap[a[2] > 0 ? 0 : 1] = true; }); }   // (a corner of ends: rounded off)
      /* a short road that only joins the two halves of a divided one is a U turn gap: a link, not a crossing street */
      W.forEach(function (w) { if (!street(w) || w.sp.ramp || w.sp.cls > TER || w.L > 60 || w.ring) return; var a = armsAt(w.keys[0]), b = armsAt(w.keys[w.n - 1]);
        function thru(A) { var o = null; A.forEach(function (p) { if (p[0] !== w && p[0].sp.one && p[0].sp.cls <= TER && Math.abs(p[3] * A.d[0] + p[4] * A.d[1]) < .8) o = p; }); return o; }
        a.d = b.d = [(w.x[w.n - 1] - w.x[0]) / (w.L || 1), (w.z[w.n - 1] - w.z[0]) / (w.L || 1)]; if (w.mit[0] || w.mit[1]) return;
        var p = thru(a), q = thru(b); if (!p || !q || p[0] === q[0] || (p[3] * p[2] * q[3] * q[2] + p[4] * p[2] * q[4] * q[2]) > -.8) return;
        var s = Object.assign({}, w.sp); s.link = true; s.sw = 0; s.wl = s.wr = s.hw; w.sp = s; });
    }
    /* the other half of a divided road, to the left of a point of this one: { D: metres between the two lines, hw } */
    function partner(w, x, z, tx, tz, max) {
      var nx = tz, nz = -tx, best = null, bd = max;
      cellsOf(x, z, x + nx * max, z + nz * max, function (c) { var L = RG[c]; if (!L) return; for (var q = 0; q < L.length; q += 2) { var o = L[q], i = L[q + 1]; if (!o.sp.one || o.sp.ramp || o.sp.link || o.rb || Math.abs(o.sp.cls - w.sp.cls) > 1) continue;
        var dx = o.x[i + 1] - o.x[i], dz = o.z[i + 1] - o.z[i], l = Math.hypot(dx, dz) || 1; if ((dx * tx + dz * tz) / l > -.55) continue; var t = ((x - o.x[i]) * dx + (z - o.z[i]) * dz) / l; if (t < -1 || t > l + 1) continue;
        var d = (o.x[i] + dx / l * t - x) * nx + (o.z[i] + dz / l * t - z) * nz; if (d > .5 && d < bd) { bd = d; best = o; } } });
      return best ? { D: bd, hw: best.sp.hw } : null;
    }
    /* does a point lie on the asphalt (and m metres beside it) of a road other than w, of class cl or higher? */
    function onRoad(x, z, w, m, cl) { var L = RG && RG[Math.floor(x / CELL) + ',' + Math.floor(z / CELL)]; if (!L) return false;
      for (var q = 0; q < L.length; q += 2) { var o = L[q], i = L[q + 1]; if (o === w || o.sp.cls > cl || o.bridge) continue; var dx = o.x[i + 1] - o.x[i], dz = o.z[i + 1] - o.z[i], t = Math.max(0, Math.min(1, ((x - o.x[i]) * dx + (z - o.z[i]) * dz) / (dx * dx + dz * dz || 1))), ex = o.x[i] + dx * t - x, ez = o.z[i] + dz * t - z, r = o.sp.hw + m; if (ex * ex + ez * ez < r * r) return true; } return false; }
    /* does this side of a raised piece lie on the lanes of another road at the same height (a ramp that runs onto a deck)? No wall there */
    function atop(w, p, q, op, oq, e0, e1) {
      for (var k = 0; k < 3; k++) { var g = .15 + .35 * k, x = (p.x + op.nx * e0) * (1 - g) + (q.x + oq.nx * e1) * g, z = (p.z + op.nz * e0) * (1 - g) + (q.z + oq.nz * e1) * g, y = p.y * (1 - g) + q.y * g, L = RG[Math.floor(x / CELL) + ',' + Math.floor(z / CELL)]; if (!L) continue;
      for (var i = 0; i < L.length; i += 2) { var o = L[i], j = L[i + 1]; if (o === w || !o.raised) continue; var dx = o.x[j + 1] - o.x[j], dz = o.z[j + 1] - o.z[j], l2 = dx * dx + dz * dz || 1, t = ((x - o.x[j]) * dx + (z - o.z[j]) * dz) / l2; if (t < 0 || t > 1) continue; var ex = o.x[j] + dx * t - x, ez = o.z[j] + dz * t - z, r = o.sp.hw - .4; if (ex * ex + ez * ez > r * r) continue; var s = o.S[j] + t * (o.S[j + 1] - o.S[j]); if (Math.abs(under(o, x, z, s) + prof(o, s) - y) < 1.6) return true; } } return false; }
    var KNOTS = [], BARS = [];
    if (R2 && NEAR) knots();
    function knots() {
      function major(w) { return street(w) && w.sp.cls <= TER && !w.sp.link && !w.rb; }
      var X = {}, par = {}, C = {}, k;
      function find(a) { for (var n = 0; n < 400 && par[a] !== a; n++) a = par[a]; return a; }
      for (k in NODE) { var l = NODE[k]; if (l.length < 4) continue; var ring = false; for (var q = 0; q < l.length; q += 2) if (W[l[q]].rb) ring = true; if (ring) continue;
        var A = armsAt(k).filter(function (a) { return major(a[0]); }); if (A.length < 3 || !A.some(function (a) { return !a[0].sp.ramp; })) continue;
        if (A.some(function (a) { return A.some(function (b) { return a[0] !== b[0] && Math.abs(a[3] * b[4] - a[4] * b[3]) > .42; }); })) { X[k] = A; par[k] = k; } }
      /* the meeting points of one junction: those between the two halves of a divided road, and those whose roads would lie on each other */
      W.forEach(function (w) { if (!street(w) || w.sp.link || w.rb) return; var last = -1; for (var i = 0; i < w.n; i++) { var k = w.keys[i]; if (!X[k]) continue; if (last >= 0) { var ds = w.S[i] - w.S[last], a = across(X[w.keys[last]], w, last), b = across(X[k], w, i), join = false;
        a.forEach(function (p) { b.forEach(function (q) { if (p[0] !== q[0] && ds < p[0].sp.hw + q[0].sp.hw + 8) join = true; if (ds < 50 && (p[0] !== q[0] || p[1] !== q[1]) && p[0].sp.one && q[0].sp.one && (p[3] * q[3] + p[4] * q[4]) * p[2] * q[2] < -.8) join = true; }); });
        if (join) par[find(k)] = find(w.keys[last]); } last = i; } });
      function across(A, w, i) { var p = atS(w, w.S[i] - 12), q = atS(w, w.S[i] + 12), dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1; return A.filter(function (a) { return a[0] !== w && Math.abs(a[3] * dz - a[4] * dx) / l > .42; }); }
      for (k in X) { var r = find(k); (C[r] = C[r] || []).push(k); }
      for (k in C) knot(C[k], X);
    }
    function knot(keys, X) {
      var O = { x: 0, z: 0 }, ways = {}, arms = [], legs = [], i, j, k, own = {};
      keys.forEach(function (k) { own[k] = 1; var w = W[NODE[k][0]], i = NODE[k][1]; O.x += w.x[i] / keys.length; O.z += w.z[i] / keys.length; });
      if (Math.max(Math.abs(O.x), Math.abs(O.z)) > E + 130) return;
      keys.forEach(function (k) { var l = NODE[k]; for (var q = 0; q < l.length; q += 2) { var w = W[l[q]], i = l[q + 1]; if (!street(w) || w.sp.link || w.rb || (w.ring && isEnd(w, i))) continue; var g = null; for (var h = 0; h < 6; h++) { var id = w.id + ':' + h; if (!ways[id]) { g = ways[id] = { w: w, a: i, b: i }; break; } if (Math.abs(w.S[ways[id].a] - w.S[i]) < 130) { g = ways[id]; break; } } if (!g) continue; g.a = Math.min(g.a, i); g.b = Math.max(g.b, i); } });   // (a way that comes back on the road's other side counts there on its own)
      for (k in ways) { var g = ways[k], w = g.w; if (w.S[g.b] - w.S[g.a] > 130) return; g.lo = -1; g.hi = w.L + 1;
        [[g.a, -1], [g.b, 1]].forEach(function (e) { var i = e[0], sg = e[1], s0 = w.S[i], room = sg > 0 ? w.L - s0 : s0; if (room < 4) return;
          for (var j = i + sg; j >= 0 && j < w.n; j += sg) if (X[w.keys[j]]) { room = Math.min(room, Math.abs(w.S[j] - s0) * .5); break; }
          var p = atS(w, s0 + sg * Math.min(room, 8)), q = atS(w, s0 + sg * Math.min(room, 40)), dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz); if (l < 2) { dx = q.x - w.x[i]; dz = q.z - w.z[i]; l = Math.hypot(dx, dz) || 1; }
          arms.push({ g: g, w: w, i: i, sg: sg, s0: s0, room: room, dx: dx / l, dz: dz / l }); }); }
      /* the two halves of a road are one leg of the junction */
      arms.sort(function (a, b) { return b.room - a.room || a.w.id - b.w.id; });
      arms.forEach(function (a) { var L = null; legs.forEach(function (g) { if (L || g.dx * a.dx + g.dz * a.dz < .9) return; var p = atS(a.w, a.s0 + a.sg * Math.min(15, a.room)), b = g.arms[0], q = atS(b.w, b.s0 + b.sg * Math.min(15, b.room)); if (Math.abs((p.x - q.x) * g.dz - (p.z - q.z) * g.dx) < 40) L = g; });
        if (L) L.arms.push(a); else legs.push({ dx: a.dx, dz: a.dz, arms: [a] }); });
      var big = legs.filter(function (g) { return g.arms.some(function (a) { return a.w.sp.cls <= TER; }); }); if (legs.length < 3 || big.length < 2) return;
      legs.forEach(function (g) { var x = 0, z = 0; g.arms.forEach(function (a) { var m = Math.min(a.room, 40); x += a.dx * m; z += a.dz * m; }); var l = Math.hypot(x, z) || 1; g.dx = x / l; g.dz = z / l; g.px = -g.dz; g.pz = g.dx; g.an = Math.atan2(g.dz, g.dx);
        g.tn = -1e9; g.max = 1e9; g.arms.forEach(function (a) { var t = (a.w.x[a.i] - O.x) * g.dx + (a.w.z[a.i] - O.z) * g.dz; g.tn = Math.max(g.tn, t); g.max = Math.min(g.max, t + a.room - 4.8); }); g.t = g.tn + 8; });
      legs.sort(function (a, b) { return a.an - b.an; });
      /* where an arm crosses the line t metres out along its leg */
      function cross(g, a, t) { var w = a.w, i = a.i, x = w.x[i], z = w.z[i], u = (x - O.x) * g.dx + (z - O.z) * g.dz, s = a.s0; if (u >= t) return { x: x, z: z, s: s };
        for (var j = i + a.sg; j >= 0 && j < w.n; j += a.sg) { var u2 = (w.x[j] - O.x) * g.dx + (w.z[j] - O.z) * g.dz; if (u2 >= t) { var f = (t - u) / (u2 - u || 1); return { x: x + (w.x[j] - x) * f, z: z + (w.z[j] - z) * f, s: s + (w.S[j] - s) * f }; } x = w.x[j]; z = w.z[j]; s = w.S[j]; u = u2; }
        return { x: x, z: z, s: s }; }
      function edges(g, t) { var r = { q0: 1e9, q1: -1e9, s0: 0, s1: 0, at: [] }; g.arms.forEach(function (a) { var p = cross(g, a, t), c = secAt(a.w, p.s), q = (p.x - O.x) * g.px + (p.z - O.z) * g.pz; r.at.push({ a: a, s: p.s, q: q, hw: c.hw, x: p.x, z: p.z }); if (q - c.hw < r.q0) { r.q0 = q - c.hw; r.s0 = c.sw; } if (q + c.hw > r.q1) { r.q1 = q + c.hw; r.s1 = c.sw; } }); return r; }
      var n = legs.length, turn;
      for (var it = 0; it < 3; it++) {
        legs.forEach(function (g) { g.e = edges(g, g.t); g.need = g.tn + 1.5; g.corner = null; });
        for (i = 0; i < n; i++) { var a = legs[i], b = legs[(i + 1) % n]; turn = b.an - a.an; if (turn <= 0) turn += 2 * Math.PI; if (turn > 2.75) continue; var sn = Math.sin(turn); if (sn < .3) { if (turn < 1) return; continue; }   // (two legs that nearly lie on each other: left as it is)
          var x = b.px * b.e.q0 - a.px * a.e.q1, z = b.pz * b.e.q0 - a.pz * a.e.q1, u = (x * b.dz - z * b.dx) / sn, v = (x * a.dz - z * a.dx) / sn, sk = Math.max(sn, .5);
          a.corner = [O.x + a.px * a.e.q1 + a.dx * u, O.z + a.pz * a.e.q1 + a.dz * u]; a.need = Math.max(a.need, u + Math.max(b.e.s0, 1.5) / sk + .3); b.need = Math.max(b.need, v + Math.max(a.e.s1, 1.5) / sk + .3); }
        legs.forEach(function (g) { g.tight = g.need > g.max; g.t = Math.max(g.tn + .2, Math.min(g.need, g.max, g.tn + 45)); });
      }
      /* raised (a junction on a deck or a ramp): no shape is laid, only the paint */
      var soft = false, sig = 0; legs.forEach(function (g) { g.b = edges(g, g.t + 4.3); g.e = edges(g, g.t); g.b.at.concat(g.e.at).forEach(function (p) { if (Math.abs(prof(p.a.w, p.s)) > .2) soft = true; }); });
      legs.forEach(function (g) { g.big = g.arms.some(function (a) { return a.w.sp.cls <= TER; }); g.inn = g.arms.some(function (a) { return !a.w.sp.one || a.sg < 0; }); if (g.big && (g.inn || g.arms.some(function (a) { return !a.w.sp.ramp; }))) sig++; });
      var K = { x: O.x, z: O.z, legs: legs, soft: soft, sig: sig >= 3, id: BARS.n = (BARS.n || 0) + 1 }, half = legs.filter(function (g) { if (g.arms.length !== 1 || !g.arms[0].w.sp.one || g.arms[0].w.sp.ramp) return false; var a = g.arms[0], p = g.b.at[0], q = atS(a.w, p.s); return partner(a.w, p.x, p.z, q.tx, q.tz, 45); }).length;
      if (!K.sig || half > 1 || (soft && legs.filter(function (g) { return g.tight; }).length * 2 >= legs.length)) return;   // a ramp that slips in, or a street that meets one half of a divided road only (its median goes on): no crossing junction
      var mine = Math.max(Math.abs(O.x), Math.abs(O.z)) < E + .5;
      legs.forEach(function (g) { g.b.at.forEach(function (p) { var a = p.a, w = a.w, cutS = p.s; if (a.sg > 0) a.g.hi = cutS; else a.g.lo = cutS;
        if (mine && K.sig && !g.tight && w.sp.cls <= TER) { var q = cross(g, a, g.t + 4.2); BARS.push(K.id, q.x, q.z, g.dx, g.dz); } }); });
      /* a turn lane that comes in between the halves has its bar on the same line */
      if (K.sig) legs.forEach(function (g) { g.turn = []; if (g.tight) return; var t = g.t + 4.2, ax = O.x + g.dx * t + g.px * g.b.q0, az = O.z + g.dz * t + g.pz * g.b.q0, bx = O.x + g.dx * t + g.px * g.b.q1, bz = O.z + g.dz * t + g.pz * g.b.q1, seen = {};
        cellsOf(ax, az, bx, bz, function (c) { var L = RG[c]; if (!L) return; for (var q = 0; q < L.length; q += 2) { var o = L[q], j = L[q + 1]; if (!o.sp.link || !o.sp.one || seen[o.id] || !segX(ax, az, bx, bz, o.x[j], o.z[j], o.x[j + 1], o.z[j + 1])) continue;
          var ux = o.x[j + 1] - o.x[j], uz = o.z[j + 1] - o.z[j], l = Math.hypot(ux, uz) || 1, cs = (ux * g.dx + uz * g.dz) / l; if (cs > -.85) continue; seen[o.id] = 1; var ta = (o.x[j] - O.x) * g.dx + (o.z[j] - O.z) * g.dz, f = (t - ta) / (cs * l), x = o.x[j] + ux * f, z = o.z[j] + uz * f; g.turn.push({ q: (x - O.x) * g.px + (z - O.z) * g.pz, hw: o.sp.hw }); if (mine) BARS.push(K.id, x, z, g.dx, g.dz); } }); });
      for (k in ways) { var h = ways[k], v = h.w; if (!v.jA) { v.jA = new Float32Array(v.n); v.jB = new Float32Array(v.n); }
        v.jr[h.a] = v.jr[h.b] = .1; v.jB[h.a] = h.lo < 0 ? .1 : Math.max(.1, v.S[h.a] - h.lo); v.jA[h.b] = h.hi > v.L ? .1 : Math.max(.1, h.hi - v.S[h.b]); if (h.a !== h.b) { v.jA[h.a] = v.jB[h.b] = 200; }
        near(v); if (!soft) { var dl = null, dh = null; arms.forEach(function (a) { if (a.g !== h) return; legs.forEach(function (g) { if (g.arms.indexOf(a) >= 0) { if (a.sg > 0) dh = [g.dx, g.dz]; else dl = [-g.dx, -g.dz]; } }); }); (v.gaps = v.gaps || []).push([h.lo < 0 ? h.lo : h.lo + .3, h.hi > v.L ? h.hi : h.hi - .3, dl, dh]); } }
      if (Math.max(Math.abs(O.x), Math.abs(O.z)) < E + 90) KNOTS.push(K);
    }
    function near(w) { var last = -1; for (var a = 0; a < w.n; a++) { if (w.jr[a] > 0) last = a; w.pj[a] = last; } last = -1; for (var b = w.n - 1; b >= 0; b--) { if (w.jr[b] > 0) last = b; w.nj[b] = last; } }

    /* ---------- 4. dense points along each way, clipped to a square and kept out of the Guide's box ---------- */
    function pt(w, x, z, s, seg) { return { x: x, z: z, s: s, seg: seg, y: under(w, x, z, s) + prof(w, s) }; }
    function lerpPt(w, a, b, t) { return pt(w, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, a.s + (b.s - a.s) * t, a.seg); }
    /* the parts of a-b inside B and outside the Guide's box: [[t0, t1, startKind, endKind]], kinds 'sq' (square edge), 'gd' (box edge) */
    function parts(a, b, B, GX) {   // GX: another box to keep out of instead of the Guide's (trafficWays)
      var t = lb(a.x, a.z, b.x, b.z, B); if (!t) return [];
      var k0 = t[0] > 0 ? 'sq' : '', k1 = t[1] < 1 ? 'sq' : '';
      GX = GX || GR; if (!GX) return [[t[0], t[1], k0, k1]];
      var g = lb(a.x, a.z, b.x, b.z, GX); if (!g || g[1] <= t[0] || g[0] >= t[1]) return [[t[0], t[1], k0, k1]];
      var out = [];
      if (g[0] > t[0]) out.push([t[0], g[0], k0, 'gd']);
      if (g[1] < t[1]) out.push([g[1], t[1], 'gd', k1]);
      return out;
    }
    /* Catmull-Rom between points i and i+1 (centripetal-ish: tangents scaled by the segment), only where both turns are gentle */
    function splineOK(w, i) {
      if (w.aero || w.n < 3) return false;
      function turn(j) { if (j <= 0 || j >= w.n - 1) return 0; var ax = w.x[j] - w.x[j - 1], az = w.z[j] - w.z[j - 1], bx = w.x[j + 1] - w.x[j], bz = w.z[j + 1] - w.z[j]; var c = (ax * bx + az * bz) / ((Math.hypot(ax, az) * Math.hypot(bx, bz)) || 1); return Math.acos(Math.max(-1, Math.min(1, c))); }
      return turn(i) < 0.7 && turn(i + 1) < 0.7 && !(w.jr[i] > 0 && turn(i) > 0.25) && !(w.jr[i + 1] > 0 && turn(i + 1) > 0.25);
    }
    function cr(w, i, t) {
      var i0 = Math.max(0, i - 1), i3 = Math.min(w.n - 1, i + 2), L = w.S[i + 1] - w.S[i];
      var tx1 = (w.x[i + 1] - w.x[i0]) / ((w.S[i + 1] - w.S[i0]) || 1) * L, tz1 = (w.z[i + 1] - w.z[i0]) / ((w.S[i + 1] - w.S[i0]) || 1) * L;
      var tx2 = (w.x[i3] - w.x[i]) / ((w.S[i3] - w.S[i]) || 1) * L, tz2 = (w.z[i3] - w.z[i]) / ((w.S[i3] - w.S[i]) || 1) * L;
      var t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = -2 * t3 + 3 * t2, h4 = t3 - t2;
      return [h1 * w.x[i] + h2 * tx1 + h3 * w.x[i + 1] + h4 * tx2, h1 * w.z[i] + h2 * tz1 + h3 * w.z[i + 1] + h4 * tz2];
    }
    function pieces(w, B, GX) {
      var out = [], cur = null, prev = null, step = NEAR || w.sp.cls < MIN ? STEP : STEP * 2;
      for (var i = 0; i + 1 < w.n; i++) {
        var ax = w.x[i], az = w.z[i], bx = w.x[i + 1], bz = w.z[i + 1], L = w.S[i + 1] - w.S[i], m = Math.max(1, Math.ceil(L / step));
        var CR = splineOK(w, i), XY = function (t) { return CR ? cr(w, i, t) : [ax + (bx - ax) * t, az + (bz - az) * t]; };
        if (NEAR) for (var rf = 0; rf < 3 && m < L / 4; rf++) {   // the ground under the road must not bow away from the chords by more than a few cm
          var dev = 0; for (var k2 = 0; k2 < m; k2++) { var q0 = XY(k2 / m), q1 = XY((k2 + 1) / m), qm = XY((k2 + 0.5) / m); dev = Math.max(dev, Math.abs(gnd(qm[0], qm[1]) - (gnd(q0[0], q0[1]) + gnd(q1[0], q1[1])) / 2)); }
          if (dev < 0.05) break; m = Math.min(Math.ceil(L / 4), m * 2);
        }
        for (var s = 0; s < m; s++) {
          var qa = XY(s / m), qb = XY((s + 1) / m);
          var a = (s === 0 && prev) ? prev : pt(w, qa[0], qa[1], w.S[i] + L * s / m, i);
          var b = pt(w, qb[0], qb[1], w.S[i] + L * (s + 1) / m, i);
          a.seg = i; prev = b;
          var P = parts(a, b, B, GX);
          if (!P.length) { if (cur) { out.push(cur); cur = null; } continue; }
          for (var q = 0; q < P.length; q++) {
            var iv = P[q];
            if (!cur || iv[0] > 1e-9) {
              if (cur) out.push(cur);
              cur = [iv[0] > 0 ? lerpPt(w, a, b, iv[0]) : a];
              cur.startT = iv[0] > 0 ? iv[2] : (i === 0 && s === 0 ? (w.cut[0] ? 'cut' : 'real') : 'sq');
            }
            cur.push(iv[1] < 1 ? lerpPt(w, a, b, iv[1]) : b);
            if (iv[1] < 1) { cur.endT = iv[3]; out.push(cur); cur = null; }
            else if (i === w.n - 2 && s === m - 1) cur.endT = w.cut[1] ? 'cut' : 'real';
          }
        }
      }
      if (cur) { cur.endT = cur.endT || (w.cut[1] ? 'cut' : 'real'); out.push(cur); }
      return out;
    }
    /* anchoring: the phase of a periodic pattern at a piece's square and box edges, so neighbouring tiles agree */
    function phaseAt(w, pc, e, P) {
      var t = e ? pc.endT : pc.startT;
      if (t === 'sq') return 0;
      if (t === 'gd' && P === PP && w.adopt) { var s = e ? pc[pc.length - 1].s : pc[0].s, best = null, bd = 1e9; w.adopt.forEach(function (a) { var d = Math.abs(a.s - s); if (d < bd) { bd = d; best = a; } }); if (best && bd < 3) return best.ph; }
      if (t === 'gd') return 0;
      return null;
    }
    function anchor(w, pc, P) {   // u(s) = U0 + (s - s0) * K
      var s0 = pc[0].s, s1 = pc[pc.length - 1].s, L = s1 - s0, fa = phaseAt(w, pc, 0, P), fb = phaseAt(w, pc, 1, P);
      if (fa !== null && fb !== null && L > P) { var d = pmod(fb - (fa + L) + P / 2, P) - P / 2; return { s0: s0, U0: fa, K: (L + d) / L }; }
      if (fa !== null) return { s0: s0, U0: fa, K: 1 };
      if (fb !== null) return { s0: s0, U0: fb - L, K: 1 };
      return { s0: s0, U0: s0, K: 1 };
    }
    function jvals(w, seg, s) {   // metres past the junction behind (less its clearance) and before the one ahead
      var J = w.pj[seg], K = w.nj[Math.min(seg + 1, w.n - 1)];
      if (w.jA) return [J >= 0 ? s - w.S[J] - (w.jA[J] || w.jr[J]) : 1e4, K >= 0 ? w.S[K] - (w.jB[K] || w.jr[K]) - s : 1e4, 0, 0];
      return [J >= 0 ? s - w.S[J] - w.jr[J] : 1e4, K >= 0 ? w.S[K] - w.jr[K] - s : 1e4, J >= 0 ? w.jc[J] : 0, K >= 0 ? w.jc[K] : 0];
    }

    /* ---------- 5. ribbons, walls, piers, caps ---------- */
    function ribbon(w, pc, b0) {
      var n = pc.length, cls = w.sp.cls, offs = [], secs = [], an = cls === LOT || w.aero ? { s0: pc[0].s, U0: pc[0].s, K: 1 } : anchor(w, pc, PP);
      for (var i = 0; i < n; i++) {
        var a = pc[Math.max(i - 1, 0)], b = pc[i], c = pc[Math.min(i + 1, n - 1)];
        var d1x = b.x - a.x, d1z = b.z - a.z, d2x = c.x - b.x, d2z = c.z - b.z, l1 = Math.hypot(d1x, d1z) || 1, l2 = Math.hypot(d2x, d2z) || 1;
        if (i === 0) { d1x = d2x; d1z = d2z; l1 = l2; } if (i === n - 1) { d2x = d1x; d2z = d1z; l2 = l1; }
        if (w.seam && ((i === 0 && pc.startT === 'real') || (i === n - 1 && pc.endT === 'real'))) {   // where a loop closes on itself its two ends share one mitre
          var one = pc.startT === 'real' && pc.endT === 'real';
          if (i === 0) { var bk = one ? pc[n - 2] : { x: w.x[w.n - 2], z: w.z[w.n - 2] }; d1x = b.x - bk.x; d1z = b.z - bk.z; l1 = Math.hypot(d1x, d1z) || 1; }
          else { var fw = one ? pc[1] : { x: w.x[1], z: w.z[1] }; d2x = fw.x - b.x; d2z = fw.z - b.z; l2 = Math.hypot(d2x, d2z) || 1; }
        }
        d1x /= l1; d1z /= l1; d2x /= l2; d2z /= l2;
        var tx = d1x + d2x, tz = d1z + d2z, tl = Math.hypot(tx, tz); if (tl < 1e-4) { tx = d2x; tz = d2z; tl = 1; } tx /= tl; tz /= tl;
        var nx = tz, nz = -tx, mi = 1 / Math.max(0.35, nx * d2z - nz * d2x); mi = Math.min(mi, 2.5);   // left normal
        offs.push({ nx: nx, nz: nz, mi: mi, tx: tx, tz: tz }); secs.push(secAt(w, b.s));
      }
      var flagsBase = (w.sp.one ? FL_ONE : 0) | (w.bridge && w.H > 0 ? FL_BRG : 0) | (w.sp.ramp ? FL_RAMP : 0) | (w.blvd ? FL_BLVD : 0) | (w.sp.dirt ? FL_DIRT : 0) | ((w.p.oneway == 1 || w.p.oneway === true) ? FL_TONE : 0);
      function U(s) { return an.U0 + (s - an.s0) * an.K; }
      var anT = cls === LOT || w.aero ? an : anchor(w, pc, PT); function UT(s) { return anT.U0 + (s - anT.s0) * anT.K; }
      for (var j = 0; j + 1 < n; j++) {
        var p = pc[j], q = pc[j + 1], op = offs[j], oq = offs[j + 1], sp = secs[j], sq = secs[j + 1];
        var lanes = cls === LOT ? b0 : sp.lanes;
        var jp = jvals(w, p.seg, p.s), jq = jvals(w, p.seg, q.s);
        if (w.aero) { jp = [p.s, w.L - p.s, 0, 0]; jq = [q.s, w.L - q.s, 0, 0]; if (!w.endFree[0] || w.cut[0]) { jp[0] = jq[0] = 1e4; } if (!w.endFree[1] || w.cut[1]) { jp[1] = jq[1] = 1e4; } }
        var fl = flagsBase | (jp[2] ? FL_CWA : 0) | (jp[3] ? FL_CWB : 0);
        var hp = p.y - gnd(p.x, p.z), hq = q.y - gnd(q.x, q.z), raisedQ = NEAR && w.raised && (hp > 0.3 || hq > 0.3), T = raisedQ ? GS : G;
        var gc = sp.link ? sp.dgc : sp.gc;
        if ((cls === LOT || cls === SRV) && env.inMask((p.x + q.x) / 2, (p.z + q.z) / 2)) continue;
        if (w.masked) continue;
        var ex1 = p.x + op.nx * sp.wl * op.mi, ez1 = p.z + op.nz * sp.wl * op.mi, ex2 = p.x - op.nx * sp.wr * op.mi, ez2 = p.z - op.nz * sp.wr * op.mi;
        var fx1 = q.x + oq.nx * sq.wl * oq.mi, fz1 = q.z + oq.nz * sq.wl * oq.mi, fx2 = q.x - oq.nx * sq.wr * oq.mi, fz2 = q.z - oq.nz * sq.wr * oq.mi;
        var flat = !raisedQ && !(w.raised && (hp > 0.05 || hq > 0.05));
        var yl1 = flat ? gnd(ex1, ez1) : p.y, yr1 = flat ? gnd(ex2, ez2) : p.y, yl2 = flat ? gnd(fx1, fz1) : q.y, yr2 = flat ? gnd(fx2, fz2) : q.y;
        var lp = T.v(ex1, yl1, ez1, 0, 1, 0, U(p.s), sp.wl, sp.hw, cls, lanes, fl, jp[0], jp[1], gc, sp.sw, UT(p.s));
        var cp = T.v(p.x, p.y, p.z, 0, 1, 0, U(p.s), 0, sp.hw, cls, lanes, fl, jp[0], jp[1], gc, sp.sw, UT(p.s));
        var rp = T.v(ex2, yr1, ez2, 0, 1, 0, U(p.s), -sp.wr, sp.hw, cls, lanes, fl, jp[0], jp[1], gc, sp.sw, UT(p.s));
        var lq = T.v(fx1, yl2, fz1, 0, 1, 0, U(q.s), sq.wl, sq.hw, cls, lanes, fl, jq[0], jq[1], gc, sq.sw, UT(q.s));
        var cq = T.v(q.x, q.y, q.z, 0, 1, 0, U(q.s), 0, sq.hw, cls, lanes, fl, jq[0], jq[1], gc, sq.sw, UT(q.s));
        var rq = T.v(fx2, yr2, fz2, 0, 1, 0, U(q.s), -sq.wr, sq.hw, cls, lanes, fl, jq[0], jq[1], gc, sq.sw, UT(q.s));
        T.quad(lp, lq, cp, cq); T.quad(cp, cq, rp, rq);
        if (raisedQ) {
          sides(w, p, q, op, oq, sp, sq, hp, hq);
        }
      }
      // round ends where a road really ends; a turning circle at a residential dead end
      [0, 1].forEach(function (e) {
        if (!NEAR || (cls > SRV && cls !== RACE)) return;
        if ((e === 0 ? pc.startT : pc.endT) !== 'real' || w.seam) return;
        var pn = e === 0 ? pc[1] : pc[n - 2]; if (w.masked || ((cls === LOT || cls === SRV) && env.inMask((pc[e ? n - 1 : 0].x + pn.x) / 2, (pc[e ? n - 1 : 0].z + pn.z) / 2))) return;   // no round end where the road's own last piece is hidden by a mask (the same test as above)
        var p = e === 0 ? pc[0] : pc[n - 1], o = e === 0 ? offs[0] : offs[n - 1], sp = secs[e === 0 ? 0 : n - 1], bulb = cls === MIN && w.endFree[e] && !w.bridge;
        var rad = bulb ? 12 : Math.max(sp.wl, sp.wr), sg = bulb ? 18 : 8, dir = e === 0 ? -1 : 1, jj = jvals(w, p.seg, p.s);
        var fl = flagsBase | (bulb ? FL_BULB : 0), hw = bulb ? 10.2 : sp.hw, T2 = p.y - gnd(p.x, p.z) > 0.3 ? GS : G;
        var cI = T2.v(p.x, p.y, p.z, 0, 1, 0, U(p.s), 0, hw, cls, sp.lanes, fl, jj[0], jj[1], sp.gc, bulb ? 1.8 : sp.sw, UT(p.s));
        var a0 = bulb ? 0 : -Math.PI / 2, a1 = bulb ? Math.PI * 2 : Math.PI / 2, prevI = -1;
        for (var k = 0; k <= sg; k++) {
          var ang = a0 + (a1 - a0) * k / sg, ca = Math.cos(ang), sa = Math.sin(ang);
          var ox = (o.tx * dir * ca + o.nx * sa) * rad, oz = (o.tz * dir * ca + o.nz * sa) * rad;
          var vI = T2.v(p.x + ox, p.y, p.z + oz, 0, 1, 0, U(p.s), bulb ? rad : sa * rad, hw, cls, sp.lanes, fl, jj[0], jj[1], sp.gc, bulb ? 1.8 : sp.sw, UT(p.s));
          if (prevI >= 0) T2.t(cI, prevI, vI); prevI = vI;
        }
      });
    }
    function sides(w, p, q, op, oq, sp, sq, hp, hq) {
          // walls under raised roads (a deck edge on bridges, an embankment wall on the approaches) and a parapet on top
          for (var sd = -1; sd <= 1; sd += 2) {
            if (R2 && NEAR && atop(w, p, q, op, oq, sd * (sd > 0 ? sp.wl : sp.wr), sd * (sd > 0 ? sq.wl : sq.wr))) continue;
            var ext = sd > 0 ? sp.wl : sp.wr, exq = sd > 0 ? sq.wl : sq.wr, xp = p.x + sd * op.nx * ext * op.mi, zp = p.z + sd * op.nz * ext * op.mi, xq = q.x + sd * oq.nx * exq * oq.mi, zq = q.z + sd * oq.nz * exq * oq.mi;
            var gp = gnd(xp, zp), gq = gnd(xq, zq), deck = w.bridge && w.H > 0;
            var bp = deck ? Math.max(gp - 0.3, p.y - 1.8) : gp - 0.3, bq = deck ? Math.max(gq - 0.3, q.y - 1.8) : gq - 0.3;
            var parH = (hp > 2.5 || hq > 2.5) ? 0.95 : 0.2;
            var nx2 = sd * (op.nx + oq.nx) * 0.5, nz2 = sd * (op.nz + oq.nz) * 0.5;
            var a0 = GS.v(xp, bp, zp, nx2, 0, nz2, p.s, sd * ext, sp.hw, WALL, 0, 0, 1e4, 1e4), a1 = GS.v(xq, bq, zq, nx2, 0, nz2, q.s, sd * ext, sp.hw, WALL, 0, 0, 1e4, 1e4);
            var a2 = GS.v(xp, p.y + parH, zp, nx2, 0, nz2, p.s, sd * ext, sp.hw, WALL, 1, 0, 1e4, 1e4), a3 = GS.v(xq, q.y + parH, zq, nx2, 0, nz2, q.s, sd * ext, sp.hw, WALL, 1, 0, 1e4, 1e4);
            GS.quad(a0, a1, a2, a3);
            if (parH > 0.5) {   // the parapet's inner face and its top
              var ix = -nx2 * 0.35, iz = -nz2 * 0.35;
              var c0 = GS.v(xp + ix, p.y, zp + iz, -nx2, 0, -nz2, p.s, 0, 0, WALL, 1, 0, 1e4, 1e4), c1 = GS.v(xq + ix, q.y, zq + iz, -nx2, 0, -nz2, q.s, 0, 0, WALL, 1, 0, 1e4, 1e4);
              var c2 = GS.v(xp + ix, p.y + parH, zp + iz, -nx2, 0, -nz2, p.s, 0, 0, WALL, 1, 0, 1e4, 1e4), c3 = GS.v(xq + ix, q.y + parH, zq + iz, -nx2, 0, -nz2, q.s, 0, 0, WALL, 1, 0, 1e4, 1e4);
              GS.quad(c0, c1, c2, c3);
              var e0 = GS.v(xp + ix, p.y + parH, zp + iz, 0, 1, 0, p.s, 0, 0, WALL, 1, 0, 1e4, 1e4), e1 = GS.v(xq + ix, q.y + parH, zq + iz, 0, 1, 0, q.s, 0, 0, WALL, 1, 0, 1e4, 1e4);
              var e2 = GS.v(xp, p.y + parH, zp, 0, 1, 0, p.s, 0, 0, WALL, 1, 0, 1e4, 1e4), e3 = GS.v(xq, q.y + parH, zq, 0, 1, 0, q.s, 0, 0, WALL, 1, 0, 1e4, 1e4);
              GS.quad(e0, e1, e2, e3);
            }
            if (deck && (hp > 2.5 || hq > 2.5)) {   // the deck's underside, seen from the road below
              var dp0 = GS.v(xp, p.y - 1.8, zp, 0, -1, 0, p.s, 0, 0, WALL, 3, 0, 1e4, 1e4), dq0 = GS.v(xq, q.y - 1.8, zq, 0, -1, 0, q.s, 0, 0, WALL, 3, 0, 1e4, 1e4);
              var dp1 = GS.v(p.x, p.y - 1.8, p.z, 0, -1, 0, p.s, 0, 0, WALL, 3, 0, 1e4, 1e4), dq1 = GS.v(q.x, q.y - 1.8, q.z, 0, -1, 0, q.s, 0, 0, WALL, 3, 0, 1e4, 1e4);
              GS.quad(dp0, dq0, dp1, dq1);
            }
          }
          // piers: at whole multiples of 34 m along the deck, one column or two on wide decks
          if (w.bridge && w.H > 0) {
            var k0 = Math.ceil(p.s / 34), k1 = Math.floor((q.s - 1e-3) / 34);
            for (var kp = k0; kp <= k1; kp++) {
              var t = (kp * 34 - p.s) / ((q.s - p.s) || 1), x = p.x + (q.x - p.x) * t, z = p.z + (q.z - p.z) * t, y = p.y + (q.y - p.y) * t;
              var g = gnd(x, z); if (y - g < 3 || (w.span && y - g > 40)) continue;   // (no made-up piers down into the gorge)
              var cols = sp.hw > 6 ? [-sp.hw * 0.45, sp.hw * 0.45] : [0];
              for (var ci = 0; ci < cols.length; ci++) column(x + op.nx * cols[ci], z + op.nz * cols[ci], g - 0.5, y - 1.7, op.tx, op.tz, sp.hw > 6 ? 1.5 : 1.3);
            }
          }
    }
    function column(x, z, y0, y1, tx, tz, wd) {
      var h = wd / 2, c = [[tx, tz], [-tz, tx], [-tx, -tz], [tz, -tx]];
      for (var k = 0; k < 4; k++) {
        var n0 = c[k], n1 = c[(k + 1) % 4];
        var x0 = x + (n0[0] + n1[0]) * h, z0 = z + (n0[1] + n1[1]) * h, x1 = x + (n1[0] + c[(k + 2) % 4][0]) * h, z1 = z + (n1[1] + c[(k + 2) % 4][1]) * h;
        var a = GS.v(x0, y0, z0, n1[0], 0, n1[1], 0, 0, 0, WALL, 2, 0, 1e4, 1e4), b = GS.v(x1, y0, z1, n1[0], 0, n1[1], 0, 0, 0, WALL, 2, 0, 1e4, 1e4);
        var cc = GS.v(x0, y1, z0, n1[0], 0, n1[1], 0, 0, 0, WALL, 2, 0, 1e4, 1e4), d = GS.v(x1, y1, z1, n1[0], 0, n1[1], 0, 0, 0, WALL, 2, 0, 1e4, 1e4);
        GS.quad(a, b, cc, d);
      }
    }

    /* ---------- 5b. roads2: a road in two layers. und: what lies beside it (sidewalks, median), at one low height under every road; else its asphalt.
       Lifts in metres (the shader also draws asphalt a little towards the eye): sidewalks .075, turn lanes .088, freeway ramps .102, roads by class, a ring .131,
       the junctions' shape .134, paint .16 ---------- */
    var LIFT2 = [.13, .125, .12, .115, .11, .1, .09], UNDL = .075;
    function ribbon2(w, pc, b0, und) {
      var cls = w.sp.cls; if (w.aero || w.masked || cls > SRV || (und && !(w.sp.sw > 0 || w.blvd || w.rb))) return;
      var n = pc.length, an = anchor(w, pc, PP), anT = anchor(w, pc, PT), Q = [], runs = [], i;
      function U(s) { return an.U0 + (s - an.s0) * an.K; } function UT(s) { return anT.U0 + (s - anT.s0) * anT.K; }
      for (i = 0; i < n; i++) {
        var a = pc[Math.max(i - 1, 0)], b = pc[i], c = pc[Math.min(i + 1, n - 1)], d1x = b.x - a.x, d1z = b.z - a.z, d2x = c.x - b.x, d2z = c.z - b.z, l1 = Math.hypot(d1x, d1z) || 1, l2 = Math.hypot(d2x, d2z) || 1; d1x /= l1; d1z /= l1; d2x /= l2; d2z /= l2;
        if (i === 0) { d1x = d2x; d1z = d2z; } if (i === n - 1) { d2x = d1x; d2z = d1z; }
        if (i === 0 && pc.startT === 'real') { if (w.seam || w.rb) { var bk = pc.endT === 'real' ? pc[n - 2] : { x: w.x[w.n - 2], z: w.z[w.n - 2] }; d1x = b.x - bk.x; d1z = b.z - bk.z; l1 = Math.hypot(d1x, d1z) || 1; d1x /= l1; d1z /= l1; } else if (w.mit[0]) { d1x = -w.mit[0][0]; d1z = -w.mit[0][1]; } }
        if (i === n - 1 && pc.endT === 'real') { if (w.seam || w.rb) { var fw = pc.startT === 'real' ? pc[1] : { x: w.x[1], z: w.z[1] }; d2x = fw.x - b.x; d2z = fw.z - b.z; l2 = Math.hypot(d2x, d2z) || 1; d2x /= l2; d2z /= l2; } else if (w.mit[1]) { d2x = w.mit[1][0]; d2z = w.mit[1][1]; } }
        var tx = d1x + d2x, tz = d1z + d2z, tl = Math.hypot(tx, tz); if (tl < 1e-4) { tx = d2x; tz = d2z; tl = 1; } tx /= tl; tz /= tl;
        Q.push({ x: b.x, y: b.y, z: b.z, s: b.s, seg: b.seg, nx: tz, nz: -tx, tx: tx, tz: tz, mi: Math.min(2.5, 1 / Math.max(.35, tz * d2z + tx * d2x)) });
      }
      [0, 1].forEach(function (e) { var h = w.side && w.side[e], q = Q[e ? n - 1 : 0]; if (!h || (e ? pc.endT : pc.startT) !== 'real') return; q.tx = h[0]; q.tz = h[1]; q.nx = h[1]; q.nz = -h[0]; q.mi = 1; q.x -= q.nx * h[2]; q.z -= q.nz * h[2]; q.half = true; });
      /* the parts of this piece that are drawn: not what a junction's shape covers, nor the last metres before a turning circle */
      var bulb = [0, 1].map(function (e) { return cls === MIN && w.endFree[e] && !w.bridge && !w.seam && !w.sp.dirt && (e ? pc.endT : pc.startT) === 'real' && w.L > 16; }), gaps = (w.gaps || []).concat(und && w.ugaps || []);
      if (bulb[0]) gaps.push([-1, 8.6, null, null]); if (bulb[1]) gaps.push([w.L - 8.6, w.L + 1, null, null]);
      runs.push(Q); gaps.forEach(function (g) { var R = []; runs.forEach(function (r) { [cutRun(w, r, -1, g[0], g[2]), cutRun(w, r, 1, g[1], g[3])].forEach(function (p) { if (p.length > 1) R.push(p); }); }); runs = R; });
      var fb = (w.sp.one ? FL_ONE : 0) | (w.bridge && w.H > 0 ? FL_BRG : 0) | (w.sp.ramp ? FL_RAMP : 0) | (w.blvd ? FL_BLVD : 0) | (w.sp.dirt ? FL_DIRT : 0) | ((w.p.oneway == 1 || w.p.oneway === true) ? FL_TONE : 0) | (und ? FL_UND : 0);
      var lift = und ? UNDL : w.rb ? .131 : w.sp.link ? .088 : w.sp.ramp ? .102 : LIFT2[cls];
      runs.forEach(function (r) {
        r.forEach(function (q) { var sp = q.sp = secAt(w, q.s); q.h = q.y - gnd(q.x, q.z); q.L = q.al = sp.hw; q.R = sp.wr; q.md = 0; q.wl = sp.wl;
          if (w.rb) { q.wl = sp.hw + 1; q.md = 1; } else if (sp.one && !sp.ramp && !sp.link && cls > MOT) { var o = partner(w, q.x, q.z, q.tx, q.tz, 60);
            if (q.half) { q.wl = sp.hw + 2; q.md = 1; } else if (o) { var gap = o.D - sp.hw - o.hw; q.wl = gap > 26 || q.h > .3 ? sp.hw + 1 : w.blvd ? Math.min(sp.wl, sp.hw + Math.max(0, gap / 2)) : sp.hw + Math.max(0, gap < 10 ? gap - .45 : gap / 2 + 2); q.md = 1; if (gap < 0) q.al = Math.max(sp.hw * .6, sp.hw + gap / 2); } } });
        for (var j = 0; j + 1 < r.length; j++) {
          var p = r[j], q = r[j + 1]; if (cls === SRV && env.inMask((p.x + q.x) / 2, (p.z + q.z) / 2)) continue;
          var raisedQ = w.raised && (p.h > .3 || q.h > .3), T = raisedQ ? GS : G, flat = !raisedQ && !(w.raised && (p.h > .05 || q.h > .05)), sg = Math.min(p.seg, q.seg), jp = jvals(w, sg, p.s), jq = jvals(w, sg, q.s), sp = p.sp, sq = q.sp;
          var pl = und ? p.wl : p.al, pr = und ? p.R : sp.hw, ql = und ? q.wl : q.al, qr = und ? q.R : sq.hw, fl = fb | (p.md && q.md && !w.blvd ? FL_MED : 0), gc = sp.dgc === undefined ? sp.gc : sp.dgc;
          var A = edge(p, pl, pr), B = edge(q, ql, qr), mid = !flat ? 0 : Math.max(Math.abs(A.c - A.m), Math.abs(B.c - B.m)) > (und ? .035 : .02);
          function edge(p, l, r) { var x0 = p.x + p.nx * l * p.mi, z0 = p.z + p.nz * l * p.mi, x1 = p.x - p.nx * r * p.mi, z1 = p.z - p.nz * r * p.mi, y0 = flat ? gnd(x0, z0) : p.y, y1 = flat ? gnd(x1, z1) : p.y; return { x0: x0, z0: z0, y0: y0, x1: x1, z1: z1, y1: y1, c: p.y, m: y1 + (y0 - y1) * r / ((l + r) || 1) }; }
          function V(p, x, y, z, v, s, jj) { return T.v(x, y, z, 0, 1, 0, U(p.s), v, s.hw, cls, s.lanes, fl, jj[0], jj[1], gc, s.sw, UT(p.s), lift); }
          var a0 = V(p, A.x0, A.y0, A.z0, pl, sp, jp), a1 = V(p, A.x1, A.y1, A.z1, -pr, sp, jp), b0i = V(q, B.x0, B.y0, B.z0, ql, sq, jq), b1 = V(q, B.x1, B.y1, B.z1, -qr, sq, jq);
          if (mid) { var am = V(p, p.x, p.y, p.z, 0, sp, jp), bm = V(q, q.x, q.y, q.z, 0, sq, jq); T.quad(a0, b0i, am, bm); T.quad(am, bm, a1, b1); } else T.quad(a0, b0i, a1, b1);
          if (raisedQ && !und) { var s1 = Object.assign({}, sp, { wl: p.wl }), s2 = Object.assign({}, sq, { wl: q.wl }); sides(w, p, q, p, q, s1, s2, p.h, q.h); }
        }
      });
      if (und) return;
      /* a round end where a road really ends (or at a bare corner of ends), a turning circle at a residential dead end */
      [0, 1].forEach(function (e) {
        if ((e ? pc.endT : pc.startT) !== 'real' || w.seam || w.rb || w.sp.link) return; var free = w.endFree[e]; if (!free && !w.cap[e]) return;
        var p = Q[e ? n - 1 : 0], pn = pc[e ? n - 2 : 1]; if (cls === SRV && env.inMask((p.x + pn.x) / 2, (p.z + pn.z) / 2)) return; if (Math.abs(p.y - gnd(p.x, p.z)) > .3) return;
        var sp = secAt(w, p.s), bl = bulb[e], rad = bl ? 12 : sp.hw, sg = bl ? 16 : 6, hw = bl ? 10.2 : sp.hw, dir = e ? 1 : -1, fl = fb | (bl ? FL_BULB : FL_PLAIN), lf = bl ? .085 : lift, jx = bl ? 1e4 : -1, prev = -1, k;
        var cI = G.v(p.x, p.y, p.z, 0, 1, 0, U(p.s), 0, hw, cls, sp.lanes, fl, jx, jx, sp.gc, bl ? 1.8 : 0, UT(p.s), lf);
        for (k = 0; k <= sg; k++) { var g = bl ? Math.PI * 2 * k / sg : -Math.PI / 2 + Math.PI * k / sg, ca = Math.cos(g), sa = Math.sin(g), x = p.x + (p.tx * dir * ca + p.nx * sa) * rad, z = p.z + (p.tz * dir * ca + p.nz * sa) * rad, vI = G.v(x, bl ? gnd(x, z) : p.y, z, 0, 1, 0, U(p.s), bl ? rad : 0, hw, cls, sp.lanes, fl, jx, jx, sp.gc, bl ? 1.8 : 0, UT(p.s), lf); if (prev >= 0) G.t(cI, prev, vI); prev = vI; }
      });
    }
    /* the part of a run of sections before (side -1) or after (1) the place s; its new end is square to the direction d */
    function cutRun(w, r, side, s, d) {
      var out = [], i, n = r.length; if (side < 0 ? r[n - 1].s <= s : r[0].s >= s) return r; if (side < 0 ? r[0].s >= s : r[n - 1].s <= s) return out;
      for (i = 0; i + 1 < n; i++) if (r[i].s < s && r[i + 1].s >= s) { var a = r[i], b = r[i + 1], t = (s - a.s) / (b.s - a.s || 1), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, c = { x: a.x + dx * t, y: a.y + (b.y - a.y) * t, z: a.z + dz * t, s: s, seg: a.seg }; if (d) { dx = d[0]; dz = d[1]; l = 1; }
        c.tx = dx / l; c.tz = dz / l; c.nx = c.tz; c.nz = -c.tx; c.mi = 1; if (side < 0) { out = r.slice(0, i + 1); out.push(c); } else { out = r.slice(i + 1); out.unshift(c); } return out; }
      return out;
    }
    /* a flat polygon of [x, z, u, v], cut to this tile, in cells small enough to lie on the ground */
    function poly(R, cls, a2, lanes, fl, jA, gc, sw, lift, yOf) {
      function clip(P, ax, v, side) { var o = [], n = P.length; for (var i = 0; i < n; i++) { var a = P[i], b = P[(i + 1) % n], da = (v - a[ax]) * side, db = (v - b[ax]) * side; if (da >= 0) o.push(a); if ((da >= 0) !== (db >= 0)) { var t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]); } } return o; }
      function box(P, x0, z0, x1, z1) { P = clip(P, 0, x1, 1); if (P.length > 2) P = clip(P, 0, x0, -1); if (P.length > 2) P = clip(P, 1, z1, 1); if (P.length > 2) P = clip(P, 1, z0, -1); return P; }
      yOf = yOf || gnd; R = box(R, -E, -E, E, E); if (R.length < 3) return;
      var x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9, i, dev = 0; R.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); });
      var y00 = yOf(x0, z0), y10 = yOf(x1, z0), y01 = yOf(x0, z1), y11 = yOf(x1, z1); for (i = 0; i < 25; i++) { var u = (i % 5) / 4, v = Math.floor(i / 5) / 4; dev = Math.max(dev, Math.abs(yOf(x0 + (x1 - x0) * u, z0 + (z1 - z0) * v) - (y00 + (y10 - y00) * u + (y01 - y00) * v)) * 1); }
      var CS = dev < (cls === PAINT ? .02 : .05) ? 1e4 : cls === PAINT || dev > .25 ? 10 : 20, parts = [];
      if (CS > 1e3) parts.push(R); else for (var cx = Math.floor(x0 / CS); cx * CS < x1; cx++) for (var cz = Math.floor(z0 / CS); cz * CS < z1; cz++) { var q = box(R, cx * CS, cz * CS, (cx + 1) * CS, (cz + 1) * CS); if (q.length > 2) parts.push(q); }
      parts.forEach(function (P) { var f = []; P.forEach(function (p) { f.push(p[0], p[1]); }); var tr = P.length === 3 ? [0, 1, 2] : env.earcut(f, null, 2), base = G.P.length / 3;
        P.forEach(function (p) { G.v(p[0], yOf(p[0], p[1]), p[1], 0, 1, 0, p[2], p[3], a2, cls, lanes, fl, jA, jA, gc, sw, 0, lift); }); for (var i = 0; i < tr.length; i += 3) G.t(base + tr[i], base + tr[i + 1], base + tr[i + 2]); });
    }
    /* a big junction: one asphalt shape from stop bar to stop bar with rounded corners, the sidewalk round each corner, crossings and bars */
    function patch(K) {
      var L = K.legs, n = L.length, ring = [], i, k;
      function P(g, t, q) { return [K.x + g.dx * t + g.px * q, K.z + g.dz * t + g.pz * q]; }
      if (!K.soft) {
        for (i = 0; i < n; i++) { var a = L[i], b = L[(i + 1) % n], tb = a.t + 4.3, ub = b.t + 4.3;
          ring.push(P(a, tb, a.b.q0)); var inn = [P(a, tb, a.b.q1), P(a, a.t, a.e.q1)], c = a.corner, e0 = inn[1], e1 = P(b, b.t, b.e.q0), out = [P(a, tb, a.b.q1 + a.b.s1)], w0 = a.b.s1, w1 = b.b.s0;
          if (c) for (k = 1; k < 4; k++) { var t = k / 4, u = 1 - t; inn.push([e0[0] * u * u + 2 * c[0] * u * t + e1[0] * t * t, e0[1] * u * u + 2 * c[1] * u * t + e1[1] * t * t]); }
          inn.push(e1, P(b, ub, b.b.q0)); inn.forEach(function (p) { ring.push(p); });
          /* the sidewalk: its outer edge is the two roads' own outer edges, up to where they meet */
          var far = null; if (c) { var sn = a.dx * b.dz - a.dz * b.dx, A0 = P(a, 0, a.e.q1 + w0), B0 = P(b, 0, b.e.q0 - w1), x = B0[0] - A0[0], z = B0[1] - A0[1], m = (x * b.dz - z * b.dx) / sn; far = [A0[0] + a.dx * m, A0[1] + a.dz * m]; }
          var N = inn.length, u0 = 0; for (k = 1; k < N; k++) { var s = k / (N - 1); if (k === N - 1) out.push(P(b, ub, b.b.q0 - w1)); else if (far) out.push(k === 1 && Math.hypot(far[0] - inn[1][0], far[1] - inn[1][1]) > 14 ? P(a, a.t, a.e.q1 + w0) : far); else out.push(k === 1 ? P(a, a.t, a.e.q1 + w0) : P(b, b.t, b.e.q0 - w1)); }
          if (w0 > .1 || w1 > .1) for (k = 0; k + 1 < N; k++) { var h = Math.hypot(inn[k + 1][0] - inn[k][0], inn[k + 1][1] - inn[k][1]), v0 = 5 + Math.hypot(out[k][0] - inn[k][0], out[k][1] - inn[k][1]), v1 = 5 + Math.hypot(out[k + 1][0] - inn[k + 1][0], out[k + 1][1] - inn[k + 1][1]);
            var q4 = [[inn[k][0], inn[k][1], u0, 5], [inn[k + 1][0], inn[k + 1][1], u0 + h, 5], [out[k + 1][0], out[k + 1][1], u0 + h, v1], [out[k][0], out[k][1], u0, v0]]; if (Math.hypot(out[k][0] - out[k + 1][0], out[k][1] - out[k + 1][1]) < .05) q4.pop(); poly(q4, SEC, 5, 2, FL_UND, 1e4, 3, 3, UNDL); u0 += h; } }
        poly(ring.map(function (p) { return [p[0], p[1], p[0] - K.x, p[1] - K.z]; }), SEC, 1e3, 2, FL_PLAIN, -1, 2, 0, .134);
      }
      if (K.sig) L.forEach(function (g) { if (g.tight) return;
        (K.soft ? g.e.at : [null]).forEach(function (p) { var q0 = p ? p.q - p.hw + .2 : Math.max(g.e.q0, g.b.q0) + .2, q1 = p ? p.q + p.hw - .2 : Math.min(g.e.q1, g.b.q1) - .2; strip(g, g.t + .4, g.t + 3.4, q0, q1, 0, p); });
        g.b.at.forEach(function (p) { if (p.a.w.sp.one && p.a.sg > 0) return; strip(g, g.t + 3.8, g.t + 4.25, p.q - p.hw + .2, p.a.w.sp.one ? p.q + p.hw - .2 : p.q, 1, K.soft ? p : null); }); if (!K.soft) g.turn.forEach(function (p) { strip(g, g.t + 3.8, g.t + 4.25, Math.max(g.b.q0, p.q - p.hw + .2), Math.min(g.b.q1, p.q + p.hw - .2), 1, null); }); });
      function strip(g, t0, t1, q0, q1, kind, on) { var yf = null; if (on) { var w = on.a.w; yf = function (x, z) { var t = (x - K.x) * g.dx + (z - K.z) * g.dz, s = Math.max(0, Math.min(w.L, on.s + on.a.sg * (t - (kind ? g.t + 4.3 : g.t)))), c = atS(w, s); return under(w, c.x, c.z, s) + prof(w, s); }; }
        poly([[t0, q0], [t1, q0], [t1, q1], [t0, q1]].map(function (p) { var o = P(g, p[0], p[1]); return [o[0], o[1], p[0], p[1]]; }), PAINT, 1, kind, 0, 1e4, 2, 0, .16, yf); }
    }

    /* ---------- 6. lamps (the Guide's kinds, spacing and sides), traffic, parked cars ---------- */
    function sodAt(x, z, fwy) { var ll = env.toLngLat(x, z); return ihJ(Math.floor((ll[0] + 116) * 222), Math.floor((ll[1] - 35) * 247), 4) < (fwy ? sodP * 0.4 : sodP); }
    function addLamp(x, z, y, k, ax, az, tx, tz, h, inst) {
      if (env.inMask(x, z) || inGuide(x, z, 0)) return;
      LAMPS.push({ x: x, z: z, y: y, k: k, ax: ax, az: az, tx: tx || 0, tz: tz || 0, h: h || LK[k].h, sod: sodAt(x, z, k === 6), inst: inst !== false && inTile(x, z) && (NEAR ? !(LOW && (k === 5 || k === 3)) : (k === 6 || k === 1 || k === 4)) });
    }
    /* positions along a piece, anchored at its edges: n even steps between two anchors, else from the anchored end */
    function along(w, pc, S, fn) {
      var s0 = pc[0].s, s1 = pc[pc.length - 1].s, L = s1 - s0, ha = phaseAt(w, pc, 0, 1) !== null, hb = phaseAt(w, pc, 1, 1) !== null, list = [];
      if (ha && hb) { var n = Math.max(1, Math.round(L / S)), d = L / n; for (var k = 0; k < n; k++) list.push(s0 + (k + 0.5) * d); }
      else if (ha) { for (var k1 = 0; s0 + (k1 + 0.5) * S < s1; k1++) list.push(s0 + (k1 + 0.5) * S); }
      else if (hb) { for (var k2 = 0; s1 - (k2 + 0.5) * S > s0; k2++) list.push(s1 - (k2 + 0.5) * S); }
      else { for (var k3 = 0; s0 + (k3 + 0.5) * S < s1; k3++) list.push(s0 + (k3 + 0.5) * S); }
      var seg = 0, n2 = pc.length; list.sort(function (a, b) { return a - b; });
      for (var i = 0; i < list.length; i++) {
        var s = list[i]; while (seg + 2 < n2 && pc[seg + 1].s < s) seg++;
        var a = pc[seg], b = pc[seg + 1], Ls = (b.s - a.s) || 1, t = (s - a.s) / Ls; if (t < 0 || t > 1) continue;
        fn(s, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, a.y + (b.y - a.y) * t, (b.x - a.x) / Ls, (b.z - a.z) / Ls, a.seg, i);
      }
    }
    function inJ(w, seg, s) { var j = jvals(w, seg, s); return j[0] < 1 || j[1] < 1; }   // inside a junction
    function lampsAlong(w, pc, inst) {
      var sp = w.sp, gc = sp.gc; if (gc < 0 || gc > 4 || sp.link) return;
      if (w.blvd && sp.one) {   // the Guide's Boulevard: LED standards in the median, lower lanterns along the sidewalk
        along(w, pc, 30, function (s, x, z, y, tx, tz, seg) { var nx = tz, nz = -tx, o = sp.hw + 1.6; if (R2 && NEAR) { if (inJ(w, seg, s)) return; var ot = partner(w, x, z, tx, tz, 30); if (ot) o = Math.min(o, ot.D / 2); } addLamp(x + nx * o, z + nz * o, y, 1, -nx, -nz, tx, tz, 12, inst); });
        along(w, pc, 42, function (s, x, z, y, tx, tz, seg) { var nx = tz, nz = -tx, o = -(sp.hw + 5.5); if (R2 && NEAR && inJ(w, seg, s)) return; addLamp(x + nx * o, z + nz * o, y, 2, nx, nz, tx, tz, 6.5, inst); });
        return;
      }
      var S = gc <= 1 ? 55 : gc === 2 ? 42 : gc === 3 ? 48 : 70, kk = gc <= 1 ? 6 : gc <= 3 ? 0 : 5, h = gc <= 1 ? 12 : gc === 4 ? 8 : 10;
      along(w, pc, S, function (s, x, z, y, tx, tz, seg, i) {
        var jv = jvals(w, seg, s); if (jv[0] < 3 || jv[1] < 3) return;
        var nx = tz, nz = -tx, sec = secAt(w, s);
        for (var sd = -1; sd <= 1; sd += 2) {
          if (gc === 4 && (sd > 0) !== (i % 2 === 1)) continue;
          if (sp.one && gc <= 2 && sd > 0) continue;
          var o = sd * (sec.w / 2 + 1.5);
          if (R2 && NEAR && ((sp.one && sd > 0 && gc === 3 && partner(w, x, z, tx, tz, 30)) || onRoad(x + nx * o, z + nz * o, w, 0.2, TER))) continue;   // (roads2: none in a median, none on another road's lanes)
          addLamp(x + nx * o, z + nz * o, y + (w.raised ? 0.9 : 0), kk, -nx * sd, -nz * sd, tx, tz, h, inst);
        }
      });
    }
    var TRAF = { v: [28, 16, 14, 12], gap: [48, 192, 96, 192] };
    function trafficAlong(w, pc) {
      var sp = w.sp, gc = sp.gc; if (!(w.blvd || (gc >= 0 && gc <= 3))) return;
      if ((!NEAR || LOW) && !(gc === 0 || w.blvd)) return;
      var gap = w.blvd ? 24 : TRAF.gap[gc], v = w.blvd ? 10 : TRAF.v[gc];
      if (LOW || !NEAR) gap *= 2;
      var an = anchor(w, pc, PT), lanes = [], sec = secAt(w, (pc[0].s + pc[pc.length - 1].s) / 2);
      var lpd = sec.one ? Math.max(1, sec.lanes) : Math.max(1, Math.floor(sec.lanes / 2)), lw = Math.max(2.6, Math.min(3.7, (sec.one ? sec.w : sec.w / 2) / lpd));
      for (var l = 0; l < lpd; l++) { var o = sec.w / 2 - lw * (l + 0.5) - 0.3; lanes.push([-o, 1, l]); if (!sec.one) lanes.push([o, -1, l]); }
      var maxL = 3 * gap, n = pc.length, i0 = 0;
      while (i0 < n - 1) {   // straight chunks no longer than three car gaps
        var i1 = i0 + 1, a = pc[i0], dx0 = pc[i1].x - a.x, dz0 = pc[i1].z - a.z, l0 = Math.hypot(dx0, dz0) || 1;
        while (i1 + 1 < n && pc[i1 + 1].s - a.s <= maxL) { var dx1 = pc[i1 + 1].x - pc[i1].x, dz1 = pc[i1 + 1].z - pc[i1].z, l1 = Math.hypot(dx1, dz1) || 1; if ((dx0 * dx1 + dz0 * dz1) / (l0 * l1) < 0.9995) break; i1++; }
        var b = pc[i1], ua = an.U0 + (a.s - an.s0) * an.K, ub = an.U0 + (b.s - an.s0) * an.K;
        for (var q = 0; q < lanes.length; q++) {
          var L3 = lanes[q], di = L3[1] > 0 ? 0 : 1, ph = ihJ(gc * 16 + L3[2] * 2 + di, 7, 3) * gap, vv = v * L3[1] * (0.92 + 0.16 * ihJ(L3[2], gc, 5));
          LIGHT.A.push(a.x, a.y + 0.7, a.z, ua); LIGHT.B.push(b.x, b.y + 0.7, b.z, ub); LIGHT.C.push(L3[0], vv, gap, ph); LIGHT.D.push(PT / gap, gc, di * 8 + L3[2], 1); nLight++;
        }
        i0 = i1;
      }
    }
    /* the roads that carry traffic, for the main thread (ground.js trafficSim): a list of numbers, 14 for each piece of road (points, class,
       Guide class, one-way section, ways allowed: 1 along and 2 against, ramp, Boulevard, lanes a side, left and right edge with sidewalk, a
       roundabout's ring, 3 spare) and then x, y, z and half width of each point. Freeways, ramps and roads down to tertiary; never a local street, a lot's aisle, a
       drive, an alley, a path, a track or rails, nor a road that a landmark hides. Into the Guide's box they run on for 250 m, where the two
       traffics hand over. Where a road's lanes change the piece is cut in two. */
    function trafficWays() {
      var out = [], GI = GR && GR[2] - GR[0] > 600 && GR[3] - GR[1] > 600 ? [GR[0] + 250, GR[1] + 250, GR[2] - 250, GR[3] - 250] : null;
      W.forEach(function (w) {
        var sp = w.sp, gc = sp.gc; if (w.aero || w.masked || sp.dirt || sp.cls > TER || !(gc >= 0 && gc <= 3)) return;
        var one = !!sp.one, dirs = one ? 1 : +w.p.oneway === -1 ? 2 : 3;
        pieces(w, MY, GI).forEach(function (pc) {
          var cur = null, n = pc.length; if (n < 2) return;
          for (var i = 0; i < n; i++) {
            var p = pc[i], c = secAt(w, p.s), c2 = i + 1 < n ? secAt(w, (p.s + pc[i + 1].s) / 2) : null, lp = c2 && (one ? Math.max(1, c2.lanes) : Math.max(1, Math.floor(c2.lanes / 2))), g2 = c2 && Math.max(0, Math.min(3, c2.gc));
            if (cur !== null) { out.push(p.x, p.y, p.z, c.hw); out[cur]++; }
            if (c2 && (cur === null || out[cur + 7] !== lp || out[cur + 2] !== g2)) { cur = out.length; out.push(1, sp.cls, g2, one ? 1 : 0, dirs, sp.ramp || sp.link ? 1 : 0, w.blvd ? 1 : 0, lp, c2.wl, c2.wr, w.rb ? 1 : 0, 0, 0, 0, p.x, p.y, p.z, c.hw); }
          }
        });
      });
      return out;
    }
    var staticQ = [];
    function staticLight(x, y, z, r, g, b, size, period, phase, fc) { staticQ.push([x, y, z, r, g, b, size, period || 0, period ? (phase || 0) : (fc === undefined ? 2 : fc)]); }
    function flushStatic() {
      staticQ.sort(function (a, b) { return (a[3] - b[3]) || (a[4] - b[4]) || (a[6] - b[6]) || (a[7] - b[7]) || (a[8] - b[8]); });
      for (var i = 0; i < staticQ.length;) {
        var q = staticQ[i], grp = [q];
        while (grp.length < 3 && i + grp.length < staticQ.length) { var o = staticQ[i + grp.length]; if (o[3] !== q[3] || o[4] !== q[4] || o[5] !== q[5] || o[6] !== q[6] || o[7] !== q[7] || o[8] !== q[8] || o[7] > 0) break; grp.push(o); }
        if (q[7] > 0) grp = [q];
        var p1 = grp[1] || q, p2 = grp[2] || q;
        LIGHT.A.push(q[0], q[1], q[2], q[7]); LIGHT.B.push(p1[0], p1[1], p1[2], q[8]); LIGHT.C.push(p2[0], p2[1], p2[2], grp.length); LIGHT.D.push(q[3], q[4], q[5], -q[6]); nLight++;
        i += grp.length;
      }
    }
    function box(x, y, z, rot, ax, ay, az, kind, bx, by, bz, byo, bzo, ayo, col) {
      var BX = kind ? BOX : BOXP; if (!kind) nPost++;
      BX.P.push(x, y, z, rot); BX.A.push(ax, ay, az, kind); BX.B.push(bx, by, bz, byo); BX.O.push(bzo, ayo, 0, 0); BX.C.push(col[0], col[1], col[2]); nBox++;
    }
    var LOTS = [];
    function lotStuff(w, pc, seed) {
      var n = pc.length, occ = 0.42 + 0.3 * hash2(seed, 7);
      LOTS.push(pc);
      for (var j = 0; j + 1 < n; j++) {
        var a = pc[j], b = pc[j + 1], L = (b.s - a.s) || 1, tx = (b.x - a.x) / L, tz = (b.z - a.z) / L, nx = tz, nz = -tx, rot = Math.atan2(nx, nz);
        var k0 = Math.ceil(a.s / 2.75 - 0.5), k1 = Math.floor(b.s / 2.75 - 0.5);
        for (var k = Math.max(0, k0); k <= k1; k++) {
          var sc = (k + 0.5) * 2.75, t = (sc - a.s) / L; if (t < 0 || t > 1) continue;
          var jv = jvals(w, a.seg, sc); if (jv[0] < 3 || jv[1] < 3) continue;
          var x0 = a.x + (b.x - a.x) * t, z0 = a.z + (b.z - a.z) * t, y0 = a.y + (b.y - a.y) * t;
          for (var sd = 0; sd < 2; sd++) {
            if (ihJ(k, sd, seed) >= occ) continue;
            var sg = sd ? 1 : -1, cx = x0 + nx * sg * 6.3, cz = z0 + nz * sg * 6.3;
            if (!inTile(cx, cz) || nCars >= carCap || inGuide(cx, cz, 0) || env.inMask(cx, cz)) continue;
            if (R2 && onRoad(cx, cz, w, 2.6, MIN)) continue;   // never in a street that only passes the lot
            var h = ihJ(k, sd, seed + 3), ci = 0; while (h >= CARP[ci]) ci++;
            var jr = (hash2(k * 2 + sd, seed) - 0.5) * 0.08;
            box(cx, y0, cz, rot + jr, 1.84, 0.74, 4.6, 1, 1.62, 0.6, 2.5, 0.92, sg * -0.15, 0.2, CARCOL[ci]); nCars++;
          }
        }
      }
      if (NEAR) along(w, pc, 56, function (s, x, z, y, tx, tz, seg, i) { var jl = jvals(w, seg, s); if (jl[0] < 2 || jl[1] < 2) return; var sg = i % 2 ? 1 : -1; addLamp(x + tz * sg * 9.4, z - tx * sg * 9.4, y, 3, 0, 0, tx, tz, 10); });
    }

    /* ---------- 7. airport lights ---------- */
    function airportLights(w, pc) {
      var c = w.sp.cls, n = pc.length, hw = w.sp.hw;
      function alongA(spacing, off, col, size) {
        var k0 = Math.ceil(pc[0].s / spacing), k1 = Math.floor(pc[n - 1].s / spacing), seg = 0;
        for (var k = k0; k <= k1; k++) {
          var s = k * spacing;
          while (seg + 2 < n && pc[seg + 1].s < s) seg++;
          var a = pc[seg], b = pc[seg + 1], L = (b.s - a.s) || 1, t = (s - a.s) / L; if (t < 0 || t > 1) continue;
          var tx = (b.x - a.x) / L, tz = (b.z - a.z) / L, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, y = a.y + (b.y - a.y) * t;
          for (var q = 0; q < off.length; q++) { var lx = x + tz * off[q], lz = z - tx * off[q]; if (inTile(lx, lz) && !inGuide(lx, lz, 0)) staticLight(lx, y + 0.5, lz, col[0], col[1], col[2], size); }
        }
      }
      if (c === RWY) {
        alongA(60, [-(hw + 1.5), hw + 1.5], [2.2, 2.1, 1.9], 0.9);
        alongA(15, [0], [0.8, 0.8, 0.75], 0.5);
        [0, 1].forEach(function (e) {
          if (!w.endFree[e] || w.cut[e]) return;
          var i = e ? w.n - 1 : 0, j = e ? w.n - 2 : 1, x = w.x[i], z = w.z[i], dx = w.x[i] - w.x[j], dz = w.z[i] - w.z[j], L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
          var nx = dz, nz = -dx, y = gnd(x, z) + 0.5;
          for (var q = -hw; q <= hw + 0.01; q += 3) {
            if (inTile(x + nx * q, z + nz * q) && !inGuide(x + nx * q, z + nz * q)) { staticLight(x + nx * q + dx * 1.5, y, z + nz * q + dz * 1.5, 0.3, 2.2, 0.8, 0.8); staticLight(x + nx * q - dx * 1.5, y, z + nz * q - dz * 1.5, 2.2, 0.15, 0.08, 0.8); }
          }
          // approach lights only on a long runway (Harry Reid and Nellis, 2.8 km and longer): a small airfield has none, and the
          // lines must not march across the hills round Mesquite and Laughlin. A runway longer than this tile shows its full length only
          // in the mid level, so near tiles of the longest runways go without them.
          if (w.L < 2800) return;
          for (var bI = 1; bI <= 24; bI++) {   // a bar every 30 m to 720 m (the usual 2400 ft system), the sequenced flashers running in
            var bx = x + dx * bI * 30, bz = z + dz * bI * 30; if (!inTile(bx, bz) || inGuide(bx, bz)) continue;
            var by = gnd(bx, bz) + 1.5;
            for (var m = -2; m <= 2; m++) staticLight(bx + nx * m * 1.1, by, bz + nz * m * 1.1, 1.7, 1.6, 1.4, 0.7);
            staticLight(bx, by + 0.4, bz, 8, 8, 8, 1.4, 0.5, (24 - bI) / 24 * 0.5);
          }
        });
      } else if (c === TWY) {
        alongA(30, [-(hw + 1), hw + 1], [0.35, 0.6, 3.6], 0.8);
        alongA(30, [0], [0.2, 1.3, 0.5], 0.45);
      }
    }

    /* ---------- run over the ways ---------- */
    var lotSeedBase = pmod(tseed, 600), MY = [-E, -E, E, E];
    var order = W.slice().sort(function (a, b) { return (RANK[a.sp.cls] - RANK[b.sp.cls]) || ((a.H || 0) - (b.H || 0)); });
    var NEW = R2 && NEAR, PCS = NEW ? order.map(function (w) { return pieces(w, MY); }) : null;
    if (NEW) order.forEach(function (w, i) { PCS[i].forEach(function (pc) { if (pc.length > 1) ribbon2(w, pc, 0, true); }); });   // everything that lies beside a road first, under every road
    for (var oi = 0; oi < order.length; oi++) {
      var w = order[oi], seed = (lotSeedBase + w.id * 7) % 997, pcs = NEW ? PCS[oi] : pieces(w, MY);
      for (var pi = 0; pi < pcs.length; pi++) {
        var pc = pcs[pi]; if (pc.length < 2) continue;
        if (NEW && !w.aero && w.sp.cls <= SRV) ribbon2(w, pc, seed, false); else ribbon(w, pc, seed);
        if (w.aero) airportLights(w, pc);
        else if (w.sp.cls === LOT) lotStuff(w, pc, seed);
        else { lampsAlong(w, pc, true); trafficAlong(w, pc); }
      }
      // lamps on the neighbouring squares light this tile's map near its edges
      if (NEAR && !w.aero && w.sp.cls !== LOT && w.sp.gc >= 0 && w.sp.gc <= 4) {
        var nearE = false; for (var q = 0; q < w.n; q++) if (Math.abs(w.x[q]) < E + 90 && Math.abs(w.z[q]) < E + 90 && (Math.abs(w.x[q]) > E - 90 || Math.abs(w.z[q]) > E - 90)) { nearE = true; break; }
        if (nearE) for (var ny = -1; ny <= 1; ny++) for (var nx = -1; nx <= 1; nx++) { if (!nx && !ny) continue; pieces(w, [-E + nx * TS, -E + ny * TS, E + nx * TS, E + ny * TS]).forEach(function (pc2) { if (pc2.length > 1) lampsAlong(w, pc2, false); }); }
      }
    }

    if (NEW) KNOTS.forEach(patch);

    /* ---------- 8. aprons: concrete pads, floodlight masts ---------- */
    var APRONS = [];
    for (var ap = 0; ap < aero.length; ap++) {
      var apf = aero[ap]; if (apf.type !== 3 || apf.props['class'] !== 'apron') continue;
      var polys = env.classify(apf.rings);
      for (var pp = 0; pp < polys.length; pp++) {
        var outer = polys[pp][0], bx0 = 1e9, bz0 = 1e9, bx1 = -1e9, bz1 = -1e9; APRONS.push(polys[pp]);
        for (var q2 = 0; q2 < outer.length; q2 += 2) { bx0 = Math.min(bx0, outer[q2]); bx1 = Math.max(bx1, outer[q2]); bz0 = Math.min(bz0, outer[q2 + 1]); bz1 = Math.max(bz1, outer[q2 + 1]); }
        bx0 = Math.max(bx0, -E); bz0 = Math.max(bz0, -E); bx1 = Math.min(bx1, E); bz1 = Math.min(bz1, E);
        var CS = 120;
        for (var cx = Math.floor(bx0 / CS) * CS; cx < bx1; cx += CS) for (var cz = Math.floor(bz0 / CS) * CS; cz < bz1; cz += CS) {
          var x0 = Math.max(cx, -E), z0 = Math.max(cz, -E), x1 = Math.min(cx + CS, E), z1 = Math.min(cz + CS, E);
          if (inGuide(x0, z0, -1) && inGuide(x1, z1, -1)) continue;
          var rings = [], o2 = clipBox(outer, x0, z0, x1, z1); if (!o2) continue; rings.push(o2);
          for (var hh = 1; hh < polys[pp].length; hh++) { var h2 = clipBox(polys[pp][hh], x0, z0, x1, z1); if (h2) rings.push(h2); }
          var flat = [], holes = []; for (var r2 = 0; r2 < rings.length; r2++) { if (r2) holes.push(flat.length / 2); for (var t = 0; t < rings[r2].length; t++) flat.push(rings[r2][t]); }
          var tri = env.earcut(flat, holes, 2), base = G.P.length / 3;
          for (var vv = 0; vv < flat.length; vv += 2) G.v(flat[vv], gnd(flat[vv], flat[vv + 1]), flat[vv + 1], 0, 1, 0, 0, 0, 0, APR, 0, 0, 1e4, 1e4);
          for (var s3 = 0; s3 < tri.length; s3 += 3) G.t(base + tri[s3], base + tri[s3 + 1], base + tri[s3 + 2]);
        }
        for (var mx = Math.ceil(bx0 / 110) * 110; mx <= bx1; mx += 110) for (var mz = Math.ceil(bz0 / 110) * 110; mz <= bz1; mz += 110) {
          var inside = false; for (var a = 0, b = outer.length - 2; a < outer.length; b = a, a += 2) { if ((outer[a + 1] > mz) !== (outer[b + 1] > mz) && mx < (outer[b] - outer[a]) * (mz - outer[a + 1]) / (outer[b + 1] - outer[a + 1]) + outer[a]) inside = !inside; }
          if (inside) addLamp(mx, mz, gnd(mx, mz), 4, 0, 0, 0, 0, 26);
        }
      }
    }

    /* ---------- 9. the drape grid (land-use tint and lamp light on the bare ground) ---------- */
    var DN = NEAR ? 40 : 24, d0 = G.P.length / 3, dst = TS / DN, nDr = 0;
    /* off by default: the terrain now draws the ground itself, after this layer, so a near-transparent drape that writes depth
       would hide it (params.drape turns it back on) */
    if (!tileInBox && params.drape) {
      for (var gj = 0; gj <= DN; gj++) for (var gi = 0; gi <= DN; gi++) { var gx = -E + gi * dst, gz = -E + gj * dst; G.v(gx, gnd(gx, gz), gz, 0, 1, 0, 0, 0, 0, DRAPE, 0, 0, 1e4, 1e4); }
      for (var gj2 = 0; gj2 < DN; gj2++) for (var gi2 = 0; gi2 < DN; gi2++) { var i00 = d0 + gj2 * (DN + 1) + gi2; if (inGuide(-E + gi2 * dst, -E + gj2 * dst, -1) && inGuide(-E + (gi2 + 1) * dst, -E + (gj2 + 1) * dst, -1)) continue; G.quad(i00, i00 + 1, i00 + DN + 1, i00 + DN + 2); nDr++; }
    }
    var dI = G.I.splice(G.I.length - nDr * 6); G.I = dI.concat(G.I);   // the drape first

    /* ---------- 10. lamp posts, heads, the light map (the Guide's: sqrt-encoded, strips then pools on top) ---------- */
    var NL = NEAR ? (LOW ? 256 : 512) : 256, ENC = new Float32Array(NL * NL * 3), pxm = NL / TS;
    function capsule(ax, az, bx, bz, hw, col) {   // a road's even light: max blend, like the Guide's source-over strokes
      var i0 = Math.max(0, Math.floor((Math.min(ax, bx) - hw + E) * pxm)), i1 = Math.min(NL - 1, Math.ceil((Math.max(ax, bx) + hw + E) * pxm));
      var j0 = Math.max(0, Math.floor((Math.min(az, bz) - hw + E) * pxm)), j1 = Math.min(NL - 1, Math.ceil((Math.max(az, bz) + hw + E) * pxm));
      var dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
      for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
        var x = (i + 0.5) / pxm - E, z = (j + 0.5) / pxm - E, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), ex = ax + dx * t - x, ez = az + dz * t - z;
        var d = Math.sqrt(ex * ex + ez * ez), a = Math.max(0, Math.min(1, hw - d + 0.5)); if (a <= 0) continue;
        var o = (j * NL + i) * 3; for (var c = 0; c < 3; c++) { var v = col[c] * a; if (v > ENC[o + c]) ENC[o + c] = v; }
      }
    }
    W.forEach(function (w) {
      if (w.aero || w.sp.cls === LOT) return; var gc = w.sp.gc; if (gc < 0 || (w.raised && gc !== 0)) return;
      var col = w.blvd ? [70 / 255, 55 / 255, 41 / 255] : STRIP[gc].map(function (v) { return v / 255; }), hw = w.blvd ? (w.sp.w + 14) / 2 : w.sp.w * 0.35;
      for (var i = 0; i + 1 < w.n; i++) { var ax = w.x[i], az = w.z[i], bx = w.x[i + 1], bz = w.z[i + 1]; if (Math.max(ax, bx) < -E - hw || Math.min(ax, bx) > E + hw || Math.max(az, bz) < -E - hw || Math.min(az, bz) > E + hw) continue; capsule(ax, az, bx, bz, hw, col); }
    });
    LOTS.forEach(function (pc) { for (var i = 0; i + 1 < pc.length; i++) capsule(pc[i].x, pc[i].z, pc[i + 1].x, pc[i + 1].z, 9.2, [35 / 255, 31 / 255, 27 / 255]); });
    APRONS.forEach(function (pl) { fillRings(pl, NL, TS, function (i) { ENC[3 * i] = Math.max(ENC[3 * i], 24 / 255); ENC[3 * i + 1] = Math.max(ENC[3 * i + 1], 19 / 255); ENC[3 * i + 2] = Math.max(ENC[3 * i + 2], 14 / 255); }); });
    var EPS = Math.pow(1 + 3.2 * 3.2, -1.5);
    for (var li = 0; li < LAMPS.length; li++) {
      var Lp = LAMPS[li], K = LK[Lp.k], col = Lp.sod ? K.sc : K.c, hx = Lp.x + Lp.ax * 1.2, hz = Lp.z + Lp.az * 1.2;
      if (Lp.inst) {
        var h1 = ihJ(Math.round(Lp.x * 5), Math.round(-Lp.z * 5), 3), h2 = ihJ(Math.round(-Lp.z * 7), Math.round(Lp.x * 7), 11), wv = .12 + .2 * h2;
        var hg = K.hg * (Lp.k === 3 ? .8 : 1.05) * (.7 + .5 * h1), ct = h2 < .12 ? [1, .9, .8] : h2 > .9 ? [.94, .97, 1] : [1, 1, 1];
        var hc = [hg * (col[0] * (1 - wv) + wv) * ct[0], hg * (col[1] * (1 - wv) + wv) * ct[1], hg * (col[2] * (1 - wv) + wv) * ct[2]], hs = K.hs * (.85 + .3 * h1);
        if (NEAR && !LOW && Lp.k !== 4 && Lp.k !== 5) box(Lp.x, Lp.y, Lp.z, 0, 0.22, Lp.h, 0.22, 0, 0, 0, 0, 0, 0, 0, [.2, .2, .21]);
        if (Lp.k === 4) { for (var mq = 0; mq < 4; mq++) staticLight(Lp.x + (mq % 2 - 0.5) * 2.4, Lp.y + Lp.h, Lp.z + ((mq >> 1) - 0.5) * 1.2, hc[0], hc[1], hc[2], hs); }
        else staticLight(hx, Lp.y + Lp.h - 0.15, hz, hc[0], hc[1], hc[2], hs, 0, 0, Lp.k === 5 || Lp.k === 3 ? 0 : Lp.k === 6 || Lp.k === 4 ? 2 : 1);
      }
      // the pool: inverse-cube falloff of a lamp at height, thrown a little towards the road (js/strip.js lightMapFill)
      var r = K.r, cxp = Lp.x + Lp.ax * r * .22, czp = Lp.z + Lp.az * r * .22, jt = .82 + .36 * ihJ(Math.round(Lp.x * 3), Math.round(-Lp.z * 3), Lp.k), amp = Math.min(1, K.pk * jt / 255);
      var ci0 = Math.max(0, Math.floor((cxp - r + E) * pxm)), ci1 = Math.min(NL - 1, Math.ceil((cxp + r + E) * pxm)), cj0 = Math.max(0, Math.floor((czp - r + E) * pxm)), cj1 = Math.min(NL - 1, Math.ceil((czp + r + E) * pxm));
      for (var pj = cj0; pj <= cj1; pj++) for (var pi2 = ci0; pi2 <= ci1; pi2++) {
        var ex = (pi2 + 0.5) / pxm - E - cxp, ez = (pj + 0.5) / pxm - E - czp, rr = Math.sqrt(ex * ex + ez * ez) / r; if (rr >= 1) continue;
        var v = Math.sqrt(Math.max(0, (Math.pow(1 + rr * rr * 10.24, -1.5) - EPS) / (1 - EPS))) * amp, o3 = (pj * NL + pi2) * 3;
        ENC[o3] += v * col[0]; ENC[o3 + 1] += v * col[1]; ENC[o3 + 2] += v * col[2];
      }
    }
    flushStatic();
    var LM = new Uint8Array(NL * NL * 4);
    for (var lq = 0, n4 = NL * NL; lq < n4; lq++) { LM[4 * lq] = Math.min(255, Math.round(ENC[3 * lq] * 255)); LM[4 * lq + 1] = Math.min(255, Math.round(ENC[3 * lq + 1] * 255)); LM[4 * lq + 2] = Math.min(255, Math.round(ENC[3 * lq + 2] * 255)); LM[4 * lq + 3] = 255; }
    if (tile.masks && tile.masks.length) tile.masks.forEach(function (ring) { fillRings([ring], NL, TS, function (i) { LM[4 * i + 3] = 0; }); });

    /* ---------- 11. land-use tint ---------- */
    var TN = NEAR ? 256 : 128, TP = new Uint8Array(TN * TN), TC = new Uint8Array(TN * TN * 4), lus = (tile.layers.landuse || []).slice();
    aero.forEach(function (a) { if (a.type === 3 && a.props['class'] === 'aerodrome') lus.push({ type: 3, rings: a.rings, props: { 'class': 'aerodrome' } }); });
    for (var lu = 0; lu < lus.length; lu++) {
      var lf = lus[lu], def = LU[lf.props['class']]; if (lf.type !== 3 || !def) continue;
      var pri = def[2], cl = def[0], al = def[1];
      fillRings(lf.rings, TN, TS, function (i) { if (TP[i] > pri) return; TP[i] = pri; TC[4 * i] = Math.round(Math.min(1, cl[0] * al * 4) * 255); TC[4 * i + 1] = Math.round(Math.min(1, cl[1] * al * 4) * 255); TC[4 * i + 2] = Math.round(Math.min(1, cl[2] * al * 4) * 255); TC[4 * i + 3] = Math.round(al * 255); });
    }

    /* ---------- pack ---------- */
    var TW = NEAR && params.traffic2 ? trafficWays() : null;
    if (!G.I.length && !GS.I.length && !nLight && !nBox && !(TW && TW.length)) return null;
    var d = { lm: LM, lmN: NL, tint: TC, tN: TN, nBox: nBox, nLight: nLight };
    if (params.whole && !NEAR && G.I.length) {   // &cells=0, mid: triangles by quadrant, so the main thread can leave out the ones under the near circle
      var Q = [[], [], [], []], I = G.I, P = G.P;
      for (var ti = 0; ti < I.length; ti += 3) { var cxq = P[3 * I[ti]] + P[3 * I[ti + 1]] + P[3 * I[ti + 2]], czq = P[3 * I[ti] + 2] + P[3 * I[ti + 1] + 2] + P[3 * I[ti + 2] + 2]; Q[(cxq >= 0 ? 1 : 0) + (czq >= 0 ? 2 : 0)].push(I[ti], I[ti + 1], I[ti + 2]); }
      G.I = Q[0].concat(Q[1], Q[2], Q[3]); d.groups = [0, Q[0].length, Q[0].length, Q[1].length, Q[0].length + Q[1].length, Q[2].length, Q[0].length + Q[1].length + Q[2].length, Q[3].length];
    }
    if (TW && TW.length) { d.tw = new Float32Array(TW); if (BARS.length) d.tb = new Float32Array(BARS); }
    G.pack(d, ''); if (GS.I.length) GS.pack(d, 's_');
    if (!params.whole) [[G, ''], [GS, 's_']].forEach(function (m) { if (!m[0].I.length) return; var q = inCells(m[0].I, m[0].P, TS, 8); d[m[1] + 'index'] = q.index; d[m[1] + 'cells'] = q.cells; });
    if (nBox) { d.nPost = nPost; d.bP = new Float32Array(BOX.P.concat(BOXP.P)); d.bA = new Float32Array(BOX.A.concat(BOXP.A)); d.bB = new Float32Array(BOX.B.concat(BOXP.B)); d.bO = new Float32Array(BOX.O.concat(BOXP.O)); d.bC = new Float32Array(BOX.C.concat(BOXP.C)); }
    if (nLight) { d.tA = new Float32Array(LIGHT.A); d.tB = new Float32Array(LIGHT.B); d.tC = new Float32Array(LIGHT.C); d.tD = new Float32Array(LIGHT.D); }
    var tr = []; for (var kx in d) if (d[kx] && d[kx].buffer) tr.push(d[kx].buffer);
    return { data: d, transfer: tr };
  }
})();
