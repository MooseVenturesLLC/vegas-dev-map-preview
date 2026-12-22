/* Throwaway debug builders that prove the tile plumbing (app/dev/tiles.html). Not for the real map. */
/* global VDMW */
(function () {
  'use strict';
  function pack(P, N, C, I) {
    var p = new Float32Array(P), n = new Float32Array(N), c = C ? new Float32Array(C) : null, idx = new Uint32Array(I), d = { position: p, normal: n, index: idx }, tr = [p.buffer, n.buffer, idx.buffer];
    if (c) { d.color = c; tr.push(c.buffer); }
    return { data: d, transfer: tr };
  }

  /* the parts [t0, t1] of the segment a-b that lie outside the rectangle G = [x0, z0, x1, z1] (tile.guide), Liang-Barsky */
  function outside(ax, az, bx, bz, G) {
    if (!G) return [[0, 1]];
    var dx = bx - ax, dz = bz - az, t0 = 0, t1 = 1, p = [-dx, dx, -dz, dz], q = [ax - G[0], G[2] - ax, az - G[1], G[3] - az];
    for (var i = 0; i < 4; i++) { if (p[i] === 0) { if (q[i] < 0) return [[0, 1]]; continue; } var r = q[i] / p[i]; if (p[i] < 0) { if (r > t0) t0 = r; } else if (r < t1) t1 = r; }
    if (t0 >= t1) return [[0, 1]];
    var out = []; if (t0 > 1e-6) out.push([0, t0]); if (t1 < 1 - 1e-6) out.push([t1, 1]); return out;
  }
  function inGuide(x, z, G) { return !!G && x > G[0] && x < G[2] && z > G[1] && z < G[3]; }

  /* buildings: plain extruded footprints, clipped to the tile, standing on the ground */
  VDMW.define('dbg-buildings', function (tile, env) {
    var P = [], N = [], I = [], e = tile.size / 2, E = e - 0.01, feats = (tile.layers.building || []);
    function onEdge(ax, az, bx, bz) { return (Math.abs(ax) > E && Math.abs(bx) > E && ax * bx > 0) || (Math.abs(az) > E && Math.abs(bz) > E && az * bz > 0); }
    for (var f = 0; f < feats.length; f++) {
      var ft = feats[f]; if (ft.type !== 3 || ft.props.hide_3d) continue;
      var h = +ft.props.render_height || 6, h0 = +ft.props.render_min_height || 0, polys = env.classify(ft.rings);
      for (var p = 0; p < polys.length; p++) {
        var rings = [], outer = env.clipRing(polys[p][0], e); if (!outer) continue; rings.push(outer);
        for (var hh = 1; hh < polys[p].length; hh++) { var hr = env.clipRing(polys[p][hh], e); if (hr) rings.push(hr); }
        var c = env.centroid(outer); if (env.inMask(c[0], c[1])) continue;
        var g = 1e9; for (var q = 0; q < outer.length; q += 2) g = Math.min(g, env.ground(outer[q], outer[q + 1]));
        var y0 = h0 > 0 ? g + h0 : g - 2, y1 = g + h, ccw = env.signedArea(outer) > 0;
        for (var r = 0; r < rings.length; r++) {
          var R = rings[r], n = R.length;
          for (var i = 0; i < n; i += 2) {
            var j = (i + 2) % n, ax = R[i], az = R[i + 1], bx = R[j], bz = R[j + 1], dx = bx - ax, dz = bz - az, L = Math.sqrt(dx * dx + dz * dz);
            if (L < 1e-3 || onEdge(ax, az, bx, bz)) continue;
            var nx = ccw ? dz / L : -dz / L, nz = ccw ? -dx / L : dx / L, b = P.length / 3;
            P.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y1, az);
            for (var k = 0; k < 4; k++) N.push(nx, 0, nz);
            if (ccw) I.push(b, b + 2, b + 1, b, b + 3, b + 2); else I.push(b, b + 1, b + 2, b, b + 2, b + 3);
          }
        }
        var flat = [], holes = []; for (var r2 = 0; r2 < rings.length; r2++) { if (r2) holes.push(flat.length / 2); for (var t = 0; t < rings[r2].length; t++) flat.push(rings[r2][t]); }
        var tri = env.earcut(flat, holes, 2), b0 = P.length / 3;
        for (var v = 0; v < flat.length; v += 2) { P.push(flat[v], y1, flat[v + 1]); N.push(0, 1, 0); }
        for (var s = 0; s < tri.length; s += 3) {
          var A = tri[s], B = tri[s + 1], C = tri[s + 2];
          var cy = (flat[2 * B + 1] - flat[2 * A + 1]) * (flat[2 * C] - flat[2 * A]) - (flat[2 * B] - flat[2 * A]) * (flat[2 * C + 1] - flat[2 * A + 1]);
          if (cy > 0) I.push(b0 + A, b0 + B, b0 + C); else I.push(b0 + A, b0 + C, b0 + B);
        }
      }
    }
    return P.length ? pack(P, N, null, I) : null;
  }, { layers: ['building'] });

  /* buildings in the Guide's look (app/base/LOOK.md): the attributes js/strip.js gives its ordinary buildings, so the Guide's
     own material (VX.ctxBuildingMat) draws them: aInfo = (place -1, kind, base y, top y), aMisc = (u, seed, roof). u runs along
     the walls in metres (window bays) and is the roof's long-axis angle on roofs; roof is 0 on walls, 2 on a plain roof. */
  function h01(x, z) { var h = (Math.imul(Math.round(x * 10) | 0, 374761393) + Math.imul(Math.round(z * 10) | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  VDMW.define('dbg-buildings-guide', function (tile, env) {
    var P = [], N = [], IN = [], MS = [], I = [], e = tile.size / 2, E = e - 0.01, feats = (tile.layers.building || []), G = tile.guide;
    function onEdge(ax, az, bx, bz) { return (Math.abs(ax) > E && Math.abs(bx) > E && ax * bx > 0) || (Math.abs(az) > E && Math.abs(bz) > E && az * bz > 0); }
    for (var f = 0; f < feats.length; f++) {
      var ft = feats[f]; if (ft.type !== 3 || ft.props.hide_3d) continue;
      var h = +ft.props.render_height || 6, h0 = +ft.props.render_min_height || 0, polys = env.classify(ft.rings);
      for (var p = 0; p < polys.length; p++) {
        var rings = [], outer = env.clipRing(polys[p][0], e); if (!outer) continue; rings.push(outer);
        for (var hh = 1; hh < polys[p].length; hh++) { var hr = env.clipRing(polys[p][hh], e); if (hr) rings.push(hr); }
        var c = env.centroid(outer); if (env.inMask(c[0], c[1]) || inGuide(c[0], c[1], G)) continue;
        var g = 1e9; for (var q = 0; q < outer.length; q += 2) g = Math.min(g, env.ground(outer[q], outer[q + 1]));
        var base = g + h0, top = g + h, y0 = h0 > 0 ? base : g - 2, ccw = env.signedArea(outer) > 0, A = env.area(outer), H = top - base;
        var ll = env.toLngLat(c[0], c[1]), seed = h01(ll[0] * 1e4, ll[1] * 1e4), hs = h01(ll[1] * 1e4 + 7, ll[0] * 1e4);
        // the Guide's own rule for a plain building's kind (js/strip.js buildings(): 1 home/hotel, 2 office, 3 shops, 5 warehouse, 6 shed)
        var kc = H >= 30 ? (hs < 0.55 ? 2 : 1) : (A > 2500 && H < 14) ? 5 : (H < 7 && A < 450) ? 6 : (H >= 8 && A < 4000) ? (hs < 0.62 ? 1 : 2) : 3;
        var rax = 0, bl = 0; for (var ri = 0; ri < outer.length; ri += 2) { var rj = (ri + 2) % outer.length, ex = outer[rj] - outer[ri], ez = outer[rj + 1] - outer[ri + 1], el = ex * ex + ez * ez; if (el > bl) { bl = el; rax = Math.atan2(-ez, ex); } }
        for (var r = 0; r < rings.length; r++) {
          var R = rings[r], n = R.length, u = 0;
          for (var i = 0; i < n; i += 2) {
            var j = (i + 2) % n, ax = R[i], az = R[i + 1], bx = R[j], bz = R[j + 1], dx = bx - ax, dz = bz - az, L = Math.sqrt(dx * dx + dz * dz);
            if (L < 1e-3) continue; if (onEdge(ax, az, bx, bz)) { u += L; continue; }
            var nx = ccw ? dz / L : -dz / L, nz = ccw ? -dx / L : dx / L, b = P.length / 3;
            P.push(ax, y0, az, bx, y0, bz, bx, top, bz, ax, top, az);
            for (var k = 0; k < 4; k++) { N.push(nx, 0, nz); IN.push(-1, kc, base, top); }
            MS.push(u, seed, 0, u + L, seed, 0, u + L, seed, 0, u, seed, 0); u += L;
            if (ccw) I.push(b, b + 2, b + 1, b, b + 3, b + 2); else I.push(b, b + 1, b + 2, b, b + 2, b + 3);
          }
        }
        var flat = [], holes = []; for (var r2 = 0; r2 < rings.length; r2++) { if (r2) holes.push(flat.length / 2); for (var t = 0; t < rings[r2].length; t++) flat.push(rings[r2][t]); }
        var tri = env.earcut(flat, holes, 2), b0 = P.length / 3;
        for (var v = 0; v < flat.length; v += 2) { P.push(flat[v], top, flat[v + 1]); N.push(0, 1, 0); IN.push(-1, kc, base, top); MS.push(rax, seed, 2); }
        for (var s = 0; s < tri.length; s += 3) {
          var A2 = tri[s], B = tri[s + 1], C = tri[s + 2];
          var cy = (flat[2 * B + 1] - flat[2 * A2 + 1]) * (flat[2 * C] - flat[2 * A2]) - (flat[2 * B] - flat[2 * A2]) * (flat[2 * C + 1] - flat[2 * A2 + 1]);
          if (cy > 0) I.push(b0 + A2, b0 + B, b0 + C); else I.push(b0 + A2, b0 + C, b0 + B);
        }
      }
    }
    if (!P.length) return null;
    var d = { position: new Float32Array(P), normal: new Float32Array(N), aInfo: new Float32Array(IN), aMisc: new Float32Array(MS), index: new Uint32Array(I) };
    return { data: d, transfer: [d.position.buffer, d.normal.buffer, d.aInfo.buffer, d.aMisc.buffer, d.index.buffer] };
  }, { layers: ['building'] });

  /* roads: flat ribbons a little above the ground, split so they follow it */
  var WIDTH = { motorway: 22, trunk: 18, primary: 16, secondary: 13, tertiary: 11, minor: 8, service: 5 };
  var COL = { motorway: [0.9, 0.5, 0.2], trunk: [0.9, 0.6, 0.25], primary: [0.8, 0.75, 0.4], secondary: [0.6, 0.6, 0.6], tertiary: [0.5, 0.5, 0.55], minor: [0.4, 0.4, 0.45], service: [0.3, 0.3, 0.33] };
  VDMW.define('dbg-roads', function (tile, env, params) {
    var lift = (params && params.lift) || 1.2, wk = (params && params.width) || 1, only = params && params.col;
    var P = [], N = [], C = [], I = [], feats = tile.layers.transportation || [], e = tile.size / 2;
    for (var f = 0; f < feats.length; f++) {
      var ft = feats[f], w = WIDTH[ft.props['class']]; if (ft.type !== 2 || !w || ft.props.brunnel === 'tunnel') continue;
      var col = only || COL[ft.props['class']]; w *= wk;
      for (var r = 0; r < ft.rings.length; r++) {
        var pieces = env.clipLine(ft.rings[r], e);
        for (var pc = 0; pc < pieces.length; pc++) {
          var R = pieces[pc];
          for (var i = 0; i + 3 < R.length; i += 2) {
            var ax = R[i], az = R[i + 1], bx = R[i + 2], bz = R[i + 3], dx = bx - ax, dz = bz - az, L = Math.sqrt(dx * dx + dz * dz); if (L < 0.01) continue;
            var px = -dz / L * w / 2, pz = dx / L * w / 2, parts = outside(ax, az, bx, bz, tile.guide);
            for (var pp = 0; pp < parts.length; pp++) { var ta = parts[pp][0], tb = parts[pp][1], steps = Math.max(1, Math.ceil(L * (tb - ta) / 30));
            for (var s = 0; s < steps; s++) {
              var t0 = ta + (tb - ta) * s / steps, t1 = ta + (tb - ta) * (s + 1) / steps, x0 = ax + dx * t0, z0 = az + dz * t0, x1 = ax + dx * t1, z1 = az + dz * t1;
              var y0 = env.ground(x0, z0) + lift, y1 = env.ground(x1, z1) + lift, b = P.length / 3;
              P.push(x0 - px, y0, z0 - pz, x0 + px, y0, z0 + pz, x1 - px, y1, z1 - pz, x1 + px, y1, z1 + pz);
              for (var k = 0; k < 4; k++) { N.push(0, 1, 0); C.push(col[0], col[1], col[2]); }
              // (a,b,c) = (left0, right0, left1): its normal is +Y when the cross product says so
              var cy = (pz * 2) * (x1 - px - (x0 - px)) - (px * 2) * (z1 - pz - (z0 - pz));
              if (cy > 0) I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); else I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
            } }
          }
        }
      }
    }
    return P.length ? pack(P, N, C, I) : null;
  }, { layers: ['transportation'] });

  /* terrain: a grid from tile.dem, with skirts so neighbouring levels do not show cracks */
  VDMW.define('dbg-terrain', function (tile, env, params) {
    var d = tile.dem, n = d.n, H = d.heights, s = tile.size, st = s / (n - 1), drop = params.drop || 0, P = [], N = [], C = [], I = [];
    function hAt(i, j) { i = Math.max(0, Math.min(n - 1, i)); j = Math.max(0, Math.min(n - 1, j)); return H[j * n + i]; }
    for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
      var h = H[j * n + i], gx = (hAt(i + 1, j) - hAt(i - 1, j)) / (2 * st), gz = (hAt(i, j + 1) - hAt(i, j - 1)) / (2 * st), l = Math.sqrt(gx * gx + gz * gz + 1);
      P.push(-s / 2 + i * st, h - drop, -s / 2 + j * st); N.push(-gx / l, 1 / l, -gz / l);
      var t = Math.max(0, Math.min(1, h / 900)); C.push(0.25 + 0.75 * t, 0.22 + 0.5 * t, 0.2 + 0.3 * t);
    }
    for (var j2 = 0; j2 < n - 1; j2++) for (var i2 = 0; i2 < n - 1; i2++) { var a = j2 * n + i2, b = a + 1, c = a + n, dd = c + 1; I.push(a, c, b, b, c, dd); }
    var border = [], k; for (k = 0; k < n - 1; k++) border.push(k); for (k = 0; k < n - 1; k++) border.push(k * n + n - 1);
    for (k = n - 1; k > 0; k--) border.push((n - 1) * n + k); for (k = n - 1; k > 0; k--) border.push(k * n);
    var sk = P.length / 3, depth = Math.max(30, s * 0.01);
    for (k = 0; k < border.length; k++) { var v = border[k]; P.push(P[3 * v], P[3 * v + 1] - depth, P[3 * v + 2]); N.push(N[3 * v], N[3 * v + 1], N[3 * v + 2]); C.push(C[3 * v], C[3 * v + 1], C[3 * v + 2]); }
    for (k = 0; k < border.length; k++) { var p0 = border[k], p1 = border[(k + 1) % border.length], q0 = sk + k, q1 = sk + (k + 1) % border.length; I.push(p0, p1, q1, p0, q1, q0, p0, q1, p1, p0, q0, q1); }
    return pack(P, N, C, I);
  });
})();
