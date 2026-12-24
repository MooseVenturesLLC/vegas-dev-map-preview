/* Far view builders (run in the shared tile worker; see app/CONTRACT.md "Streaming map data").
 *
 * fv-terrain  one terrain tile from the real elevation (env.ground), any level:
 *             a G x G height grid with skirts (geometry) and an N x N RGBA texture: r,g = surface normal (x east, z south),
 *             b = cavity (ridge > .5 > gully, from a local mean), a = big water (lakes, rivers; from the vector tile).
 * fv-lights   the valley's light carpet from the real road and land-use data (zoom 12): the Las Vegas Guide's valley light
 *             look (js/landscape.js: street lights on the arterials, freeway masts and moving cars, house and yard lights,
 *             lot poles and signs, road glow ribbons) placed on the real streets instead of the Guide's drawn mile grid,
 *             plus a 32 x 32 density grid (r = built-up, g = commercial and arterial light, b = dark ground) for the
 *             terrain shader's glow and house-light dots.
 * Colours, sizes, spacings and probabilities are the Guide's numbers (landscape.js, "POINT LIGHTS" and "road glow ribbons").
 */
/* global VDMW */
(function () {
  'use strict';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* fill a grid (n x n cells over the tile, cell centres) from polygons, even-odd per feature, by scanlines */
  function raster(feats, keep, s, n, out, val) {
    var st = s / n, h = s / 2;
    for (var f = 0; f < feats.length; f++) {
      var ft = feats[f]; if (ft.type !== 3 || !keep(ft.props, ft)) continue;
      var R = ft.rings, zmin = 1e9, zmax = -1e9;
      for (var r = 0; r < R.length; r++) for (var q = 1; q < R[r].length; q += 2) { if (R[r][q] < zmin) zmin = R[r][q]; if (R[r][q] > zmax) zmax = R[r][q]; }
      var j0 = Math.max(0, Math.floor((zmin + h) / st - 0.5)), j1 = Math.min(n - 1, Math.ceil((zmax + h) / st - 0.5));
      for (var j = j0; j <= j1; j++) {
        var z = -h + (j + 0.5) * st, xs = [];
        for (var r2 = 0; r2 < R.length; r2++) {
          var a = R[r2], m = a.length;
          for (var i = 0, k = m - 2; i < m; k = i, i += 2) {
            var az = a[k + 1], bz = a[i + 1];
            if ((az > z) !== (bz > z)) xs.push(a[k] + (z - az) / (bz - az) * (a[i] - a[k]));
          }
        }
        xs.sort(function (p, q2) { return p - q2; });
        for (var e = 0; e + 1 < xs.length; e += 2) {
          var i0 = Math.max(0, Math.ceil((xs[e] + h) / st - 0.5)), i1 = Math.min(n - 1, Math.floor((xs[e + 1] + h) / st - 0.5));
          for (var c = i0; c <= i1; c++) out[j * n + c] = val;
        }
      }
    }
  }

  /* The ground is env.ground (the tile system feathers it onto the Guide's flat box floor). Inside the Guide's box
     (tile.guide, tile-local metres) this module's own mesh and depth sink under the Guide's ground: -0.5 m at the edge,
     -2.5 m from 60 m in, so the Guide's ground, roads and lamps (drawn there without depth) are never covered. */
  function groundFn(tile, env, sinkBox) {
    var B = sinkBox && tile.guide, gr = env.uncut; if (!B) return gr;   // (uncut: a ground cut is a hole in this surface with its own floor and walls, cutPatch below)
    return function (lx, lz) { var h = gr(lx, lz); if (lx <= B[0] || lx >= B[2] || lz <= B[1] || lz >= B[3]) return h;
      var dIn = Math.min(lx - B[0], B[2] - lx, lz - B[1], B[3] - lz) * (tile.kx || 1); return Math.min(h, -0.5 - 2 * clamp(dIn / 60, 0, 1)); };
  }

  /* binary morphology on an n x n Float32 grid (values 0..1): max (dilate) or min (erode) over a square of radius r */
  function morph(a, n, r, isMax) {
    var t = new Float32Array(n * n), o = new Float32Array(n * n), i, j, k, v;
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) { v = isMax ? 0 : 1; for (k = -r; k <= r; k++) { var x = i + k; if (x < 0 || x >= n) continue; var w = a[j * n + x]; v = isMax ? Math.max(v, w) : Math.min(v, w); } t[j * n + i] = v; }
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) { v = isMax ? 0 : 1; for (k = -r; k <= r; k++) { var y = j + k; if (y < 0 || y >= n) continue; var w2 = t[y * n + i]; v = isMax ? Math.max(v, w2) : Math.min(v, w2); } o[j * n + i] = v; }
    return o;
  }
  /* a built area as a filled shape: close the gaps between neighbouring buildings and lots (dilate then erode by rc), then
     erode a little more (re) so the edge sits on the property lines rather than outside them */
  function blur(a, n, r, k) { for (var it = 0; it < (k || 1); it++) { var t = new Float32Array(n * n), o = new Float32Array(n * n), i, j, q, c, w;
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) { c = 0; w = 0; for (q = -r; q <= r; q++) { var x = i + q; if (x < 0 || x >= n) continue; c += a[j * n + x]; w++; } t[j * n + i] = c / w; }
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) { c = 0; w = 0; for (q = -r; q <= r; q++) { var y = j + q; if (y < 0 || y >= n) continue; c += t[y * n + i]; w++; } o[j * n + i] = c / w; } a = o; } return a; }
  /* the mean over a (2r+1) square round each cell (cells inside the grid only, so a tile edge reads like its neighbour), by a
     summed-area table: the same cost at any radius */
  function boxMean(a, n, r) { var S = new Float64Array((n + 1) * (n + 1)), o = new Float32Array(n * n), i, j;
    for (j = 0; j < n; j++) { var rw = 0; for (i = 0; i < n; i++) { rw += a[j * n + i]; S[(j + 1) * (n + 1) + i + 1] = S[j * (n + 1) + i + 1] + rw; } }
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var x0 = Math.max(0, i - r), y0 = Math.max(0, j - r), x1 = Math.min(n - 1, i + r), y1 = Math.min(n - 1, j + r);
      o[j * n + i] = (S[(y1 + 1) * (n + 1) + x1 + 1] - S[y0 * (n + 1) + x1 + 1] - S[(y1 + 1) * (n + 1) + x0] + S[y0 * (n + 1) + x0]) / ((x1 - x0 + 1) * (y1 - y0 + 1)); }
    return o; }
  function closeArea(a, n, rc, re) { return morph(morph(morph(a, n, rc, true), n, rc, false), n, re, false); }

  /* The ground cuts that touch a tile (env.cuts, app/data/ground-cuts.json). The tile's own surface stays as it is without them; the
     shader leaves it out inside the rings (edges), and this patch stands there instead: a floor over the ring in cells of `cell` metres
     and an upright wall along it. aT.x says what a corner is: 0 floor, 1 the wall's top; aT.y is the cut's height. The shader sets every
     height itself (farview.js, CUTP): the top to the very surface drawn beside it, floor and wall's foot to the cut's height or to that
     surface where it is lower, so the two meet at any distance. Null where no cut touches the tile. */
  function cutPatch(env, h, cell) {
    if (!env.cuts) return null;
    var P = [], A = [], I = [], E = [];
    function v(x, z, k, to) { P.push(x, to, z); A.push(k, to); return P.length / 3 - 1; }
    env.cuts.forEach(function (c) {
      var r = c.ring, n = r.length, b = [1e9, 1e9, -1e9, -1e9], i, k;
      for (i = 0; i < n; i += 2) { b[0] = Math.min(b[0], r[i]); b[1] = Math.min(b[1], r[i + 1]); b[2] = Math.max(b[2], r[i]); b[3] = Math.max(b[3], r[i + 1]); k = (i + 2) % n; E.push(r[i], r[i + 1], r[k], r[k + 1]); }
      E.push(1e9, 0, 1e9, 0);   // the end of one ring
      b = [Math.max(-h, b[0]), Math.max(-h, b[1]), Math.min(h, b[2]), Math.min(h, b[3])];
      var cs = cell; for (k = 0; k < 10 && (b[2] - b[0]) * (b[3] - b[1]) / (cs * cs) > 6000; k++) cs *= 2;   // (a very large ring: coarser cells)
      var i0 = Math.floor((b[0] + h) / cs), i1 = Math.ceil((b[2] + h) / cs), j0 = Math.floor((b[1] + h) / cs), j1 = Math.ceil((b[3] + h) / cs);
      for (var j = j0; j < j1; j++) for (i = i0; i < i1; i++) {
        var q = clipTo(r, Math.max(-h, -h + i * cs), Math.max(-h, -h + j * cs), Math.min(h, -h + (i + 1) * cs), Math.min(h, -h + (j + 1) * cs)); if (!q) continue;
        var t = env.earcut(q), v0 = P.length / 3; if (!t.length) continue;
        for (k = 0; k < q.length; k += 2) v(q[k], q[k + 1], 0, c.to);
        for (k = 0; k < t.length; k++) I.push(v0 + t[k]);
      }
      for (i = 0; i < n; i += 2) { k = (i + 2) % n;
        env.clipLine([r[i], r[i + 1], r[k], r[k + 1]], h).forEach(function (s) {
          var dx = s[2] - s[0], dz = s[3] - s[1], m = Math.max(1, Math.min(400, Math.ceil(Math.hypot(dx, dz) / cs)));
          for (var g = 0; g <= m; g++) { var x = s[0] + dx * g / m, z = s[1] + dz * g / m, a = v(x, z, 0, c.to); v(x, z, 1, c.to); if (g) I.push(a - 2, a, a + 1, a - 2, a + 1, a - 1); } }); }
    });
    return I.length ? { position: new Float32Array(P), aT: new Float32Array(A), index: new Uint32Array(I), edges: new Float32Array(E) } : null;
  }
  /* a ring clipped to the box [x0,x1] x [z0,z1] (Sutherland-Hodgman), flat x, z list or null */
  function clipTo(r, x0, z0, x1, z1) {
    var p = r;
    for (var s = 0; s < 4; s++) { var o = [], n = p.length; if (!n) return null;
      for (var i = 0; i < n; i += 2) { var j = (i + 2) % n, ax = p[i], az = p[i + 1], bx = p[j], bz = p[j + 1], da = s === 0 ? x1 - ax : s === 1 ? ax - x0 : s === 2 ? z1 - az : az - z0, db = s === 0 ? x1 - bx : s === 1 ? bx - x0 : s === 2 ? z1 - bz : bz - z0;
        if (da >= 0) o.push(ax, az); if ((da >= 0) !== (db >= 0)) { var t = da / (da - db); o.push(ax + (bx - ax) * t, az + (bz - az) * t); } }
      p = o; }
    return p.length >= 6 ? p : null;
  }

  /* ---------------- terrain ---------------- */
  VDMW.define('fv-terrain', function (tile, env, P) {
    var s = tile.size, N = P.N | 0, G = P.G | 0, st = s / (N - 1), h0 = -s / 2, M = N + 2, ground = groundFn(tile, env, true);
    // heights on the texture grid with one sample of margin (from the neighbouring elevation, so normals match across tiles)
    var H = new Float32Array(M * M);
    for (var j = 0; j < M; j++) for (var i = 0; i < M; i++) H[j * M + i] = ground(h0 + (i - 1) * st, h0 + (j - 1) * st);
    // summed-area table for the local mean (cavity)
    var S = new Float64Array((M + 1) * (M + 1));
    for (var j2 = 0; j2 < M; j2++) { var row = 0; for (var i2 = 0; i2 < M; i2++) { row += H[j2 * M + i2]; S[(j2 + 1) * (M + 1) + i2 + 1] = S[j2 * (M + 1) + i2 + 1] + row; } }
    function mean(i, j, r) { var a = Math.max(0, i - r), b = Math.max(0, j - r), c = Math.min(M - 1, i + r), d = Math.min(M - 1, j + r);
      return (S[(d + 1) * (M + 1) + c + 1] - S[b * (M + 1) + c + 1] - S[(d + 1) * (M + 1) + a] + S[b * (M + 1) + a]) / ((c - a + 1) * (d - b + 1)); }
    var tex = new Uint8Array(N * N * 4), r1 = P.cav1 || 3, r2 = P.cav2 || 10;
    for (var jj = 0; jj < N; jj++) for (var ii = 0; ii < N; ii++) {
      var gi = ii + 1, gj = jj + 1, k = gj * M + gi, h = H[k];
      var gx = (H[k + 1] - H[k - 1]) / (2 * st), gz = (H[k + M] - H[k - M]) / (2 * st), l = Math.sqrt(gx * gx + gz * gz + 1);
      var c1 = (h - mean(gi, gj, r1)) / (st * r1), c2 = (h - mean(gi, gj, r2)) / (st * r2), cv = clamp((c1 * 0.6 + c2 * 0.4) * 2.2, -1, 1);
      var o = (jj * N + ii) * 4;
      tex[o] = Math.round((-gx / l * 0.5 + 0.5) * 255); tex[o + 1] = Math.round((-gz / l * 0.5 + 0.5) * 255); tex[o + 2] = Math.round((cv * 0.5 + 0.5) * 255); tex[o + 3] = 0;
    }
    // big water: lakes and rivers (not ponds, pools or dry lakes), into the alpha channel on the same grid
    var W = tile.layers && tile.layers.water;
    if (W && W.length) {   // rastered at twice the texture's resolution, then averaged round each texel's point: soft, unstepped shores
      var n2 = 2 * (N - 1), wm = new Uint8Array(n2 * n2);
      raster(W, function (p, ft) { var c = p['class']; if (!((c === 'lake' || c === 'river' || c === 'ocean') && !(+p.intermittent))) return false;
        var ar = 0; for (var q = 0; q < ft.rings.length; q++) ar += env.signedArea(ft.rings[q]); return Math.abs(ar) > (P.minWater || 40000); }, s, n2, wm, 1);   // ponds are the nature module's
      for (var wj = 0; wj < N; wj++) for (var wi = 0; wi < N; wi++) {
        var acc = 0, cnt = 0;
        for (var sj = 2 * wj - 1; sj <= 2 * wj; sj++) for (var si = 2 * wi - 1; si <= 2 * wi; si++) { if (sj < 0 || si < 0 || sj >= n2 || si >= n2) continue; acc += wm[sj * n2 + si]; cnt++; }
        tex[(wj * N + wi) * 4 + 3] = Math.round(acc / cnt * 255);
      }
    }
    // geometry: G x G grid, then a skirt ring (the main thread sets the skirt heights; it also joins the levels)
    var gs = s / (G - 1), nB = 4 * (G - 1), pos = new Float32Array((G * G + nB) * 3);
    for (var gj2 = 0; gj2 < G; gj2++) for (var gi2 = 0; gi2 < G; gi2++) {
      var x = h0 + gi2 * gs, z = h0 + gj2 * gs, v = (gj2 * G + gi2) * 3;
      pos[v] = x; pos[v + 1] = ground(x, z); pos[v + 2] = z;
    }
    var border = [], b;
    for (b = 0; b < G - 1; b++) border.push(b);
    for (b = 0; b < G - 1; b++) border.push(b * G + G - 1);
    for (b = G - 1; b > 0; b--) border.push((G - 1) * G + b);
    for (b = G - 1; b > 0; b--) border.push(b * G);
    for (b = 0; b < nB; b++) { var sv = border[b] * 3, dv = (G * G + b) * 3; pos[dv] = pos[sv]; pos[dv + 1] = pos[sv + 1] - 20; pos[dv + 2] = pos[sv + 2]; }
    var nI = (G - 1) * (G - 1) * 6 + nB * 12, idx = new Uint32Array(nI), n = 0;
    for (var y = 0; y < G - 1; y++) for (var xx = 0; xx < G - 1; xx++) { var a = y * G + xx, bb = a + 1, c = a + G, d = c + 1; idx[n++] = a; idx[n++] = c; idx[n++] = bb; idx[n++] = bb; idx[n++] = c; idx[n++] = d; }
    for (b = 0; b < nB; b++) {   // both windings: a skirt is only ever seen through a crack, from either side
      var p0 = border[b], p1 = border[(b + 1) % nB], q0 = G * G + b, q1 = G * G + (b + 1) % nB;
      idx[n++] = p0; idx[n++] = p1; idx[n++] = q1; idx[n++] = p0; idx[n++] = q1; idx[n++] = q0;
      idx[n++] = p0; idx[n++] = q1; idx[n++] = p1; idx[n++] = p0; idx[n++] = q0; idx[n++] = q1;
    }
    var gapMax = 0, overMax = 0, nG = 0, nG25 = 0, nG1 = 0;
    /* the near level also sends the ground exactly as env.ground gives it: the elevation at every pixel centre of the
       elevation tiles the other modules read (zoom P.demZ), one pixel of margin; the shader interpolates it the same way
       (bilinear) and puts each pixel's depth on that surface, so the ground meets their roads, lots and lawns exactly. */
    var hpx = null, npx = 0;
    if (P.exact && P.demZ) {
      npx = Math.round(256 * Math.pow(2, P.demZ - tile.z)); var Mx = npx + 2, ps = s / npx; hpx = new Float32Array(Mx * Mx);
      for (var pj = 0; pj < Mx; pj++) for (var pi = 0; pi < Mx; pi++) hpx[pj * Mx + pi] = ground(-s / 2 + (pi - 0.5) * ps, -s / 2 + (pj - 0.5) * ps);
    }
    if (hpx) {   // check: the shader's bilinear of hpx against env.ground at 400 random points (outside the feather, where both are the raw ground)
      var Rq = env.rand(tile.x * 31 + tile.y), Mx2 = npx + 2, ps2 = s / npx;
      for (var t = 0; t < 400; t++) { var lx = (Rq() - 0.5) * s * 0.98, lz = (Rq() - 0.5) * s * 0.98, g1 = ground(lx, lz); if (g1 !== env.uncut(lx, lz)) continue;   // (inside the Guide's box the mesh sinks on purpose)
        var gx = (lx + s / 2) / ps2 + 0.5, gz = (lz + s / 2) / ps2 + 0.5, ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz;
        var hb = (hpx[iz * Mx2 + ix] * (1 - fx) + hpx[iz * Mx2 + ix + 1] * fx) * (1 - fz) + (hpx[(iz + 1) * Mx2 + ix] * (1 - fx) + hpx[(iz + 1) * Mx2 + ix + 1] * fx) * fz;
        if (Math.abs(hb - g1) > gapMax) gapMax = Math.abs(hb - g1); nG++; }
    }
    /* the near level: where the ground is built on, at the texture's resolution (about 15 m): r = developed (buildings,
       built land use, and a verge along every street), g = right beside a street (tyre-darkened verge). The far view's
       town ground goes only there; everything else is open desert. */
    var dev = null;
    if (P.devMask) {
      var DM = N, dsz = s / (DM - 1), dv = new Float32Array(DM * DM), vg = new Float32Array(DM * DM), LT = tile.layers || {};
      var lu = new Uint8Array(DM * DM);
      raster(LT.building || [], function () { return true; }, s + dsz, DM, lu, 255);
      /* building evidence (alpha): the share of the ground round it (about 200 m, out to 550 m) that the map data covers with
         buildings, as a density (so a tile edge, where the box is cut short, reads the same as its neighbour). Where streets are mapped but
         no buildings at all (the platted grids round Bullhead City, Fort Mohave, parts of Mesquite) the town ground would
         otherwise be the dark paved tone with nothing standing on it: big flat dark blocks. There the shader draws the
         streets' lots as desert yards instead (2026-12-21, step 2). */
      var BR = Math.max(2, Math.round(190 / dsz)), bev = new Float32Array(DM * DM), aer = new Uint8Array(DM * DM);
      raster(LT.aeroway || [], function (p) { return p['class'] === 'aerodrome'; }, s + dsz, DM, aer, 1);   // an airfield's hangars and terminal are no sign of homes round it
      for (var q8 = 0; q8 < DM * DM; q8++) bev[q8] = lu[q8] && !aer[q8] ? 1 : 0;
      bev = boxMean(boxMean(boxMean(bev, DM, BR), DM, BR), DM, BR);   // three box passes: a round, soft reach of about 200 m (out to about 550 m), no square corners
      for (q8 = 0; q8 < DM * DM; q8++) bev[q8] = Math.min(1, bev[q8] / 0.0012);   // 0.12 percent covered nearby (a couple of big buildings) counts as built on
      for (var q3 = 0; q3 < DM * DM; q3++) if (lu[q3]) { var bi = q3 % DM, bj = (q3 / DM) | 0;   // a building and one texel (about 15 m) round it: its lot
        for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++) { var ni = bi + di, nj = bj + dj; if (ni >= 0 && nj >= 0 && ni < DM && nj < DM) dv[nj * DM + ni] = Math.max(dv[nj * DM + ni], di || dj ? 0.75 : 1); } }
      /* a built land-use polygon counts only within about 75 m of a building (applied below): its straight outline otherwise
         lies on the desert as a rectangle (a demolished plant's site, land zoned but empty); streets give their own lots. (Not buildings alone: at zoom 13 the
         map data carries only the bigger buildings, most houses are missing.) */
      /* what this tile's own map data says at each texel, before anything reaches outward from it (one byte: 1 building, 2 airfield,
         4 built whatever is near, 8 built land use, 16 a model's site): farview.js joins it with the neighbours' and works the reaching
         parts out again across the tile edges ("the ground across tile edges" there, which must follow the steps below) */
      var raw = new Uint8Array(DM * DM), rvg = new Uint8Array(DM * DM);
      for (q8 = 0; q8 < DM * DM; q8++) raw[q8] = (lu[q8] ? 1 : 0) | (aer[q8] ? 2 : 0);
      var bnear = morph(dv, DM, 5, true), luK = new Uint8Array(DM * DM);
      raster(LT.landuse || [], function (p) { var c = p['class']; return c === 'residential' || c === 'commercial' || c === 'industrial' || c === 'retail' || c === 'school' || c === 'hospital' || c === 'university' || c === 'college'; }, s + dsz, DM, luK, 255);
      lu.fill(0); raster(LT.aeroway || [], function (p) { var c = p['class']; return c === 'apron' || c === 'runway' || c === 'taxiway'; }, s + dsz, DM, lu, 255);   // (not the whole aerodrome: most of an airfield's land is open ground)
      for (q3 = 0; q3 < DM * DM; q3++) if (lu[q3]) { dv[q3] = 1; raw[q3] |= 4; }   // airfield ground is graded and paved, not open desert
      var RW = { motorway: 20, trunk: 16, primary: 14, secondary: 12, tertiary: 10, minor: 7, service: 4 };   // full width; g marks a narrow graded shoulder beside each paved road (the road itself is the ground layer's)
      (LT.transportation || []).forEach(function (ft) { var w = RW[ft.props['class']]; if (ft.type !== 2 || !w || ft.props.surface === 'unpaved') return; var reach = w + 22;
        var house = ft.props['class'] === 'minor'; reach = Math.max(w * 0.5 + 6, house ? 62 : 0); ft.rings.forEach(function (r) { for (var k = 0; k + 3 < r.length; k += 2) { var ax = r[k], az = r[k + 1], bx = r[k + 2], bz = r[k + 3], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
          var i0 = Math.max(0, Math.floor((Math.min(ax, bx) - reach + s / 2) / dsz)), i1 = Math.min(DM - 1, Math.ceil((Math.max(ax, bx) + reach + s / 2) / dsz));
          var j0 = Math.max(0, Math.floor((Math.min(az, bz) - reach + s / 2) / dsz)), j1 = Math.min(DM - 1, Math.ceil((Math.max(az, bz) + reach + s / 2) / dsz));
          for (var jj2 = j0; jj2 <= j1; jj2++) for (var ii2 = i0; ii2 <= i1; ii2++) { var px = -s / 2 + ii2 * dsz, pz = -s / 2 + jj2 * dsz, t2 = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2));
            var ex = ax + dx * t2 - px, ez = az + dz * t2 - pz, d2 = Math.sqrt(ex * ex + ez * ez), o2 = jj2 * DM + ii2;
            if (d2 < reach) vg[o2] = Math.max(vg[o2], 1 - Math.max(0, d2 - w * 0.5) / 6);
            if (house && d2 < 62) { dv[o2] = Math.max(dv[o2], 1); raw[o2] |= 4; }   // a residential street: lots on both sides
          } } }); });
      for (q3 = 0; q3 < DM * DM; q3++) { if (luK[q3]) raw[q3] |= 8; rvg[q3] = Math.round(Math.min(1, vg[q3]) * 255); }
      for (q3 = 0; q3 < DM * DM; q3++) if (luK[q3] && bnear[q3] > 0) dv[q3] = Math.max(dv[q3], 0.7);
      dv = closeArea(dv, DM, 5, 1);   // about 75 m closing (parallel streets close into one block), 15 m erode
      if (tile.masks && tile.masks.length) for (var mj = 0; mj < DM; mj++) for (var mi = 0; mi < DM; mi++) { var mo = mj * DM + mi; if ((dv[mo] > 0 || vg[mo] > 0) && env.inMask(-s / 2 + mi * dsz, -s / 2 + mj * dsz)) { dv[mo] = 0; vg[mo] = 0; } }   // a model's site: plain ground for it to dress
      var mk = new Float32Array(DM * DM);   // inside a model's site (masks): the far view's ground sinks under the model's own surfaces (its water, its paving)
      if (tile.masks && tile.masks.length) for (var mj2 = 0; mj2 < DM; mj2++) for (var mi2 = 0; mi2 < DM; mi2++) if (env.inMask(-s / 2 + mi2 * dsz, -s / 2 + mj2 * dsz)) { mk[mj2 * DM + mi2] = 1; raw[mj2 * DM + mi2] |= 16; }
      /* the sink eases in over about 130 m outside the site and is full at its edge: a sink that stopped within one 15 m texel
         drew a 4 m wall in the depth, which the sun pass shaded as a jagged, stair-stepped dark band round every model
         (QA 2026-12-21, the Nellis project) */
      mk = blur(morph(mk, DM, 3, true), DM, 2, 2);
      dv = blur(dv, DM, 1, 2); vg = blur(vg, DM, 1, 1);   // soft edges: no stair steps from the 15 m grid
      dev = new Uint8Array(DM * DM * 4);
      for (q3 = 0; q3 < DM * DM; q3++) { dev[q3 * 4] = Math.round(Math.min(1, dv[q3]) * 255); dev[q3 * 4 + 1] = Math.round(Math.max(0, Math.min(1, vg[q3])) * 255); dev[q3 * 4 + 2] = Math.round(Math.min(1, mk[q3]) * 255); dev[q3 * 4 + 3] = Math.round(Math.min(1, bev[q3]) * 255); }
    }
    var bArr = new Int32Array(border), out = { position: pos, index: idx, tex: tex, border: bArr, N: N, G: G, gapMax: gapMax, overMax: overMax, nG: nG, nG25: nG25, nG1: nG1, npx: npx }, tr = [pos.buffer, idx.buffer, tex.buffer, bArr.buffer];
    if (dev) { out.dev = dev; out.raw = raw; out.rvg = rvg; tr.push(dev.buffer, raw.buffer, rvg.buffer); }
    if (P.devMask && W && W.length) {   // the near level: water at twice the texture's resolution, 2 x 2 supersampled
      var WN = 2 * (N - 1) + 1, w4 = 2 * (WN - 1), wr = new Uint8Array(w4 * w4), wt = new Uint8Array(WN * WN);
      raster(W, function (p, ft) { var c = p['class']; if (!((c === 'lake' || c === 'river' || c === 'ocean') && !(+p.intermittent))) return false;
        var ar = 0; for (var q = 0; q < ft.rings.length; q++) ar += env.signedArea(ft.rings[q]); return Math.abs(ar) > (P.minWater || 40000); }, s, w4, wr, 1);
      for (var wj2 = 0; wj2 < WN; wj2++) for (var wi2 = 0; wi2 < WN; wi2++) { var ac = 0, cn = 0;
        for (var sj2 = 2 * wj2 - 1; sj2 <= 2 * wj2; sj2++) for (var si2 = 2 * wi2 - 1; si2 <= 2 * wi2; si2++) { if (sj2 < 0 || si2 < 0 || sj2 >= w4 || si2 >= w4) continue; ac += wr[sj2 * w4 + si2]; cn++; }
        wt[wj2 * WN + wi2] = Math.round(ac / cn * 255); }
      var wf = new Float32Array(WN * WN); for (var q6 = 0; q6 < WN * WN; q6++) wf[q6] = wt[q6] / 255; wf = blur(wf, WN, 1, 1); for (q6 = 0; q6 < WN * WN; q6++) wt[q6] = Math.round(wf[q6] * 255);
      out.wtr = wt; out.WN = WN; tr.push(wt.buffer);
    }
    if (hpx) { out.hpx = hpx; tr.push(hpx.buffer); }
    else if (P.depthGrid) { out.hgrid = H; out.hgN = N; tr.push(H.buffer); }   // the middle and far levels: their fine grid, for a smooth depth
    var cut = cutPatch(env, s / 2, s / 2 / (npx || N - 1));   // cells of half an elevation step: the ground is flat enough within one
    if (cut) { out.cut = cut; tr.push(cut.position.buffer, cut.aT.buffer, cut.index.buffer, cut.edges.buffer); }
    return { data: out, transfer: tr };
  }, { layers: ['water', 'transportation', 'building', 'landuse', 'aeroway'] });

  /* ---------------- the light carpet ---------------- */
  // the Guide's light colours (landscape.js)
  var SOD = [1, 0.56, 0.24], LED = [1, 0.86, 0.7], WARMW = [1, 0.74, 0.45], COOL = [0.78, 0.86, 1], RED = [1, 0.07, 0.04], GRN = [0.15, 1, 0.35], BLU = [0.2, 0.42, 1], WHT = [1, 0.97, 0.92], AMB = [1, 0.7, 0.2];
  function cmul(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }
  var ART = { primary: 1, trunk: 1, secondary: 2, tertiary: 2 };

  VDMW.define('fv-lights', function (tile, env, P) {
    /* in Black Canyon only (env.canyon): along a mapped bridge the lights keep to the straight line between the ground at the whole
       bridge's two ends, as the road layer's deck does there (ground.worker.js), and do not go down into the gorge */
    var span = null;
    function ground(x, z) { var g = env.ground(x, z); if (!span) return g; var t = clamp(((x - span.x) * span.dx + (z - span.z) * span.dz) / span.l2, 0, 1); return Math.max(g, span.y + span.dy * t); }
    function spanOf(ln) {
      if (!env.canyon || !ln.bridge) return null;
      function far(q, e) {   // the bridge's real end, over at most 12 ways that meet end to end
        for (var n = 0; n < 12; n++) { var x = q[e ? q.length - 2 : 0], z = q[e ? q.length - 1 : 1], nx = null;
          for (var i = 0; i < lines.length && !nx; i++) { var o = lines[i], m = o.p.length; if (!o.bridge || o.p === q || o.p === ln.p || o.kind !== ln.kind) continue;
            if (Math.abs(o.p[0] - x) + Math.abs(o.p[1] - z) < 3) { nx = o.p; e = 1; } else if (Math.abs(o.p[m - 2] - x) + Math.abs(o.p[m - 1] - z) < 3) { nx = o.p; e = 0; } }
          if (!nx) return [x, z]; q = nx; }
        return [q[e ? q.length - 2 : 0], q[e ? q.length - 1 : 1]]; }
      function ends(q) { var a = far(q, 0), b = far(q, 1), e = a[0] < b[0] ? [a, b] : [b, a]; return e.map(function (p) { return [p[0], p[1], env.ground(p[0], p[1])]; }); }
      function gap(a, b) { return Math.max(Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1]), Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1])); }
      // two roadways of one bridge share one line, the mean of their ends (the road layer's rule, ground.worker.js)
      var me = ends(ln.p), set = [me]; lines.forEach(function (o) { if (!o.bridge || o === ln || o.kind !== ln.kind) return; var e = ends(o.p); if (gap(e, me) > 60) return; for (var i = 0; i < set.length; i++) if (gap(set[i], e) < 3) return; set.push(e); });
      function mean(i, k) { var v = 0; set.forEach(function (e) { v += e[i][k]; }); return v / set.length; }
      var x = mean(0, 0), z = mean(0, 1), y = mean(0, 2), dx = mean(1, 0) - x, dz = mean(1, 1) - z;
      return { x: x, z: z, dx: dx, dz: dz, l2: dx * dx + dz * dz || 1, y: y, dy: mean(1, 2) - y };
    }
    var s = tile.size, h = s / 2, L = tile.layers, R = env.rand((tile.x * 73856093) ^ (tile.y * 19349663) ^ 0x51f);
    var DN = 128, dst = s / DN, dark = new Uint8Array(DN * DN), use = new Uint8Array(DN * DN);   // 1 commercial, 2 industrial
    var isDark = function (p) { var c = p['class'], sc = p.subclass; return c === 'park' || c === 'cemetery' || sc === 'golf_course' || sc === 'park' || c === 'golf_course' || c === 'aerodrome' || c === 'runway' || c === 'apron' || c === 'military' || c === 'lake' || c === 'river' || c === 'pond'; };
    raster(L.park || [], function () { return true; }, s, DN, dark, 1);
    raster(L.landcover || [], function (p) { return p.subclass === 'golf_course' || p.subclass === 'park' || p.subclass === 'cemetery'; }, s, DN, dark, 1);
    raster(L.aeroway || [], function (p) { return p['class'] === 'aerodrome' || p['class'] === 'runway' || p['class'] === 'apron'; }, s, DN, dark, 1);
    raster(L.water || [], function () { return true; }, s, DN, dark, 1);
    raster(L.landuse || [], function (p) { var c = p['class']; return c === 'commercial' || c === 'retail'; }, s, DN, use, 1);
    raster(L.landuse || [], function (p) { var c = p['class']; return c === 'industrial'; }, s, DN, use, 2);
    raster(L.landuse || [], function (p) { var c = p['class']; return c === 'cemetery' || c === 'military'; }, s, DN, dark, 1);
    function cell(x, z, n) { var i = Math.floor((x + h) / s * n), j = Math.floor((z + h) / s * n); return (i < 0 || j < 0 || i >= n || j >= n) ? -1 : j * n + i; }
    var GBX = tile.guide;   // the Guide's box in tile metres: its own lamps are there
    function darkAt(x, z) { var c = cell(x, z, DN); return c < 0 || dark[c] === 1; }   // inside the Guide's box too: those lights show only from far off (the shaders fade them by eye distance)

    // density: road length per 250 m cell (minor -> built-up, arterial -> bright), then dark and land use
    var GN = 32, gst = s / GN, minorL = new Float32Array(GN * GN), artL = new Float32Array(GN * GN);
    var roads = (L.transportation || []), lines = [];
    for (var f = 0; f < roads.length; f++) {
      var ft = roads[f], cl = ft.props['class']; if (ft.type !== 2 || ft.props.brunnel === 'tunnel') continue;
      var kind = cl === 'motorway' ? 0 : ART[cl] || (cl === 'minor' ? 3 : cl === 'service' ? 4 : -1); if (kind < 0) continue;
      if (kind >= 3 && ft.props.surface === 'unpaved') continue;   // desert tracks are not streets: no lights, no built-up glow
      if (cl === 'motorway' && +ft.props.ramp) kind = 2;
      for (var r = 0; r < ft.rings.length; r++) {
        var pcs = env.clipLine(ft.rings[r], h);
        for (var pc = 0; pc < pcs.length; pc++) {
          var Q = pcs[pc]; lines.push({ p: Q, kind: kind, oneway: +ft.props.oneway === 1, bridge: ft.props.brunnel === 'bridge' });
          for (var i = 0; i + 3 < Q.length; i += 2) {
            var mx = (Q[i] + Q[i + 2]) / 2, mz = (Q[i + 1] + Q[i + 3]) / 2, ln = Math.hypot(Q[i + 2] - Q[i], Q[i + 3] - Q[i + 1]), c = cell(mx, mz, GN); if (c < 0) continue;
            if (kind >= 3) minorL[c] += ln; else artL[c] += ln * (kind === 0 ? 0.6 : 1);
          }
        }
      }
    }
    var den = new Uint8Array(GN * GN * 4), urb = new Float32Array(GN * GN), urbR = new Float32Array(GN * GN);   // urbR: the same without the Guide's box darkening (the road glow runs on across the box from mid distance)
    for (var gj = 0; gj < GN; gj++) for (var gi = 0; gi < GN; gi++) {
      var sum = 0, wsum = 0;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var a = gi + dx, b2 = gj + dy; if (a < 0 || b2 < 0 || a >= GN || b2 >= GN) continue; var w = (dx || dy) ? 0.5 : 1; sum += (minorL[b2 * GN + a] + artL[b2 * GN + a] * 0.35) * w; wsum += w; }
      var u = clamp((sum / wsum / 900 - 0.18) / 0.82, 0, 1), dk = 0, cm = 0, ind = 0, k0 = 0;
      for (var sj = 0; sj < 4; sj++) for (var si = 0; si < 4; si++) { var dc = (gj * 4 + sj) * DN + gi * 4 + si; k0++; if (dark[dc]) dk++; if (use[dc] === 1) cm++; else if (use[dc] === 2) ind++; }
      dk /= k0; cm /= k0; ind /= k0;
      var cx = -h + (gi + 0.5) * gst, cz = -h + (gj + 0.5) * gst; urbR[gj * GN + gi] = Math.max(u, Math.min(cm * 0.8, u * 3), Math.min(ind * 0.5, u * 3)) * (1 - dk);
      if (GBX && cx > GBX[0] && cx < GBX[2] && cz > GBX[1] && cz < GBX[3]) dk = Math.max(dk, 0.6);
      var ur = u; u = Math.max(u, Math.min(cm * 0.8, ur * 3), Math.min(ind * 0.5, ur * 3)) * (1 - dk); urb[gj * GN + gi] = u;   // land use counts only where there are streets in it
      var o = (gj * GN + gi) * 4;
      den[o] = Math.round(u * 255); den[o + 1] = Math.round(clamp(artL[gj * GN + gi] / 600 * 0.6 + Math.min(cm * 0.7, ur * 2), 0, 1) * (1 - dk) * 255); den[o + 2] = Math.round(dk * 255); den[o + 3] = Math.round(clamp(ind, 0, 1) * 255);
    }
    function urban(x, z) { var c = cell(x, z, GN); return c < 0 ? 0 : urb[c]; }
    function urbanR(x, z) { var c = cell(x, z, GN); return c < 0 ? 0 : urbR[c]; }

    // the point cloud, exactly the Guide's attributes: position, colour, size (m), aT (type, a, b, c), aM (four more)
    var PP = [], PC = [], PS = [], PT = [], PM = [];
    function pt(x, z, y, col, size, ty, a, b, c, m0, m1, m2, m3) { PP.push(x, y, z); PC.push(col[0], col[1], col[2]); PS.push(size); PT.push(ty || 0, a || 0, b || 0, c || 0); PM.push(m0 || 0, m1 || 0, m2 || 0, m3 || 0); }
    function along(p, sp, off, colFn, size, keep, jit, lift, bothSides) {
      var acc = R() * sp;
      for (var i = 0; i + 3 < p.length; i += 2) {
        var ax = p[i], az = p[i + 1], dx = p[i + 2] - ax, dz = p[i + 3] - az, l = Math.hypot(dx, dz); if (l < 1) continue;
        var nx = -dz / l, nz = dx / l;
        for (var t = acc; t < l; t += sp) {
          var x = ax + dx * t / l, z = az + dz * t / l; if (keep && !keep(x, z)) continue;
          for (var sd = -1; sd <= 1; sd += 2) { if (!bothSides && sd > 0) break; var px = x + nx * off * sd + (R() - 0.5) * (jit || 0), pz = z + nz * off * sd + (R() - 0.5) * (jit || 0);
            if (darkAt(px, pz)) continue; pt(px, pz, ground(px, pz) + lift, colFn(), size); }
        }
        acc = (acc - l) % sp; if (acc < 0) acc += sp;
      }
    }
    var artCol = function () { var r = R(); return r < 0.62 ? SOD : r < 0.9 ? cmul(LED, 0.9) : WARMW; };
    var mastCol = function () { return R() < 0.7 ? SOD : LED; };
    var houseCol = function () { var r = R(); return r < 0.4 ? cmul(WARMW, 0.9) : r < 0.7 ? cmul(SOD, 0.9) : r < 0.9 ? [1, 0.85, 0.62] : cmul(COOL, 0.75); };
    // road glow ribbons (the Guide's: freeway 30 m, arterial 16 m, collector 9 m half width; .8 / .4 / .13 intensity)
    var RP = [], RN = [], RS = [], RC = [], RI = [];
    /* inside the Guide's box the glow is carried across only from mid distance (farview.js) and lies on top of the Guide's own road
       lights: there it is held to a plain street's level, and the boulevard, which the Guide lights itself as its gold spine, gets none */
    var BLV = [];
    if (GBX) (L.transportation_name || []).forEach(function (ft) { var nm = (ft.props && (ft.props.name || ft.props['name:latin'] || ft.props.name_en)) || '';
      if (ft.type === 2 && /las vegas b(ou)?l(e)?v(ar)?d/i.test(nm)) ft.rings.forEach(function (r0) { env.clipLine(r0, h).forEach(function (q) { BLV.push(q); }); }); });
    function inBox(x, z) { return GBX && x > GBX[0] && x < GBX[2] && z > GBX[1] && z < GBX[3]; }
    function nearBlvd(x, z) { for (var b = 0; b < BLV.length; b++) { var q = BLV[b]; for (var i = 0; i + 3 < q.length; i += 2) { var ax = q[i], az = q[i + 1], dx = q[i + 2] - ax, dz = q[i + 3] - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), ex = ax + dx * t - x, ez = az + dz * t - z; if (ex * ex + ez * ez < 45 * 45) return true; } } return false; }
    function ribbon(p, hw, ik, col) {
      var u = 0;
      for (var i = 0; i + 3 < p.length; i += 2) {
        var ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < 1) continue;
        var ka = ik * Math.max(0.25, Math.min(1, urbanR(ax, az) * 1.4 + 0.2)), kb = ik * Math.max(0.25, Math.min(1, urbanR(bx, bz) * 1.4 + 0.2));
        if (darkAt((ax + bx) / 2, (az + bz) / 2)) { ka *= 0.35; kb *= 0.35; }
        var mx = (ax + bx) / 2, mz = (az + bz) / 2;
        if (inBox(mx, mz)) { if (nearBlvd(mx, mz)) { u += l; continue; } ka = Math.min(ka, 0.3); kb = Math.min(kb, 0.3); }
        var nx = -dz / l, nz = dx / l, ya = ground(ax, az) + 0.6, yb = ground(bx, bz) + 0.6, o = RP.length / 3;
        var V = [[ax, ya, az, -1, ka, u], [ax, ya, az, 1, ka, u], [bx, yb, bz, -1, kb, u + l], [bx, yb, bz, 1, kb, u + l]];
        for (var v = 0; v < 4; v++) { var q = V[v]; RP.push(q[0], q[1], q[2]); RN.push(nx, nz); RS.push(q[3], hw, q[4], q[5]); RC.push(col[0], col[1], col[2]); }
        // a +Y facing quad: left0, right0, left1, right1
        RI.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
        u += l;
      }
    }
    for (var li = 0; li < lines.length; li++) {
      var Ln = lines[li], p = Ln.p, kd = Ln.kind; span = spanOf(Ln);
      if (kd === 0) {   // freeway: high masts, glow, moving cars (headlight or tail light is chosen in the shader from the view)
        along(p, 70, Ln.oneway ? 6 : 24, mastCol, 4.6, function (x, z) { return urban(x, z) > 0.06 || R() < 0.08; }, 0, 12, !Ln.oneway);
        ribbon(p, Ln.oneway ? 18 : 30, 0.8, [1, 0.6, 0.3]);
        for (var i3 = 0; i3 + 3 < p.length; i3 += 2) {
          var ax = p[i3], az = p[i3 + 1], dx = p[i3 + 2] - ax, dz = p[i3 + 3] - az, l = Math.hypot(dx, dz); if (l < 10) continue; dx /= l; dz /= l;
          var ua = Math.max(urban(ax, az), urban(ax + dx * l, az + dz * l)), n = Math.round(l / 55 * (ua > 0.05 ? 0.6 + ua : 0.04) * (P.cars || 1));
          for (var c3 = 0; c3 < n; c3++) {
            var dir = Ln.oneway ? 1 : (R() < 0.5 ? 1 : -1), lane = (Ln.oneway ? (R() - 0.5) * 2 : 1 + Math.floor(R() * 3)) * 3.6, sx = dir > 0 ? ax : ax + dx * l, sz = dir > 0 ? az : az + dz * l;
            var ox = -dz * lane * (dir > 0 ? 1 : -1), oz = dx * lane * (dir > 0 ? 1 : -1);
            pt(sx + ox, sz + oz, ground(sx, sz) + 1.2, WHT, 2.6, 3, R(), 0, 0, dx * dir, dz * dir, 22 + R() * 10, l);
          }
        }
      } else if (kd === 1) { along(p, 48, 16, artCol, 3.4, function (x, z) { return R() < 0.35 + 0.65 * urban(x, z); }, 2, 9, true); ribbon(p, 16, 0.4, [1, 0.58, 0.28]); }
      else if (kd === 2) { along(p, 60, 9, artCol, 3.4, function (x, z) { return R() < 0.35 + 0.65 * urban(x, z); }, 2, 9, R() < 0.5); ribbon(p, 9, 0.13, [1, 0.58, 0.28]); }
      else if (kd === 3) { along(p, 150, 14, houseCol, 3, function (x, z) { return R() < urban(x, z) * 0.55; }, 14, 7, true); }
    }
    span = null;
    /* the Strip from far off: inside the Guide's box (where these lights show only from far away) Las Vegas Boulevard, named in the
       map data, is drawn as a dense bright line of warm white, the valley's spine */
    if (GBX) (L.transportation_name || []).forEach(function (ft) { var nm = (ft.props && (ft.props.name || ft.props['name:latin'] || ft.props.name_en)) || '';
      if (ft.type !== 2 || !/las vegas b(ou)?l(e)?v(ar)?d/i.test(nm)) return;
      ft.rings.forEach(function (r0) { env.clipLine(r0, h).forEach(function (q) { var acc = 0;
        for (var i = 0; i + 3 < q.length; i += 2) { var ax = q[i], az = q[i + 1], dx = q[i + 2] - ax, dz = q[i + 3] - az, l = Math.hypot(dx, dz); if (l < 1) continue;
          for (var t = acc; t < l; t += 22) { var x = ax + dx * t / l, z = az + dz * t / l; if (!(x > GBX[0] && x < GBX[2] && z > GBX[1] && z < GBX[3])) continue;
            var rr = R(); pt(x, z, ground(x, z) + 14, rr < 0.6 ? cmul([1, 0.68, 0.34], 1.5) : rr < 0.9 ? cmul(WARMW, 1.4) : cmul([1, 0.55, 0.7], 1.2), 5.5); }   // a warm gold spine, not a white stroke
          acc = (acc - l) % 22; if (acc < 0) acc += 22; } }); }); });
    // lot poles and signs over commercial land, sparse cold points over industrial land (the Guide's commercial corners)
    for (var cj = 0; cj < DN; cj += 2) for (var ci = 0; ci < DN; ci += 2) {
      var cc = cj * DN + ci, ux = use[cc]; if (!ux || dark[cc]) continue;
      var bx00 = -h + (ci + 1) * dst, bz00 = -h + (cj + 1) * dst; if (urban(bx00, bz00) < 0.2) continue;   // a land-use polygon with no streets in it is not lit (empty parcels)
      var bx0 = -h + ci * dst, bz0 = -h + cj * dst, area = 4 * dst * dst;
      if (ux === 1) {
        var nl = area / 2600 * (0.4 + R() * 0.6) * 0.8;
        while (nl > 0) { if (R() < nl) { var x4 = bx0 + R() * dst * 2, z4 = bz0 + R() * dst * 2; if (!darkAt(x4, z4)) pt(x4, z4, ground(x4, z4) + 10, R() < 0.6 ? LED : WARMW, 3.2); } nl -= 1; }
        if (R() < 0.22) { var x5 = bx0 + R() * dst * 2, z5 = bz0 + R() * dst * 2, rr = R(), sc = rr < 0.25 ? RED : rr < 0.4 ? [1, 0.25, 0.6] : rr < 0.55 ? BLU : rr < 0.65 ? GRN : rr < 0.85 ? AMB : WHT; if (!darkAt(x5, z5)) pt(x5, z5, ground(x5, z5) + 7, cmul(sc, 1.2), 4.5); }
      } else if (R() < area / 14000) { var x6 = bx0 + R() * dst * 2, z6 = bz0 + R() * dst * 2; if (!darkAt(x6, z6)) pt(x6, z6, ground(x6, z6) + 9, cmul(COOL, 0.8), 3); }
    }
    function f32(a) { return new Float32Array(a); }
    /* the built area at about 76 m (128 x 128 over the tile): streets with houses on them (minor streets within 40 m) and
       built land use that has streets in it, closed over about 230 m and eroded 76 m: a filled town shape whose edges follow
       the streets. Parks and water are cut out. Read by the terrain beyond the near level (no square 250 m corners). */
    var BT = new Float32Array(DN * DN), bst = s / DN;
    for (var li2 = 0; li2 < lines.length; li2++) { var L2 = lines[li2]; if (L2.kind < 1 || L2.kind > 3) continue; var rr = L2.kind === 3 ? 40 : 25, p2 = L2.p;
      for (var k2 = 0; k2 + 3 < p2.length; k2 += 2) { var ax2 = p2[k2], az2 = p2[k2 + 1], bx2 = p2[k2 + 2], bz2 = p2[k2 + 3], len = Math.hypot(bx2 - ax2, bz2 - az2), st2 = Math.max(1, Math.ceil(len / (bst * 0.5)));
        for (var q4 = 0; q4 <= st2; q4++) { var xx = ax2 + (bx2 - ax2) * q4 / st2, zz = az2 + (bz2 - az2) * q4 / st2, ci2 = Math.floor((xx + h) / bst), cj2 = Math.floor((zz + h) / bst), rc = Math.ceil(rr / bst);
          for (var dj2 = -rc; dj2 <= rc; dj2++) for (var di2 = -rc; di2 <= rc; di2++) { var ii3 = ci2 + di2, jj3 = cj2 + dj2; if (ii3 < 0 || jj3 < 0 || ii3 >= DN || jj3 >= DN) continue; if (Math.hypot(di2, dj2) * bst <= rr + bst * 0.5) BT[jj3 * DN + ii3] = L2.kind === 3 ? 1 : Math.max(BT[jj3 * DN + ii3], 0.5); } } } }
    for (var q5 = 0; q5 < DN * DN; q5++) { if (BT[q5] < 1) BT[q5] = 0; }   // arterials alone do not make a town
    /* built land use (homes, shops, works, schools) where there are streets near it: the big blocks served only by driveways and
       service roads (apartment courts, malls, depots, campuses) are town, not open desert */
    /* (not 'residential': at zoom 12 that is one coarse generalised polygon per tile whose stepped outline drew the city's edge as a
       staircase of square blocks; homes are found by their streets instead) */
    var luB = new Uint8Array(DN * DN); raster(L.landuse || [], function (p) { var c = p['class']; return c === 'commercial' || c === 'retail' || c === 'industrial' || c === 'school' || c === 'hospital' || c === 'university' || c === 'college' || c === 'railway'; }, s, DN, luB, 1);
    for (q5 = 0; q5 < DN * DN; q5++) if (luB[q5] && urban(-h + ((q5 % DN) + 0.5) * bst, -h + (((q5 / DN) | 0) + 0.5) * bst) > 0.08) BT[q5] = 1;
    for (var li3 = 0; li3 < lines.length; li3++) { var L3 = lines[li3]; if (L3.kind !== 4) continue; var p3 = L3.p;   // service roads: parking aisles and driveways
      for (var k3 = 0; k3 + 3 < p3.length; k3 += 2) { var ln3 = Math.hypot(p3[k3 + 2] - p3[k3], p3[k3 + 3] - p3[k3 + 1]), n3 = Math.max(1, Math.ceil(ln3 / (bst * 0.5)));
        for (var q7 = 0; q7 <= n3; q7++) { var x7 = p3[k3] + (p3[k3 + 2] - p3[k3]) * q7 / n3, z7 = p3[k3 + 1] + (p3[k3 + 3] - p3[k3 + 1]) * q7 / n3; if (urban(x7, z7) < 0.08) continue;
          var c7i = Math.floor((x7 + h) / bst), c7j = Math.floor((z7 + h) / bst);
          for (var d7j = -1; d7j <= 1; d7j++) for (var d7i = -1; d7i <= 1; d7i++) { var i7 = c7i + d7i, j7 = c7j + d7j; if (i7 >= 0 && j7 >= 0 && i7 < DN && j7 < DN) BT[j7 * DN + i7] = 1; } } } }
    var aero = new Uint8Array(DN * DN); raster(L.aeroway || [], function (p) { var c = p['class']; return c === 'apron' || c === 'runway' || c === 'taxiway'; }, s, DN, aero, 1);   // paved parts only: the rest of an airfield is open ground
    for (q5 = 0; q5 < DN * DN; q5++) if (aero[q5]) BT[q5] = 1;   // airfields: graded ground, the town tone
    var braw = new Uint8Array(DN * DN); for (q5 = 0; q5 < DN * DN; q5++) braw[q5] = (BT[q5] ? 1 : 0) | (dark[q5] && !aero[q5] ? 2 : 0);   // before the closing reaches outward: farview.js works the next two lines out again across the tile edges
    BT = closeArea(BT, DN, 3, 1); BT = blur(BT, DN, 1, 2);   // soft town edges at distance
    var built = new Uint8Array(DN * DN); for (q5 = 0; q5 < DN * DN; q5++) built[q5] = dark[q5] && !aero[q5] ? 0 : Math.round(BT[q5] * 255);
    var out = { den: den, built: built, braw: braw, n: PP.length / 3 }, tr = [den.buffer, built.buffer, braw.buffer];
    if (PP.length) { out.pos = f32(PP); out.col = f32(PC); out.size = f32(PS); out.aT = f32(PT); out.aM = f32(PM); tr.push(out.pos.buffer, out.col.buffer, out.size.buffer, out.aT.buffer, out.aM.buffer); }
    if (RI.length) { out.rpos = f32(RP); out.rn = f32(RN); out.rs = f32(RS); out.rc = f32(RC); out.ri = new Uint32Array(RI); tr.push(out.rpos.buffer, out.rn.buffer, out.rs.buffer, out.rc.buffer, out.ri.buffer); }
    return { data: out, transfer: tr };
  }, { layers: ['transportation', 'transportation_name', 'landuse', 'landcover', 'park', 'aeroway', 'water'] });
})();
/* the regional sun shadow: raw elevation of a zoom-9 tile (about 250 m), for the sweep on the main thread (farview.js) */
(function () {
  'use strict';
  VDMW.define('fv-shadow', function (tile) { var E = new Float32Array(tile.elev); return { data: { elev: E, n: tile.dem.n }, transfer: [E.buffer] }; });
})();
