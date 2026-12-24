/* Ordinary buildings: the tile builder (runs in the shared tile worker, or inline in picture mode).
 * Reads the map data's `building` layer (multipolygons merged by height: one ring is one building) and `landuse`
 * (what kind of place each building stands in) and writes ONE merged mesh per tile: massing and roofs only.
 * Everything finer (windows, roof tiles, ribs, doors, lamps, signs, roof plant) is drawn by the shader in
 * buildings.js from the per-vertex attributes written here:
 *   position  f32 x3   tile-local metres
 *   normal    i8 x3    normalised
 *   aP        f32 x4   walls: (u along the wall from its start, wall length, ground height, wall height above ground)
 *                      hip / gable roof faces: (u along the eave, w plan distance up the slope, eave length, run)
 *                      flat roofs: (frame angle, 0, ground height, height above ground)
 *   aQ        u8 x4    (kind, part, seed low byte, flag: 1 = the front wall, 2 = another open side, 3 = a front wall that carries a real name)
 *   aC        u8 x4    (wall colour sRGB, seed high byte)
 * places: the map data's named places (its `poi` layer) say what a building is before the dice do ("named places" below).
 *   The near form also returns `places`, one record for each place that stands in a building this tile draws (see placeRecord).
 *   params.places === false: the old rules, to compare.
 * params.leave (near and middle form): points [lng, lat, ...]; a footprint under 3,000 m2 round one is worked out like any other but not
 *   drawn, and its places are not handed over (a chain's own model stands there, modules/chains.js).
 * params: { lod: 0 near (pitched roofs, parapets, full footprints) | 1 middle distance (simple volumes), cells: false for the old whole-tile layout }
 * The buildings are written cell by cell (CELLS x CELLS a tile, neighbouring cells one after the other), and each mesh carries `cells`:
 * nine numbers a cell (first index, how many indices, a spare 0, then its box x0 y0 z0 x1 y1 z1),
 * so buildings.js draws only the cells a camera can see (VDM.drawCells, app/PERFORMANCE.md). The table stays when the index is let go.
 */
