/* Nature builders (worker side): parks, golf courses, sports fields and their floodlights, ponds, washes, swimming
 * pools and trees, built from OpenMapTiles data per tile. Main thread side: app/modules/nature.js.
 * All positions are tile-local metres (origin at the tile centre, X east, Y up, Z south).
 *
 * What the data really has (OpenFreeMap, Las Vegas valley, checked 2026-12-18):
 *   golf      landcover class grass, subclass golf_course (the whole course); inside it landcover grass/grass
 *             (fairways and greens), sand/sand (bunkers) and water lake/pond (ponds)
 *   pools     water class swimming_pool (zoom 14 only; dense in Green Valley, Paradise, Spring Valley; sparse in
 *             parts of Summerlin)
 *   fields    landuse class pitch (no sport there), track, stadium; the SPORT is in the layer of named places: poi class
 *             pitch, subclass tennis / basketball / pickleball / baseball ..., a point inside the field's outline
 *             (read 2026-12-24 from four normal page views: 602 of 611 outlines have it)
 *   play      landuse class playground: the outline of the play area only, nothing on what stands in it
 *   parks     landcover grass subclass park / recreation_ground / grass / garden; landcover wood. "park" is the whole
 *             ground, lawn or not: scrub, heath, sand and rock mapped inside it are not lawn (Springs Preserve, Sunset Park)
 *   paths     transportation class path (footway, path, cycleway, steps), surface paved / unpaved on some
 *   washes    waterway class drain / stream / canal / ditch (brunnel tunnel for the buried parts)
 */