/* global VDMW */
(function () {
  'use strict';
  var K = { HOUSE: 0, APT: 1, APT_TOWER: 2, OFFICE: 3, GLASS: 4, HOTEL: 5, SHOP: 6, BIGBOX: 7, SHED: 8, SCHOOL: 9, HOSPITAL: 10, CIVIC: 11, PAD: 12, GARAGE: 13, PLANT: 14 };
  var P = { WALL: 0, FLAT: 1, PARAPET: 2, HIP: 3, GABLE: 4, FASCIA: 5 };

  var CELLS = 8;   // cells across a tile (about 240 m each)

  /* ---------- growable typed buffers ---------- */
  function Buf(T, n) { this.T = T; this.a = new T(n); this.n = 0; }
  Buf.prototype.grow = function (k) { if (this.n + k <= this.a.length) return; var b = new this.T(Math.max(this.a.length * 2, this.n + k)); b.set(this.a.subarray(0, this.n)); this.a = b; };
  Buf.prototype.out = function () { return this.a.slice(0, this.n); };

  function Mesh(whole) {
    this.pos = new Buf(Float32Array, 1 << 16); this.nor = new Buf(Int8Array, 1 << 16); this.p = new Buf(Float32Array, 1 << 16);
    this.q = new Buf(Uint8Array, 1 << 16); this.c = new Buf(Uint8Array, 1 << 16); this.idx = new Buf(Uint32Array, 1 << 16); this.nv = 0;
    this.whole = whole; this.cells = []; this.v0 = this.i0 = 0;   // the open cell's first vertex and first index
  }
  /* the current building's constants */
  var B = { kind: 0, seed: 0, r: 0, g: 0, b: 0 };
  Mesh.prototype.v = function (x, y, z, nx, ny, nz, p0, p1, p2, p3, part, flag) {
    var a = this.pos; a.grow(3); a.a[a.n++] = x; a.a[a.n++] = y; a.a[a.n++] = z;
    a = this.nor; a.grow(3); a.a[a.n++] = Math.round(nx * 127); a.a[a.n++] = Math.round(ny * 127); a.a[a.n++] = Math.round(nz * 127);
    a = this.p; a.grow(4); a.a[a.n++] = p0; a.a[a.n++] = p1; a.a[a.n++] = p2; a.a[a.n++] = p3;
    a = this.q; a.grow(4); a.a[a.n++] = B.kind; a.a[a.n++] = part; a.a[a.n++] = B.seed & 255; a.a[a.n++] = flag || 0;
    a = this.c; a.grow(4); a.a[a.n++] = B.r; a.a[a.n++] = B.g; a.a[a.n++] = B.b; a.a[a.n++] = (B.seed >> 8) & 255;
    return this.nv++;
  };
  /* a triangle wound so that its face normal agrees with (nx, ny, nz) */
  Mesh.prototype.tri = function (i, j, k, nx, ny, nz) {
    var A = this.pos.a, ax = A[3 * i], ay = A[3 * i + 1], az = A[3 * i + 2];
    var bx = A[3 * j] - ax, by = A[3 * j + 1] - ay, bz = A[3 * j + 2] - az, cx = A[3 * k] - ax, cy = A[3 * k + 1] - ay, cz = A[3 * k + 2] - az;
    var fx = by * cz - bz * cy, fy = bz * cx - bx * cz, fz = bx * cy - by * cx, I = this.idx; I.grow(3);
    if (fx * nx + fy * ny + fz * nz >= 0) { I.a[I.n++] = i; I.a[I.n++] = j; I.a[I.n++] = k; } else { I.a[I.n++] = i; I.a[I.n++] = k; I.a[I.n++] = j; }
  };
  /* close the open cell: its box is taken from its vertices */
  Mesh.prototype.endCell = function () {
    if (this.whole) return;
    var I = this.idx, n = I.n - this.i0; if (!n) { this.v0 = this.nv; return; }
    var b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], A = this.pos.a;
    for (var i = this.v0; i < this.nv; i++) for (var k = 0; k < 3; k++) { var t = A[3 * i + k]; if (t < b[k]) b[k] = t; if (t > b[k + 3]) b[k + 3] = t; }
    this.cells.push(this.i0, n, 0, b[0], b[1], b[2], b[3], b[4], b[5]); this.i0 = I.n; this.v0 = this.nv;
  };
  Mesh.prototype.pack = function () {
    this.endCell(); if (!this.idx.n) return null;
    var d = { position: this.pos.out(), normal: this.nor.out(), aP: this.p.out(), aQ: this.q.out(), aC: this.c.out(), index: this.idx.out(), cells: new Float64Array(this.cells) };
    return { data: d, transfer: [d.cells.buffer, d.position.buffer, d.normal.buffer, d.aP.buffer, d.aQ.buffer, d.aC.buffer, d.index.buffer] };
  };

  /* ---------- small geometry helpers ---------- */
  function sArea(r) { var s = 0, n = r.length; for (var i = 0, j = n - 2; i < n; j = i, i += 2) s += r[j] * r[i + 1] - r[i] * r[j + 1]; return s / 2; }
  function inRing(x, z, r) { var c = false, n = r.length; for (var i = 0, j = n - 2; i < n; j = i, i += 2) { var ax = r[i], az = r[i + 1], bx = r[j], bz = r[j + 1]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) c = !c; } return c; }
  function bbox(r) { var b = [1e9, 1e9, -1e9, -1e9]; for (var i = 0; i < r.length; i += 2) { if (r[i] < b[0]) b[0] = r[i]; if (r[i] > b[2]) b[2] = r[i]; if (r[i + 1] < b[1]) b[1] = r[i + 1]; if (r[i + 1] > b[3]) b[3] = r[i + 1]; } return b; }
  /* squared distance from a point to the nearest edge of a ring */
  function ringD2(x, z, r) { var best = 1e18, n = r.length; for (var i = 0, j = n - 2; i < n; j = i, i += 2) { var ax = r[j], az = r[j + 1], dx = r[i] - ax, dz = r[i + 1] - az, L2 = dx * dx + dz * dz || 1,
    t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), ex = ax + dx * t - x, ez = az + dz * t - z, d = ex * ex + ez * ez; if (d < best) best = d; } return best; }
  /* sourced height corrections (data/building-fixes.json, read by buildings.js, which passes params.fixes as one flat
     Float64Array [lng, lat, metres, flags, ...] only when the file has entries; flags: 1 = from the City of Las Vegas
     downtown layer (the height is the walls' height whatever the kind), 2 = the city says a flat roof, 4 = a pitched roof).
     For each entry the smallest footprint that contains its point takes its height; failing that, the nearest footprint
     whose outline passes within 4 m. The match is made over EVERY drawn footprint of the tile's data, whole and unclipped,
     before this tile's own filters, so a building cut by a tile edge gets the same height in both tiles and an outline round
     a tower part never takes the part's height. Thousands of entries stay cheap: entries far from the tile are dropped by
     longitude and latitude before any work, footprints sit in a 32 m grid, and a footprint is found in the list by its own
     ring (the list keeps the very ring the data gave). Nothing else changes. */
  function applyFixes(list, feats, tile, env, params) {
    var F = params && params.fixes; if (!F || !F.length || !list.length) return;
    var reach = tile.size / 2 + 400, pts = [], st = F.length % 4 === 0 && typeof F[0] === 'number' ? 4 : 0;
    var c0 = env.toLngLat(-reach, -reach), c1 = env.toLngLat(reach, reach), lo0 = Math.min(c0[0], c1[0]), lo1 = Math.max(c0[0], c1[0]), la0 = Math.min(c0[1], c1[1]), la1 = Math.max(c0[1], c1[1]);
    var nF = st ? F.length / 4 : F.length;
    for (var i = 0; i < nF; i++) {
      var lg = st ? F[4 * i] : F[i][0], lt = st ? F[4 * i + 1] : F[i][1];
      if (lg < lo0 || lg > lo1 || lt < la0 || lt > la1) continue;
      var p = env.toLocal(lg, lt); if (Math.abs(p[0]) <= reach && Math.abs(p[1]) <= reach) pts.push([p[0], p[1], st ? F[4 * i + 2] : F[i][2], st ? F[4 * i + 3] : 0]);
    }
    if (!pts.length) return;
    var outers = [], GC = 32, grid = {};
    for (var f = 0; f < feats.length; f++) { var ft = feats[f]; if (ft.type !== 3 || ft.props.hide_3d) continue;
      var polys = env.classify(ft.rings); for (var q = 0; q < polys.length; q++) { var r = polys[q][0], b0 = bbox(r), oi = outers.length; outers.push({ r: r, b: b0, A: Math.abs(sArea(r)) });
        for (var gz = Math.floor((b0[1] - 4) / GC); gz <= Math.floor((b0[3] + 4) / GC); gz++) for (var gx = Math.floor((b0[0] - 4) / GC); gx <= Math.floor((b0[2] + 4) / GC); gx++) { var gk = gx + ',' + gz; (grid[gk] = grid[gk] || []).push(oi); } } }
    var byRing = new Map(); for (var m0 = 0; m0 < list.length; m0++) { var rr = list[m0].raw || list[m0].o, l0 = byRing.get(rr); if (l0) l0.push(list[m0]); else byRing.set(rr, [list[m0]]); }
    for (var k = 0; k < pts.length; k++) {
      var x = pts[k][0], z = pts[k][1], best = null, near = null, nearD = 16, cand = grid[Math.floor(x / GC) + ',' + Math.floor(z / GC)];
      if (!cand) continue;
      for (var j = 0; j < cand.length; j++) { var o = outers[cand[j]], bb = o.b;
        if (x < bb[0] - 4 || x > bb[2] + 4 || z < bb[1] - 4 || z > bb[3] + 4) continue;
        if (inRing(x, z, o.r)) { if (!best || o.A < best.A) best = o; }
        else { var d = ringD2(x, z, o.r); if (d < nearD) { nearD = d; near = o; } } }
      var t = best || near; if (!t) continue;
      var hit = byRing.get(t.r); if (!hit) continue;   // a footprint this tile does not draw (another tile owns it)
      for (var h1 = 0; h1 < hit.length; h1++) { hit[h1].h = pts[k][2]; hit[h1].hasH = true; hit[h1].fx = pts[k][3]; }
    }
  }
  /* params.leave: mark the footprints a model replaces. They stay in the list, so every neighbour is worked out exactly as before */
  function markGone(list, P, tile, env) {
    if (!P) return; var reach = tile.size / 2 + tile.size / 64;
    for (var i = 0; i + 1 < P.length; i += 2) { var p = env.toLocal(P[i], P[i + 1]); if (!(Math.abs(p[0]) <= reach && Math.abs(p[1]) <= reach)) continue;
      for (var j = 0; j < list.length; j++) if (list[j].A < 3000 && inRing(p[0], p[1], list[j].raw)) list[j].gone = true; }
  }
  /* drop repeated points, tiny edges and nearly straight corners (tol metres) */
  function simplify(r, tol) {
    var pts = [], n = r.length / 2, i;
    for (i = 0; i < n; i++) { var x = r[2 * i], z = r[2 * i + 1], m = pts.length; if (m && Math.abs(pts[m - 2] - x) < 0.05 && Math.abs(pts[m - 1] - z) < 0.05) continue; pts.push(x, z); }
    if (pts.length > 4 && Math.abs(pts[0] - pts[pts.length - 2]) < 0.05 && Math.abs(pts[1] - pts[pts.length - 1]) < 0.05) pts.length -= 2;
    var changed = true, guard = 0;
    while (changed && pts.length > 6 && guard++ < 64) {
      changed = false; var m2 = pts.length / 2, best = -1, bd = tol;
      for (i = 0; i < m2; i++) {
        var a = (i + m2 - 1) % m2, c = (i + 1) % m2, ax = pts[2 * a], az = pts[2 * a + 1], bx = pts[2 * i], bz = pts[2 * i + 1], cx = pts[2 * c], cz = pts[2 * c + 1];
        var dx = cx - ax, dz = cz - az, L = Math.sqrt(dx * dx + dz * dz) || 1e-6, d = Math.abs((bx - ax) * dz - (bz - az) * dx) / L;
        if (d < bd) { bd = d; best = i; }
      }
      if (best >= 0) { pts.splice(2 * best, 2); changed = true; }
    }
    return pts.length >= 6 ? new Float32Array(pts) : null;
  }
  /* the building's main axis: the length-weighted mean of edge directions modulo 90 degrees, and how much of the
     outline runs along it (1 = every wall square to the axis) */
  function frame(r) {
    var n = r.length, sx = 0, sy = 0, tot = 0, i;
    for (i = 0; i < n; i += 2) { var j = (i + 2) % n, dx = r[j] - r[i], dz = r[j + 1] - r[i + 1], L = Math.sqrt(dx * dx + dz * dz), t = Math.atan2(dz, dx) * 4; sx += L * Math.cos(t); sy += L * Math.sin(t); tot += L; }
    var a = Math.atan2(sy, sx) / 4, ok = 0;
    for (i = 0; i < n; i += 2) { var j2 = (i + 2) % n, ex = r[j2] - r[i], ez = r[j2 + 1] - r[i + 1], L2 = Math.sqrt(ex * ex + ez * ez), d = Math.atan2(ez, ex) - a;
      d = ((d % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); if (Math.min(d, Math.PI / 2 - d) < 0.17) ok += L2; }
    return { a: a, c: Math.cos(a), s: Math.sin(a), rect: tot ? ok / tot : 0, per: tot };
  }
  function toLocal(r, cx, cz, F) { var o = new Float32Array(r.length); for (var i = 0; i < r.length; i += 2) { var dx = r[i] - cx, dz = r[i + 1] - cz; o[i] = dx * F.c + dz * F.s; o[i + 1] = -dx * F.s + dz * F.c; } return o; }
  function snap(vals, tol) { vals.sort(function (a, b) { return a - b; }); var out = [], grp = [vals[0]];
    for (var i = 1; i < vals.length; i++) { if (vals[i] - grp[grp.length - 1] < tol) grp.push(vals[i]); else { out.push(mean(grp)); grp = [vals[i]]; } }
    out.push(mean(grp)); return out; }
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; }
  function subdiv(xs, step) { var o = [xs[0]]; for (var i = 1; i < xs.length; i++) { var d = xs[i] - xs[i - 1], k = Math.max(1, Math.round(d / step)); for (var j = 1; j <= k; j++) o.push(xs[i - 1] + d * j / k); } return o; }

  /* Split a footprint (in its own frame) into rectangles for hip roofs. Rectilinear outlines split exactly on their
     own corners; others on a fine grid. Each rectangle is then pushed into the neighbouring part of the house by up
     to half its width, so the roof of a wing runs into the main roof (a proper valley) instead of meeting it at the
     eave. Returns [{x0,x1,z0,z1}] or null (too complicated: the caller draws a flat roof). */
  function rects(lr, rectish, area) {
    var xs = [], zs = [], i, j;
    for (i = 0; i < lr.length; i += 2) { xs.push(lr[i]); zs.push(lr[i + 1]); }
    xs = snap(xs, 0.6); zs = snap(zs, 0.6);
    if (xs.length < 2 || zs.length < 2) return null;
    if (!rectish) { var st = Math.max(1.4, Math.sqrt(area / 140)); xs = subdiv([xs[0], xs[xs.length - 1]], st); zs = subdiv([zs[0], zs[zs.length - 1]], st); }
    var nx = xs.length - 1, nz = zs.length - 1; if (nx * nz > 900) return null;
    var inside = new Uint8Array(nx * nz), used = new Uint8Array(nx * nz), cellA = 0;
    for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) if (inRing((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2, lr)) { inside[j * nx + i] = 1; cellA += (xs[i + 1] - xs[i]) * (zs[j + 1] - zs[j]); }
    if (cellA < area * 0.78 || cellA > area * 1.25) return null;
    var out = [];
    function free(i, j) { return i >= 0 && j >= 0 && i < nx && j < nz && inside[j * nx + i] && !used[j * nx + i]; }
    function grow(i0, j0, xFirst) {
      var i1 = i0 + 1, j1 = j0 + 1, k, ok;
      for (var pass = 0; pass < 2; pass++) {
        if ((pass === 0) === xFirst) { while (i1 < nx) { ok = true; for (k = j0; k < j1; k++) if (!free(i1, k)) { ok = false; break; } if (!ok) break; i1++; } }
        else { while (j1 < nz) { ok = true; for (k = i0; k < i1; k++) if (!free(k, j1)) { ok = false; break; } if (!ok) break; j1++; } }
      }
      return { i0: i0, i1: i1, j0: j0, j1: j1, a: (xs[i1] - xs[i0]) * (zs[j1] - zs[j0]) };
    }
    for (var guard = 0; guard < 40; guard++) {
      // start from the free cell that gives the biggest rectangle
      var best = null;
      for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) if (free(i, j)) { var a1 = grow(i, j, true), a2 = grow(i, j, false), g = a1.a >= a2.a ? a1 : a2; if (!best || g.a > best.a) best = g; }
      if (!best) break;
      for (j = best.j0; j < best.j1; j++) for (i = best.i0; i < best.i1; i++) used[j * nx + i] = 1;
      out.push(best);
    }
    if (out.length > 10) return null;
    // drop slivers that a bigger neighbour's roof covers anyway (under a metre wide)
    var res = [];
    for (var q = 0; q < out.length; q++) {
      var o = out[q], x0 = xs[o.i0], x1 = xs[o.i1], z0 = zs[o.j0], z1 = zs[o.j1], hm = Math.min(x1 - x0, z1 - z0) / 2;
      function ext(di, dj) {   // how far the side can move into the house (whole strips of inside cells), up to hm
        var e = 0, k, c;
        if (di) { for (c = di > 0 ? o.i1 : o.i0 - 1; c >= 0 && c < nx && e < hm; c += di) { for (k = o.j0; k < o.j1; k++) if (!inside[k * nx + c]) return Math.min(e, hm); e += xs[c + 1] - xs[c]; } }
        else { for (c = dj > 0 ? o.j1 : o.j0 - 1; c >= 0 && c < nz && e < hm; c += dj) { for (k = o.i0; k < o.i1; k++) if (!inside[c * nx + k]) return Math.min(e, hm); e += zs[c + 1] - zs[c]; } }
        return Math.min(e, hm);
      }
      res.push({ x0: x0 - ext(-1, 0), x1: x1 + ext(1, 0), z0: z0 - ext(0, -1), z1: z1 + ext(0, 1), core: (x1 - x0) * (z1 - z0) });
    }
    return res;
  }

  /* ---------- per-building outputs ---------- */
  /* walls of a ring from y0 to y1; outward normal from the ring's orientation (sign = +1 when sArea > 0).
     skip(ax,az,bx,bz) drops walls lying on the tile edge. flags[i] marks wall i (front / open). */
  function walls(M, R, sign, y0, y1, g, Hw, part, flags, skip) {
    var n = R.length;
    for (var i = 0; i < n; i += 2) {
      var j = (i + 2) % n, ax = R[i], az = R[i + 1], bx = R[j], bz = R[j + 1], dx = bx - ax, dz = bz - az, L = Math.sqrt(dx * dx + dz * dz);
      if (L < 0.05 || (skip && skip(ax, az, bx, bz))) continue;
      var nx = sign * dz / L, nz = -sign * dx / L, f = flags ? flags[i / 2] : 0;
      if (part === P.PARAPET) { nx = -nx; nz = -nz; }
      var a = M.v(ax, y0, az, nx, 0, nz, 0, L, g, Hw, part, f), b = M.v(bx, y0, bz, nx, 0, nz, L, L, g, Hw, part, f),
        c = M.v(bx, y1, bz, nx, 0, nz, L, L, g, Hw, part, f), d = M.v(ax, y1, az, nx, 0, nz, 0, L, g, Hw, part, f);
      M.tri(a, b, c, nx, 0, nz); M.tri(a, c, d, nx, 0, nz);
    }
  }
  function flatRoof(M, rings, y, ang, g, H, env) {
    var flat = [], holes = [];
    for (var r = 0; r < rings.length; r++) { if (r) holes.push(flat.length / 2); for (var t = 0; t < rings[r].length; t++) flat.push(rings[r][t]); }
    var tri = env.earcut(flat, holes, 2), b0 = M.nv;
    for (var v = 0; v < flat.length; v += 2) M.v(flat[v], y, flat[v + 1], 0, 1, 0, ang, 0, g, H, P.FLAT, 0);
    for (var s = 0; s < tri.length; s += 3) M.tri(b0 + tri[s], b0 + tri[s + 1], b0 + tri[s + 2], 0, 1, 0);
  }
  /* hip (or gable) roof over a rectangle in the building frame F around (cx, cz): eave at yE, pitch p */
  function hipRoof(M, F, cx, cz, x0, x1, z0, z1, yE, p, gable, gableWall) {
    var hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, alongX = hx >= hz, S = Math.min(hx, hz), yR = yE + p * S;
    function W(lx, lz) { return [cx + (mx + lx) * F.c - (mz + lz) * F.s, cz + (mx + lx) * F.s + (mz + lz) * F.c]; }
    // canonical: ridge along local a-axis of half length A, slopes across of half width S
    var A = alongX ? hx : hz;
    function pt(a, b) { return alongX ? W(a, b) : W(b, a); }   // a along the ridge, b across
    var rA = gable ? A : A - S;
    function face(list, part) {   // list of [a, b, y, u, w], with eave length L and run S
      var p0 = pt(list[0][0], list[0][1]), p1 = pt(list[1][0], list[1][1]), p2 = pt(list[2][0], list[2][1]);
      var ux = p1[0] - p0[0], uy = list[1][2] - list[0][2], uz = p1[1] - p0[1], vx = p2[0] - p0[0], vy = list[2][2] - list[0][2], vz = p2[1] - p0[1];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
      if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
      var ids = [];
      for (var i = 0; i < list.length; i++) { var q = pt(list[i][0], list[i][1]); ids.push(M.v(q[0], list[i][2], q[1], nx, ny, nz, list[i][3], list[i][4], list[i][5], S, part, 0)); }
      M.tri(ids[0], ids[1], ids[2], nx, ny, nz); if (ids.length === 4) M.tri(ids[0], ids[2], ids[3], nx, ny, nz);
    }
    var part = gable ? P.GABLE : P.HIP, L = 2 * A, Le = 2 * S;
    if (gableWall !== false) {   // fascia: the roof's edge board, 0.22 m deep, all round the eave (gable ends: along the rake)
      var cs = [[-A, -S], [A, -S], [A, S], [-A, S]], fd = 0.22;
      for (var fi = 0; fi < 4; fi++) {
        var c0 = cs[fi], c1 = cs[(fi + 1) % 4], q0 = pt(c0[0], c0[1]), q1 = pt(c1[0], c1[1]), mid = pt((c0[0] + c1[0]) / 2 * 1.01, (c0[1] + c1[1]) / 2 * 1.01), cc = pt(0, 0);
        var fx = mid[0] - cc[0], fz = mid[1] - cc[1], fl = Math.sqrt(fx * fx + fz * fz) || 1; fx /= fl; fz /= fl;
        var ex = q1[0] - q0[0], ez = q1[1] - q0[1], el = Math.sqrt(ex * ex + ez * ez);
        var rake = gable && (fi === 1 || fi === 3), y0a = yE, y0b = yE;
        if (rake) {   // gable end: the board follows the slope up to the ridge and down again
          var qm = pt((c0[0] + c1[0]) / 2, 0);
          var r0 = M.v(q0[0], yE - fd, q0[1], fx, 0, fz, 0, el, 0, 0, P.FASCIA, 0), r1 = M.v(qm[0], yR - fd, qm[1], fx, 0, fz, el / 2, el, 0, 0, P.FASCIA, 0),
            r2 = M.v(qm[0], yR, qm[1], fx, 0, fz, el / 2, el, 0, 0, P.FASCIA, 0), r3 = M.v(q0[0], yE, q0[1], fx, 0, fz, 0, el, 0, 0, P.FASCIA, 0);
          M.tri(r0, r1, r2, fx, 0, fz); M.tri(r0, r2, r3, fx, 0, fz);
          var s0 = M.v(qm[0], yR - fd, qm[1], fx, 0, fz, el / 2, el, 0, 0, P.FASCIA, 0), s1 = M.v(q1[0], yE - fd, q1[1], fx, 0, fz, el, el, 0, 0, P.FASCIA, 0),
            s2 = M.v(q1[0], yE, q1[1], fx, 0, fz, el, el, 0, 0, P.FASCIA, 0), s3 = M.v(qm[0], yR, qm[1], fx, 0, fz, el / 2, el, 0, 0, P.FASCIA, 0);
          M.tri(s0, s1, s2, fx, 0, fz); M.tri(s0, s2, s3, fx, 0, fz);
          continue;
        }
        var a0 = M.v(q0[0], y0a - fd, q0[1], fx, 0, fz, 0, el, 0, 0, P.FASCIA, 0), a1 = M.v(q1[0], y0b - fd, q1[1], fx, 0, fz, el, el, 0, 0, P.FASCIA, 0),
          a2 = M.v(q1[0], y0b, q1[1], fx, 0, fz, el, el, 0, 0, P.FASCIA, 0), a3 = M.v(q0[0], y0a, q0[1], fx, 0, fz, 0, el, 0, 0, P.FASCIA, 0);
        M.tri(a0, a1, a2, fx, 0, fz); M.tri(a0, a2, a3, fx, 0, fz);
      }
    }
    // the two long faces (b = -S and b = +S): eave from a=-A to a=+A, ridge from -rA to +rA
    face([[-A, -S, yE, 0, 0, L], [A, -S, yE, L, 0, L], [rA, 0, yR, A + rA, S, L], [-rA, 0, yR, A - rA, S, L]], part);
    face([[A, S, yE, 0, 0, L], [-A, S, yE, L, 0, L], [-rA, 0, yR, A + rA, S, L], [rA, 0, yR, A - rA, S, L]], part);
    if (!gable) {
      face([[-A, S, yE, 0, 0, Le], [-A, -S, yE, Le, 0, Le], [-rA, 0, yR, S, S, Le]], part);
      face([[A, -S, yE, 0, 0, Le], [A, S, yE, Le, 0, Le], [rA, 0, yR, S, S, Le]], part);
    } else if (gableWall) {
      // gable-end walls in the wall colour, at the wall line (the roof overhangs them by ov)
      var ov = gableWall.ov, g = gableWall.g, Hw = gableWall.H, yT = gableWall.yT, Ai = A - ov, Si = S - ov;
      for (var e = -1; e <= 1; e += 2) {
        var q0 = pt(e * Ai, -Si), q1 = pt(e * Ai, Si), q2 = pt(e * Ai, 0), d = pt(e, 0), c0 = pt(0, 0), nx = d[0] - c0[0], nz = d[1] - c0[1], nl = Math.sqrt(nx * nx + nz * nz) || 1; nx /= nl; nz /= nl;
        var yTop = yE + p * S;
        var i0 = M.v(q0[0], yT, q0[1], nx, 0, nz, 0, 2 * Si, g, Hw, P.WALL, 0), i1 = M.v(q1[0], yT, q1[1], nx, 0, nz, 2 * Si, 2 * Si, g, Hw, P.WALL, 0), i2 = M.v(q2[0], yTop, q2[1], nx, 0, nz, Si, 2 * Si, g, Hw, P.WALL, 0);
        M.tri(i0, i1, i2, nx, 0, nz);
      }
    }
  }

  /* ---------- palettes (sRGB) ---------- */
  var STUCCO = [[201, 176, 138], [184, 154, 116], [196, 154, 124], [212, 196, 164], [189, 178, 160], [207, 168, 138], [216, 210, 198], [176, 150, 120], [198, 182, 150], [170, 160, 146]];
  var COMM = [[196, 188, 172], [168, 164, 155], [186, 172, 150], [210, 204, 192], [150, 146, 140], [180, 160, 132]];
  var SHED = [[178, 172, 160], [156, 154, 148], [190, 186, 176], [168, 170, 172], [196, 184, 160]];
  var TOWER = [[214, 204, 184], [190, 184, 176], [176, 160, 140], [200, 190, 170], [168, 156, 140], [206, 186, 160]];

  function hash2(a, b) { var h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1); h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h ^= h >>> 13; return h >>> 0; }

  /* ---------- landuse at a point ---------- */
  function landuse(tile, env) {
    var list = [], feats = tile.layers.landuse || [];
    for (var f = 0; f < feats.length; f++) {
      var ft = feats[f]; if (ft.type !== 3) continue; var cl = ft.props['class']; if (!cl) continue;
      var polys = env.classify(ft.rings);
      for (var p = 0; p < polys.length; p++) { var o = polys[p][0]; list.push({ cl: cl, r: o, holes: polys[p].slice(1), b: bbox(o), a: Math.abs(sArea(o)) }); }
    }
    list.sort(function (a, b) { return a.a - b.a; });   // smallest (most specific) first
    var GEN = { suburb: 1, quarter: 1, neighbourhood: 1 };
    return function (x, z) {
      var gen = null;
      for (var i = 0; i < list.length; i++) { var L = list[i], b = L.b; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; if (!inRing(x, z, L.r)) continue;
        var inHole = false; for (var h = 0; h < L.holes.length; h++) if (inRing(x, z, L.holes[h])) { inHole = true; break; } if (inHole) continue;
        if (GEN[L.cl]) { if (!gen) gen = L.cl; continue; } return L.cl; }
      return gen ? 'residential' : null;
    };
  }

  function classify(lu, A, H, F, aspect, hasHeight, r) {
    var cl = lu || '';
    if (cl === 'hospital') return A < 120 ? K.CIVIC : K.HOSPITAL;
    if (cl === 'school' || cl === 'college' || cl === 'university' || cl === 'kindergarten') return H > 22 ? K.OFFICE : K.SCHOOL;
    if (cl === 'garages') return K.SHED;
    if (H >= 40) { if (cl === 'residential') return K.APT_TOWER; return r < 0.5 ? K.GLASS : r < 0.78 ? K.HOTEL : K.OFFICE; }
    if (H >= 24) { if (cl === 'residential') return K.APT_TOWER; return r < 0.45 ? K.OFFICE : r < 0.7 ? K.GLASS : K.HOTEL; }
    if (cl === 'industrial' || cl === 'railway') return A > 700 ? K.SHED : (A > 150 ? (r < 0.6 ? K.SHED : K.OFFICE) : K.CIVIC);
    if (cl === 'commercial' || cl === 'retail' || cl === 'bus_station' || cl === 'stadium' || cl === 'theme_park') {
      if (H >= 12) return cl === 'commercial' ? K.OFFICE : K.SHOP;
      if (A > 7000) return cl === 'retail' ? K.BIGBOX : (aspect > 2.2 ? K.SHED : K.BIGBOX);
      if (A < 320) return K.PAD;
      return cl === 'commercial' && r < 0.3 && A < 2500 ? K.OFFICE : K.SHOP;
    }
    if (cl === 'military' || cl === 'cemetery' || cl === 'library' || cl === 'pitch' || cl === 'playground' || cl === 'track' || cl === 'zoo') return A > 2500 ? K.SHED : K.CIVIC;
    // residential, or no land use mapped: decide by size and shape
    if (A < 18) return K.CIVIC;                           // sheds and casitas: plain low boxes
    if (H >= 12) return K.APT;
    if (A <= 520) return K.HOUSE;
    if (A <= 2600) return cl === 'residential' || !cl ? K.APT : K.SHOP;
    if (!cl) return aspect > 2.4 || A > 9000 ? K.SHED : K.SHOP;
    return K.APT;
  }

  /* ---------- named places: what stands in a building decides what it is (2026-12-24) ----------
     The data gives each place as ONE point with a class, a subclass, often a name, never an outline. A place belongs to the
     smallest ground-level footprint its point lies in; failing that, to the nearest one (40 m2 or more) whose wall is within
     PLACE_NEAR metres, but such a near miss never turns a house on land mapped as residential into something else.
     Everything here is worked out from the data's own whole outline, the land use at its middle and dice seeded by the place's
     position on the whole map, never from a simplified or clipped outline or from the order things arrive in: so the near, middle
     and far forms of a building, and two loads, give the same kind and height. A big building cut by a tile edge is drawn in
     two halves by two tiles, and each sees the data only a little way (tile.size / 64) past the edge: there only places inside
     it and in the strip both tiles see may decide, so the halves cannot disagree. Where the places do not settle it, today's rules stand (pl is not set). */
  var PLACE_NEAR = 6;
  var PLACE_CAT = { restaurant: 'food', fast_food: 'food', cafe: 'food', bar: 'food', beer: 'food', ice_cream: 'food', bakery: 'food', fuel: 'shop', shop: 'shop', grocery: 'big', clothing_store: 'shop', alcohol_shop: 'shop',
    bank: 'shop', laundry: 'shop', hairdresser: 'shop', pharmacy: 'shop', butcher: 'shop', car: 'shop', music: 'shop', yoga: 'shop', billiards: 'shop', escape_game: 'shop', post: 'shop', art_gallery: 'shop', cinema: 'hall', theatre: 'hall', sports_centre: 'hall',
    lodging: 'hotel', hospital: 'hospital', doctors: 'clinic', dentist: 'clinic', veterinary: 'clinic', school: 'school', college: 'school', place_of_worship: 'worship', library: 'public', town_hall: 'public', fire_station: 'public', police: 'public', museum: 'public',
    office: 'office', shelter: 'small', toilets: 'small' };
  var PLACE_SUB = { clinic: 'clinic', motel: 'motel', books: 'shop', wholesale: 'big', doityourself: 'big', charging_station: '', artwork: '', post_box: '', taxi: '' };   // where the subclass says more than the class ('' = no building)
  function placeCat(p) { var c = p['class'], b = p.subclass; return Object.prototype.hasOwnProperty.call(PLACE_SUB, b) ? PLACE_SUB[b] : Object.prototype.hasOwnProperty.call(PLACE_CAT, c) ? PLACE_CAT[c] : ''; }
  /* the kind a building's places give it, or -1: they do not settle it. n: how many of each sort; H: its height where
     the data has one, else 0; cut: a building cut by a tile edge; was: what today's rules say */
  function placeKind(n, cl, A, H, aspect, cut, was) {
    var shops = (n.food || 0) + (n.shop || 0) + (n.big || 0) + (n.hall || 0), care = n.clinic || 0, all = shops + care + (n.office || 0) + (n.school || 0) + (n.worship || 0) + (n.public || 0), works = (cl === 'industrial' || cl === 'railway') && A > 700,
      trade = cl === 'retail' || cl === 'commercial', campus = cl === 'school' || cl === 'university' || cl === 'college' || cl === 'education' || cl === 'hospital';
    if (n.hotel || n.motel) return A > 7000 && H < 12 ? K.BIGBOX : H > 0 && H < 5 ? K.APT : K.HOTEL;   // a very large low one is a resort's casino floor: plain walls, one wide entrance; a known single storey is a motel row (the hotel wall has no windows that low)
    if (n.hospital) return A < 120 ? K.CIVIC : K.HOSPITAL;
    if (H >= 12) return shops ? -1 : n.school ? (H > 22 ? K.OFFICE : K.SCHOOL) : n.office ? K.OFFICE : care ? K.HOSPITAL : -1;   // a shop at the foot of a tower does not make the tower a shop
    if (shops && !trade && (n.school || ((n.worship || n.public) && shops < 2))) return K.SCHOOL;   // a school with its canteen, a church with its book shop
    if (shops) {
      if (campus) return -1;   // a cafe in a college building
      if (cut && trade && all === 1 && !n.big) return -1;   // its size is not known here, and shop land already gives it a shop's form
      if (works && all < 3) return -1;   // a workshop or a brewery in a warehouse: still a warehouse
      if ((n.big || n.hall) && A > 2500 && all <= 4) return K.BIGBOX;
      if (all === 1 && A > 7000) return was === K.APT ? K.SHOP : -1;   // one mapped tenant does not say what a very large building is
      return A < 320 ? K.PAD : K.SHOP;
    }
    if (works || (trade && aspect > 2.2 && A > 1500)) return -1;   // one practice or chapel in a long row of shops
    if (n.school || n.worship || n.public) return K.SCHOOL;   // low, punched windows, no shop signs
    if (n.office) return cl === 'residential' || A > 7000 ? -1 : K.OFFICE;   // (an office on mapped residential land: a business in a home, or in a block of flats)
    if (care) return K.HOSPITAL;
    return n.small && (was === K.HOUSE || was === K.APT) ? K.CIVIC : -1;   // a park shelter is not a house
  }
  /* wall height of a building whose places decided its kind: the data's own height where there is one, else a plain guess by kind and size */
  function placeHeight(pl, bd, r2) {
    var k = pl.kind, A = pl.A, H = bd.h, has = bd.hasH;
    if (k === K.HOTEL) return has ? Math.max(H, 6) : 1 + 3.2 * (pl.n.motel || A < 600 ? 2 : r2 < 0.5 ? 3 : 4);
    if (k === K.APT) return Math.max(H, 3);
    if (k === K.OFFICE) return has ? Math.max(H, 4) : 1 + 3.9 * (A < 700 ? 1 : A > 2500 && r2 < 0.5 ? 3 : 2);
    if (k === K.HOSPITAL) return has ? Math.max(H, 4) : pl.n.hospital ? 6 : 4.6 + r2;
    if (k === K.BIGBOX) return has && H > 6 ? H : 8 + r2 * 4;
    if (k === K.SCHOOL) return has ? H : 5.2 + r2 * 2.5;
    if (k === K.CIVIC || A < 40) return has ? H : 2.6 + r2 * 0.5;
    return has ? H : A > 7000 ? 8 + r2 * 4 : A > 1500 ? 6.2 + r2 * 1.6 : 5.0 + r2 * 1.4;
  }
  /* foot: every ground-level footprint of the tile's data, owned by this tile or not, [ring, box, area, ...]. Sets bd.pl = { kind, seed, A, n }
     where the places decide, and bd.who = the places themselves (for the record) */
  function matchPlaces(list, foot, tile, env, lu) {
    var feats = tile.layers.poi || [], e = tile.size / 2, buf = tile.size / 64, seen = buf - 0.25, G = 64, grid = {}, pts = [], N = Math.pow(2, tile.z) * 4096, i, k;
    for (i = 0; i < feats.length; i++) { var r0 = feats[i].rings[0], cat = placeCat(feats[i].props); if (!cat || !r0 || Math.abs(r0[0]) > e + buf || Math.abs(r0[1]) > e + buf) continue;
      var key = Math.floor(r0[0] / G) + ',' + Math.floor(r0[1] / G); (grid[key] = grid[key] || []).push(pts.length); pts.push({ x: r0[0], z: r0[1], cat: cat, p: feats[i].props, best: -1, bA: 1e18, near: -1, nd: PLACE_NEAR * PLACE_NEAR }); }
    if (!pts.length) return;
    for (k = 0; k < foot.length; k += 3) { var R = foot[k], b = foot[k + 1], A = foot[k + 2], L = PLACE_NEAR;
      for (var gz = Math.floor((b[1] - L) / G); gz <= Math.floor((b[3] + L) / G); gz++) for (var gx = Math.floor((b[0] - L) / G); gx <= Math.floor((b[2] + L) / G); gx++) { var g = grid[gx + ',' + gz]; if (!g) continue;
        for (i = 0; i < g.length; i++) { var q = pts[g[i]]; if (q.x < b[0] - L || q.x > b[2] + L || q.z < b[1] - L || q.z > b[3] + L) continue;
          if (inRing(q.x, q.z, R)) { if (A < q.bA) { q.bA = A; q.best = k; } }
          else if (A >= 40 && q.cat !== 'small') { var d = ringD2(q.x, q.z, R); if (d < q.nd) { q.nd = d; q.near = k; } } } } }
    var byRing = new Map(); for (i = 0; i < list.length; i++) byRing.set(list[i].raw || list[i].o, list[i]);
    for (i = 0; i < pts.length; i++) { var q2 = pts[i], f = q2.best >= 0 ? q2.best : q2.near, bd = f >= 0 ? byRing.get(foot[f]) : null; if (!bd) continue; q2.miss = q2.best < 0; (bd.who = bd.who || []).push(q2); }
    for (i = 0; i < list.length; i++) { var B1 = list[i], at = B1.who; if (!at) continue;
      var raw = B1.raw || B1.o, bb = bbox(raw), cut = Math.max(bb[2] - bb[0], bb[3] - bb[1]) > 30 && (bb[0] < -e || bb[2] > e || bb[1] < -e || bb[3] > e), n = {}, first = null, full = Math.abs(sArea(raw));
      for (k = 0; k < at.length; k++) { var t = at[k], LL = env.toLngLat(t.x, t.z), sy = Math.sin(LL[1] * Math.PI / 180);
        t.gx = Math.round((LL[0] + 180) / 360 * N); t.gy = Math.round((0.5 - Math.log((1 + sy) / (1 - sy)) / (4 * Math.PI)) * N); t.cut = cut;
        if (cut && (t.miss || (bb[0] < -e && Math.abs(t.x + e) > seen) || (bb[2] > e && Math.abs(t.x - e) > seen) || (bb[1] < -e && Math.abs(t.z + e) > seen) || (bb[3] > e && Math.abs(t.z - e) > seen))) continue;
        n[t.cat] = (n[t.cat] || 0) + 1; if (!t.miss) n.inside = 1; if (!first || t.gx < first.gx || (t.gx === first.gx && t.gy < first.gy)) first = t; }
      if (!first) continue;
      var c = env.centroid(raw), Ar = cut ? 2000 : full, cl = cut ? lu(first.x, first.z) : lu(c[0], c[1]), asp = 1;   // a cut one: neither tile knows its true size
      if (!cut) { var F = frame(raw), lb = bbox(toLocal(raw, c[0], c[1], F)), w = lb[2] - lb[0], h = lb[3] - lb[1]; asp = Math.max(w, h) / Math.max(1, Math.min(w, h)); }
      var sd = hash2(first.gx, first.gy), was = classify(cl, Ar, B1.h, null, asp, B1.hasH, env.rand(sd)());
      if (!n.inside && cl === 'residential' && was === K.HOUSE) continue;
      var kind = placeKind(n, cl, Ar, B1.hasH ? B1.h : 0, asp, cut, was); if (kind >= 0) B1.pl = { kind: kind, seed: sd, A: Ar, n: n };
    }
  }
  /* what the near form hands over for each place in a building it draws, for whoever puts the real signs up. x, z: the place's own point; name may be '';
     cat: the sort it counts as here; kind: how the building is drawn (K); decided: 1 when the places chose that kind; miss: 1 when the point lies beside
     the building, not in it; cut: 1 when the building is cut by the tile's edge (only the tile that holds the point lists it).
     front: the wall the shader draws as the front, [x0, z0, x1, z1, nx, nz], nx, nz pointing outward (null: too short a wall everywhere);
     u: metres along it from x0, z0 to the spot nearest the place; y: the ground at its foot, h: the wall's height above that.
     All in the tile's own metres, like the mesh. */
  function placeRecord(t, bd, kind, front, y, h) {
    var u = 0; if (front) { var dx = front[2] - front[0], dz = front[3] - front[1], L = Math.sqrt(dx * dx + dz * dz) || 1; u = Math.max(0, Math.min(L, ((t.x - front[0]) * dx + (t.z - front[1]) * dz) / L)); }
    return { name: t.p.name || '', 'class': t.p['class'], subclass: t.p.subclass || '', cat: t.cat, x: t.x, z: t.z, bx: bd.cx, bz: bd.cz, kind: kind, decided: bd.pl ? 1 : 0, miss: t.miss ? 1 : 0, cut: t.cut ? 1 : 0, front: front, u: u, y: y, h: h };
  }
  /* true when modules/signs.js will hang at least one real name on this front: the same tests as its plan() makes (keep the two in step). Only for the
     kinds that carry made-up signs. recs: the places records, this building's own from number `from` on; e: half a tile. The near form marks such a front
     with flag 3, and the shader takes its made-up signs away as the real ones come in. */
  var SIGNED = { food: 1, shop: 1, big: 1, hall: 1, hotel: 1, motel: 1 };
  function named(recs, from, f, e) {
    var dx = f[2] - f[0], dz = f[3] - f[1], L = Math.sqrt(dx * dx + dz * dz), at = 0, off = 0; e -= 0.6; if (!(L > 3)) return false;
    var edge = (Math.abs(f[0]) > e && Math.abs(f[2]) > e && f[0] * f[2] > 0) || (Math.abs(f[1]) > e && Math.abs(f[3]) > e && f[1] * f[3] > 0);
    for (var i = from; i < recs.length; i++) { var r = recs[i], s = String(r.name).replace(/\s+/g, ' ').trim(); if (!SIGNED[r.cat] || r.miss || (r.cut && edge)) continue;
      if (s.length > 28) { var k = s.lastIndexOf(' ', 28); s = k > 2 ? s.slice(0, k) : ''; } if (s.replace(/[\d\s.,#&()\/\-]+/g, '').length < 2) continue;
      var u = ((r.x - f[0]) * dx + (r.z - f[1]) * dz) / L; if (u < -8 || u > L + 8) off++; else at++; }
    return at > 0 || off === 1;
  }
  /* a building's `colour` in the data (few carry one): #rgb, #rrggbb or a plain colour word; null when it is neither */
  var WORDS = { white: 0xf2f0ea, black: 0x202020, grey: 0x808080, gray: 0x808080, lightgrey: 0xd3d3d3, lightgray: 0xd3d3d3, darkgrey: 0x5a5a5a, darkgray: 0x5a5a5a, silver: 0xc0c0c0, brown: 0x8b5a3c, tan: 0xd2b48c, beige: 0xe6dcc0, cream: 0xf0e6c8, red: 0xb03028, maroon: 0x702020, orange: 0xd07a30, yellow: 0xe0c050, gold: 0xc8a040, green: 0x4a7a4a, blue: 0x3a5a9a, pink: 0xe0a0a8, purple: 0x70509a };
  function wallColour(s) {
    if (typeof s !== 'string') return null; s = s.trim().toLowerCase(); var v;
    if (/^#[0-9a-f]{6}$/.test(s)) v = parseInt(s.slice(1), 16); else if (/^#[0-9a-f]{3}$/.test(s)) v = parseInt(s[1] + s[1] + s[2] + s[2] + s[3] + s[3], 16); else if (Object.prototype.hasOwnProperty.call(WORDS, s)) v = WORDS[s]; else return null;
    return [v >> 16, (v >> 8) & 255, v & 255];
  }

  /* ---------- the builder ---------- */
  VDMW.define('buildings', function (tile, env, params) {
    var lod = params.lod || 0, e = tile.size / 2, E = e - 0.01, buf = tile.size / 64, feats = tile.layers.building || [];
    var whole = params.cells === false, M = new Mesh(whole), Mt = params.split === false ? M : new Mesh(whole), lu = landuse(tile, env), list = [], foot = params.places === false ? null : [], places = [];
    // freeways (offices, hotels and apartment blocks line them): a coarse grid of motorway and trunk segments
    var FW = {}, FC = 100, roads = tile.layers.transportation || [];
    for (var rf = 0; rf < roads.length; rf++) { var rd = roads[rf], rc = rd.props['class']; if (rd.type !== 2 || (rc !== 'motorway' && rc !== 'trunk')) continue;
      for (var rr = 0; rr < rd.rings.length; rr++) { var Ln = rd.rings[rr]; for (var li = 0; li + 3 < Ln.length; li += 2) { var mx = (Ln[li] + Ln[li + 2]) / 2, mz = (Ln[li + 1] + Ln[li + 3]) / 2, key = Math.floor(mx / FC) + ',' + Math.floor(mz / FC); (FW[key] = FW[key] || []).push(Ln[li], Ln[li + 1], Ln[li + 2], Ln[li + 3]); } } }
    function fwDist(x, z) { var best = 1e9, cx = Math.floor(x / FC), cz = Math.floor(z / FC);
      for (var a = -2; a <= 2; a++) for (var b = -2; b <= 2; b++) { var l = FW[(cx + a) + ',' + (cz + b)]; if (!l) continue;
        for (var i = 0; i < l.length; i += 4) { var ax = l[i], az = l[i + 1], dx = l[i + 2] - ax, dz = l[i + 3] - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), ex = ax + dx * t - x, ez = az + dz * t - z, d = ex * ex + ez * ez; if (d < best) best = d; } }
      return Math.sqrt(best); }
    // the Guide's own box in tile metres (tiles.js): the Guide's scene draws every building inside it
    var G = tile.guide || null;
    function onEdge(ax, az, bx, bz) { return (Math.abs(ax) > E && Math.abs(bx) > E && ax * bx > 0) || (Math.abs(az) > E && Math.abs(bz) > E && az * bz > 0); }

    // the parking aisles, a point every 8 m or closer: they tell which wall of a named business is its front (lotAhead)
    var LOTS = {}, LC = 24;
    if (foot) for (var pf = 0; pf < roads.length; pf++) { if (roads[pf].type !== 2 || roads[pf].props.service !== 'parking_aisle') continue;
      for (var pr = 0; pr < roads[pf].rings.length; pr++) { var Lp = roads[pf].rings[pr]; for (var pi = 0; pi + 3 < Lp.length; pi += 2) { var pdx = Lp[pi + 2] - Lp[pi], pdz = Lp[pi + 3] - Lp[pi + 1], pn = Math.min(400, Math.ceil(Math.sqrt(pdx * pdx + pdz * pdz) / 8));
        for (var ps = 0; ps < pn; ps++) { var px0 = Lp[pi] + pdx * (ps + 0.5) / pn, pz0 = Lp[pi + 1] + pdz * (ps + 0.5) / pn, pk = Math.floor(px0 / LC) + ',' + Math.floor(pz0 / LC); (LOTS[pk] = LOTS[pk] || []).push(px0, pz0); } } } }
    /* 0 to 1: how much of the 45 m in front of a wall is parking lot (aisles lie about 18 m apart, so a full lot has a point in every 144 m2; two fifths of that counts as full: there is often a drive between the door and the stalls) */
    function lotAhead(ax, az, tx, tz, nx, nz, L) {
      var x1 = ax + tx * L, z1 = az + tz * L, x2 = ax + nx * 45, z2 = az + nz * 45, x3 = x1 + nx * 45, z3 = z1 + nz * 45, n = 0;
      var i0 = Math.floor(Math.min(ax, x1, x2, x3) / LC), i1 = Math.floor(Math.max(ax, x1, x2, x3) / LC), j0 = Math.floor(Math.min(az, z1, z2, z3) / LC), j1 = Math.floor(Math.max(az, z1, z2, z3) / LC);
      for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) { var l = LOTS[i + ',' + j]; if (!l) continue;
        for (var k = 0; k < l.length; k += 2) { var dx = l[k] - ax, dz = l[k + 1] - az, u = dx * tx + dz * tz, v = dx * nx + dz * nz; if (u >= 0 && u <= L && v > 0 && v <= 45) n++; } }
      return Math.min(1, 2.5 * n * 144 / (L * 45));
    }

    // 1. collect every building this tile owns
    for (var f = 0; f < feats.length; f++) {
      var ft = feats[f]; if (ft.type !== 3 || ft.props.hide_3d) continue;
      var h = +ft.props.render_height || 0, h0 = +ft.props.render_min_height || 0, hasH = h > 0 && h !== 5 && h !== 4;
      var polys = env.classify(ft.rings);
      for (var p = 0; p < polys.length; p++) {
        var outer = polys[p][0], bb = bbox(outer); if (foot && !(h0 > 0)) foot.push(outer, bb, Math.abs(sArea(outer)));
        var big = Math.max(bb[2] - bb[0], bb[3] - bb[1]) > 30;
        var crosses = bb[0] < -e || bb[2] > e || bb[1] < -e || bb[3] > e, clipped = crosses && big, rings;
        if (clipped) {
          rings = []; var oc = env.clipRing(outer, e); if (!oc || Math.abs(sArea(oc)) < 2) continue; rings.push(oc);
          for (var hh = 1; hh < polys[p].length; hh++) { var hc = env.clipRing(polys[p][hh], e); if (hc) rings.push(hc); }
        } else {
          var c0 = env.centroid(outer); if (c0[0] < -e || c0[0] >= e || c0[1] < -e || c0[1] >= e) continue;
          rings = polys[p];
        }
        var o = simplify(rings[0], lod ? 1.2 : 0.35); if (!o) continue;
        var A = Math.abs(sArea(o)); if (A < 6) continue; if (lod && A < 35) continue;
        var c = env.centroid(o); if (env.inMask(c[0], c[1])) continue;
        if (G && c[0] > G[0] && c[0] < G[2] && c[1] > G[1] && c[1] < G[3]) continue;
        var holes = []; for (var k = 1; k < rings.length; k++) { var hs = simplify(rings[k], 0.5); if (hs && Math.abs(sArea(hs)) > 4) holes.push(hs); }
        list.push({ o: o, holes: holes, A: A, cx: c[0], cz: c[1], h: h, h0: h0, hasH: hasH, clipped: clipped, b: bbox(o), raw: outer, paint: ft.props.colour });
      }
    }
    if (!list.length) return null;
    applyFixes(list, feats, tile, env, params);
    if (foot) matchPlaces(list, foot, tile, env, lu);
    markGone(list, params.leave, tile, env);
    // cell by cell, neighbouring cells one after the other (their columns' and rows' bits interleaved), the data's own order inside a cell
    if (!whole) {
      var bits = function (v) { return (v & 1) | (v & 2) << 1 | (v & 4) << 2; }, cellOf = function (v) { return Math.max(0, Math.min(CELLS - 1, Math.floor((v + e) / tile.size * CELLS))); };
      list.forEach(function (b, i) { b.cell = bits(cellOf(b.cx)) | bits(cellOf(b.cz)) << 1; b.at = i; });
      list.sort(function (a, b) { return a.cell - b.cell || a.at - b.at; });
    }

    // 2. a coarse grid of footprints so a wall can tell how open the ground in front of it is
    var CS = 16, GN = Math.ceil((tile.size + 2 * buf) / CS) + 1, grid = {};
    function cell(x, z) { return Math.floor((x + e + buf) / CS) + GN * Math.floor((z + e + buf) / CS); }
    list.forEach(function (bd, i) { var b = bd.b; for (var gz = Math.floor((b[1] + e + buf) / CS); gz <= Math.floor((b[3] + e + buf) / CS); gz++) for (var gx = Math.floor((b[0] + e + buf) / CS); gx <= Math.floor((b[2] + e + buf) / CS); gx++) { var key = gx + GN * gz; (grid[key] = grid[key] || []).push(i); } });
    // houses that straddle the edge are owned by one tile only, but they still block the view of their neighbours
    function blocked(x, z, self) {
      var l = grid[cell(x, z)]; if (!l) return false;
      for (var i = 0; i < l.length; i++) { if (l[i] === self) continue; var b = list[l[i]].b; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; if (inRing(x, z, list[l[i]].o)) return true; }
      return false;
    }
    var STEPS = [1.5, 3, 5, 7.5, 10, 13, 17, 22, 28, 36, 45];
    function clearance(bi, ax, az, nx, nz, L, tx, tz) {
      var best = 0;
      for (var s = 0; s < 2; s++) {
        var t = s ? 0.72 : 0.28, mx = ax + tx * L * t, mz = az + tz * L * t, d = 50;
        for (var k = 0; k < STEPS.length; k++) { var x = mx + nx * STEPS[k], z = mz + nz * STEPS[k]; if (Math.abs(x) > e + buf || Math.abs(z) > e + buf) { d = STEPS[k] + 10; break; } if (blocked(x, z, bi)) { d = STEPS[k]; break; } }
        if (d > best) best = d;
      }
      return best;
    }

    var TALL = list.filter(function (b) { return b.hasH && b.h >= 12; });
    function tall(x, z) { var n = 0; for (var i = 0; i < TALL.length && n < 4; i++) { var dx = TALL[i].cx - x, dz = TALL[i].cz - z; if (dx * dx + dz * dz < 62500) n++; } return n; }
    // 3. build
    var tseed = hash2(tile.x, tile.y);
    for (var bi = 0; bi < list.length; bi++) {
      var bd = list[bi], o = bd.o, A = bd.A, F = frame(o);
      if (bi && bd.cell !== list[bi - 1].cell) { M.endCell(); if (Mt !== M) Mt.endCell(); }
      if (bd.gone) continue;
      var pl = bd.pl, sd = pl ? pl.seed : hash2(Math.round(bd.cx * 2) + tile.x * 9973, Math.round(bd.cz * 2) + tile.y * 7919), rnd = env.rand(sd), r1 = rnd(), r2 = rnd(), r3 = rnd();
      // oriented box (in the building's own frame)
      var lr = toLocal(o, bd.cx, bd.cz, F), lb = bbox(lr), W = lb[2] - lb[0], D = lb[3] - lb[1], aspect = Math.max(W, D) / Math.max(1, Math.min(W, D));
      var cl = lu(bd.cx, bd.cz), kind = pl ? pl.kind : classify(cl, A, bd.h, F, aspect, bd.hasH, r1);
      if (bd.h0 > 0 && kind === K.HOUSE) kind = K.CIVIC;
      B.kind = kind; B.seed = sd & 0xffff;
      var pal = kind === K.HOUSE || kind === K.APT ? STUCCO : kind === K.SHED ? SHED : kind >= K.APT_TOWER && kind <= K.HOTEL ? TOWER : COMM, col = (foot && bd.paint && kind !== K.HOUSE && kind !== K.APT && kind !== K.APT_TOWER && wallColour(bd.paint)) || pal[(sd >>> 16) % pal.length];
      B.r = col[0]; B.g = col[1]; B.b = col[2];

      // ground: stand on the lowest corner, sink the walls a metre so slopes never show a gap
      var g = 1e9, gs = 0, gn = 0, step = Math.max(2, Math.floor(o.length / 16) * 2);
      for (var q = 0; q < o.length; q += step) { var gh = env.ground(o[q], o[q + 1]); if (gh < g) g = gh; gs += gh; gn++; }
      var gm = gs / gn;
      // heights: the data says 5 m for most buildings (no real height known). Seed believable ones from the clues there are:
      // land use, footprint size and shape, how near downtown and a freeway, and how tall the mapped neighbours are
      var Hw, H = bd.h, par = 0;
      var LL = env.toLngLat(bd.cx, bd.cz), ddx = (LL[0] + 115.1435) * 89900, ddz = (LL[1] - 36.1690) * 111000;
      var core = Math.max(0, Math.min(1, (2400 - Math.sqrt(ddx * ddx + ddz * ddz)) / 1600)), nearFw = fwDist(bd.cx, bd.cz) < 160 ? 1 : 0, tallNb = tall(bd.cx, bd.cz);
      var urban = Math.max(core, Math.min(1, tallNb / 3), nearFw * 0.5);
      if (!pl && !bd.hasH && (kind === K.SHOP || kind === K.OFFICE || kind === K.PAD) && A > 350 && (cl === 'commercial' || cl === 'retail' || !cl) && r3 < 0.1 + 0.32 * urban && kind !== K.PAD) kind = B.kind = K.OFFICE;
      if (pl) Hw = placeHeight(pl, bd, r2);
      else if (kind === K.HOUSE) Hw = (bd.hasH && H > 6.5) ? Math.min(H - 1.5, 7) : (A > 230 && r2 < 0.55) || (A > 150 && r2 < 0.3) ? 5.4 + r3 * 0.5 : 2.9 + r3 * 0.4;
      else if (kind === K.APT) Hw = bd.hasH ? Math.max(5.5, H - 1) : 0.6 + 3.05 * (2 + (A > 900 && r2 < 0.75 ? 1 : 0) + (A > 2200 && r3 < 0.35 + 0.4 * urban ? 1 : 0) + (urban > 0.6 && A > 1500 && r1 < 0.4 ? 2 : 0));
      else if (kind === K.OFFICE && !bd.hasH) Hw = 1 + 3.9 * Math.max(2, Math.min(12, Math.round(1.6 + r2 * 1.6 + urban * urban * (1 + r3 * r3 * 8) + Math.min(1.5, A / 4000))));
      else if (kind === K.SHED) Hw = bd.hasH && H > 6 ? H : 9 + r2 * 3 + Math.min(1.5, A / 15000);
      else if (kind === K.BIGBOX) Hw = bd.hasH && H > 6 ? H : 8 + r2 * 4;
      else if (kind === K.SHOP || kind === K.PAD) Hw = bd.hasH ? H : (A > 1500 ? 6.2 + r2 * 1.6 : 5.0 + r2 * 1.4);
      else if (kind === K.SCHOOL) Hw = bd.hasH ? H : 5.2 + r2 * 2.5;
      else if (kind === K.CIVIC) Hw = bd.hasH ? H : (A < 40 ? 2.4 + r2 * 0.4 : 4.5 + r2 * 1.5);
      else Hw = Math.max(H, 6);
      // parking structures: plain, very rectangular blocks of a few decks among offices, hospitals, campuses and casinos (the shape
      // is the only clue the data gives, so it is used sparingly)
      var fill = A / Math.max(1, W * D), campus = cl === 'hospital' || cl === 'university' || cl === 'college' || cl === 'school';
      if (!pl && !(bd.h0 > 0) && (kind === K.SHOP || kind === K.OFFICE || kind === K.HOSPITAL || kind === K.SCHOOL || kind === K.APT) && F.rect > 0.95 && fill > 0.9 && aspect > 1.15 && aspect < 3.6 &&
        A > 2500 && A < 22000 && (!bd.hasH || (bd.h >= 7 && bd.h <= 26)) && r1 < 0.1 + 0.3 * urban + (campus ? 0.3 : 0)) {
        kind = B.kind = K.GARAGE; Hw = bd.hasH ? bd.h : 1.2 + 3.1 * (3 + Math.floor(r2 * 3)); B.r = 184; B.g = 180; B.b = 172; }
      // the City of Las Vegas downtown layer (flag 1): its height is the walls' height for every kind (a one-storey shop is not
      // lifted to the guessed six metres, a house of two storeys is not drawn as one); never under 2.6 m (a house) or 2.8 m
      if ((bd.fx & 1) && !(bd.h0 > 0)) Hw = Math.max(kind === K.HOUSE ? 2.6 : 2.8, bd.h);
      var flatR = (bd.fx & 2) !== 0, pitR = (bd.fx & 4) !== 0;
      var y0, base = g;
      if (bd.h0 > 0) { y0 = gm + bd.h0; Hw = Math.max(1, bd.h - bd.h0); base = gm + bd.h0; }
      else y0 = g - 1.2;
      var yT = (bd.h0 > 0 ? base : g) + Hw;
      // tall buildings go to their own mesh: it casts into the middle-distance shadow map (userData.castsFar)
      var MM = Hw > 24 || bd.h > 24 ? Mt : M;

      // roof: pitched for houses and low apartment blocks with simple enough outlines; flat with a parapet otherwise
      var rs = null, pitch = 0.36 + r3 * 0.1, ov = kind === K.HOUSE ? 0.5 : 0.4;
      if (!bd.clipped && !bd.holes.length && !flatR && (kind === K.HOUSE || (kind === K.APT && Hw < (pitR ? 14 : 10) && A < 2600 && (pitR || r2 < 0.85)))) {
        if (lod === 0) rs = rects(lr, F.rect > 0.86, A);
        else { var sc = Math.sqrt(A / Math.max(1, W * D)); rs = [{ x0: (lb[0] + lb[2]) / 2 - W * sc / 2, x1: (lb[0] + lb[2]) / 2 + W * sc / 2, z0: (lb[1] + lb[3]) / 2 - D * sc / 2, z1: (lb[1] + lb[3]) / 2 + D * sc / 2, core: A }]; }
      }
      if (!rs && kind === K.HOUSE) kind = B.kind = K.HOUSE;   // a house that cannot carry a hip roof keeps a low flat one
      if (!rs && kind !== K.HOUSE && kind !== K.CIVIC && kind !== K.GLASS && A > 120) par = kind === K.SHED ? 0.9 : kind === K.BIGBOX ? 1.4 : (kind >= K.APT_TOWER && kind <= K.HOTEL) ? 1.4 : 1.0;
      if (!rs && kind === K.HOUSE) par = 0.5;

      // which walls face the open: the street, the parking lot, the truck court
      var wallRing = o, flags = null, sign = sArea(o) > 0 ? 1 : -1, needFront = kind === K.HOUSE || kind === K.APT || kind === K.SHOP || kind === K.BIGBOX || kind === K.SHED || kind === K.PAD || kind === K.SCHOOL || kind === K.CIVIC || kind === K.HOSPITAL;
      var frontDir = null, front = null, tell = lod === 0 && bd.who, trade = bd.who && (kind === K.SHOP || kind === K.BIGBOX || kind === K.PAD || kind === K.HOTEL);
      if (needFront || tell) {
        var n2 = o.length / 2, cls = new Float32Array(n2), bestI = -1, bestS = -1;
        for (var w = 0; w < n2; w++) {
          var w2 = (w + 1) % n2, ax = o[2 * w], az = o[2 * w + 1], dx = o[2 * w2] - ax, dz = o[2 * w2 + 1] - az, L = Math.sqrt(dx * dx + dz * dz);
          if (L < (kind === K.HOUSE ? 2.5 : 5)) { cls[w] = 0; continue; }
          var nx = sign * dz / L, nz = -sign * dx / L; cls[w] = clearance(bi, ax, az, nx, nz, L, dx / L, dz / L);
          var score = cls[w] + Math.min(L, kind === K.HOUSE ? 14 : 60) * 0.25; if (trade) score += 35 * lotAhead(ax, az, dx / L, dz / L, nx, nz, L) + Math.min(L, 60) * 0.25; if (score > bestS) { bestS = score; bestI = w; frontDir = [nx, nz]; if (tell) front = [ax, az, ax + dx, az + dz, nx, nz]; }
        }
        if (lod === 0 && needFront) { flags = new Uint8Array(n2); for (var w3 = 0; w3 < n2; w3++) flags[w3] = w3 === bestI ? 1 : (cls[w3] >= 20 ? 2 : 0); }
      }

      var told = places.length;
      if (tell) for (var ti = 0; ti < tell.length; ti++) if (!tell[ti].cut || (Math.abs(tell[ti].x) <= e && Math.abs(tell[ti].z) <= e)) places.push(placeRecord(tell[ti], bd, kind, front, g, Hw));
      if (flags && front && places.length > told && (kind === K.SHOP || kind === K.BIGBOX || kind === K.PAD) && named(places, told, front, e)) flags[bestI] = 3;

      var roofY = yT;
      if (rs && lod === 1) {
        // middle distance: the oriented box with the same hip roof
        var R = rs[0], ring = new Float32Array(8), lc = [[R.x0, R.z0], [R.x1, R.z0], [R.x1, R.z1], [R.x0, R.z1]];
        for (var t = 0; t < 4; t++) { ring[2 * t] = bd.cx + lc[t][0] * F.c - lc[t][1] * F.s; ring[2 * t + 1] = bd.cz + lc[t][0] * F.s + lc[t][1] * F.c; }
        var sg = sArea(ring) > 0 ? 1 : -1, fl = new Uint8Array(4);
        if (frontDir) { var bd2 = -2, bw = 0; for (var t2 = 0; t2 < 4; t2++) { var t3 = (t2 + 1) % 4, ex = ring[2 * t3] - ring[2 * t2], ez = ring[2 * t3 + 1] - ring[2 * t2 + 1], el = Math.sqrt(ex * ex + ez * ez) || 1, dd = (sg * ez / el) * frontDir[0] + (-sg * ex / el) * frontDir[1]; if (dd > bd2) { bd2 = dd; bw = t2; } } fl[bw] = 1; }
        walls(MM, ring, sg, y0, yT, g, Hw, P.WALL, fl, null);
        hipRoof(MM, F, bd.cx, bd.cz, R.x0 - ov, R.x1 + ov, R.z0 - ov, R.z1 + ov, yT - ov * pitch, pitch, false, false);
        continue;
      }
      if (rs) {
        var gable = rs.length === 1 && kind === K.HOUSE && r2 < 0.22 && aspect > 1.25;
        walls(MM, wallRing, sign, y0, yT, g, Hw, P.WALL, flags, null);
        for (var ri = 0; ri < rs.length; ri++) {
          var Rr = rs[ri];
          hipRoof(MM, F, bd.cx, bd.cz, Rr.x0 - ov, Rr.x1 + ov, Rr.z0 - ov, Rr.z1 + ov, yT - ov * pitch, pitch, gable, gable ? { ov: ov, g: g, H: Hw, yT: yT } : null);
        }
        continue;
      }
      // tall and large: a podium under a tower (set back from the street), the tallest stepping in again near the top, and a
      // mechanical penthouse on the roof. Rectangles in the building's own frame, kept only where they fit inside the footprint.
      var cxl = (lb[0] + lb[2]) / 2, czl = (lb[1] + lb[3]) / 2;
      function fits(R) { return inRing(R.x0, R.z0, lr) && inRing(R.x1, R.z0, lr) && inRing(R.x1, R.z1, lr) && inRing(R.x0, R.z1, lr); }
      function rectAt(fx, fz) { return { x0: cxl - W * fx / 2, x1: cxl + W * fx / 2, z0: czl - D * fz / 2, z1: czl + D * fz / 2 }; }
      function ringOf(R) { var rg = new Float32Array(8), cs = [[R.x0, R.z0], [R.x1, R.z0], [R.x1, R.z1], [R.x0, R.z1]];
        for (var t = 0; t < 4; t++) { rg[2 * t] = bd.cx + cs[t][0] * F.c - cs[t][1] * F.s; rg[2 * t + 1] = bd.cz + cs[t][0] * F.s + cs[t][1] * F.c; } return rg; }
      function prism(MX, R, yb, yt, pr) { var rg = ringOf(R), sg = sArea(rg) > 0 ? 1 : -1, H2 = yt + pr - g;
        walls(MX, rg, sg, yb, yt + pr, g, H2, P.WALL, null, null); if (pr > 0 && lod === 0) walls(MX, rg, sg, yt, yt + pr, g, H2, P.PARAPET, null, null); flatRoof(MX, [rg], yt, F.a, g, yt - g, env); }
      function penthouse(MX, R, yt) {
        var w = (R.x1 - R.x0), d = (R.z1 - R.z0); if (w * d < 300) return; var ph = { x0: (R.x0 + R.x1) / 2 - Math.max(6, w * 0.3) / 2, x1: (R.x0 + R.x1) / 2 + Math.max(6, w * 0.3) / 2, z0: (R.z0 + R.z1) / 2 - Math.max(5, d * 0.28) / 2, z1: (R.z0 + R.z1) / 2 + Math.max(5, d * 0.28) / 2 };
        ph.x0 += (r3 - 0.5) * w * 0.25; ph.x1 += (r3 - 0.5) * w * 0.25; if (!fits(ph)) return;
        var kk = B.kind; B.kind = K.PLANT; prism(MX, ph, yt, yt + 4.2 + r2 * 2, 0); B.kind = kk; }
      if (!rs && !bd.clipped && !bd.holes.length && !(bd.h0 > 0) && Hw > 45 && A > 2500 && (kind === K.OFFICE || kind === K.GLASS || kind === K.HOTEL || kind === K.APT_TOWER) && r3 < 0.8) {
        var slab = aspect > 2.2, fx = slab ? 0.88 : 0.6, fz = slab ? 0.64 : 0.6, tw = null;
        for (var tt = 0; tt < 4 && !tw; tt++) { var cand = rectAt(fx, fz); if (fits(cand) && (cand.x1 - cand.x0) * (cand.z1 - cand.z0) > 450) tw = cand; fx *= 0.86; fz *= 0.86; }
        if (tw) {
          var pH = 9 + r2 * 9, yP = g + pH, kk2 = B.kind;
          // the podium: casino floor or shops under hotels and apartments, lower office floors under offices
          B.kind = (kind === K.HOTEL || kind === K.APT_TOWER) ? K.SHOP : K.OFFICE;
          walls(M, wallRing, sign, y0, yP + 1, g, pH + 1, P.WALL, flags, null); if (lod === 0) walls(M, wallRing, sign, yP, yP + 1, g, pH + 1, P.PARAPET, null, null);
          flatRoof(M, [wallRing], yP, F.a, g, pH, env); B.kind = kk2;
          if (Hw > 85 && r2 < 0.6) {   // a setback: the top fifth steps in
            var ySb = g + Hw * 0.8, up = { x0: tw.x0 + (tw.x1 - tw.x0) * 0.11, x1: tw.x1 - (tw.x1 - tw.x0) * 0.11, z0: tw.z0 + (tw.z1 - tw.z0) * 0.11, z1: tw.z1 - (tw.z1 - tw.z0) * 0.11 };
            prism(Mt, tw, yP - 0.3, ySb, 1.2); prism(Mt, up, ySb - 0.3, yT, 1.4); penthouse(Mt, up, yT);
          } else { prism(Mt, tw, yP - 0.3, yT, 1.4); penthouse(Mt, tw, yT); }
          continue;
        }
      }
      // flat roof, a parapet standing above it on bigger buildings
      var skip = bd.clipped ? onEdge : null, top = yT + par;
      walls(MM, wallRing, sign, y0, top, g, top - base, P.WALL, flags, skip);
      for (var hr = 0; hr < bd.holes.length; hr++) walls(MM, bd.holes[hr], sign, y0 > base ? y0 : base, top, g, top - base, P.WALL, null, skip);
      if (par > 0 && lod === 0) { walls(MM, wallRing, sign, roofY, top, g, top - base, P.PARAPET, null, skip); }
      flatRoof(MM, [wallRing].concat(bd.holes), roofY, F.a, base, Hw, env);
      if (Hw > 20 && !bd.clipped && kind !== K.GARAGE && kind !== K.PLANT) penthouse(MM, rectAt(0.75, 0.75), roofY);
    }
    var lo = M.pack(), hi = Mt === M ? null : Mt.pack();
    if (!lo && !hi) return null;
    return { data: { lo: lo ? lo.data : null, hi: hi ? hi.data : null, places: places }, transfer: (lo ? lo.transfer : []).concat(hi ? hi.transfer : []) };
  }, { layers: ['building', 'landuse', 'transportation', 'poi'] });

  /* ---------- the far form: every building of a tile baked into two small textures ----------
     From about 7 km out a block is a few pixels: what the eye reads is the roof tone and the long sunset shadow beside it.
     So each footprint is filled into a height grid (the same kinds and heights as the blocks above, by the same rules),
     the low sun is swept across the grid to find the ground each building shades, and the result is averaged down to
     roof colour + roof cover (RGBA) and shaded ground (luminance: low buildings only, alpha: every building, so tall ones
     can be left to the engine's own mid-distance shadow map where it already draws them). The main thread lays the two
     textures over the ground on a coarse grid that follows the terrain. params: { res, ss, sun: [x, y, z], lift } */
  var TILE_ROOF = [[.3, .13, .075], [.2, .12, .08], [.25, .1, .065], [.34, .23, .14], [.2, .185, .165], [.1, .094, .088]];
  var FLAT_ROOF = [[.4, .38, .335], [.33, .31, .275], [.32, .27, .205], [.22, .212, .198], [.17, .152, .122], [.085, .08, .074]];
  function farRoof(kind, pitched, rnd, H, hg) {
    var r = rnd(), c;
    if (pitched) {   // clay tile, as the shader averages it from afar (barrels, courses), settled halfway to grey as in the overview
      var t = rnd(), b = TILE_ROOF[t < .3 ? 0 : t < .52 ? 1 : t < .64 ? 2 : t < .82 ? 3 : t < .94 ? 4 : 5], m = (.88 + .24 * r) * .83;
      var t3 = [b[0] * m * .5 + Math.min(b[0] * m, .21) * .5, b[1] * m * .5 + Math.min(b[1] * m, .21) * .5, b[2] * m * .5 + Math.min(b[2] * m, .21) * .5];
      // hg: how far the tile settles toward the Guide's own overview roofs (pale grey cool roofs) at this distance
      return hg ? [t3[0] + (.19 - t3[0]) * hg, t3[1] + (.188 - t3[1]) * hg, t3[2] + (.182 - t3[2]) * hg] : t3;
    }
    if (kind === K.HOUSE || kind === K.CIVIC) { c = [.08 + .12 * r, .068 + .122 * r, .058 + .122 * r]; return c; }
    if (kind === K.GARAGE) return [.16, .157, .152];
    var rk = r < .28 ? 0 : r < .48 ? 1 : r < .62 ? 2 : r < .77 ? 3 : r < .92 ? 4 : 5, f = FLAT_ROOF[rk], v = .9 + .2 * rnd();
    var dens = kind === K.SHED ? .38 : H > 20 ? .5 : .46, pl = 1 - .16 * dens;
    return [Math.min(f[0], .205) * v * pl, Math.min(f[1], .192) * v * pl, Math.min(f[2], .172) * v * pl];
  }
  VDMW.define('buildingsFar', function (tile, env, params) {
    var feats = tile.layers.building || []; if (!feats.length) return null;
    var N0 = params.res || 512, SS = params.ss || 2, N = N0 * SS, size = tile.size, e = size / 2, px = size / N, G = tile.guide || null;
    var lu = landuse(tile, env);
    var FW = {}, FC = 100, roads = tile.layers.transportation || [];
    for (var rf = 0; rf < roads.length; rf++) { var rd = roads[rf], rc = rd.props['class']; if (rd.type !== 2 || (rc !== 'motorway' && rc !== 'trunk')) continue;
      for (var rr = 0; rr < rd.rings.length; rr++) { var Ln = rd.rings[rr]; for (var li = 0; li + 3 < Ln.length; li += 4) { var key = Math.floor(Ln[li] / FC) + ',' + Math.floor(Ln[li + 1] / FC); (FW[key] = FW[key] || []).push(Ln[li], Ln[li + 1]); } } }
    function nearFw(x, z) { var cx = Math.floor(x / FC), cz = Math.floor(z / FC); for (var a = -2; a <= 2; a++) for (var b = -2; b <= 2; b++) { var l = FW[(cx + a) + ',' + (cz + b)]; if (!l) continue;
      for (var i = 0; i < l.length; i += 2) { var dx = l[i] - x, dz = l[i + 1] - z; if (dx * dx + dz * dz < 25600) return 1; } } return 0; }
    var Hall = new Float32Array(N * N), Hlo = new Float32Array(N * N), Cid = new Uint16Array(N * N), cols = [[0, 0, 0]];
    // 1. footprints: kind, height and roof as the blocks get them
    var list = [], foot = params.places === false ? null : [];
    for (var f = 0; f < feats.length; f++) {
      var ft = feats[f]; if (ft.type !== 3 || ft.props.hide_3d) continue;
      var h = +ft.props.render_height || 0, h0 = +ft.props.render_min_height || 0, hasH = h > 0 && h !== 5 && h !== 4;
      var polys = env.classify(ft.rings);
      for (var p = 0; p < polys.length; p++) {
        var o = polys[p][0], A = Math.abs(sArea(o)); if (foot && !(h0 > 0)) foot.push(o, bbox(o), A); if (A < 6) continue;
        var c = env.centroid(o); if (env.inMask(c[0], c[1])) continue;
        if (G && c[0] > G[0] && c[0] < G[2] && c[1] > G[1] && c[1] < G[3]) continue;
        list.push({ rings: polys[p], o: o, A: A, cx: c[0], cz: c[1], h: h, h0: h0, hasH: hasH });
      }
    }
    if (!list.length) return null;
    applyFixes(list, feats, tile, env, params);
    if (foot) matchPlaces(list, foot, tile, env, lu);
    var TALL = list.filter(function (b) { return b.hasH && b.h >= 12; });
    function tallNb(x, z) { var n = 0; for (var i = 0; i < TALL.length && n < 4; i++) { var dx = TALL[i].cx - x, dz = TALL[i].cz - z; if (dx * dx + dz * dz < 62500) n++; } return n; }
    for (var bi = 0; bi < list.length; bi++) {
      var bd = list[bi], o2 = bd.o, A2 = bd.A, F = frame(o2), lr = toLocal(o2, bd.cx, bd.cz, F), lb = bbox(lr), W = lb[2] - lb[0], D = lb[3] - lb[1], aspect = Math.max(W, D) / Math.max(1, Math.min(W, D));
      var pl = bd.pl, sd = pl ? pl.seed : hash2(Math.round(bd.cx * 2) + tile.x * 9973, Math.round(bd.cz * 2) + tile.y * 7919), rnd = env.rand(sd), r1 = rnd(), r2 = rnd(), r3 = rnd();
      var cl = lu(bd.cx, bd.cz), kind = pl ? pl.kind : classify(cl, A2, bd.h, F, aspect, bd.hasH, r1); if (bd.h0 > 0 && kind === K.HOUSE) kind = K.CIVIC;
      var LL = env.toLngLat(bd.cx, bd.cz), ddx = (LL[0] + 115.1435) * 89900, ddz = (LL[1] - 36.1690) * 111000;
      var core = Math.max(0, Math.min(1, (2400 - Math.sqrt(ddx * ddx + ddz * ddz)) / 1600)), urban = Math.max(core, Math.min(1, tallNb(bd.cx, bd.cz) / 3), nearFw(bd.cx, bd.cz) * 0.5), H = bd.h, Hw;
      if (!pl && !bd.hasH && (kind === K.SHOP || kind === K.OFFICE) && A2 > 350 && (cl === 'commercial' || cl === 'retail' || !cl) && r3 < 0.1 + 0.32 * urban) kind = K.OFFICE;
      if (pl) Hw = placeHeight(pl, bd, r2);
      else if (kind === K.HOUSE) Hw = (bd.hasH && H > 6.5) ? Math.min(H - 1.5, 7) : (A2 > 230 && r2 < 0.55) || (A2 > 150 && r2 < 0.3) ? 5.4 + r3 * 0.5 : 2.9 + r3 * 0.4;
      else if (kind === K.APT) Hw = bd.hasH ? Math.max(5.5, H - 1) : 0.6 + 3.05 * (2 + (A2 > 900 && r2 < 0.75 ? 1 : 0) + (A2 > 2200 && r3 < 0.35 + 0.4 * urban ? 1 : 0) + (urban > 0.6 && A2 > 1500 && r1 < 0.4 ? 2 : 0));
      else if (kind === K.OFFICE && !bd.hasH) Hw = 1 + 3.9 * Math.max(2, Math.min(12, Math.round(1.6 + r2 * 1.6 + urban * urban * (1 + r3 * r3 * 8) + Math.min(1.5, A2 / 4000))));
      else if (kind === K.SHED) Hw = bd.hasH && H > 6 ? H : 9 + r2 * 3 + Math.min(1.5, A2 / 15000);
      else if (kind === K.BIGBOX) Hw = bd.hasH && H > 6 ? H : 8 + r2 * 4;
      else if (kind === K.SHOP || kind === K.PAD) Hw = bd.hasH ? H : (A2 > 1500 ? 6.2 + r2 * 1.6 : 5.0 + r2 * 1.4);
      else if (kind === K.SCHOOL) Hw = bd.hasH ? H : 5.2 + r2 * 2.5;
      else if (kind === K.CIVIC) Hw = bd.hasH ? H : (A2 < 40 ? 2.4 + r2 * 0.4 : 4.5 + r2 * 1.5);
      else Hw = Math.max(H, 6);
      var fill = A2 / Math.max(1, W * D), campus = cl === 'hospital' || cl === 'university' || cl === 'college' || cl === 'school';
      if (!pl && !(bd.h0 > 0) && (kind === K.SHOP || kind === K.OFFICE || kind === K.HOSPITAL || kind === K.SCHOOL || kind === K.APT) && F.rect > 0.95 && fill > 0.9 && aspect > 1.15 && aspect < 3.6 &&
        A2 > 2500 && A2 < 22000 && (!bd.hasH || (bd.h >= 7 && bd.h <= 26)) && r1 < 0.1 + 0.3 * urban + (campus ? 0.3 : 0)) { kind = K.GARAGE; Hw = bd.hasH ? bd.h : 1.2 + 3.1 * (3 + Math.floor(r2 * 3)); }
      if ((bd.fx & 1) && !(bd.h0 > 0)) Hw = Math.max(kind === K.HOUSE ? 2.6 : 2.8, bd.h);   // as the blocks do (the city's downtown layer)
      var top = (bd.h0 > 0 ? bd.h : Hw) + (kind === K.HOUSE ? 0.36 * Math.min(W, D) * 0.5 : 0.8);   // the ridge, or the parapet
      var pitched = bd.rings.length === 1 && !(bd.fx & 2) && (kind === K.HOUSE || (kind === K.APT && Hw < ((bd.fx & 4) ? 14 : 10) && A2 < 2600 && ((bd.fx & 4) || r2 < 0.85)));
      cols.push(farRoof(kind, pitched, env.rand(sd ^ 0x5bd1e995), Hw, params.houseGrey || 0)); var ci = cols.length - 1, tall = Hw > 24 || bd.h > 24;
      // 2. fill (even-odd over every ring, so courtyards stay open) at the cell centres
      var bb = bbox(o2), j0 = Math.max(0, Math.ceil((bb[1] + e) / px - 0.5)), j1 = Math.min(N - 1, Math.floor((bb[3] + e) / px - 0.5)), xs = [];
      for (var j = j0; j <= j1; j++) {
        var z = -e + (j + 0.5) * px; xs.length = 0;
        for (var ri = 0; ri < bd.rings.length; ri++) { var R = bd.rings[ri], n = R.length;
          for (var a = 0, b2 = n - 2; a < n; b2 = a, a += 2) { var az = R[a + 1], bz = R[b2 + 1]; if ((az > z) !== (bz > z)) xs.push(R[a] + (z - az) / (bz - az) * (R[b2] - R[a])); } }
        xs.sort(function (u, v) { return u - v; });
        for (var s = 0; s + 1 < xs.length; s += 2) {
          var i0 = Math.max(0, Math.ceil((xs[s] + e) / px - 0.5)), i1 = Math.min(N - 1, Math.floor((xs[s + 1] + e) / px - 0.5));
          for (var i = i0; i <= i1; i++) { var k = j * N + i; if (top > Hall[k]) { Hall[k] = top; Cid[k] = ci; } if (!tall && top > Hlo[k]) Hlo[k] = top; }
        }
      }
    }
    // 3. the sun swept across the grid from its own side: a cell is shaded when the envelope of the heights upwind, lowered by
    //    the sun's slope, still stands above it
    var sun = params.sun || [-0.84, 0.25, -0.485], sh = Math.sqrt(sun[0] * sun[0] + sun[2] * sun[2]) || 1, sx = sun[0] / sh, sz = sun[2] / sh, tanE = sun[1] / sh;
    var alongX = Math.abs(sx) >= Math.abs(sz), dirA = (alongX ? sx : sz) > 0 ? 1 : -1, dB = (alongX ? sz / Math.abs(sx) : sx / Math.abs(sz)), drop = px * Math.sqrt(1 + dB * dB) * tanE;
    function sweep(Hm) {
      var Sv = new Float32Array(N * N), out = new Uint8Array(N * N), a0 = dirA < 0 ? 0 : N - 1, step = -dirA;
      function id(a, b) { return alongX ? b * N + a : a * N + b; }
      for (var bq = 0; bq < N; bq++) Sv[id(a0, bq)] = Hm[id(a0, bq)];
      for (var a = a0 + step; a >= 0 && a < N; a += step) {
        var ap = a - step;
        for (var bq2 = 0; bq2 < N; bq2++) {
          var bp = bq2 + dB, b0 = Math.floor(bp), t = bp - b0, up = 0;
          if (b0 >= 0 && b0 + 1 < N) up = Sv[id(ap, b0)] * (1 - t) + Sv[id(ap, b0 + 1)] * t; else if (b0 >= 0 && b0 < N) up = Sv[id(ap, b0)];
          up -= drop; var k = id(a, bq2), hv = Hm[k];
          if (up > hv + 0.25) out[k] = 1;
          Sv[k] = up > hv ? up : hv;
        }
      }
      return out;
    }
    var SA = sweep(Hall), SL = sweep(Hlo);
    // 3b. zoom 13 tiles leave out most houses (OpenMapTiles keeps the bigger buildings there). Seen from where these tiles
    //     are drawn (over about 14 km) a house is a pixel or less, so mapped residential land that carries no buildings in
    //     this tile gets the measured average of a house street instead: its roof cover and shaded ground as a tone.
    var carpet = params.carpet || null, CM = null, ST = params.measure ? [0, 0, 0, 0, 0, 0] : null;
    if (carpet || ST) {
      CM = new Uint8Array(N0 * N0); var lfe = tile.layers.landuse || [], xs2 = [], pz = size / N0;
      for (var lf = 0; lf < lfe.length; lf++) { var LF = lfe[lf]; if (LF.type !== 3 || LF.props['class'] !== 'residential') continue;
        var Rs = LF.rings;
        for (var jj = 0; jj < N0; jj++) { var zz = -e + (jj + 0.5) * pz; xs2.length = 0;
          for (var r4 = 0; r4 < Rs.length; r4++) { var R4 = Rs[r4], n4 = R4.length; for (var a4 = 0, b4 = n4 - 2; a4 < n4; b4 = a4, a4 += 2) { var az4 = R4[a4 + 1], bz4 = R4[b4 + 1]; if ((az4 > zz) !== (bz4 > zz)) xs2.push(R4[a4] + (zz - az4) / (bz4 - az4) * (R4[b4] - R4[a4])); } }
          if (!xs2.length) continue; xs2.sort(function (u, v) { return u - v; });
          for (var s4 = 0; s4 + 1 < xs2.length; s4 += 2) { var ia = Math.max(0, Math.ceil((xs2[s4] + e) / pz - 0.5)), ib = Math.min(N0 - 1, Math.floor((xs2[s4 + 1] + e) / pz - 0.5)); for (var i4 = ia; i4 <= ib; i4++) CM[jj * N0 + i4] = 1; } } }
      // house streets: the ground beside a minor road (not the road itself), as far back as a lot runs
      if (carpet && carpet.streets) {
        var RM = new Uint8Array(N0 * N0), rIn = 6 / pz, rOut = 42 / pz, ro2 = rOut * rOut, ri2 = rIn * rIn;
        for (var mr = 0; mr < roads.length; mr++) { var mf = roads[mr]; if (mf.type !== 2 || mf.props['class'] !== 'minor' || mf.props.brunnel) continue;
          for (var ml = 0; ml < mf.rings.length; ml++) { var MLn = mf.rings[ml];
            for (var mi = 0; mi + 3 < MLn.length; mi += 2) {
              var ax = (MLn[mi] + e) / pz - 0.5, az = (MLn[mi + 1] + e) / pz - 0.5, bx = (MLn[mi + 2] + e) / pz - 0.5, bz = (MLn[mi + 3] + e) / pz - 0.5, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1e-6;
              var x0 = Math.max(0, Math.floor(Math.min(ax, bx) - rOut)), x1 = Math.min(N0 - 1, Math.ceil(Math.max(ax, bx) + rOut)), z0 = Math.max(0, Math.floor(Math.min(az, bz) - rOut)), z1 = Math.min(N0 - 1, Math.ceil(Math.max(az, bz) + rOut));
              for (var mz = z0; mz <= z1; mz++) for (var mx = x0; mx <= x1; mx++) { var t5 = Math.max(0, Math.min(1, ((mx - ax) * dx + (mz - az) * dz) / L2)), ex = ax + dx * t5 - mx, ez = az + dz * t5 - mz, d2 = ex * ex + ez * ez;
                if (d2 < ri2) RM[mz * N0 + mx] = 2; else if (d2 < ro2 && !RM[mz * N0 + mx]) RM[mz * N0 + mx] = 1; } } } }
        // not where the land is mapped as something else (shops, industry, parks, schools...)
        var LB = 8;
        for (var lj = 0; lj < N0; lj += LB) for (var lii = 0; lii < N0; lii += LB) {
          var lcl = lu(-e + (lii + LB / 2) * pz, -e + (lj + LB / 2) * pz), okL = !lcl || lcl === 'residential';
          for (var yy = lj; yy < lj + LB && yy < N0; yy++) for (var xx = lii; xx < lii + LB && xx < N0; xx++) { var kk = yy * N0 + xx; if (RM[kk] === 2) CM[kk] = 0; else if (RM[kk] === 1 && okL) CM[kk] = 1; }
        }
      }
      if (G) for (var jg = 0; jg < N0; jg++) for (var ig = 0; ig < N0; ig++) { var gx = -e + (ig + 0.5) * pz, gz = -e + (jg + 0.5) * pz; if (gx > G[0] && gx < G[2] && gz > G[1] && gz < G[3]) CM[jg * N0 + ig] = 0; }
    }
    // 4. averaged down: roof colour (premultiplied, x2 so 0.5 is white) and cover; shaded open ground, low and all
    var roof = new Uint8Array(N0 * N0 * 4), shd = new Uint8Array(N0 * N0 * 2), inv = 1 / (SS * SS), carpN = 0;
    // buildings already mapped within about 60 m: no stand-in tone there; mask sites (hand-built models) stay clear too
    var BB = 8, NB = Math.ceil(N0 / BB), busy = null;
    if (CM && carpet) { busy = new Uint8Array(NB * NB); var bc = new Float32Array(NB * NB), BSZ = BB * SS;
      for (var k5 = 0; k5 < N * N; k5++) if (Hall[k5] > 0) { var x5 = (k5 % N) / BSZ | 0, y5 = (k5 / N | 0) / BSZ | 0; bc[y5 * NB + x5]++; }
      for (var b5 = 0; b5 < NB * NB; b5++) { var cx5 = -e + ((b5 % NB) + 0.5) * BB * size / N0, cz5 = -e + ((b5 / NB | 0) + 0.5) * BB * size / N0;
        busy[b5] = bc[b5] / (BSZ * BSZ) > 0.06 || env.inMask(cx5, cz5) ? 1 : 0; } }
    function blockBusy(I, J) { return busy[((J / BB) | 0) * NB + ((I / BB) | 0)]; }
    for (var J = 0; J < N0; J++) for (var I = 0; I < N0; I++) {
      var cr = 0, cg = 0, cb = 0, cv = 0, nl = 0, na = 0;
      for (var y = 0; y < SS; y++) for (var x = 0; x < SS; x++) {
        var k2 = (J * SS + y) * N + I * SS + x;
        if (Hall[k2] > 0) { var cc = cols[Cid[k2]]; cr += cc[0]; cg += cc[1]; cb += cc[2]; cv++; }
        else { if (SA[k2]) na++; if (SL[k2]) nl++; }
      }
      if (ST && CM[J * N0 + I]) { ST[0]++; ST[1] += cv * inv; ST[2] += na * inv; ST[3] += cr * inv; ST[4] += cg * inv; ST[5] += cb * inv; }
      if (carpet && CM[J * N0 + I] && !blockBusy(I, J)) {   // a house street's average, with the grain of one
        var hr = hash2(I + tile.x * 4096, J + tile.y * 4096), tr = (hr & 1023) / 1023, tc = carpet.col;
        var cvr = carpet.roof * (0.6 + 0.8 * tr) * SS * SS, csh = carpet.shade * (0.6 + 0.8 * (((hr >>> 10) & 1023) / 1023)) * SS * SS;
        cr += tc[0] * cvr; cg += tc[1] * cvr; cb += tc[2] * cvr; cv += cvr; nl += csh; na += csh; carpN++;
      }
      var q = (J * N0 + I) * 4;
      roof[q] = Math.min(255, Math.round(cr * inv * 2 * 255)); roof[q + 1] = Math.min(255, Math.round(cg * inv * 2 * 255)); roof[q + 2] = Math.min(255, Math.round(cb * inv * 2 * 255)); roof[q + 3] = Math.round(cv * inv * 255);
      shd[2 * (J * N0 + I)] = Math.round(nl * inv * 255); shd[2 * (J * N0 + I) + 1] = Math.round(na * inv * 255);
    }
    // 5. the ground it lies on: a grid that follows the terrain, a little above it
    var GN = params.grid || 24, lift = params.lift == null ? 1.5 : params.lift, pos = new Float32Array((GN + 1) * (GN + 1) * 3), uv = new Float32Array((GN + 1) * (GN + 1) * 2), idx = new Uint32Array(GN * GN * 6), v = 0, w = 0;
    for (var gj = 0; gj <= GN; gj++) for (var gi = 0; gi <= GN; gi++) {
      var lx = -e + size * gi / GN, lz = -e + size * gj / GN;
      pos[3 * v] = lx; pos[3 * v + 1] = env.ground(lx, lz) + lift; pos[3 * v + 2] = lz; uv[2 * v] = gi / GN; uv[2 * v + 1] = gj / GN; v++;
    }
    for (var tj = 0; tj < GN; tj++) for (var ti = 0; ti < GN; ti++) { var a1 = tj * (GN + 1) + ti, b1 = a1 + 1, c1 = a1 + GN + 1, d1 = c1 + 1; idx[w++] = a1; idx[w++] = c1; idx[w++] = b1; idx[w++] = b1; idx[w++] = c1; idx[w++] = d1; }
    var d = { roof: roof, shd: shd, res: N0, position: pos, uv: uv, index: idx, count: list.length, stat: ST, carpN: carpN, minor: roads.filter(function (r) { return r.props['class'] === 'minor'; }).length };
    return { data: d, transfer: [roof.buffer, shd.buffer, pos.buffer, uv.buffer, idx.buffer] };
  }, { layers: ['building', 'landuse', 'transportation', 'poi'] });
})();