/* global VDMW */
(function () {
  'use strict';

  /* ---------- the triangles of a tile put in order block by block (nb x nb a tile, their own order kept inside a block), so that nature.js
     can leave out the blocks a camera does not see (VDM.drawCells in buildings.js): { index, cells }, nine numbers a block: first
     index, indices, 0, box ---------- */
  function byBlock(I, P, size, nb) {
    var m = I.length / 3, of = new Uint16Array(m), start = new Uint32Array(nb * nb + 1), out = new I.constructor(I.length), cells = [], b, i, k;
    function at(v) { return Math.max(0, Math.min(nb - 1, Math.floor((v / size + 0.5) * nb))); }
    for (i = 0; i < m; i++) { var a = 3 * I[3 * i], c = 3 * I[3 * i + 1], d = 3 * I[3 * i + 2]; b = of[i] = at((P[a + 2] + P[c + 2] + P[d + 2]) / 3) * nb + at((P[a] + P[c] + P[d]) / 3); start[b + 1] += 3; }
    for (b = 0; b < nb * nb; b++) start[b + 1] += start[b];
    var put = start.slice(); for (i = 0; i < m; i++) { b = of[i]; for (k = 0; k < 3; k++) out[put[b]++] = I[3 * i + k]; }
    for (b = 0; b < nb * nb; b++) { if (start[b] === start[b + 1]) continue; var q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
      for (i = start[b]; i < start[b + 1]; i++) for (k = 0; k < 3; k++) { var t = P[3 * out[i] + k]; if (t < q[k]) q[k] = t; if (t > q[k + 3]) q[k + 3] = t; }
      cells.push(start[b], start[b + 1] - start[b], 0, q[0], q[1] - 3, q[2], q[3], q[4] + 3, q[5]); }
    return { index: out, cells: cells };
  }

  /* ---------- kinds, shared with nature.js ---------- */
  var K = { GOLF: 0, FAIRWAY: 1, GREEN: 2, BUNKER: 3, LAWN: 4, PITCH: 5, TRACK: 6, POND: 7, POOL: 8, COPING: 9, WASH: 10, POLE: 11, HEAD: 12, SHORE: 13, CART: 14, ROUGH: 15, WORN: 16, PATH: 17, PLAY: 18 };
  // GENERIC is plain turf, HARD a plain hard court without the lines of any sport, DIRT plain earth
  var SPORT = { GENERIC: 0, SOCCER: 1, FOOTBALL: 2, BASEBALL: 3, TENNIS: 4, BASKETBALL: 5, PICKLEBALL: 6, VOLLEYBALL: 7, HARD: 8, DIRT: 9, SOFTBALL: 10, BEACH: 11 };
  /* what to draw for the sport the data names, at the size of its outline (L, W metres, area a); null: the data names none.
     A half court, a small-sided field or a sport whose lines we do not draw gets its plain surface */
  function sportOf(name, L, W, a, diamond) {
    var s = String(name || '').split(';')[0]; if (!s) return null;
    switch (s) {
      case 'tennis': return L >= 22 ? SPORT.TENNIS : SPORT.HARD;
      case 'basketball': return L >= 22 ? SPORT.BASKETBALL : SPORT.HARD;
      case 'pickleball': return L >= 12.5 ? SPORT.PICKLEBALL : SPORT.HARD;
      case 'volleyball': return L >= 17 ? SPORT.VOLLEYBALL : SPORT.HARD;
      case 'beachvolleyball': return SPORT.BEACH;
      case 'baseball': return diamond ? SPORT.BASEBALL : SPORT.GENERIC;
      case 'softball': return diamond ? SPORT.SOFTBALL : SPORT.GENERIC;
      case 'soccer': return L >= 60 && W >= 30 ? SPORT.SOCCER : SPORT.GENERIC;
      case 'american_football': return L >= 60 && W >= 30 ? SPORT.FOOTBALL : SPORT.GENERIC;
      case 'american_handball': case 'four_square': case 'tetherball': case 'shuffleboard': case 'skateboard': case 'roller_skating': case 'hopscotch': case 'table_tennis': case 'chess': return SPORT.HARD;
      case 'boules': case 'horseshoes': case 'equestrian': return SPORT.DIRT;
      case 'multi': return a < 1000 ? SPORT.HARD : SPORT.GENERIC;
    }
    return SPORT.GENERIC;
  }

  /* ---------- small geometry helpers on flat x,z rings ---------- */
  function ringArea(r) { var s = 0, n = r.length; for (var i = 0, j = n - 2; i < n; j = i, i += 2) s += r[j] * r[i + 1] - r[i] * r[j + 1]; return s / 2; }
  function inRing(x, z, r) { var c = false, n = r.length; for (var i = 0, j = n - 2; i < n; j = i, i += 2) { var az = r[i + 1], bz = r[j + 1]; if ((az > z) !== (bz > z) && x < (r[j] - r[i]) * (z - az) / (bz - az) + r[i]) c = !c; } return c; }
  function inPoly(x, z, P) { if (!inRing(x, z, P[0])) return false; for (var h = 1; h < P.length; h++) if (inRing(x, z, P[h])) return false; return true; }
  function bbox(r) { var b = [1e9, 1e9, -1e9, -1e9]; for (var i = 0; i < r.length; i += 2) { if (r[i] < b[0]) b[0] = r[i]; if (r[i] > b[2]) b[2] = r[i]; if (r[i + 1] < b[1]) b[1] = r[i + 1]; if (r[i + 1] > b[3]) b[3] = r[i + 1]; } return b; }
  function hash2(x, z) { var h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return h - Math.floor(h); }
  /* minimum-area rectangle over the ring's own edge directions: centre, axis (ux, uz) along the long side, L >= W */
  function obb(r) {
    var n = r.length, best = null;
    for (var i = 0; i < n; i += 2) {
      var j = (i + 2) % n, dx = r[j] - r[i], dz = r[j + 1] - r[i + 1], l = Math.sqrt(dx * dx + dz * dz); if (l < 0.5) continue;
      var ux = dx / l, uz = dz / l, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (var k = 0; k < n; k += 2) { var a = r[k] * ux + r[k + 1] * uz, b = -r[k] * uz + r[k + 1] * ux; if (a < a0) a0 = a; if (a > a1) a1 = a; if (b < b0) b0 = b; if (b > b1) b1 = b; }
      var ar = (a1 - a0) * (b1 - b0);
      if (!best || ar < best.ar) best = { ar: ar, ux: ux, uz: uz, a0: a0, a1: a1, b0: b0, b1: b1 };
    }
    if (!best) { var bb = bbox(r); return { cx: (bb[0] + bb[2]) / 2, cz: (bb[1] + bb[3]) / 2, L: bb[2] - bb[0] || 1, W: bb[3] - bb[1] || 1, ux: 1, uz: 0 }; }
    var am = (best.a0 + best.a1) / 2, bm = (best.b0 + best.b1) / 2, o = { cx: am * best.ux - bm * best.uz, cz: am * best.uz + bm * best.ux, L: best.a1 - best.a0, W: best.b1 - best.b0, ux: best.ux, uz: best.uz };
    if (o.W > o.L) { var t = o.L; o.L = o.W; o.W = t; var ux2 = -o.uz, uz2 = o.ux; o.ux = ux2; o.uz = uz2; }
    return o;
  }
  /* offset a ring inward (d > 0) or outward (d < 0), miters clamped; orientation independent */
  function offsetRing(r, d) {
    var n = r.length, out = new Float32Array(n), s = ringArea(r) > 0 ? 1 : -1;
    for (var i = 0; i < n; i += 2) {
      var p = (i - 2 + n) % n, q = (i + 2) % n;
      var ax = r[i] - r[p], az = r[i + 1] - r[p + 1], bx = r[q] - r[i], bz = r[q + 1] - r[i + 1];
      var la = Math.sqrt(ax * ax + az * az) || 1, lb = Math.sqrt(bx * bx + bz * bz) || 1;
      // inward normal of an edge (x,z) for a ring of sign s: s * (-z, x)
      var nax = -az / la * s, naz = ax / la * s, nbx = -bz / lb * s, nbz = bx / lb * s, mx = nax + nbx, mz = naz + nbz, ml = Math.sqrt(mx * mx + mz * mz);
      if (ml < 1e-3) { mx = nax; mz = naz; ml = 1; }
      mx /= ml; mz /= ml; var cosh = Math.max(0.35, mx * nax + mz * naz);
      out[i] = r[i] + mx * d / cosh; out[i + 1] = r[i + 1] + mz * d / cosh;
    }
    return out;
  }

  /* the Guide's own scene box (lng0, lat0, lng1, lat1) in tile-local metres: its nature is drawn by the Guide */
  function mercY(lat) { return (180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))) / 360; }
  function boxLocal(tile, b) {
    if (!b) return null; var n = Math.pow(2, tile.z), s = tile.size;
    function lx(lng) { return (((lng + 180) / 360) * n - tile.x - 0.5) * s; } function lz(lat) { return (mercY(lat) * n - tile.y - 0.5) * s; }
    var r = [lx(b[0]), lz(b[3]), lx(b[2]), lz(b[1])]; if (r[2] < -s / 2 || r[0] > s / 2 || r[3] < -s / 2 || r[1] > s / 2) return null; return r;
  }
  function blockedFn(env, box) { return function (x, z) { return (box && x > box[0] && x < box[2] && z > box[1] && z < box[3]) || env.inMask(x, z); }; }

  /* ---------- polygons of a feature, clipped to the tile ---------- */
  function polys(env, ft, e) {
    var out = [], P = env.classify(ft.rings);
    for (var p = 0; p < P.length; p++) {
      var o = env.clipRing(P[p][0], e); if (!o) continue; var rings = [o];
      for (var h = 1; h < P[p].length; h++) { var hr = env.clipRing(P[p][h], e); if (hr) rings.push(hr); }
      out.push(rings);
    }
    return out;
  }

  /* ---------- what a park is made of ---------- */
  function wild(p) { var s = p.subclass; return p['class'] === 'grass' && (s === 'scrub' || s === 'heath' || s === 'grassland' || s === 'shrubbery'); }   // natural cover: plants grow there
  function bare(p) { return p['class'] === 'sand' || p['class'] === 'rock'; }
  /* a "recreation ground" of 10 hectares or more in one tile with no field, court, play area or mown grass mapped in it is open land set aside, not a
     lawn: the dry ground east of the casinos at Primm (31 and 93 hectares) was drawn as a dark green wood. The lawns of that kind in the valley's
     parks are 4 hectares and less */
  function openLand(env, L, ft, P, e) {
    if (ft.props.subclass !== 'recreation_ground' || Math.abs(ringArea(P[0])) < 1e5) return false;
    function holds(list, test) { return (list || []).some(function (f) { return f.type === 3 && test(f.props) && polys(env, f, e).some(function (Q) { var c = env.centroid(Q[0]); return inPoly(c[0], c[1], P); }); }); }
    return !holds(L.landuse, function (q) { return /^(pitch|track|playground)$/.test(q['class']); }) && !holds(L.landcover, function (q) { return q['class'] === 'grass' && (q.subclass === 'grass' || q.subclass === 'garden'); });
  }
  /* the part of a convex piece (flat x,z) left of the line a to b, and the part right of it; null for none */
  function halves(p, ax, az, bx, bz) {
    var n = p.length, dx = bx - ax, dz = bz - az, l = Math.sqrt(dx * dx + dz * dz) || 1, A = [], B = [];
    for (var i = 0; i < n; i += 2) {
      var j = (i + 2) % n, da = (dx * (p[i + 1] - az) - dz * (p[i] - ax)) / l, db = (dx * (p[j + 1] - az) - dz * (p[j] - ax)) / l;
      if (da >= 0) A.push(p[i], p[i + 1]); if (da <= 0) B.push(p[i], p[i + 1]);
      if ((da > 0 && db < 0) || (da < 0 && db > 0)) { var t = da / (da - db), x = p[i] + (p[j] - p[i]) * t, z = p[i + 1] + (p[j + 1] - p[i + 1]) * t; A.push(x, z); B.push(x, z); }
    }
    return [A.length >= 6 && Math.abs(ringArea(A)) > 0.02 ? A : null, B.length >= 6 && Math.abs(ringArea(B)) > 0.02 ? B : null];
  }
  /* triangles of polygons, all turned the same way round, to be taken out of a lawn (Mesh.fill's cut) */
  function cutters(env, list) {
    var out = [];
    list.forEach(function (rings) {
      var flat = [], holes = []; rings.forEach(function (r, i) { if (i) holes.push(flat.length / 2); for (var t = 0; t < r.length; t++) flat.push(r[t]); });
      var I = env.earcut(flat, holes, 2);
      for (var s = 0; s + 2 < I.length; s += 3) { var T = [flat[2 * I[s]], flat[2 * I[s] + 1], flat[2 * I[s + 1]], flat[2 * I[s + 1] + 1], flat[2 * I[s + 2]], flat[2 * I[s + 2] + 1]], a = ringArea(T); if (Math.abs(a) < 0.05) continue;
        if (a < 0) T = [T[0], T[1], T[4], T[5], T[2], T[3]]; out.push({ t: T, b: bbox(T) }); }
    });
    return out;
  }
  /* a convex piece without the cutters: convex pieces again (never more than 80; past that the rest is left whole) */
  function without(pts, cut) {
    var list = [pts];
    for (var c = 0; c < cut.length && list.length && list.length < 80; c++) {
      var T = cut[c].t, B = cut[c].b, next = [];
      for (var i = 0; i < list.length; i++) {
        var p = list[i], b = bbox(p); if (b[0] >= B[2] || b[2] <= B[0] || b[1] >= B[3] || b[3] <= B[1]) { next.push(p); continue; }
        var rest = p, off = [];
        for (var k = 0; k < 6 && rest; k += 2) { var h = halves(rest, T[k], T[k + 1], T[(k + 2) % 6], T[(k + 3) % 6]); if (h[1]) off.push(h[1]); rest = h[0]; }
        if (!rest) next.push(p); else for (var q = 0; q < off.length; q++) next.push(off[q]);   // (no overlap after all: the piece stays as it was)
      }
      list = next;
    }
    return list;
  }

  /* ---------- the mesh being built for one tile ---------- */
  function Mesh(env) { this.env = env; this.P = []; this.A = []; this.U = []; this.I = []; this.gc = {}; }
  Mesh.prototype.g = function (x, z) { return this.env.ground(x, z); };
  Mesh.prototype.v = function (x, y, z, k, a, b, c, u0, u1, u2, u3) { this.P.push(x, y, z); this.A.push(k, a || 0, b || 0, c || 0); this.U.push(u0 || 0, u1 || 0, u2 || 0, u3 || 0); return this.P.length / 3 - 1; };
  /* a flat triangle on the ground, counter-clockwise from above */
  Mesh.prototype.flatTri = function (ax, az, bx, bz, cx, cz, off, attr) {
    var cy = (bz - az) * (cx - ax) - (bx - ax) * (cz - az); if (Math.abs(cy) < 1e-6) return;
    var A = this.fv(ax, az, off, attr), B = this.fv(bx, bz, off, attr), C = this.fv(cx, cz, off, attr);
    if (cy > 0) this.I.push(A, B, C); else this.I.push(A, C, B);
  };
  Mesh.prototype.fv = function (x, z, off, at) { var u = at.uv ? at.uv(x, z) : null; return this.v(x, this.g(x, z) + off, z, at.k, at.a, at.b, at.c, u ? u[0] : 0, u ? u[1] : 0, at.L || 0, at.W || 0); };
  /* fill polygons (rings: outer + holes) on the ground, split by a grid so they follow the terrain */
  Mesh.prototype.fill = function (rings, off, attr, cell, cut) {   // cut: cutters() to leave out
    this.cut = cut && cut.length ? cut : null; var flat = [], holes = [];
    for (var r = 0; r < rings.length; r++) { if (r) holes.push(flat.length / 2); for (var t = 0; t < rings[r].length; t++) flat.push(rings[r][t]); }
    var tri = this.env.earcut(flat, holes, 2);
    for (var s = 0; s < tri.length; s += 3) {
      var ax = flat[2 * tri[s]], az = flat[2 * tri[s] + 1], bx = flat[2 * tri[s + 1]], bz = flat[2 * tri[s + 1] + 1], cx = flat[2 * tri[s + 2]], cz = flat[2 * tri[s + 2] + 1];
      this.gridTri(ax, az, bx, bz, cx, cz, off, attr, cell || 40);
    }
    this.cut = null;
  };
  Mesh.prototype.lay = function (pts, off, attr) { if (!this.cut) { this.piece(pts, off, attr, 0); return; } var W = without(pts, this.cut); for (var i = 0; i < W.length; i++) this.piece(W[i], off, attr, 0); };
  Mesh.prototype.gridTri = function (ax, az, bx, bz, cx, cz, off, attr, cell) {
    var x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz);
    var i0 = Math.floor(x0 / cell), i1 = Math.floor(x1 / cell), j0 = Math.floor(z0 / cell), j1 = Math.floor(z1 / cell);
    if (i0 === i1 && j0 === j1) { this.lay([ax, az, bx, bz, cx, cz], off, attr); return; }
    for (var i = i0; i <= i1; i++) for (var j = j0; j <= j1; j++) {
      var pts = clipPoly([ax, az, bx, bz, cx, cz], i * cell, j * cell, (i + 1) * cell, (j + 1) * cell); if (pts) this.lay(pts, off, attr);
    }
  };
  /* where the ground must stay clear: the masks of the tile (development sites, hand-built places) and the Guide's box */
  Mesh.prototype.setClear = function (tile) {
    var G = tile.guide || null, list = [];
    (tile.masks || []).forEach(function (r) { var b = bbox(r);
      if (G && Math.abs(b[0] - G[0]) < 2 && Math.abs(b[2] - G[2]) < 2 && Math.abs(b[1] - G[1]) < 2 && Math.abs(b[3] - G[3]) < 2) return;   // the Guide's box itself
      list.push({ r: r, b: b }); });
    (this.env.cuts || []).forEach(function (c) { list.push({ r: c.ring, b: bbox(c.ring) }); });   // and no lawn, pond or wash in a ground cut
    this.clear = { G: G, list: list };
  };
  Mesh.prototype.cleared = function (x, z) { var C = this.clear; if (!C) return false; var G = C.G;
    if (G && x > G[0] && x < G[2] && z > G[1] && z < G[3]) return true;
    for (var i = 0; i < C.list.length; i++) { var m = C.list[i], b = m.b; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; if (inRing(x, z, m.r)) return true; } return false; };
  /* a convex piece of a shape: emitted, dropped, or split smaller where it meets the edge of a cleared area */
  Mesh.prototype.piece = function (pts, off, attr, depth) {
    var C = this.clear, b = bbox(pts), hit = false;
    if (C) {
      var G = C.G; if (G && b[0] >= G[0] && b[2] <= G[2] && b[1] >= G[1] && b[3] <= G[3]) return;
      for (var i = 0; i < C.list.length; i++) { var mb = C.list[i].b; if (b[0] < mb[2] && b[2] > mb[0] && b[1] < mb[3] && b[3] > mb[1]) { hit = true; break; } }
    }
    if (hit) {
      var w = b[2] - b[0], h = b[3] - b[1], n = pts.length / 2, inside = 0;
      for (var k = 0; k < pts.length; k += 2) if (this.cleared(pts[k], pts[k + 1])) inside++;
      if (inside === n && Math.max(w, h) < 12) return;
      if (Math.max(w, h) > 2.5 && depth < 6) {
        var mx = (b[0] + b[2]) / 2, mz = (b[1] + b[3]) / 2, Q = [[b[0], b[1], mx, mz], [mx, b[1], b[2], mz], [b[0], mz, mx, b[3]], [mx, mz, b[2], b[3]]];
        for (var q = 0; q < 4; q++) { var sp = clipPoly(pts, Q[q][0], Q[q][1], Q[q][2], Q[q][3]); if (sp) this.piece(sp, off, attr, depth + 1); }
        return;
      }
      var cx = 0, cz = 0; for (var k2 = 0; k2 < pts.length; k2 += 2) { cx += pts[k2]; cz += pts[k2 + 1]; } if (this.cleared(cx / n, cz / n)) return;
    }
    for (var t = 2; t + 3 < pts.length; t += 2) this.flatTri(pts[0], pts[1], pts[t], pts[t + 1], pts[t + 2], pts[t + 3], off, attr);
  };
  function clipPoly(p, x0, z0, x1, z1) {
    for (var s = 0; s < 4; s++) {
      var o = [], n = p.length; if (n < 6) return null;
      for (var i = 0; i < n; i += 2) {
        var j = (i + 2) % n, ax = p[i], az = p[i + 1], bx = p[j], bz = p[j + 1];
        var da = s === 0 ? ax - x0 : s === 1 ? x1 - ax : s === 2 ? az - z0 : z1 - az, db = s === 0 ? bx - x0 : s === 1 ? x1 - bx : s === 2 ? bz - z0 : z1 - bz;
        if (da >= 0) o.push(ax, az);
        if ((da >= 0) !== (db >= 0)) { var t = da / (da - db); o.push(ax + (bx - ax) * t, az + (bz - az) * t); }
      }
      p = o;
    }
    return p.length >= 6 ? p : null;
  }
  /* a vertical box (floodlight pole and head), normals out */
  Mesh.prototype.box = function (x, y0, z, hx, hz, h, ux, uz, k, a) {
    var vx = -uz, vz = ux, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], self = this;
    function P(i, y) { var q = c[i]; return [x + ux * q[0] * hx + vx * q[1] * hz, y, z + uz * q[0] * hx + vz * q[1] * hz]; }
    for (var i = 0; i < 4; i++) {
      var j = (i + 1) % 4, A = P(i, y0), B = P(j, y0), C = P(j, y0 + h), D = P(i, y0 + h);
      var b = self.P.length / 3; [A, B, C, D].forEach(function (p, q) { self.v(p[0], p[1], p[2], k, a, q > 1 ? 1 : 0, 0); });
      // outward winding: check against the box centre
      var ex = B[0] - A[0], ez = B[2] - A[2], nx = ez, nz = -ex, mx = (A[0] + B[0]) / 2 - x, mz = (A[2] + B[2]) / 2 - z;
      if (nx * mx + nz * mz > 0) self.I.push(b, b + 2, b + 1, b, b + 3, b + 2); else self.I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    var t = self.P.length / 3, T = [P(0, y0 + h), P(1, y0 + h), P(2, y0 + h), P(3, y0 + h)];
    T.forEach(function (p) { self.v(p[0], p[1], p[2], k, a, 1, 0); });
    var cy = (T[1][2] - T[0][2]) * (T[2][0] - T[0][0]) - (T[1][0] - T[0][0]) * (T[2][2] - T[0][2]);
    if (cy > 0) self.I.push(t, t + 1, t + 2, t, t + 2, t + 3); else self.I.push(t, t + 2, t + 1, t, t + 3, t + 2);
  };
  Mesh.prototype.out = function () {
    if (!this.I.length) return null;
    var nv = this.P.length / 3;
    return { position: new Float32Array(this.P), aK: new Float32Array(this.A), aU: new Float32Array(this.U), index: nv < 65535 ? new Uint16Array(this.I) : new Uint32Array(this.I) };
  };

  /* flood detention basins that the map data calls standing water. The data's kind for all of them is "pond" (it puts ponds, basins and treatment
     pools under that one name); most carry its mark for water that comes and goes ("intermittent") and are left to the land layer as dry ground,
     but these do not, and were drawn as flat black water. Chosen by the data's own number: every "pond" of 5 hectares or more in the valley
     without the mark, whose floor in the elevation data also rises and falls by about 3 m or more, where the real ponds (Sunset Park,
     the Henderson bird ponds, the Wetlands) are smaller and lie flatter; through some of them the same data draws tracks. That they stand
     dry is our reading, not a published fact */
  var DRY_POND = { 463207203: 1, 27500589: 1, 27550026: 1, 27696763: 1, 617019119: 1, 39350439: 1, 463487015: 1 };
  function dryBasin(p) { return p['class'] !== 'river' && (!!p.intermittent || DRY_POND[p.id] === 1); }

  /* lakes and the river that the far view draws (Lake Mead, Lake Mohave, the Colorado): not ours */
  function bigWater(env, ring, area) {
    var c = env.centroid(ring), ll = env.toLngLat(c[0], c[1]);
    if (ll[0] > -114.965 && ll[0] < -114.895 && ll[1] > 36.08 && ll[1] < 36.135) return false;   // Lake Las Vegas is ours
    if (ll[0] > -114.86 && ll[1] < 36.62) return true;                                             // Lake Mead, Lake Mohave, the river by Laughlin
    return area > 2.5e6;
  }

  /* ======================================================================================================
     nature-ground: golf, parks, fields, ponds, washes, pools (mesh), plus lists of pools, glows and lamps
     ====================================================================================================== */
  VDMW.define('nature-ground', function (tile, env, params) {
    var CELL = params.phone ? 70 : 40, e = tile.size / 2, M = new Mesh(env), L = tile.layers, seed0 = (tile.x * 73856093) ^ (tile.y * 19349663);
    var poolsOut = [], glows = [], heads = [], stats = {}, box = tile.guide || boxLocal(tile, params.box), blocked = blockedFn(env, box);
    M.setClear(tile);
    function stat(k) { stats[k] = (stats[k] || 0) + 1; }
    var golf = [], greens = [], fwyC = [], collars = [];
    (L.landcover || []).forEach(function (ft) {
      if (ft.type !== 3) return; var c = ft.props['class'], s = ft.props.subclass; stat('lc:' + c + '/' + s);
      if (c === 'grass' && s === 'golf_course') polys(env, ft, e).forEach(function (P) { golf.push(P); });
    });
    function inGolf(x, z) { for (var i = 0; i < golf.length; i++) if (inPoly(x, z, golf[i])) return true; return false; }
    function inBox(x, z) { return box && x > box[0] && x < box[2] && z > box[1] && z < box[3]; }
    // a shape is left out when a hand-built model stands on it; one that crosses into the Guide's box is kept (the shader cuts it at the edge)
    function masked(P) { var c = env.centroid(P[0]); if (box) { var bb = bbox(P[0]); if (bb[0] > box[0] && bb[2] < box[2] && bb[1] > box[1] && bb[3] < box[3]) return true; if (inBox(c[0], c[1])) return false; } return Math.abs(ringArea(P[0])) < 20000 && env.inMask(c[0], c[1]); }
    // scrub, sand and rock mapped inside a park: no lawn there, the land's own ground shows; and the green areas that paths are drawn in
    var dry = [], green = []; (L.landcover || []).forEach(function (ft) { if (ft.type === 3 && (wild(ft.props) || bare(ft.props))) polys(env, ft, e).forEach(function (P) { dry.push(P); }); });
    var dryCut = cutters(env, dry);
    function inDry(x, z) { for (var i = 0; i < dryCut.length; i++) { var b = dryCut[i].b; if (x > b[0] && x < b[2] && z > b[1] && z < b[3] && inRing(x, z, dryCut[i].t)) return true; } return false; }
    // and no lawn over the roads and parking lots inside a park: it hid their asphalt, and the parked cars stood on grass
    var parkCut = dryCut, parks = []; (L.landcover || []).forEach(function (ft) { if (ft.type === 3 && ft.props['class'] === 'grass' && /^(park|recreation_ground)$/.test(ft.props.subclass)) polys(env, ft, e).forEach(function (P) { parks.push({ P: P, b: bbox(P[0]) }); }); });
    if (parks.length) { var paved = []; (L.transportation || []).forEach(function (ft) {
      var q = ft.props, c = q['class']; if (ft.type !== 2 || q.brunnel || !/^(service|minor|tertiary|secondary|primary)$/.test(c)) return; var lot = q.service === 'parking_aisle', w = lot ? 18.5 : c === 'service' ? (q.service === 'driveway' ? 4 : q.service === 'alley' ? 5 : 6) : wayWidth(q);
      ft.rings.forEach(function (line) { env.clipLine(line, e).forEach(function (R) { for (var i = 0; i + 3 < R.length; i += 2) {
        var ax = R[i], az = R[i + 1], bx = R[i + 2], bz = R[i + 3], dx = bx - ax, dz = bz - az, l = Math.sqrt(dx * dx + dz * dz); if (l < 0.3) continue; var mx = (ax + bx) / 2, mz = (az + bz) / 2;
        if (!parks.some(function (g) { return [[ax, az], [mx, mz], [bx, bz]].some(function (p) { return p[0] > g.b[0] && p[0] < g.b[2] && p[1] > g.b[1] && p[1] < g.b[3] && inPoly(p[0], p[1], g.P); }); })) continue;
        dx /= l; dz /= l; var x = lot ? 0 : w * 0.25, hx = -dz * w / 2, hz = dx * w / 2; ax -= dx * x; az -= dz * x; bx += dx * x; bz += dz * x;
        paved.push([[ax - hx, az - hz, bx - hx, bz - hz, bx + hx, bz + hz, ax + hx, az + hz]]); } }); }); });
      parkCut = dryCut.concat(cutters(env, paved)); }
    // golf courses: the course, then fairways and greens, then bunkers (each a level above, see the shader)
    (L.landcover || []).forEach(function (ft) {
      if (ft.type !== 3) return; var c = ft.props['class'], s = ft.props.subclass;
      if (c === 'grass' && s !== 'golf_course' && s !== 'scrub' && s !== 'heath' && s !== 'grassland' && s !== 'shrubbery') {
        polys(env, ft, e).forEach(function (P) {
          if (masked(P)) return; var a = Math.abs(ringArea(P[0])); if (a < 25) return;
          var cc = env.centroid(P[0]), g = golf.length && inGolf(cc[0], cc[1]);
          if (g) { fwyC.push([cc[0], cc[1], a]); var o = obb(P[0]), compact = a < 1600 && o.L < 2.2 * o.W; collars.push([P[0], compact ? 7 : Math.min(22, 8 + Math.sqrt(a) * 0.12)]); M.fill(P, 0.03, { k: compact ? K.GREEN : K.FAIRWAY, a: Math.atan2(o.uz, o.ux), b: hash2(cc[0], cc[1]) }, CELL); if (compact) greens.push(cc); }
          else { var park = s === 'park' || s === 'recreation_ground'; if (openLand(env, L, ft, P, e)) { stat('open-land'); return; }
            if (park || a > 1500) green.push({ P: P, b: bbox(P[0]) });
            M.fill(P, 0.03, { k: K.LAWN, a: park ? 1 : 0, b: hash2(cc[0], cc[1]) }, CELL, park ? parkCut : null);
            if ((s === 'park' || s === 'recreation_ground') && a > 1500) band(P[0], 3 + Math.min(4, Math.sqrt(a) * 0.02), K.WORN, dryCut.length ? inDry : null); }
        });
      } else if (c === 'sand') {
        polys(env, ft, e).forEach(function (P) {
          var cc = env.centroid(P[0]); if (!golf.length || !inGolf(cc[0], cc[1]) || masked(P)) return;
          if (Math.abs(ringArea(P[0])) > 6000) return;
          M.fill(P, 0.03, { k: K.BUNKER, b: hash2(cc[0], cc[1]) }, CELL);
        });
      }
    });

    // a course whose fairways are not mapped gets the Guide's winding fairways drawn in the shader instead
    // the old courses near the centre are grass from edge to edge; the newer desert courses are ribbons of grass through the
    // desert (their rough is drawn as a collar round each fairway and green, and the desert ground shows between the holes)
    var tl = env.toLngLat(0, 0), dkm0 = Math.sqrt(Math.pow((tl[0] + 115.15) * 90, 2) + Math.pow((tl[1] - 36.14) * 111, 2)), desert = dkm0 > 9 ? 1 : 0;
    golf.forEach(function (P) { if (masked(P)) { stat('golf-masked'); return; } stat('golf'); var fa = 0; fwyC.forEach(function (c) { if (inPoly(c[0], c[1], P)) fa += c[2]; });
      // mapped when the fairways cover a real share of the course; a few tees or lawns alone do not count
      M.fill(P, 0.03, { k: K.GOLF, a: fa > 0.12 * Math.abs(ringArea(P[0])) ? 0 : 1, b: desert }, CELL); });
    if (desert) collars.forEach(function (c) { band(c[0], -c[1], K.ROUGH); });
    // cart paths: the paths inside the courses, pale concrete
    if (golf.length) (L.transportation || []).forEach(function (ft) {
      if (ft.type !== 2) return; var c = ft.props['class']; if (c !== 'path' && c !== 'track' && c !== 'service') return;
      ft.rings.forEach(function (line) { env.clipLine(line, e).forEach(function (R) {
        var mx = (R[0] + R[R.length - 2]) / 2, mz = (R[1] + R[R.length - 1]) / 2; if (!inGolf(mx, mz) && !inGolf(R[0], R[1])) return;
        strip(R, c === 'service' ? 3.5 : 2.4, 0, K.CART); }); });
    });
    // water: ponds and small lakes; swimming pools
    (L.water || []).forEach(function (ft) {
      if (ft.type !== 3) return; var c = ft.props['class']; stat('w:' + c);
      polys(env, ft, e).forEach(function (P) {
        var r = P[0], a = Math.abs(ringArea(r)); if (a < 3) return;
        if (masked(P)) return;
        if (c === 'swimming_pool') { var pc = env.centroid(r); if (blocked(pc[0], pc[1])) return; }
        if (c === 'swimming_pool') { pool(P, a); return; }
        if (c === 'river' && a > 60000) return;
        if (bigWater(env, r, a)) return;
        var cc = env.centroid(r);
        // an intermittent "lake" in this valley is a flood detention basin or a dry lot: bare ground most of the year. It is left to the
        // land layer's own desert soil (its tone, grain and relief); a fill here drew it as a pale flat board with a hard rim
        if (dryBasin(ft.props)) { stat('basin'); return; }
        M.fill(P, 0.05, { k: K.POND, a: Math.min(1, Math.sqrt(a) / 300), b: hash2(cc[0], cc[1]) }, CELL);
        // a soft shore: damp ground going down to the water, round the outer ring and every island
        P.forEach(function (ring) { band(ring, -Math.min(3, 0.8 + Math.sqrt(a) * 0.02), K.SHORE); });
      });
    });
    function pool(P, a) {
      var r = P[0], o = obb(r), cc = [o.cx, o.cz], sd = hash2(cc[0] + seed0 * 1e-6, cc[1]), gy = env.ground(cc[0], cc[1]);
      poolsOut.push(o.cx, gy + 0.05, o.cz, sd, o.L / 2, o.W / 2, Math.atan2(o.uz, o.ux), a);
      if (a > 2500) return;                    // a very big "pool" is a water park or a mapping error: far view only
      // water: an edge band (0 at the wall, 1 inside) then the centre
      var d = Math.min(0.9, Math.max(0.25, Math.sqrt(a) * 0.09)), inner = offsetRing(r, d), n = r.length;
      var at = { k: K.POOL, b: sd, c: Math.min(1, a / 400) };
      for (var i = 0; i < n; i += 2) {
        var j = (i + 2) % n, b = M.P.length / 3, y = env.ground(r[i], r[i + 1]) + 0.05, yj = env.ground(r[j], r[j + 1]) + 0.05;
        M.v(r[i], y, r[i + 1], K.POOL, 0, sd, at.c); M.v(r[j], yj, r[j + 1], K.POOL, 0, sd, at.c); M.v(inner[j], yj, inner[j + 1], K.POOL, 1, sd, at.c); M.v(inner[i], y, inner[i + 1], K.POOL, 1, sd, at.c);
        var cy = (r[j + 1] - r[i + 1]) * (inner[j] - r[i]) - (r[j] - r[i]) * (inner[j + 1] - r[i + 1]);
        if (cy > 0) M.I.push(b, b + 1, b + 2, b, b + 2, b + 3); else M.I.push(b, b + 2, b + 1, b, b + 3, b + 2);
      }
      var tri = env.earcut(inner, null, 2);
      for (var s = 0; s < tri.length; s += 3) { var A = tri[s], B = tri[s + 1], C = tri[s + 2]; M.flatTri(inner[2 * A], inner[2 * A + 1], inner[2 * B], inner[2 * B + 1], inner[2 * C], inner[2 * C + 1], 0.05, { k: K.POOL, a: 1, b: sd, c: at.c }); }
      // the pale coping round it
      var cop = offsetRing(r, -Math.min(0.9, 0.35 + Math.sqrt(a) * 0.04));
      for (var i2 = 0; i2 < n; i2 += 2) {
        var j2 = (i2 + 2) % n, b2 = M.P.length / 3, y2 = env.ground(r[i2], r[i2 + 1]) + 0.05, yj2 = env.ground(r[j2], r[j2 + 1]) + 0.05;
        M.v(cop[i2], y2, cop[i2 + 1], K.COPING, 0, sd); M.v(cop[j2], yj2, cop[j2 + 1], K.COPING, 0, sd); M.v(r[j2], yj2, r[j2 + 1], K.COPING, 1, sd); M.v(r[i2], y2, r[i2 + 1], K.COPING, 1, sd);
        var cy2 = (cop[j2 + 1] - cop[i2 + 1]) * (r[j2] - cop[i2]) - (cop[j2] - cop[i2]) * (r[j2 + 1] - cop[i2 + 1]);
        if (cy2 > 0) M.I.push(b2, b2 + 1, b2 + 2, b2, b2 + 2, b2 + 3); else M.I.push(b2, b2 + 2, b2 + 1, b2, b2 + 3, b2 + 2);
      }
    }

    /* a band along a ring from the ring (aK.y 1) to its offset (aK.y 0), counter-clockwise from above */
    function band(r, d, kind, skip) {
      var o = offsetRing(r, d), n = r.length;
      for (var i = 0; i < n; i += 2) {
        var j = (i + 2) % n, E2 = e - 0.05; if ((Math.abs(r[i]) > E2 && Math.abs(r[j]) > E2 && r[i] * r[j] > 0) || (Math.abs(r[i + 1]) > E2 && Math.abs(r[j + 1]) > E2 && r[i + 1] * r[j + 1] > 0)) continue;
        if (M.cleared((r[i] + r[j]) / 2, (r[i + 1] + r[j + 1]) / 2) || M.cleared(o[i], o[i + 1])) continue;
        if (skip && (skip((r[i] + r[j]) / 2, (r[i + 1] + r[j + 1]) / 2) || skip((o[i] + o[j]) / 2, (o[i + 1] + o[j + 1]) / 2))) continue;
        var b = M.P.length / 3, y = env.ground(r[i], r[i + 1]) + 0.03, yj = env.ground(r[j], r[j + 1]) + 0.03;
        M.v(o[i], y, o[i + 1], kind, 0); M.v(o[j], yj, o[j + 1], kind, 0); M.v(r[j], yj, r[j + 1], kind, 1); M.v(r[i], y, r[i + 1], kind, 1);
        var cy = (o[j + 1] - o[i + 1]) * (r[j] - o[i]) - (o[j] - o[i]) * (r[j + 1] - o[i + 1]);
        if (cy > 0) M.I.push(b, b + 1, b + 2, b, b + 2, b + 3); else M.I.push(b, b + 2, b + 1, b, b + 3, b + 2);
      }
    }
    // play areas: the mapped outline as one plain soft surface inside a low pale kerb. What stands on it is not in the data, so nothing does.
    // (an outline over 3000 square metres is a whole play park, lawns and all, not one surface: left as it was)
    (L.landuse || []).forEach(function (ft) {
      if (ft.type !== 3 || ft.props['class'] !== 'playground') return;
      polys(env, ft, e).forEach(function (P) { var a = Math.abs(ringArea(P[0])), c = env.centroid(P[0]); if (a < 15 || a > 3000 || masked(P) || blocked(c[0], c[1])) return;
        stat('play'); M.fill(P, 0.1, { k: K.PLAY, a: 0, b: hash2(c[0], c[1]) }, CELL); kerb(P[0], 0.3, 0.2); });
    });
    function kerb(r, w, h) {
      var o = offsetRing(r, w), n = r.length, s = ringArea(r) > 0, E2 = e - 0.05;
      for (var i = 0; i < n; i += 2) {
        var j = (i + 2) % n; if ((Math.abs(r[i]) > E2 && Math.abs(r[j]) > E2 && r[i] * r[j] > 0) || (Math.abs(r[i + 1]) > E2 && Math.abs(r[j + 1]) > E2 && r[i + 1] * r[j + 1] > 0) || M.cleared((r[i] + r[j]) / 2, (r[i + 1] + r[j + 1]) / 2)) continue;
        var y = env.ground(r[i], r[i + 1]), yj = env.ground(r[j], r[j + 1]), b = M.P.length / 3;
        M.v(r[i], y, r[i + 1], K.PLAY, 1); M.v(r[j], yj, r[j + 1], K.PLAY, 1); M.v(r[j], yj + h, r[j + 1], K.PLAY, 1); M.v(r[i], y + h, r[i + 1], K.PLAY, 1); M.v(o[j], yj + h, o[j + 1], K.PLAY, 1); M.v(o[i], y + h, o[i + 1], K.PLAY, 1);
        if (s) M.I.push(b, b + 2, b + 1, b, b + 3, b + 2, b + 3, b + 4, b + 2, b + 3, b + 5, b + 4); else M.I.push(b, b + 1, b + 2, b, b + 2, b + 3, b + 3, b + 2, b + 4, b + 3, b + 4, b + 5);
      }
    }
    // the sports the data names: points inside the outlines (one that names none is no help)
    var named = []; (L.poi || []).forEach(function (ft) { if (ft.type === 1 && ft.props['class'] === 'pitch' && ft.props.subclass) named.push([ft.rings[0][0], ft.rings[0][1], ft.props.subclass]); });
    function namedSport(r, raw) {   // the named point inside the outline (also outside this tile, where the outline runs on), nearest the middle
      var c = env.centroid(raw), best = null, bd = 1e9;
      for (var i = 0; i < named.length; i++) { var q = named[i], d = Math.hypot(q[0] - c[0], q[1] - c[1]); if (d < bd && (d < 4 || inRing(q[0], q[1], raw) || inRing(q[0], q[1], r))) { bd = d; best = q[2]; } }
      return best;
    }
    // sports fields and running tracks
    (L.landuse || []).forEach(function (ft) {
      if (ft.type !== 3) return; var c = ft.props['class']; stat('lu:' + c);
      if (c !== 'pitch' && c !== 'track') return;
      env.classify(ft.rings).forEach(function (raw) { var P = polys(env, { rings: raw }, e)[0]; if (!P) return;
        var r = P[0], a = Math.abs(ringArea(r)); if (a < 60 || masked(P)) return;
        var o = obb(r), fill = a / Math.max(1, o.L * o.W), cc = env.centroid(r), sd = hash2(cc[0] * 1.37 + 0.11, cc[1] * 0.73 + seed0 * 1e-7);
        if (c === 'track') {
          if (a < 4000 || o.L < 100) return;
          var tf = frame(o); M.fill(P, 0.03, { k: K.TRACK, a: 0, b: sd, uv: tf, L: o.L, W: o.W }, 30);
          return;
        }
        var sport = SPORT.GENERIC, fr = frame(o), apex = null;
        var ow = obb(raw[0]), aw = Math.abs(ringArea(raw[0])), name = namedSport(r, raw[0]), ball = /^(baseball|softball)/.test(name || '');   // measured on the outline as the data has it, past the tile's edge too
        if (aw > 1500 && (ball || (aw / (ow.L * ow.W) < 0.86 && ow.L / ow.W < 1.45))) { apex = findApex(raw[0], ow.L); if (apex) sport = SPORT.BASEBALL; }
        // the data's own sport wins. Where it names none: a ball diamond is known by its fan shape (of 67 fans with a named sport 66 are baseball or
        // softball), a shape of a court's size is a plain hard court with no lines, anything else plain turf. Nothing is decided by dice
        var says = sportOf(name, ow.L, ow.W, aw, !!apex);
        if (says !== null) sport = says; else if (!apex && ow.L >= 15 && ow.L <= 42 && ow.W >= 7 && ow.W <= 22 && ow.L / ow.W > 1.5) sport = SPORT.HARD;
        if (sport !== SPORT.BASEBALL && sport !== SPORT.SOFTBALL) apex = null;
        stat('sport:' + sport + (says === null ? '?' : ''));
        if (apex) fr = apexFrame(apex);
        // floodlit: about half of the real fields, fewer of the small courts, seeded so it never changes
        var big = a > 2500, lit = big ? sd < 0.55 : (a > 250 && sd < 0.32);
        M.fill(P, 0.12, { k: K.PITCH, a: sport, b: lit ? 1 : 0, c: sd, uv: fr, L: apex ? apex.r : o.L, W: apex ? apex.r : o.W }, 30);
        if (!lit) return;
        stats.lit = (stats.lit || 0) + 1;
        var col = sd < 0.25 ? [1.0, 0.86, 0.66] : [0.88, 0.94, 1.0];   // a few older metal-halide fields are warmer
        glows.push(o.cx, env.ground(o.cx, o.cz) + 0.14, o.cz, Math.atan2(o.uz, o.ux), o.L / 2 + (big ? 22 : 8), o.W / 2 + (big ? 22 : 8), col[0], col[1], col[2], big ? 0.16 : 0.12, 1);
        towers(o, big, apex, col, sd);
      });
    });
    function frame(o) { return function (x, z) { var dx = x - o.cx, dz = z - o.cz; return [dx * o.ux + dz * o.uz, -dx * o.uz + dz * o.ux]; }; }
    function apexFrame(ap) { return function (x, z) { var dx = x - ap.x, dz = z - ap.z; return [dx * ap.ux + dz * ap.uz, -dx * ap.uz + dz * ap.ux]; }; }
    /* a ball diamond is a fan: home plate is where its two long straight sides meet at about 90 degrees, also when the corner itself is cut off behind
       the plate, as most are mapped. (The corner with the longest sides was taken before: on a cut-off corner that was often a corner out by the
       fence, and the infield lay at the wrong end.) r may run on past the tile; a side that is only the cut of the map data's own edge does not count */
    function findApex(r, size) {
      var n = r.length, S = [], lim = e * 1.03, i, k;
      for (i = 0; i < n; i += 2) {
        var j = (i + 2) % n, dx = r[j] - r[i], dz = r[j + 1] - r[i + 1], l = Math.sqrt(dx * dx + dz * dz); if (l < 0.5) continue;
        if ((Math.abs(r[i]) > lim && Math.abs(r[j]) > lim) || (Math.abs(r[i + 1]) > lim && Math.abs(r[j + 1]) > lim)) { S.push(null); continue; }
        dx /= l; dz /= l; var p = S[S.length - 1];
        if (p && p.ux * dx + p.uz * dz > 0.9945) { p.bx = r[j]; p.bz = r[j + 1]; var ex = p.bx - p.ax, ez = p.bz - p.az; p.l = Math.sqrt(ex * ex + ez * ez) || 1; p.ux = ex / p.l; p.uz = ez / p.l; }   // the same side going on (6 degrees)
        else S.push({ ax: r[i], az: r[i + 1], bx: r[j], bz: r[j + 1], ux: dx, uz: dz, l: l });
      }
      S = S.filter(function (q) { return q && q.l >= size * 0.5; });
      var best = null;
      for (i = 0; i < S.length; i++) for (k = 0; k < S.length; k++) { if (i === k) continue; var A = S[i], C = S[k], cosA = A.ux * C.ux + A.uz * C.uz; if (Math.abs(cosA) > 0.26) continue;
        var den = A.ux * C.uz - A.uz * C.ux, t = ((C.ax - A.ax) * C.uz - (C.az - A.az) * C.ux) / den, x = A.ax + A.ux * t, z = A.az + A.uz * t;   // where side A, going on past its end, meets side C before its start
        var gA = t - A.l, gC = (C.ax - x) * C.ux + (C.az - z) * C.uz; if (gA < -1 || gC < -1 || gA > size * 0.25 || gC > size * 0.25) continue;
        var sc = Math.min(A.l, C.l); if (!best || sc > best.sc) best = { sc: sc, x: x, z: z, dx: C.ux - A.ux, dz: C.uz - A.uz }; }
      if (!best) return null;
      var bl = Math.sqrt(best.dx * best.dx + best.dz * best.dz) || 1, rr = 0;
      for (k = 0; k < n; k += 2) { var fx = r[k] - best.x, fz = r[k + 1] - best.z; rr = Math.max(rr, Math.sqrt(fx * fx + fz * fz)); }
      return { x: best.x, z: best.z, ux: best.dx / bl, uz: best.dz / bl, r: rr };
    }
    function centroidOf(r) { return env.centroid(r); }
    /* 4 to 6 light towers round a lit field, heads aimed at it */
    function towers(o, big, apex, col, sd) {
      var list = [];
      if (apex) {
        var R = apex.r, ux = apex.ux, uz = apex.uz, vx = -uz, vz = ux;
        [[-0.12, 0.9], [-0.12, -0.9], [0.45, 0.62], [0.45, -0.62], [0.95, 0.5], [0.95, -0.5]].forEach(function (q, i) {
          var a = q[0] * R, b = q[1] * R * (q[0] < 0 ? 0.32 : 1);
          if (q[0] > 0) { var ang = Math.atan2(q[1], 1) * (q[0] > 0.6 ? 0.82 : 0.95), rr = R * (q[0] > 0.6 ? 1.04 : 0.62); a = Math.cos(ang) * rr * 0.98; b = Math.sin(ang) * rr * (q[0] > 0.6 ? 1 : 1.25) + (q[1] > 0 ? 6 : -6); }
          list.push([apex.x + ux * a + vx * b, apex.z + uz * a + vz * b]);
        });
      } else {
        var n = big ? (o.L > 95 ? 3 : 2) : (o.L > 40 ? 2 : 1), off = big ? 6 : 2.5;
        for (var s = -1; s <= 1; s += 2) for (var i = 0; i < n; i++) {
          var t = n === 1 ? 0 : n === 2 ? (i ? 0.3 : -0.3) : (i - 1) * 0.42, a2 = t * o.L, b2 = s * (o.W / 2 + off);
          list.push([o.cx + o.ux * a2 - o.uz * b2, o.cz + o.uz * a2 + o.ux * b2]);
        }
      }
      var H = big ? 22 + 6 * sd : 11 + 3 * sd, tx = apex ? apex.x + apex.ux * apex.r * 0.4 : o.cx, tz = apex ? apex.z + apex.uz * apex.r * 0.4 : o.cz;
      list.forEach(function (p) {
        var x = p[0], z = p[1]; if (Math.abs(x) > e || Math.abs(z) > e || blocked(x, z)) return;
        var g = env.ground(x, z), dx = tx - x, dz = tz - z, l = Math.sqrt(dx * dx + dz * dz) || 1, ux = dx / l, uz = dz / l;
        M.box(x, g - 0.5, z, 0.28, 0.28, H + 0.5, ux, uz, K.POLE, H);
        var hw = big ? 2.2 : 1.1;
        M.box(x + ux * 0.5, g + H - 0.2, z + uz * 0.5, 0.25, hw, big ? 1.6 : 0.9, ux, uz, K.HEAD, 1);
        heads.push(x + ux * 0.8, g + H + (big ? 0.6 : 0.3), z + uz * 0.8, big ? 1 : 0.6, col[0], col[1], col[2], ux, uz);
      });
    }

    // pool halos: the water's glow on the deck round it
    for (var pi = 0; pi < poolsOut.length; pi += 8) {
      var hx = poolsOut[pi + 4], hz = poolsOut[pi + 5];
      glows.push(poolsOut[pi], poolsOut[pi + 1] + 0.09, poolsOut[pi + 2], poolsOut[pi + 6], hx + 2.5 + hx * 0.35, hz + 2.5 + hz * 0.35, 0.25, 0.95, 0.85, 0.05, 0);
    }

    // flood channels: the concrete channels of the built-up valley only. Out in open desert a wash is the terrain's own pale sand
    // channel and the plant field's denser line of bushes along it, so nothing is drawn for it here
    var town = []; (L.landuse || []).forEach(function (f2) { if (f2.type === 3 && /^(residential|commercial|retail|industrial)$/.test(f2.props['class'])) polys(env, f2, e).forEach(function (P) { town.push(P); }); });
    function inTown(x, z) { for (var q = 0; q < town.length; q++) if (inPoly(x, z, town[q])) return true; return false; }
    (L.waterway || []).forEach(function (ft) {
      if (ft.type !== 2) return; var c = ft.props['class'], br = ft.props.brunnel; stat('ww:' + c + (br ? '/' + br : ''));
      if (br === 'tunnel') return;
      var w = c === 'canal' ? 12 : c === 'drain' ? 9 : c === 'stream' ? 11 : c === 'ditch' ? 3.5 : c === 'river' ? 16 : 0; if (!w) return;
      if (c === 'stream' || c === 'river' || c === 'ditch') return;
      ft.rings.forEach(function (line) {
        env.clipLine(line, e).forEach(function (R) { var mi = (R.length >> 2) << 1; if (!inTown(R[mi], R[mi + 1])) return; strip(R, w, 0); });
      });
    });
    function strip(R, w, sandy, kind) {
      kind = kind || K.WASH;
      for (var i = 0; i + 3 < R.length; i += 2) {
        var ax = R[i], az = R[i + 1], bx = R[i + 2], bz = R[i + 3], dx = bx - ax, dz = bz - az, l = Math.sqrt(dx * dx + dz * dz); if (l < 0.3) continue;
        var tx = dx / l, tz = dz / l, ext = Math.min(w * 0.5, 3); ax -= tx * ext; az -= tz * ext; bx += tx * ext; bz += tz * ext; l += 2 * ext;
        var px = -tz * w / 2, pz = tx * w / 2, steps = Math.max(1, Math.ceil(l / 30));
        for (var s = 0; s < steps; s++) {
          var x0 = ax + (bx - ax) * s / steps, z0 = az + (bz - az) * s / steps, x1 = ax + (bx - ax) * (s + 1) / steps, z1 = az + (bz - az) * (s + 1) / steps;
          if (blocked((x0 + x1) / 2, (z0 + z1) / 2) || M.cleared((x0 + x1) / 2, (z0 + z1) / 2)) continue;
          var g0 = env.ground(x0, z0) + 0.03, g1 = env.ground(x1, z1) + 0.03, b = M.P.length / 3;
          M.v(x0 - px, g0, z0 - pz, kind, -1, sandy, w); M.v(x0 + px, g0, z0 + pz, kind, 1, sandy, w); M.v(x1 - px, g1, z1 - pz, kind, -1, sandy, w); M.v(x1 + px, g1, z1 + pz, kind, 1, sandy, w);
          var cy = (2 * pz) * (x1 - x0) - (2 * px) * (z1 - z0);
          if (cy > 0) M.I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); else M.I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        }
      }
    }

    // footpaths, only where they cross a mapped park or lawn. A pavement along a street is the road layer's: a path keeps clear of every road by the
    // road's own width with its sidewalks. Bridges, tunnels and stairs inside buildings are left out. The data gives no widths: 2.4 m, a cycleway 3 m
    if (green.length) (function () {
      var cs = 2.5, n = Math.ceil(tile.size / cs), RD = null;
      function inGreen(x, z) { for (var i = 0; i < green.length; i++) { var b = green[i].b; if (x > b[0] && x < b[2] && z > b[1] && z < b[3] && inPoly(x, z, green[i].P)) return true; } return false; }
      function onRoad(x, z) {
        if (!RD) { RD = new Uint16Array(n * n); (L.transportation || []).forEach(function (f) { var q = f.props, c = q['class']; if (f.type !== 2 || c === 'path' || c === 'track' || c === 'ferry' || q.brunnel === 'tunnel') return;
          var w = q.service === 'parking_aisle' ? 18.5 : wayWidth(q) + (c === 'service' ? 0 : 3); f.rings.forEach(function (ln) { rLine(RD, n, cs, e, ln, w, 1); }); }); }
        var i = Math.floor((x + e) / cs), j = Math.floor((z + e) / cs); return i >= 0 && j >= 0 && i < n && j < n && RD[j * n + i] === 1;
      }
      (L.transportation || []).forEach(function (ft) {
        var q = ft.props; if (ft.type !== 2 || q['class'] !== 'path' || q.brunnel || q.indoor || q.subclass === 'corridor' || q.subclass === 'platform') return;
        var w = q.subclass === 'cycleway' ? 3 : 2.4, soft = q.surface === 'unpaved' ? 1 : 0;
        ft.rings.forEach(function (line) { env.clipLine(line, e).forEach(function (R) {
          var run = [];
          function end(i) { if (run.length > 2) ribbon(run, w, soft, i && run[0] === R[0] && run[1] === R[1]); run = []; }   // (i: reached the line's own end)
          for (var i = 0; i + 3 < R.length; i += 2) {
            var ax = R[i], az = R[i + 1], dx = R[i + 2] - ax, dz = R[i + 3] - az, l = Math.sqrt(dx * dx + dz * dz); if (l < 0.05) continue; var k = Math.ceil(l / 5);
            for (var s = 0; s < k; s++) {
              var mx = ax + dx * (s + 0.5) / k, mz = az + dz * (s + 0.5) / k;
              if (!inGreen(mx, mz) || (golf.length && inGolf(mx, mz)) || blocked(mx, mz) || M.cleared(mx, mz) || onRoad(mx, mz)) { end(); continue; }
              if (!run.length) run.push(ax + dx * s / k, az + dz * s / k); run.push(ax + dx * (s + 1) / k, az + dz * (s + 1) / k);
            }
          }
          end(1);
        }); });
      });
    })();
    /* a path as one ribbon with shared corners; points that lie on the straight between their neighbours are dropped (but never more than 30 m apart: it follows the ground) */
    function ribbon(p, w, soft, whole) {
      var q = [p[0], p[1]], last = 0, n = p.length, len = 0, i, k;
      for (i = 2; i < n; i += 2) len += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (len < (whole ? 1.5 : 5)) return;   // a short link of the net stays, a stub cut off at a lawn's rim goes
      for (i = 2; i < n - 2; i += 2) {
        var dx = p[i + 2] - p[last], dz = p[i + 3] - p[last + 1], l = Math.hypot(dx, dz) || 1, keep = l > 30;
        for (k = last + 2; k <= i && !keep; k += 2) keep = Math.abs(dx * (p[k + 1] - p[last + 1]) - dz * (p[k] - p[last])) / l > 0.25;
        if (keep) { q.push(p[i], p[i + 1]); last = i; }
      }
      q.push(p[n - 2], p[n - 1]); stat('paths');
      var m = q.length, b = M.P.length / 3;
      for (i = 0; i < m; i += 2) {
        var a = Math.max(0, i - 2), c = Math.min(m - 2, i + 2), ux = q[i] - q[a], uz = q[i + 1] - q[a + 1], vx = q[c] - q[i], vz = q[c + 1] - q[i + 1], lu = Math.hypot(ux, uz), lv = Math.hypot(vx, vz);
        if (lu < 1e-6) { ux = vx; uz = vz; lu = lv; } if (lv < 1e-6) { vx = ux; vz = uz; lv = lu; } ux /= lu || 1; uz /= lu || 1; vx /= lv || 1; vz /= lv || 1;
        var tx = ux + vx, tz = uz + vz, tl2 = Math.hypot(tx, tz); if (tl2 < 0.2) { tx = ux; tz = uz; tl2 = 1; } tx /= tl2; tz /= tl2;
        var h = w / 2 / Math.max(0.6, tx * ux + tz * uz), px = -tz * h, pz = tx * h;
        M.v(q[i] - px, env.ground(q[i] - px, q[i + 1] - pz) + 0.14, q[i + 1] - pz, K.PATH, -1, soft, w); M.v(q[i] + px, env.ground(q[i] + px, q[i + 1] + pz) + 0.14, q[i + 1] + pz, K.PATH, 1, soft, w);
        if (i) { var v = b + i - 2; M.I.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }   // (right to left across, then along: counter-clockwise from above)
      }
    }

    var mesh = M.out(), d = { stats: stats };
    if (mesh && params.cells !== false) { var mb = byBlock(mesh.index, mesh.position, tile.size, 1); mesh.index = mb.index; mesh.cells = mb.cells; }   // one block a tile: fairways, greens and bunkers lie on one another and the later one must win, so their order is kept
    if (mesh) d.mesh = mesh;
    if (poolsOut.length) d.pools = new Float32Array(poolsOut);
    if (glows.length) d.glows = new Float32Array(glows);
    if (heads.length) d.heads = new Float32Array(heads);
    if (!mesh && !poolsOut.length) return { data: { stats: stats } };
    return { data: d };
  }, { layers: ['landcover', 'landuse', 'water', 'waterway', 'transportation', 'poi'] });

  /* ======================================================================================================
     nature-far: golf courses, big parks and ponds as dark shapes for the middle and far distance
     ====================================================================================================== */
  VDMW.define('nature-far', function (tile, env) {
    var e = tile.size / 2, M = new Mesh(env), L = tile.layers, cell = tile.size / 48; M.setClear(tile);
    var dry = []; (L.landcover || []).forEach(function (ft) { if (ft.type === 3 && (wild(ft.props) || bare(ft.props))) polys(env, ft, e).forEach(function (P) { dry.push(P); }); }); var dryCut = cutters(env, dry);   // as near: no lawn over a park's scrub
    (L.landcover || []).forEach(function (ft) {
      if (ft.type !== 3) return; var c = ft.props['class'], s = ft.props.subclass;
      if (c !== 'grass') return;
      var golf = s === 'golf_course', park = s === 'park' || s === 'recreation_ground';
      if (!golf && !park) return;
      polys(env, ft, e).forEach(function (P) { var a = Math.abs(ringArea(P[0])); if (a < (golf ? 8000 : 15000) || (s === 'recreation_ground' && a > 2e5)) return; M.fill(P, 0.03, { k: golf ? K.GOLF : K.LAWN, a: 1, b: 0.5 }, cell, golf ? null : dryCut); });
    });
    (L.water || []).forEach(function (ft) {
      if (ft.type !== 3) return; var c = ft.props['class']; if (c === 'swimming_pool' || dryBasin(ft.props)) return;
      polys(env, ft, e).forEach(function (P) { var a = Math.abs(ringArea(P[0])); if (a < 6000 || (c === 'river' && a > 60000) || bigWater(env, P[0], a)) return; M.fill(P, 0.05, { k: K.POND, a: 1, b: 0.5 }, cell); });
    });
    var m = M.out(); return m ? { data: { mesh: m } } : null;
  }, { layers: ['landcover', 'water'] });

  /* ======================================================================================================
     nature-trees: every tree, palm and desert shrub in the tile, placed against a raster of what is there
     out: trees Float32Array of [x, y, z, kind, height, radius, seed, lit] (kind 0 fan palm, 1 date palm,
          2 broad tree, 3 pine, 4 desert shrub)
     ====================================================================================================== */
  var B = { BLD: 1, ROAD: 2, WATER: 4, GOLF: 8, FAIR: 16, GREEN: 32, PITCH: 64, SAND: 128, DEV: 256, WOOD: 512, PATH: 1024, STALL: 2048, WILD: 4096 };
  var RW = { motorway: 26, trunk: 22, primary: 20, secondary: 16, tertiary: 13, minor: 10, service: 6, track: 4, path: 2.5, rail: 6, transit: 6, busway: 8, raceway: 10 };
  VDMW.define('nature-trees', function (tile, env, params) {
    var e = tile.size / 2, cs = 2.5, n = Math.ceil(tile.size / cs), R = new Uint16Array(n * n), L = tile.layers;
    var rnd = env.rand((tile.x * 92821) ^ (tile.y * 68917) ^ 0x5bd1), trees = [], phone = !!params.phone, blocked = blockedFn(env, tile.guide || boxLocal(tile, params.box));
    function cell(x, z) { var i = Math.floor((x + e) / cs), j = Math.floor((z + e) / cs); return (i < 0 || j < 0 || i >= n || j >= n) ? -1 : j * n + i; }
    function at(x, z) { var c = cell(x, z); return c < 0 ? 0xffff : R[c]; }
    /* scanline fill of polygons (rings) into the raster with bit b */
    function fillPoly(rings, b) {
      var bb = bbox(rings[0]), j0 = Math.max(0, Math.floor((bb[1] + e) / cs)), j1 = Math.min(n - 1, Math.floor((bb[3] + e) / cs)), xs = [];
      for (var j = j0; j <= j1; j++) {
        var z = -e + (j + 0.5) * cs; xs.length = 0;
        for (var r = 0; r < rings.length; r++) { var rg = rings[r], m = rg.length;
          for (var i = 0, k = m - 2; i < m; k = i, i += 2) { var az = rg[i + 1], bz = rg[k + 1]; if ((az > z) !== (bz > z)) xs.push(rg[i] + (z - az) / (bz - az) * (rg[k] - rg[i])); } }
        xs.sort(function (a, c) { return a - c; });
        for (var q = 0; q + 1 < xs.length; q += 2) {
          var i0 = Math.max(0, Math.ceil((xs[q] + e) / cs - 0.5)), i1 = Math.min(n - 1, Math.floor((xs[q + 1] + e) / cs - 0.5));
          for (var ii = i0; ii <= i1; ii++) R[j * n + ii] |= b;
        }
      }
    }
    function fillLine(line, w, b) {
      var h = w / 2 + cs * 0.5;
      for (var i = 0; i + 3 < line.length; i += 2) {
        var ax = line[i], az = line[i + 1], bx = line[i + 2], bz = line[i + 3], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-6;
        var i0 = Math.max(0, Math.floor((Math.min(ax, bx) - h + e) / cs)), i1 = Math.min(n - 1, Math.floor((Math.max(ax, bx) + h + e) / cs));
        var j0 = Math.max(0, Math.floor((Math.min(az, bz) - h + e) / cs)), j1 = Math.min(n - 1, Math.floor((Math.max(az, bz) + h + e) / cs));
        for (var j = j0; j <= j1; j++) for (var ii = i0; ii <= i1; ii++) {
          var px = -e + (ii + 0.5) * cs - ax, pz = -e + (j + 0.5) * cs - az, t = Math.max(0, Math.min(1, (px * dx + pz * dz) / l2)), qx = px - dx * t, qz = pz - dz * t;
          if (qx * qx + qz * qz <= h * h) R[j * n + ii] |= b;
        }
      }
    }
    /* the painted stalls: the road layer draws a parking aisle 18.5 m wide (ground.worker.js, LOT), square at its ends */
    function fillStalls(line, w) {
      var h = w / 2 + 1;
      for (var i = 0; i + 3 < line.length; i += 2) {
        var ax = line[i], az = line[i + 1], dx = line[i + 2] - ax, dz = line[i + 3] - az, l = Math.sqrt(dx * dx + dz * dz); if (l < 0.1) continue; dx /= l; dz /= l;
        var i0 = Math.max(0, Math.floor((Math.min(ax, line[i + 2]) - h + e) / cs)), i1 = Math.min(n - 1, Math.floor((Math.max(ax, line[i + 2]) + h + e) / cs)), j0 = Math.max(0, Math.floor((Math.min(az, line[i + 3]) - h + e) / cs)), j1 = Math.min(n - 1, Math.floor((Math.max(az, line[i + 3]) + h + e) / cs));
        for (var j = j0; j <= j1; j++) for (var ii = i0; ii <= i1; ii++) { var px = -e + (ii + 0.5) * cs - ax, pz = -e + (j + 0.5) * cs - az, t = px * dx + pz * dz; if (t > (i ? -6 : -1.5) && t < l + (i + 5 < line.length ? 6 : 1.5) && Math.abs(px * dz - pz * dx) <= h) R[j * n + ii] |= B.STALL; }
      }
    }
    var golfP = [], parkP = [], woodP = [], schoolP = [], houses = [], roads = [];
    (L.building || []).forEach(function (ft) {
      if (ft.type !== 3) return;
      polys(env, ft, e + 20).forEach(function (P) { fillPoly(P, B.BLD); var a = Math.abs(ringArea(P[0])); if (a > 60 && a < 520 && P[0].length >= 6) houses.push(P[0], a); });
    });
    (L.transportation || []).forEach(function (ft) {
      if (ft.type !== 2) return; var c = ft.props['class'], w = RW[c]; if (!w || ft.props.brunnel === 'tunnel') return;
      if (ft.props.service === 'parking_aisle') ft.rings.forEach(function (line) { fillStalls(line, 18.5); });
      ft.rings.forEach(function (line) { fillLine(line, w, c === 'path' || c === 'track' ? B.PATH : B.ROAD); if (c === 'primary' || c === 'secondary' || c === 'trunk' || c === 'tertiary') roads.push(line, c, ft.props.brunnel || ''); });
    });
    (L.water || []).forEach(function (ft) { if (ft.type === 3) polys(env, ft, e).forEach(function (P) { fillPoly(P, B.WATER); }); });
    (L.waterway || []).forEach(function (ft) { if (ft.type === 2 && ft.props.brunnel !== 'tunnel') ft.rings.forEach(function (line) { fillLine(line, ft.props['class'] === 'ditch' ? 4 : 12, B.WATER); }); });
    (L.landcover || []).forEach(function (ft) {
      if (ft.type !== 3) return; var c = ft.props['class'], s = ft.props.subclass;
      polys(env, ft, e).forEach(function (P) {
        if (wild(ft.props) || bare(ft.props)) fillPoly(P, B.WILD);
        if (c === 'grass' && s === 'golf_course') { fillPoly(P, B.GOLF); golfP.push(P); }
        else if (c === 'sand') { if (Math.abs(ringArea(P[0])) < 8000) fillPoly(P, B.SAND); }
        else if (c === 'wood') { fillPoly(P, B.WOOD); woodP.push(P); }
        else if (c === 'grass' && (s === 'park' || s === 'recreation_ground' || s === 'village_green')) { if (openLand(env, L, ft, P, e)) return; parkP.push(P); fillPoly(P, B.DEV); }
        else if (c === 'grass' && (s === 'grass' || s === 'garden')) fillPoly(P, B.FAIR);
      });
    });
    (L.landuse || []).forEach(function (ft) {
      if (ft.type !== 3) return; var c = ft.props['class'];
      if (c === 'pitch' || c === 'track' || c === 'stadium' || c === 'playground') { polys(env, ft, e).forEach(function (P) { fillPoly(P, B.PITCH); }); return; }
      if (c === 'school' || c === 'education' || c === 'college' || c === 'university') polys(env, ft, e).forEach(function (P) { schoolP.push(P); });
      if (c === 'residential' || c === 'commercial' || c === 'retail' || c === 'industrial' || c === 'school' || c === 'hospital' || c === 'cemetery' || c === 'railway' || c === 'military' || c === 'education' || c === 'college' || c === 'university' || c === 'religious')
        polys(env, ft, e).forEach(function (P) { fillPoly(P, B.DEV); });
    });
    // fairways inside a golf course are the grass there; anything else grassy outside courses stays a lawn
    var BLOCK = B.BLD | B.ROAD | B.WATER | B.PITCH | B.SAND;

    /* distance (metres) from every cell to the nearest blocked cell, chamfer 3-4 */
    function dist(mask) {
      var D = new Float32Array(n * n), INF = 1e6, a = cs, d2 = cs * 1.4142;
      for (var i = 0; i < n * n; i++) D[i] = (R[i] & mask) ? 0 : INF;
      for (var j = 0; j < n; j++) for (var ii = 0; ii < n; ii++) { var k = j * n + ii, v = D[k]; if (!v) continue;
        if (ii > 0) v = Math.min(v, D[k - 1] + a); if (j > 0) { v = Math.min(v, D[k - n] + a); if (ii > 0) v = Math.min(v, D[k - n - 1] + d2); if (ii < n - 1) v = Math.min(v, D[k - n + 1] + d2); } D[k] = v; }
      for (var j2 = n - 1; j2 >= 0; j2--) for (var i2 = n - 1; i2 >= 0; i2--) { var k2 = j2 * n + i2, v2 = D[k2]; if (!v2) continue;
        if (i2 < n - 1) v2 = Math.min(v2, D[k2 + 1] + a); if (j2 < n - 1) { v2 = Math.min(v2, D[k2 + n] + a); if (i2 < n - 1) v2 = Math.min(v2, D[k2 + n + 1] + d2); if (i2 > 0) v2 = Math.min(v2, D[k2 + n - 1] + d2); } D[k2] = v2; }
      return D;
    }
    var DB = dist(BLOCK | B.PATH);
    function clear(x, z) { var c = cell(x, z); return c < 0 ? 0 : DB[c]; }
    // a spacing grid so trees do not stand inside each other (4 m buckets)
    var occ = new Map();
    function free(x, z, r) {
      var bi = Math.floor(x / 4), bj = Math.floor(z / 4), rr = r * r;
      for (var a = -2; a <= 2; a++) for (var b = -2; b <= 2; b++) { var L2 = occ.get((bi + a) * 4096 + (bj + b)); if (!L2) continue; for (var q = 0; q < L2.length; q += 3) { var dx = L2[q] - x, dz = L2[q + 1] - z, m = r + L2[q + 2]; if (dx * dx + dz * dz < m * m * 0.55) return false; } }
      return true;
    }
    var ghost = false, inPark = false;   // true: the place and the random numbers of a tree are used up but no tree is drawn, so every other tree of the tile stays where it was
    function put(x, z, kind, h, r, lit) {   // (in a ground cut nothing grows: a tree there is a ghost too)
      if (Math.abs(x) > e || Math.abs(z) > e || blocked(x, z)) return false;
      var key = Math.floor(x / 4) * 4096 + Math.floor(z / 4), L2 = occ.get(key); if (!L2) occ.set(key, L2 = []); L2.push(x, z, kind === 4 ? r * 0.6 : r * (kind < 2 ? 0.5 : 0.8));
      // a tree on a painted parking stall, or a park's planted tree on ground mapped as scrub, sand or rock, is a ghost as well
      var sd0 = rnd(), cg = R[cell(x, z)]; if (!ghost && !(cg & B.STALL) && !(inPark && (cg & B.WILD)) && !(env.cuts && env.inCut(x, z))) trees.push(x, env.ground(x, z), z, kind, h, r, sd0, lit || 0); return true;
    }
    function broad(x, z, sc, lit) { var r = (3 + rnd() * 2.2) * sc; return put(x, z, 2, r * (1.55 + rnd() * 0.5), r, lit); }
    function fan(x, z, lit) { return put(x, z, 0, 12 + rnd() * 10, 2.3 + rnd() * 0.7, lit); }
    function date(x, z, lit) { var h = 6 + rnd() * 4.5; return put(x, z, 1, h, 3.6 + rnd() * 0.9, lit); }
    function pine(x, z, lit) { var h = 9 + rnd() * 6; return put(x, z, 3, h, h * (0.24 + rnd() * 0.05), lit); }

    // how old and leafy the district is: the old centre (downtown, the Strip, Paradise) more, the new edge less
    var ll = env.toLngLat(0, 0), dkm = Math.sqrt(Math.pow((ll[0] + 115.15) * 90, 2) + Math.pow((ll[1] - 36.14) * 111, 2));
    var leafy = Math.max(0.3, Math.min(1, 1.15 - dkm / 16)), palmy = Math.max(0.15, Math.min(0.6, 0.7 - dkm / 30));
    var dens = phone ? 0.6 : 1;

    // 1. golf courses: tree lines in the rough along the fairways, clumps between holes, the odd palm
    var DF = golfP.length ? dist(B.FAIR | B.GREEN | B.WATER | B.SAND) : null;
    golfP.forEach(function (P) {
      var bb = bbox(P[0]), sp = 9, gs = hash2(bb[0], bb[1]), palmCourse = gs < 0.35;
      for (var z = bb[1]; z < bb[3]; z += sp) for (var x = bb[0]; x < bb[2]; x += sp) {
        var px = x + (rnd() - 0.5) * sp * 0.9, pz = z + (rnd() - 0.5) * sp * 0.9, c = cell(px, pz); if (c < 0 || !(R[c] & B.GOLF) || (R[c] & (B.FAIR | BLOCK | B.PATH))) continue;
        var df = DF[c], db = DB[c]; if (db < 3) continue;
        // the rough just off a fairway is lined; deep rough between holes gets clumps; open desert inside the course stays open
        var p = df < 6 ? 0.08 : df < 26 ? 0.8 : df < 45 ? 0.35 : 0.06;
        if (rnd() > p * dens) continue;
        var u = rnd();
        if (palmCourse && u < 0.3) fan(px, pz, 0); else if (u < 0.5) pine(px, pz, 0); else broad(px, pz, 1.2, 0);
      }
    });
    // 2. woods: dense
    woodP.forEach(function (P) { var bb = bbox(P[0]); for (var z = bb[1]; z < bb[3]; z += 6.5) for (var x = bb[0]; x < bb[2]; x += 6.5) { var px = x + (rnd() - 0.5) * 5, pz = z + (rnd() - 0.5) * 5; if (!inPoly(px, pz, P) || clear(px, pz) < 2 || rnd() > 0.8 * dens) continue; if (!free(px, pz, 3)) continue; if (rnd() < 0.4) pine(px, pz, 0); else broad(px, pz, 1.05, 0); } });
    // 3. parks and school grounds: rows round the edge, scattered shade inside, never on the fields
    function edgeRow(P, inset, sp, kindFn, p) {
      var r = P[0], m = r.length, s = ringArea(r) > 0 ? 1 : -1;
      for (var i = 0; i < m; i += 2) {
        var j = (i + 2) % m, dx = r[j] - r[i], dz = r[j + 1] - r[i + 1], l = Math.sqrt(dx * dx + dz * dz); if (l < 4) continue;
        var nx = -dz / l * s, nz = dx / l * s, k = Math.max(1, Math.round(l / sp));
        // where a ground is cut by the tile's own edge there is no border: no row of trees along it (they stood in dead straight lines across open land)
        var E3 = e - 0.05; ghost = (Math.abs(r[i]) > E3 && Math.abs(r[j]) > E3 && r[i] * r[j] > 0) || (Math.abs(r[i + 1]) > E3 && Math.abs(r[j + 1]) > E3 && r[i + 1] * r[j + 1] > 0);
        for (var q = 0; q < k; q++) {
          var t = (q + 0.5) / k, x = r[i] + dx * t + nx * inset + (rnd() - 0.5) * 2, z = r[i + 1] + dz * t + nz * inset + (rnd() - 0.5) * 2;
          if (Math.abs(x) > e - 1 || Math.abs(z) > e - 1) continue;
          if (rnd() > p || clear(x, z) < 2.5 || !inPoly(x, z, P)) continue;
          if (free(x, z, 4)) kindFn(x, z);
        }
      }
      ghost = false;
    }
    inPark = true;
    parkP.forEach(function (P) {
      var ps = hash2(P[0][0], P[0][1]);
      edgeRow(P, 5 + ps * 3, 10 + ps * 4, function (x, z) { var u = rnd(); if (u < palmy * 0.6) fan(x, z, 0.15); else if (u < 0.85) broad(x, z, 1, 0.1); else pine(x, z, 0); }, 0.8 * dens);
      var bb = bbox(P[0]);
      for (var z = bb[1]; z < bb[3]; z += 15) for (var x = bb[0]; x < bb[2]; x += 15) {
        var px = x + (rnd() - 0.5) * 13, pz = z + (rnd() - 0.5) * 13; if (rnd() > 0.45 * dens || !inPoly(px, pz, P) || clear(px, pz) < 4) continue;
        if (!free(px, pz, 4)) continue; var u = rnd(); if (u < 0.6) broad(px, pz, 1.05, 0); else if (u < 0.82) pine(px, pz, 0); else date(px, pz, 0);
      }
    });
    inPark = false;
    schoolP.forEach(function (P) { edgeRow(P, 4, 13, function (x, z) { if (rnd() < 0.7) broad(x, z, 0.95, 0.15); else fan(x, z, 0.2); }, 0.5 * dens); });

    // 4. streets: rows along the major roads, palms on some boulevards, shade trees on others
    for (var ri = 0; ri < roads.length; ri += 3) {
      var line = roads[ri], c = roads[ri + 1]; if (roads[ri + 2] === 'bridge') continue;
      var w = RW[c], hs = hash2(line[0] * 0.013, line[1] * 0.017), palms = hs < palmy + (c === 'primary' || c === 'trunk' ? 0.12 : 0), pr = (c === 'tertiary' ? 0.45 : 0.7) * (0.55 + 0.45 * leafy) * dens;
      if (hs > 0.86) continue;   // some stretches have no trees at all
      var sp = palms ? 13 + hs * 6 : 15 + hs * 6, carry = 0;
      for (var i = 0; i + 3 < line.length; i += 2) {
        var ax = line[i], az = line[i + 1], bx = line[i + 2], bz = line[i + 3], dx = bx - ax, dz = bz - az, l = Math.sqrt(dx * dx + dz * dz); if (l < 0.5) continue;
        var tx = dx / l, tz = dz / l;
        for (var t = carry; t < l; t += sp) {
          for (var sd = -1; sd <= 1; sd += 2) {
            var off = w / 2 + 2.6 + rnd() * 1.2, x = ax + tx * t - tz * off * sd, z = az + tz * t + tx * off * sd, cc = cell(x, z);
            if (cc < 0 || rnd() > pr) continue;
            if (R[cc] & (B.BLD | B.ROAD | B.WATER | B.PITCH) || DB[cc] < 1.5) continue;
            if (!free(x, z, palms ? 2.5 : 4)) continue;
            if (palms) { if (rnd() < 0.82) fan(x, z, 0.65); else date(x, z, 0.65); } else broad(x, z, 0.9, 0.45);
          }
        }
        carry = (carry - l) % sp; if (carry < 0) carry += sp;
      }
    }

    // 5. yards: front and back of the houses, more in the old districts
    var yardP = Math.min(0.97, 0.62 + 0.45 * leafy) * dens;
    for (var hi = 0; hi < houses.length; hi += 2) {
      var hr = houses[hi], ha = houses[hi + 1], cc2 = env.centroid(hr), hs2 = Math.sqrt(ha);
      var want = rnd() < yardP ? (rnd() < yardP * 0.75 ? (rnd() < 0.35 ? 3 : 2) : 1) : 0, got = 0;
      for (var q = 0; q < want * 4 && got < want; q++) {
        var ang = rnd() * 6.2832, rr = hs2 * 0.55 + 2.5 + rnd() * 6, x = cc2[0] + Math.cos(ang) * rr, z = cc2[1] + Math.sin(ang) * rr, c3 = cell(x, z);
        if (c3 < 0 || (R[c3] & (BLOCK | B.PATH)) || DB[c3] < 1.6) continue;
        if (!free(x, z, 3)) continue;
        var u = rnd();
        got++; if (u < palmy * 0.55) fan(x, z, 0.12); else if (u < palmy * 0.75) date(x, z, 0.12); else if (u < 0.88) broad(x, z, 0.62 + 0.4 * leafy, 0.12); else pine(x, z, 0.05);
      }
    }

    // 5b. yards everywhere houses stand (the map does not always give single houses): a seeded scatter in the open ground
    // a few metres from a building, never on a road, a pool or a field; leafier in the old centre, small trees and palms at the edge
    var DBb = dist(B.BLD), yd = (0.06 + 0.3 * leafy) * dens;
    for (var yz = -e; yz < e; yz += 9) for (var yx = -e; yx < e; yx += 9) {
      var qx = yx + rnd() * 9, qz = yz + rnd() * 9, c5 = cell(qx, qz); if (c5 < 0 || rnd() > yd) continue;
      if ((R[c5] & (BLOCK | B.PATH | B.GOLF | B.FAIR)) || DB[c5] < 1.8 || DBb[c5] > 14) continue;
      if (!free(qx, qz, 3)) continue;
      var u5 = rnd();
      if (u5 < palmy * 0.5) fan(qx, qz, 0.1); else if (u5 < palmy * 0.8) date(qx, qz, 0.1); else if (u5 < 0.9) broad(qx, qz, 0.55 + 0.45 * leafy, 0.1); else pine(qx, qz, 0.05);
    }

    // desert shrubs are no longer placed here: they come from the plant field (nature-plants, and nature.js near the eye)
    return trees.length ? { data: { trees: new Float32Array(trees) } } : null;
  }, { layers: ['building', 'transportation', 'water', 'waterway', 'landcover', 'landuse'] });

  /* ======================================================================================================
     nature-plants: the desert plant field for open land. Out: a 256 x 256 grid over the tile (RGBA: R plant density,
     G wash, B riverside thicket, A Joshua tree and yucca country) and a coarse cover mesh over the cells that have plants.
     The bushes themselves are a deterministic field (nature.js: the same integer hash in JavaScript and in the shader), so the
     instanced bushes near the eye and the shaded stipple farther out are the same bushes.
     ====================================================================================================== */
  // land uses that are ground worked by people (always clear). Big zoned areas (residential, commercial, industrial) are not: much of
  // them is still open desert, so there plants thin out with the distance to the nearest building instead
  var PN = 256, DEVC = { school: 1, hospital: 1, cemetery: 1, railway: 1, education: 1, college: 1, university: 1,
    religious: 1, landfill: 1, garages: 1, stadium: 1, pitch: 1, track: 1, playground: 1, theme_park: 1, zoo: 1, kindergarten: 1, library: 1, bus_station: 1, parking: 1, farmland: 1, farmyard: 1, allotments: 1 };
  function rFill(R, n, cs, e, rings, b) {
    var bb = bbox(rings[0]), j0 = Math.max(0, Math.floor((bb[1] + e) / cs)), j1 = Math.min(n - 1, Math.floor((bb[3] + e) / cs)), xs = [];
    for (var j = j0; j <= j1; j++) {
      var z = -e + (j + 0.5) * cs; xs.length = 0;
      for (var r = 0; r < rings.length; r++) { var rg = rings[r], m = rg.length; for (var i = 0, k = m - 2; i < m; k = i, i += 2) { var az = rg[i + 1], bz = rg[k + 1]; if ((az > z) !== (bz > z)) xs.push(rg[i] + (z - az) / (bz - az) * (rg[k] - rg[i])); } }
      xs.sort(function (a, c) { return a - c; });
      for (var q = 0; q + 1 < xs.length; q += 2) { var i0 = Math.max(0, Math.ceil((xs[q] + e) / cs - 0.5)), i1 = Math.min(n - 1, Math.floor((xs[q + 1] + e) / cs - 0.5)); for (var ii = i0; ii <= i1; ii++) R[j * n + ii] |= b; }
    }
  }
  function rLine(R, n, cs, e, line, w, b) {
    var h = w / 2 + cs * 0.5;
    for (var i = 0; i + 3 < line.length; i += 2) {
      var ax = line[i], az = line[i + 1], bx = line[i + 2], bz = line[i + 3], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-6;
      var i0 = Math.max(0, Math.floor((Math.min(ax, bx) - h + e) / cs)), i1 = Math.min(n - 1, Math.floor((Math.max(ax, bx) + h + e) / cs));
      var j0 = Math.max(0, Math.floor((Math.min(az, bz) - h + e) / cs)), j1 = Math.min(n - 1, Math.floor((Math.max(az, bz) + h + e) / cs));
      for (var j = j0; j <= j1; j++) for (var ii = i0; ii <= i1; ii++) { var px = -e + (ii + 0.5) * cs - ax, pz = -e + (j + 0.5) * cs - az, t = Math.max(0, Math.min(1, (px * dx + pz * dz) / l2)), qx = px - dx * t, qz = pz - dz * t; if (qx * qx + qz * qz <= h * h) R[j * n + ii] |= b; }
    }
  }
  function rDist(R, n, cs, mask) {   // metres from every cell to the nearest cell with any of the bits, chamfer 3-4
    var D = new Float32Array(n * n), a = cs, d2 = cs * 1.4142;
    for (var i = 0; i < n * n; i++) D[i] = (R[i] & mask) ? 0 : 1e6;
    for (var j = 0; j < n; j++) for (var x = 0; x < n; x++) { var k = j * n + x, v = D[k]; if (!v) continue; if (x > 0) v = Math.min(v, D[k - 1] + a); if (j > 0) { v = Math.min(v, D[k - n] + a); if (x > 0) v = Math.min(v, D[k - n - 1] + d2); if (x < n - 1) v = Math.min(v, D[k - n + 1] + d2); } D[k] = v; }
    for (var j2 = n - 1; j2 >= 0; j2--) for (var x2 = n - 1; x2 >= 0; x2--) { var k2 = j2 * n + x2, v2 = D[k2]; if (!v2) continue; if (x2 < n - 1) v2 = Math.min(v2, D[k2 + 1] + a); if (j2 < n - 1) { v2 = Math.min(v2, D[k2 + n] + a); if (x2 < n - 1) v2 = Math.min(v2, D[k2 + n + 1] + d2); if (x2 > 0) v2 = Math.min(v2, D[k2 + n - 1] + d2); } D[k2] = v2; }
    return D;
  }
  function vh(i, j) { var h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, z) { var i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (vh(i, j) * (1 - u) + vh(i + 1, j) * u) * (1 - v) + (vh(i, j + 1) * (1 - u) + vh(i + 1, j + 1) * u) * v; }
  function wayWidth(p) {
    var c = String(p['class'] || '').replace(/_construction$/, ''), one = p.oneway == 1 || p.oneway === true, ramp = p.ramp == 1;
    if (ramp && /^(motorway|trunk|primary|secondary|tertiary)$/.test(c)) return 7;
    var W = { motorway: [17.5, 35], trunk: [10.5, 14], primary: [17.3, 27.8], secondary: [14.2, 19.2], tertiary: [12.2, 15.7], minor: [9.6, 13.6], busway: [4, 7],
      raceway: [12, 12], service: [6, 6], track: [4, 4], path: [2.5, 2.5], rail: [4.8, 4.8], transit: [1.8, 1.8], ferry: [0, 0], bridleway: [2.5, 2.5] }[c];
    return W ? W[one ? 0 : 1] : 8;   // a class this list does not know: a modest road
  }
  function sstep(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  VDMW.define('nature-plants', function (tile, env, params) {
    var n = PN, e = tile.size / 2, cs = tile.size / n, L = tile.layers;
    // what lies round the plants is worked out on a grid with a margin of 4 cells (30 m, all the map data holds past a tile's edge), so a tile
    // and its neighbour know the same things about the ground where they meet
    var PD = 4, m2 = n + 2 * PD, e2 = e + PD * cs, R = new Uint16Array(m2 * m2);
    var DEV = 1, BLD = 2, WASH = 4, RIV = 8, SCREE = 16, ROCK = 32, WLV = 64, QRY = 128, AIR = 256, YARD = 512, SITE = 1024, TMP = 2048, chan = [];
    // a park is cleared ground, except where the map says scrub or heath inside it (and open land that is only called a recreation ground): that comes
    // first, so whatever else lies there (roads, paths, buildings, lawns) clears it again
    var LC = (L.landcover || []).filter(function (ft) { return ft.type === 3; });
    function parkish(p) { return p['class'] === 'grass' && (p.subclass === 'park' || p.subclass === 'recreation_ground'); }
    LC.forEach(function (ft) { if (parkish(ft.props)) { if (polys(env, ft, e).some(function (P) { return openLand(env, L, ft, P, e); })) return; polys(env, ft, e2).forEach(function (P) { rFill(R, m2, cs, e2, P, DEV); }); } });
    LC.forEach(function (ft) { if (wild(ft.props) && ft.props.subclass !== 'shrubbery') polys(env, ft, e2).forEach(function (P) { rFill(R, m2, cs, e2, P, TMP); }); });
    for (var qr = 0; qr < R.length; qr++) if (R[qr] & TMP) R[qr] = 0;
    LC.forEach(function (ft) { var c = ft.props['class'], s = ft.props.subclass; if (parkish(ft.props)) return;
      if (c === 'grass' && s !== 'scrub' && s !== 'heath' && s !== 'grassland' && s !== 'shrubbery') polys(env, ft, e2).forEach(function (P) { rFill(R, m2, cs, e2, P, DEV); });
      else if (c === 'wood' || c === 'farmland' || c === 'wetland') polys(env, ft, e2).forEach(function (P) { rFill(R, m2, cs, e2, P, DEV); });
      else if (c === 'rock') polys(env, ft, e2).forEach(function (P) { rFill(R, m2, cs, e2, P, s === 'scree' ? SCREE : ROCK); }); });
    (L.building || []).forEach(function (ft) { if (ft.type === 3) polys(env, ft, e2).forEach(function (P) { rFill(R, m2, cs, e2, P, DEV | BLD); }); });
    // every way the roads layer may draw (its widths with sidewalks, ways under construction too) plus a metre each side
    (L.transportation || []).forEach(function (ft) { if (ft.type !== 2 || ft.props.brunnel === 'tunnel') return; var w = wayWidth(ft.props); if (!w) return;
      var raised = ft.props.brunnel === 'bridge' || ft.props.ramp == 1 || ft.props.ramp == 2 || /_construction$/.test(ft.props['class'] || '');
      ft.rings.forEach(function (line) { rLine(R, m2, cs, e2, line, w + (raised ? 14 : 2), DEV); }); });   // a raised deck is seen over a wider strip of ground
    // a dry basin carries thin scrub like a quarry's floor, with the same soft border; a lake bed that is dry most of the year stays bare
    (L.water || []).forEach(function (ft) { if (ft.type !== 3) return; var c = ft.props['class']; polys(env, ft, e2).forEach(function (P) { rFill(R, m2, cs, e2, P, dryBasin(ft.props) ? (c === 'pond' ? QRY : YARD) : DEV | (c === 'river' ? RIV : 0) | (c !== 'swimming_pool' && Math.abs(ringArea(P[0])) > 20000 ? WLV : 0)); }); });
    (L.waterway || []).forEach(function (ft) { if (ft.type !== 2 || ft.props.brunnel === 'tunnel') return; var c = ft.props['class'];
      ft.rings.forEach(function (line) { if (c === 'river') rLine(R, m2, cs, e2, line, 20, RIV); else if (c === 'stream' || c === 'drain' || c === 'ditch' || c === 'canal') { rLine(R, m2, cs, e2, line, c === 'stream' ? 14 : 10, WASH); if (c === 'drain' || c === 'canal') chan.push(line); } }); });
    (L.landuse || []).forEach(function (ft) { if (ft.type !== 3 || !DEVC[ft.props['class']]) return; polys(env, ft, e2).forEach(function (P) { rFill(R, m2, cs, e2, P, YARD); }); });
    (L.aeroway || []).forEach(function (ft) { if (ft.type === 3) polys(env, ft, e2).forEach(function (P) { rFill(R, m2, cs, e2, P, ft.props['class'] === 'aerodrome' ? AIR : DEV); }); else if (ft.type === 2) ft.rings.forEach(function (line) { rLine(R, m2, cs, e2, line, 60, DEV); }); });
    // quarries and gravel pits: mapped generously over open desert, so plants thin there instead of stopping at a line
    (L.landuse || []).forEach(function (ft) { if (ft.type === 3 && ft.props['class'] === 'quarry') polys(env, ft, e2).forEach(function (P) { rFill(R, m2, cs, e2, P, QRY); }); });
    var DB0 = rDist(R, m2, cs, BLD);
    // a drain or canal in town is a concrete channel (drawn by nature-ground): nothing grows in it
    chan.forEach(function (line) { for (var q = 0; q + 1 < line.length; q += 2) { var ci = Math.floor((line[q] + e2) / cs), cj = Math.floor((line[q + 1] + e2) / cs); if (ci >= 0 && cj >= 0 && ci < m2 && cj < m2 && DB0[cj * m2 + ci] < 150) { rLine(R, m2, cs, e2, line, 14, DEV); return; } } });
    var DB = DB0, DR = rDist(R, m2, cs, RIV), DW = rDist(R, m2, cs, WASH), DD = rDist(R, m2, cs, DEV);
    // the ground on the grid: relief (slope, hollows), absolute height (Joshua tree country), flats (dry lake beds)
    // with a margin of 9 cells: the elevation squares a tile loads reach well past its own edges (engine/worker.js demFor), so the relief is read
    // the same way on both sides of an edge. It used to be read one-sided there, and scrub and bare flats changed on the line
    var GP = 9, gm = n + 2 * GP, G = new Float32Array(gm * gm), base0 = env.elevation(0, 0) - env.uncut(0, 0);
    // plants round a ground cut stand exactly as they would without it (env.uncut); in the cut itself nothing grows: a cell that touches it is left empty
    function cellCut(x, z) { for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) if (env.inCut(x + a * cs / 2, z + b * cs / 2)) return true; return false; }
    for (var j = 0; j < gm; j++) for (var i = 0; i < gm; i++) G[j * gm + i] = env.uncut(-e + (i - GP + 0.5) * cs, -e + (j - GP + 0.5) * cs);
    function g(i, j) { return G[(j + GP) * gm + i + GP]; }
    // desert plants keep off sites (outlines) but not off the round clearing a model asks for round its point: that circle is for
    // the city's buildings and street trees, and as bare ground it would show as a disc in the desert
    function isCircle(r) { if (r.length !== 40) return false; var c = env.centroid(r), d0 = Math.hypot(r[0] - c[0], r[1] - c[1]); for (var q = 2; q < 40; q += 2) if (Math.abs(Math.hypot(r[q] - c[0], r[q + 1] - c[1]) - d0) > d0 * 0.03) return false; return true; }
    var C = tile.guide || null, masks = (tile.masks || []).filter(function (r) { return !isCircle(r); }).map(function (r) { return { r: r, b: bbox(r) }; });
    masks.forEach(function (m) { rFill(R, m2, cs, e2, [m.r], SITE); });
    // the borders of mapped areas (an airfield, a quarry, a school's or a hospital's grounds, scree, bare rock) are drawn on a map as ruled lines; on the
    // ground the scrub thins out over some tens of metres. Metres from the border, inside less than 0; null where the tile has no such area
    function border(bit) { var has = false, inv, q; for (q = 0; q < R.length; q++) if (R[q] & bit) { has = true; break; } if (!has) return null;
      inv = new Uint8Array(R.length); for (q = 0; q < R.length; q++) inv[q] = (R[q] & bit) ? 0 : 1;
      var A = rDist(R, m2, cs, bit), B = rDist(inv, m2, cs, 1); for (q = 0; q < A.length; q++) A[q] -= B[q]; return A; }
    var soft = [[AIR, 0], [QRY, 0.35], [SCREE, 0.55], [ROCK, 0.3]].map(function (q) { return [border(q[0]), q[1]]; }).filter(function (q) { return !!q[0]; });
    var hasOf = function (bit) { for (var q = 0; q < R.length; q++) if (R[q] & bit) return true; return false; }, DY = hasOf(YARD) ? rDist(R, m2, cs, YARD) : null, DS = hasOf(SITE) ? rDist(R, m2, cs, SITE) : null;
    var out = new Uint8Array(n * n * 4), any = 0;
    for (var jj = 0; jj < n; jj++) for (var ii = 0; ii < n; ii++) {
      var k = jj * n + ii, o = k * 4, kr = (jj + PD) * m2 + ii + PD; if (R[kr] & (DEV | YARD | SITE)) continue; if (env.cuts && cellCut(-e + (ii + 0.5) * cs, -e + (jj + 0.5) * cs)) continue;
      // how far this cell may look: 30 m at the tile's edge (what lies farther off there is in the next tile, unknown here), more by every metre
      // inside. Every reach below stops at it, so both sides of an edge come to the same number and nothing shows where two tiles meet
      var toEdge = (Math.min(ii, n - 1 - ii, jj, n - 1 - jj) + 0.5) * cs, see = toEdge + PD * cs, wB = Math.min(140, see), wR = Math.min(170, see);
      var h = g(ii, jj);
      function dif(R) { var sx2 = (g(ii + R, jj) - g(ii - R, jj)) / (2 * R * cs), sz2 = (g(ii, jj + R) - g(ii, jj - R)) / (2 * R * cs); return Math.sqrt(sx2 * sx2 + sz2 * sz2); }
      var slope = dif(3);
      var rl = 6, q4 = 4, lap = (g(ii + rl, jj) + g(ii - rl, jj) + g(ii, jj + rl) + g(ii, jj - rl) + g(ii + q4, jj + q4) + g(ii - q4, jj - q4) + g(ii + q4, jj - q4) + g(ii - q4, jj + q4) - 8 * h) / (rl * rl * cs * cs * 1.5);
      var flat = dif(9);
      var wash = Math.max(sstep(0.004, 0.012, lap) * 0.45, 1 - sstep(6, 22, DW[kr])), rip = 1 - sstep(wR * 0.235, wR, DR[kr]);
      var gx = tile.x * n + ii, gz = tile.y * n + jj, patch = 0.55 + 0.75 * vnoise(gx / 40, gz / 40) * (0.6 + 0.4 * vnoise(gx / 13 + 7, gz / 13 + 3));
      var dens = 0.85 * patch * (0.12 + 0.88 * sstep(wB / 7, wB, DB[kr]));                 // thin near houses: graded lots, cleared edges
      dens *= 1 - 0.92 * sstep(0.22, 0.6, slope);                             // steep rocky slopes carry little
      var bn = vnoise(gx / 19 + 5, gz / 19 + 9) * 0.65 + vnoise(gx / 6.5, gz / 6.5 + 4) * 0.35 - 0.5;   // borders wander, by up to a good part of their own width
      for (var sq = 0; sq < soft.length; sq++) { var wS = Math.min(170, see); dens *= soft[sq][1] + (1 - soft[sq][1]) * sstep(-0.5, 0.5, soft[sq][0][kr] / wS + bn * 0.9); }
      if (DY) { var wY = Math.min(90, see); dens *= sstep(0, 1, DY[kr] / wY + bn * 0.5); }
      if (DS) { var wM = Math.min(22, toEdge); dens *= sstep(0, 1, DS[kr] / wM + bn * 0.8); }   // a site just past the edge is not known here: its soft rim closes toward the edge
      if (flat < 0.0022 && slope < 0.003 && lap > -0.0005) dens *= sstep(0.0008, 0.0022, flat);   // a dry lake bed: bare
      var jos = sstep(940, 1150, h + base0) * (1 - sstep(0.2, 0.4, slope));
      // every edge of cleared ground is soft and uneven, never a ruled line
      dens *= sstep(0, 1, (DD[kr] + (vnoise(gx / 6 + 3, gz / 6) - 0.5) * 18) / 22);
      dens *= 1 + 0.9 * wash;   // the washes carry the most plants: dendritic dark lines down the bajadas
      if (dens <= 0.004) continue;
      out[o] = Math.round(Math.min(1, dens) * 255); out[o + 1] = Math.round(wash * 255); out[o + 2] = Math.round(rip * 255); out[o + 3] = Math.round(jos * 255); any++;
    }
    if (typeof location !== 'undefined' && /pdbg=7/.test(location.search) && any < 8000) { var gmin = 1e9, gmax = -1e9, nd = 0; for (var q7 = 0; q7 < G.length; q7++) { gmin = Math.min(gmin, G[q7]); gmax = Math.max(gmax, G[q7]); if (R[q7] & DEV) nd++; } var ll7 = env.toLngLat(0, 0);
      console.error('PDBG7 ' + tile.z + '/' + tile.x + '/' + tile.y + ' ' + ll7[0].toFixed(3) + ',' + ll7[1].toFixed(3) + ' any ' + any + ' dev ' + nd + ' g ' + gmin.toFixed(1) + '..' + gmax.toFixed(1)); }
    if (!any) return null;
    // the ground's height on a 129 x 129 grid (corners): the bushes near the eye stand on exactly this ground
    var HN = 129, hg = new Float32Array(HN * HN); for (var hj = 0; hj < HN; hj++) for (var hi = 0; hi < HN; hi++) hg[hj * HN + hi] = env.uncut(-e + hi * tile.size / (HN - 1), -e + hj * tile.size / (HN - 1));
    // the cover mesh: a coarse grid just above the ground, only where there are plants (the stipple is drawn on it)
    var gn = Math.ceil(tile.size / (params.phone ? 140 : 80)), gs = tile.size / gn, P = [], I = [], DV = [], vid = {};
    function envAt(x, z) {   // the highest ground within one cover cell of this corner (how far the ground may rise above the sheet)
      var m = HN - 1, s0 = tile.size / m, i0 = Math.max(0, Math.floor((x - gs + e) / s0)), i1 = Math.min(m, Math.ceil((x + gs + e) / s0)), j0 = Math.max(0, Math.floor((z - gs + e) / s0)), j1 = Math.min(m, Math.ceil((z + gs + e) / s0)), h = -1e9;
      for (var jj2 = j0; jj2 <= j1; jj2++) for (var ii2 = i0; ii2 <= i1; ii2++) h = Math.max(h, hg[jj2 * HN + ii2]); return h; }
    function vtx(i, j) { var key = j * (gn + 1) + i; if (vid[key] !== undefined) return vid[key]; var x = -e + i * gs, z = -e + j * gs; var g0 = env.uncut(x, z); P.push(x, g0 + 0.15, z); DV.push(Math.max(0, envAt(x, z) - g0)); vid[key] = P.length / 3 - 1; return vid[key]; }
    var per = n / gn;
    for (var cj = 0; cj < gn; cj++) for (var ci = 0; ci < gn; ci++) {
      var has = false, a0 = Math.floor(ci * per), a1 = Math.min(n, Math.ceil((ci + 1) * per) + 1), b0 = Math.floor(cj * per), b1 = Math.min(n, Math.ceil((cj + 1) * per) + 1);
      for (var bj = Math.max(0, b0 - 1); bj < b1 && !has; bj++) for (var bi = Math.max(0, a0 - 1); bi < a1; bi++) if (out[(bj * n + bi) * 4]) { has = true; break; }
      if (!has) continue;
      var A = vtx(ci, cj), B2 = vtx(ci + 1, cj), C2 = vtx(ci + 1, cj + 1), D2 = vtx(ci, cj + 1);
      I.push(A, C2, B2, A, D2, C2);   // counter-clockwise from above (x east, z south)
    }
    var ix = new Uint32Array(I), pc = params.cells !== false ? byBlock(ix, P, tile.size, 4) : { index: ix };
    return { data: { grid: out, n: n, position: new Float32Array(P), index: pc.index, cells: pc.cells, dev: new Float32Array(DV), hgt: hg, hn: HN } };
  }, { layers: ['building', 'transportation', 'water', 'waterway', 'landcover', 'landuse', 'aeroway'] });
})();
