/*
 * resorts-mid.js - the middle of the Strip, built with ResortKit (js/resortkit.js), same pattern as js/resorts-centre.js.
 *
 *   CityCenter      aria, vdara, waldorf-astoria, crystals, cosmopolitan
 *   east, south     planet-hollywood, elara, horseshoe, grand-prix-plaza
 *   east, north     cromwell, flamingo, linq, harrahs, casino-royale, caesars-forum
 *   west            forum-shops
 *
 * Every R.at() / footprint lookup is guarded so a change in the data never breaks a build; every builder ends with
 * R.autoAll() so no footprint is left undrawn. Pools: each small water polygon is drawn by exactly one builder, the one
 * whose place has the nearest footprint (see ownPools); pools on a roof are lifted onto it.
 */
(function () {
'use strict';
var K = window.ResortKit; if (!K) return;
var SR = window.StripResorts = window.StripResorts || { builders: {} };
SR.builders = SR.builders || {};
var C = K.C, PI = Math.PI, TAU = PI * 2;

/* =============================== local helpers (kit wishes) =============================== */

/* footprints of this place matching a filter, largest first */
function hull2(pts) {
  var P = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), lo = [], up = [];
  function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
  P.forEach(function (p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
  P.slice().reverse().forEach(function (p) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
/* chamfer a ring's corners (r metres) so a clipped deck has no hard rectangle outline */
function roundRing(ring, r) {
  var out = [], n = ring.length;
  for (var i = 0; i < n; i++) { var a = ring[(i - 1 + n) % n], p = ring[i], b = ring[(i + 1) % n];
    var la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), ka = Math.min(r, la * .4) / (la || 1), kb = Math.min(r, lb * .4) / (lb || 1);
    out.push([p[0] + (a[0] - p[0]) * ka, p[1] + (a[1] - p[1]) * ka]); out.push([p[0] + (b[0] - p[0]) * kb, p[1] + (b[1] - p[1]) * kb]); }
  return out;
}
function fpsWhere(R, fn) { return R.fps.filter(function (f) { return !R.used[f.i] && fn(f); }).sort(function (a, b) { return b.area - a.area; }); }
function inFp(f, x, y) { return K.inRing([x, y], f.o) && !f.h.some(function (h) { return K.inRing([x, y], h); }); }
/* a few clear-circles along a footprint (keeps rooftop plant off a tower standing on a podium) */
function clearFor(f, r) { var o = f.o.map(function (p) { return [p[0], p[1], r]; }); o.push([f.c[0], f.c[1], r]); return o; }
/* two footprints that overlap at the same roof height would z-fight: hide the smaller if it is inside, else lift it */
function dedupe(R) {
  var fs = R.fps.slice().sort(function (a, b) { return b.area - a.area; });
  for (var i = 0; i < fs.length; i++) for (var j = i + 1; j < fs.length; j++) {
    var a = fs[i], b = fs[j]; if (R.used[a.i] || R.used[b.i] || Math.abs(a.t - b.t) > .4 || a.b !== b.b) continue;
    var inside = b.o.filter(function (p) { return inFp(a, p[0], p[1]); }).length / b.o.length;
    if (inside > .9 && inFp(a, b.c[0], b.c[1])) { R.use(b); continue; }
    if (inside > .05) b.t += 1.4;
  }
}
/* Sutherland-Hodgman clip of a ring to the half-plane nx*x + ny*y >= c */
function clipHalf(ring, nx, ny, c) {
  if (!ring) return null; var out = [], n = ring.length;
  for (var i = 0; i < n; i++) { var a = ring[i], b = ring[(i + 1) % n], da = a[0] * nx + a[1] * ny - c, db = b[0] * nx + b[1] * ny - c;
    if (da >= 0) out.push(a); if ((da >= 0) !== (db >= 0)) { var t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
  out = K.clean(out); return out && K.area(out) > 4 ? K.orient(out, true) : null;
}
function clipBox(ring, x0, x1, y0, y1) { return clipHalf(clipHalf(clipHalf(clipHalf(ring, 1, 0, x0), -1, 0, -x1), 0, 1, y0), 0, -1, -y1); }
/* offset an open polyline (CCW-ring order) outward by d */
function offsetOpen(pts, d) {
  return pts.map(function (p, i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] + dy / l * d, p[1] - dx / l * d]; });
}
/* edges of a CCW ring whose outward normal faces dir; calls fn(a, b, len, nx, ny) */
function edgesFacing(ring, dir, min, fn) {
  var dl = Math.hypot(dir[0], dir[1]) || 1;
  for (var i = 0; i < ring.length; i++) { var a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < .5) continue;
    var nx = dy / l, ny = -dx / l; if ((nx * dir[0] + ny * dir[1]) / dl >= min) fn(a, b, l, nx, ny); }
}
/* a vertical panel along an edge, out metres proud of the wall, ends trimmed by inset */
function panel(R, a, b, y0, y1, L, out, inset) {
  var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); inset = inset || 0; if (l < 2 * inset + .5) return;
  var tx = dx / l, ty = dy / l, nx = ty, ny = -tx, o = out == null ? .3 : out;
  R.walls([[a[0] + tx * inset + nx * o, a[1] + ty * inset + ny * o], [b[0] - tx * inset + nx * o, b[1] - ty * inset + ny * o]], y0, y1, L, y0, 0, true);
}
/* projecting horizontal fins / balcony slabs every step metres: a lit top face and a thin lit edge */
function fins(R, ring, y0, y1, step, o) {
  o = o || {}; var out = o.out || .8, L = R.L.trim(o.k == null ? .3 : o.k, o.color), th = o.th || .3, outer = K.offset(ring, -out);
  for (var y = y0 + step; y < y1 - 1; y += step) { R.band(outer, ring, y, y, L); R.walls(outer, y - th, y, L, y - th); }
}
/* vertical blade fins along the long faces, every step metres, from y0 to y1 */
function blades(R, ring, y0, y1, step, o) {
  o = o || {}; var L = R.L.trim(o.k == null ? .14 : o.k, o.color), dep = o.depth || .9, wid = o.width || .35;
  for (var i = 0; i < ring.length; i++) { var a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < (o.minLen || 12)) continue;
    var tx = dx / l, ty = dy / l, nx = ty, ny = -tx, n = Math.floor(l / step), st = (l - (n - 1) * step) / 2;
    for (var k = 0; k < n; k++) { var px = a[0] + tx * (st + k * step) + nx * dep / 2, py = a[1] + ty * (st + k * step) + ny * dep / 2;
      R.box(px, py, y0, wid, dep, y1 - y0, Math.atan2(ty, tx), L, L); } }
}
/* neon bands: thin glowing rings proud of the facade at the given heights */
function neon(R, ring, hs, hex, k, o) {
  o = o || {}; var outer = K.offset(ring, -(o.out || .35)), L = R.L.light(hex, k == null ? 1.3 : k), th = o.th || .55;
  hs.forEach(function (y) { R.walls(outer, y - th, y, L, y - th); R.band(outer, ring, y, y, L); });
}
/* planar polygon from [x, y, h] points, normal pointing away from ctr; look chosen from the normal */
var LD = (function () { var x = -.45, y = .8, z = .35, l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; })();
function facet(R, pts, ctr, lookFor) {
  var M = R.M, P = pts.map(function (p) { return [p[0], p[2], -p[1]]; });
  var ux = P[1][0] - P[0][0], uy = P[1][1] - P[0][1], uz = P[1][2] - P[0][2], vx = P[2][0] - P[0][0], vy = P[2][1] - P[0][1], vz = P[2][2] - P[0][2];
  var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz); if (nl < 1e-6) return; nx /= nl; ny /= nl; nz /= nl;
  var fx = 0, fy = 0, fz = 0; P.forEach(function (p) { fx += p[0]; fy += p[1]; fz += p[2]; }); fx /= P.length; fy /= P.length; fz /= P.length;
  if ((fx - ctr[0]) * nx + (fy - ctr[2]) * ny + (fz + ctr[1]) * nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  var L = lookFor([nx, ny, nz]);
  var ids = pts.map(function (p) { return M.v(p[0], p[2], p[1], nx, ny, nz, p[0], p[1], L); });
  for (var k = 1; k < ids.length - 1; k++) M.tri(ids[0], ids[k], ids[k + 1], nx, ny, nz);
}
/* name panel quad facing the right of rot (copied from resorts-centre.js) */
function signFace(R, x, y, y0, w, h, rot, uv, k) {
  var c = Math.cos(rot), s = Math.sin(rot), nx = s, ny = -c, L = R.L.sign('#fff4e0', k || 1.6), M = R.M, hw = w / 2;
  var a = M.v(x - c * hw, y0, y - s * hw, nx, 0, -ny, uv.u0, uv.v0, L), b = M.v(x + c * hw, y0, y + s * hw, nx, 0, -ny, uv.u1, uv.v0, L),
    e = M.v(x + c * hw, y0 + h, y + s * hw, nx, 0, -ny, uv.u1, uv.v1, L), f = M.v(x - c * hw, y0 + h, y - s * hw, nx, 0, -ny, uv.u0, uv.v1, L);
  M.quad(a, b, e, f, nx, 0, -ny);
}

/* ---- site checks: keep signs off roads and out of other buildings ---- */
function segD(x, y, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0; return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); }
function siteClear(data, pts, r) {
  var rs = data.roads || [], bs = data.buildings || [];
  for (var k = 0; k < pts.length; k++) { var x = pts[k][0], y = pts[k][1];
    for (var i = 0; i < rs.length; i++) { var p = rs[i].p; if (!p) continue; for (var j = 0; j < p.length - 1; j++) if (segD(x, y, p[j], p[j + 1]) - (rs[i].w || 8) / 2 < r) return false; }
    for (i = 0; i < bs.length; i++) if (bs[i].p && K.inRing([x, y], bs[i].p)) return false;
    var sp = data.special || {}; for (var id in sp) if (sp[id] && Math.hypot(sp[id].x - x, sp[id].y - y) < 30) return false;
  }
  return true;
}
/* pylon at the first clear candidate [x, y]; rot = direction the broad face runs */
function pylonAt(R, cands, rot, o) {
  o = o || {}; var w = o.w || 10, c = Math.cos(rot), s = Math.sin(rot);
  for (var i = 0; i < cands.length; i++) { var x = cands[i][0], y = cands[i][1];
    if (siteClear(R.ctx.data, [[x, y], [x + c * w * .55, y + s * w * .55], [x - c * w * .55, y - s * w * .55]], 2.2)) { R.pylon(x, y, rot, o); return [x, y]; } }
  // none clear: step the candidates sideways off the broad face (toward or away from the road) before giving up;
  // with no pylon placed the scene puts up its own frontage marquee for this resort
  var steps = [6, -6, 12, -12, 18];
  for (var k = 0; k < steps.length; k++) for (i = 0; i < cands.length; i++) {
    var x2 = cands[i][0] - s * steps[k], y2 = cands[i][1] + c * steps[k];
    if (siteClear(R.ctx.data, [[x2, y2], [x2 + c * w * .55, y2 + s * w * .55], [x2 - c * w * .55, y2 - s * w * .55]], 2.2)) { R.pylon(x2, y2, rot, o); return [x2, y2]; } }
  return null;
}

/* ---- pools: each small water polygon belongs to the place with the nearest footprint (cached per data) ---- */
var POOLCACHE = { data: null, own: null };
function poolOwners(data) {
  if (POOLCACHE.data === data) return POOLCACHE.own;
  var own = [], bs = (data.buildings || []).filter(function (b) { return b.place && b.p && !b.hero; });
  var bb = bs.map(function (b) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; b.p.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); return [x0, y0, x1, y1]; });
  (data.water || []).forEach(function (w, wi) {
    var ring = K.clean(w.p); if (!ring) { own.push(null); return; } var A = K.area(ring);
    if (A > 4000 && !/pool/i.test(w.name || '')) { own.push(null); return; }
    var c = K.centroid(ring), best = null, bd = 60;
    bs.forEach(function (b, k) { var q = bb[k]; if (c[0] < q[0] - bd || c[0] > q[2] + bd || c[1] < q[1] - bd || c[1] > q[3] + bd) return;
      var d = K.inRing(c, b.p) ? -b.h * .001 : 1e9; if (d > 0) for (var j = 0; j < b.p.length; j++) d = Math.min(d, segD(c[0], c[1], b.p[j], b.p[(j + 1) % b.p.length]));
      if (d < bd) { bd = d; best = b.place; } });
    own.push(best ? { place: best, ring: K.orient(ring, true), c: c, A: A, name: w.name || '' } : null);
  });
  POOLCACHE.data = data; POOLCACHE.own = own; return own;
}
/* this place's pools: lifted onto the roof of the place footprint they sit in (skipped inside towers) */
function ownPools(R, o) {
  o = o || {}; var out = [];
  poolOwners(R.ctx.data).forEach(function (w) {
    if (!w || w.place !== R.place.id) return; if (o.only && !o.only(w.c)) return;
    var on = null; R.fps.forEach(function (f) { if (inFp(f, w.c[0], w.c[1]) && (!on || f.t > on.t)) on = f; });
    if (on && on.t > (o.maxRoof || 45)) return;
    out.push({ ring: w.ring, c: w.c, A: w.A, y: on ? on.t + .05 : .15, fp: on, r: Math.sqrt(w.A / PI) + 5 });
  });
  return out;
}
function poolClear(pools, pad) { return pools.map(function (p) { return [p.c[0], p.c[1], p.r + (pad || 0)]; }); }
function drawPools(R, pools, o) {
  o = o || {};
  pools.forEach(function (p) { R.pool(p.ring, p.y, o.pool); if ((o.loungers || (o.roofLoungers && p.fp)) && p.A > 70) R.loungers(p.ring, p.y); });
}
/* deck around a pool: its oriented box grown by m metres (clipped to a ring if given) */
function poolDeck(R, p, m, clipRing, hex) {
  var b = K.obb(p.ring), ring = K.rect(b.cx, b.cy, b.w + 2 * m, b.d + 2 * m, b.rot);
  if (clipRing && !ring.every(function (q) { return K.inRing(q, clipRing); })) { ring = K.rect(b.cx, b.cy, b.w + m, b.d + m, b.rot); if (!ring.every(function (q) { return K.inRing(q, clipRing); })) return null; }
  R.deck(ring, [], p.y - .04, .012, hex); return ring;
}

/* ---- crystalline roof: overlapping shards (pyramids and steep wedges) over a dark flat roof ---- */
function mixHexL(a, b, t) { return K.mixHex(a, b, Math.max(0, Math.min(1, t))); }
function shardRoof(R, ring, y0, yMax, o) {
  o = o || {}; var bb = K.obb(ring), inner = K.offset(ring, o.margin || 3.5), c = Math.cos(bb.rot), s = Math.sin(bb.rot), sp = o.spacing || 24, hex = o.color || R.hex;
  var lookFor = function (n, sky) {
    if (sky) return R.L.glassRoof('#ffe2bd', .16);
    // night: pale metal facets lit by the city glow and the Boulevard below (steep faces), dim where they face the sky
    var up = Math.max(0, n[1]), side = 1 - up, east = Math.max(0, n[0]);
    return R.L.trim(.01 + .05 * side * side + .05 * east * side + .02 * R.rand(), mixHexL(hex, '#ffd9b0', .35 * east), '#9ca3ae');
  };
  var ok = function (pts) { return pts.every(function (p) { return K.inRing(p, inner); }); };
  for (var u = -bb.w / 2 + sp * .5; u < bb.w / 2; u += sp) for (var v = -bb.d / 2 + sp * .5; v < bb.d / 2; v += sp) {
    var ju = u + (R.rand() - .5) * sp * .5, jv = v + (R.rand() - .5) * sp * .5, px = bb.cx + ju * c - jv * s, py = bb.cy + ju * s + jv * c;
    if (!K.inRing([px, py], inner)) continue;
    for (var tries = 0; tries < 5; tries++) {
      var r = sp * (.75 + .55 * R.rand()) * Math.pow(.75, tries), a0 = bb.rot + Math.floor(R.rand() * 6) * PI / 3 + (R.rand() - .5) * .3, wedge = R.rand() < .55, n = wedge ? 4 : 3 + Math.floor(R.rand() * 3), base = [];
      for (var k = 0; k < n; k++) { var a = a0 + k / n * TAU + (R.rand() - .5) * .5, rr = r * (.7 + .4 * R.rand()); base.push([px + Math.cos(a) * rr, py + Math.sin(a) * rr]); }
      if (!ok(base)) continue;
      var hTop = y0 + (yMax - y0) * (.4 + .6 * R.rand()), sky = R.rand() < (o.sky == null ? .16 : o.sky);
      if (!wedge) {
        var ax = px + (R.rand() - .5) * r * .8, ay = py + (R.rand() - .5) * r * .8, ctr = [px, py, y0 + .3];
        for (k = 0; k < n; k++) { var b0 = base[k], b1 = base[(k + 1) % n];
          facet(R, [[b0[0], b0[1], y0], [b1[0], b1[1], y0], [ax, ay, hTop]], ctr, (function (sk) { return function (nn) { return lookFor(nn, sk); }; })(sky && k === 0)); }
      } else {
        var h2 = hTop, h3 = y0 + (hTop - y0) * (.55 + .45 * R.rand()), B = base, ct = [px, py, y0 + .3];
        var T2 = [B[2][0], B[2][1], h2], T3 = [B[3][0], B[3][1], h3], B0 = [B[0][0], B[0][1], y0], B1 = [B[1][0], B[1][1], y0], B2 = [B[2][0], B[2][1], y0], B3 = [B[3][0], B[3][1], y0];
        facet(R, [B0, B1, T2], ct, function (nn) { return lookFor(nn, sky); });
        facet(R, [B0, T2, T3], ct, function (nn) { return lookFor(nn, false); });
        facet(R, [B1, B2, T2], ct, function (nn) { return lookFor(nn, false); });
        facet(R, [B3, B0, T3], ct, function (nn) { return lookFor(nn, false); });
        facet(R, [B2, B3, T3, T2], ct, function (nn) { return lookFor(nn, false); });
      }
      break;
    }
  }
}
/* fan of neon feathers on a wall: vanes radiating from a base point, in the wall plane */
function plume(R, a, b, h0, len, o) {
  o = o || {}; var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), tx = dx / l, ty = dy / l, nx = ty, ny = -tx, out = o.out || .6, M = R.M;
  var mx = (a[0] + b[0]) / 2 + nx * out, my = (a[1] + b[1]) / 2 + ny * out, cols = o.colors || ['#ff4fa6', '#ff8fc8', '#ff9a4a'];
  var P = function (sv, hv) { return [mx + tx * sv, my + ty * sv, hv]; };
  var quad = function (s0, h0_, s1, h1, w, L) { var ex = s1 - s0, eh = h1 - h0_, el = Math.hypot(ex, eh) || 1, px = -eh / el * w / 2, ph = ex / el * w / 2;
    var q = [P(s0 + px, h0_ + ph), P(s1 + px, h1 + ph), P(s1 - px, h1 - ph), P(s0 - px, h0_ - ph)].map(function (p, k) { return M.v(p[0], p[2], p[1], nx, 0, -ny, k === 1 || k === 2 ? 1 : 0, k > 1 ? 1 : 0, L); });
    M.quad(q[0], q[1], q[2], q[3], nx, 0, -ny); };
  var n = o.vanes || 11;
  for (var i = 0; i < n; i++) { var ang = PI * (.1 + .8 * i / (n - 1)), L = R.L.light(cols[i % cols.length], o.k || 1.5), ca = Math.cos(ang), sa = Math.sin(ang);
    quad(ca * 2, h0 + sa * 2, ca * len, h0 + sa * len, .55, L);
    // feather barbs near the tip
    for (var j = 1; j <= 3; j++) { var t = .55 + j * .13, bs = ca * len * t, bh = h0 + sa * len * t, side = .09 * len;
      quad(bs, bh, bs + Math.cos(ang + .7) * side, bh + Math.sin(ang + .7) * side, .3, L); quad(bs, bh, bs + Math.cos(ang - .7) * side, bh + Math.sin(ang - .7) * side, .3, L); } }
  // the arc that ties the tips
  var seg = 18, La = R.L.light(cols[0], (o.k || 1.5) * .9);
  for (i = 0; i < seg; i++) { var a1 = PI * (.08 + .84 * i / seg), a2 = PI * (.08 + .84 * (i + 1) / seg); quad(Math.cos(a1) * len * 1.04, h0 + Math.sin(a1) * len * 1.04, Math.cos(a2) * len * 1.04, h0 + Math.sin(a2) * len * 1.04, .45, La); }
  R.glow(mx + nx * 6, my + ny * 6, .3, len * .9, len * .6, Math.atan2(ty, tx), cols[0], .25);
}

/* ========================================================================================== */
/*  ARIA: two sweeping silver-blue glass towers on a big casino podium, horizontal fins,       */
/*  the convention wing and the pool deck to the south-west, the water wall at the entrance.   */
/* ========================================================================================== */
SR.builders['aria'] = function (ctx) {
  var col = '#b9d5ff', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var towers = fpsWhere(R, function (f) { return f.kind === 'hotel' && f.t > 40; }), clear = poolClear(pools, 6);
  towers.forEach(function (f) { clear = clear.concat(clearFor(f, 9)); });
  var cas = R.at(-560, -1000);
  if (cas && cas.kind === 'casino') {
    R.mass(cas, { facade: 'podium', plant: .9, skylights: 6, clear: clear.concat([[-565, -912, 80]]) });
    // the pool deck on the podium roof, south-west
    // the deck follows the pools (a soft hull round them, clipped to the podium), not a rectangle
    var pts = []; pools.forEach(function (p) { if (p.c[0] > -650 && p.c[0] < -480 && p.c[1] > -975 && p.c[1] < -850) pts = pts.concat(p.ring); });
    var deck = pts.length > 5 ? clipBox(K.offset(K.orient(hull2(pts), true), -15), -646, -486, -968, -858) : null;
    if (deck) deck = roundRing(deck, 5);
    if (!deck) deck = clipBox(K.offset(cas.o, 6), -640, -488, -965, -862);
    if (deck) { R.deck(deck, [], cas.t + .05, .012); }
    // convention wing: a raised hall roof south of the pools
    var cw = K.rect(-560, -1032, 120, 62, 0);
    if (cw.every(function (p) { return inFp(cas, p[0], p[1]); })) {
      R.walls(cw, cas.t, cas.t + 5, R.facade('podium', { H: 5 }), cas.t); R.cap(cw, [], cas.t + 5, R.L.roof(.4));
      R.band(cw, K.offset(cw, .4), cas.t + 5, cas.t + 5, R.L.trim(.015, col));
      R.plant(K.offset(cw, 2), [], cas.t + 5, { density: .7, skylights: 4, blocks: 0 });
    }
    // the water wall over the porte-cochere: the curved east wall of the podium, glowing blue-white
    var arc = cas.o.filter(function (p) { return p[0] > -347 && p[1] < -812 && p[1] > -900; });
    if (arc.length > 3) R.walls(offsetOpen(arc, .35), 7, cas.t - 1.5, R.L.glassRoof('#9fd2ff', .3), 7, 0, true);
    if (arc.length > 3) R.glow(-336, -856, 6.5, 18, 46, 0, '#9fd2ff', .1);
  }
  drawPools(R, pools, { roofLoungers: true });
  if (cas) { R.cabanas(-628, -950, 0, 6, cas.t + .05); R.cabanas(-500, -880, PI, 4, cas.t + .05); }

  // the towers: glass, fins every four floors, lit top edge
  towers.forEach(function (f) {
    R.mass(f, { facade: 'glass', color: col, lit: .22, crown: f.t > 120 ? 6 : 4, parapet: 1.6, plant: .35 });
    fins(R, f.o, cas ? cas.t + 2 : 6, f.t, 13.6, { k: .26, color: '#dcebff', out: .7 });
  });
  var main = towers[0] && towers.reduce(function (a, b) { return b.t > a.t ? b : a; });
  if (main) R.wallSign(main.o, main.t - .8, [1, -.2], { h: 6, name: 'Aria' });

  [[-609, -632], [-206, -1011]].forEach(function (p) { var f = R.at(p[0], p[1]); if (f && f.kind === 'parking' && !R.used[f.i]) R.parking(f); });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  VDARA: three stacked crescent arcs of pale blue-silver glass, pool deck at the base.       */
/* ========================================================================================== */
SR.builders['vdara'] = function (ctx) {
  var col = '#c9dcff', R = K.begin(ctx, { color: col });
  dedupe(R);
  var pools = ownPools(R);
  var arcs = fpsWhere(R, function (f) { return f.kind === 'hotel' && f.t > 60; });
  var pod = fpsWhere(R, function (f) { return f.t < 20; })[0];
  if (pod) R.mass(pod, { facade: 'podium', plant: .6, clear: arcs.reduce(function (a, f) { return a.concat(clearFor(f, 7)); }, []) });
  arcs.forEach(function (f) {
    R.mass(f, { facade: 'glass', color: col, lit: .27, crown: 5, parapet: 1.5, plant: .3 });
    fins(R, f.o, 12, f.t, 13.6, { k: .22, color: '#e4eeff', out: .55 });
  });
  var top = arcs.reduce(function (a, b) { return !a || b.t > a.t ? b : a; }, null);
  if (top) R.wallSign(top.o, top.t - .8, [0, -1], { h: 5, name: 'Vdara' });
  pools.forEach(function (p) { if (!p.fp) poolDeck(R, p, 3.5); });
  drawPools(R, pools, { loungers: true });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  WALDORF ASTORIA: slender blade of dark glass with warm interior light by the Boulevard.    */
/* ========================================================================================== */
SR.builders['waldorf-astoria'] = function (ctx) {
  var col = '#e6d2a6', R = K.begin(ctx, { color: col });
  var t = fpsWhere(R, function (f) { return f.kind === 'hotel'; })[0];
  if (t) {
    R.mass(t, { facade: 'glass', color: col, lit: .32, crown: 9, parapet: 2, plant: .4 });
    blades(R, t.o, 0, t.t + 2, 4.8, { k: .12, color: '#ffe8c4', depth: .7, width: .3, minLen: 10 });
    neon(R, t.o, [t.t - 9.2], '#ffe2b0', .9, { out: .3, th: .35 });
    R.wallSign(t.o, t.t - 1.5, [1, .2], { h: 4.5, name: 'Waldorf Astoria' });
  }
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  CRYSTALS: low mall under a jagged crystalline roof of angled pale-metal planes.            */
/* ========================================================================================== */
SR.builders['crystals'] = function (ctx) {
  var col = '#c9d3e2', R = K.begin(ctx, { color: '#b8c2d0' });
  var m = fpsWhere(R, function (f) { return f.area > 5000; })[0];
  if (m) {
    var y0 = Math.min(14, m.t * .45);
    R.mass(m, { facade: 'podium', color: col, top: y0, parapet: .6, plant: 0 });
    shardRoof(R, K.offset(m.o, .6), y0 + .62, m.t, { color: col, spacing: 22, sky: .16, margin: 2 });
    shardRoof(R, K.offset(m.o, .6), y0 + .62, m.t - 6, { color: col, spacing: 15, sky: .08, margin: 2 });
    edgesFacing(m.o, [1, 0], .6, function (a, b, l) { if (l > 18) panel(R, a, b, 0, 5.5, R.L.light('#f4f0e6', .55), .25, 2); });
    R.glow(m.c[0], m.c[1], y0 + 1, 110, 80, 0, '#c9d8ff', .05);
  }
  pylonAt(R, [[-70, -790], [-72, -760], [-70, -820]], PI / 2, { h: 18, w: 8, name: 'Crystals', color: '#dfe7f5' });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  THE COSMOPOLITAN: two slim deep-blue glass towers with balcony stripes, the Boulevard Pool  */
/*  on the podium roof with the marquee screen, LED columns at the Boulevard entrance.         */
/* ========================================================================================== */
SR.builders['cosmopolitan'] = function (ctx) {
  var col = '#4b7fff', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var towers = fpsWhere(R, function (f) { return f.kind === 'hotel' && f.t > 120; });
  var mid = fpsWhere(R, function (f) { return f.t > 20 && f.t <= 120; });
  var pod = R.at(-300, -510);
  var marq = [-86.5, -603];
  if (pod && pod.t < 20) {
    var clear = poolClear(pools, 8).concat([[marq[0], marq[1], 16], [-98, -563, 26]]);
    towers.concat(mid).forEach(function (f) { clear = clear.concat(clearFor(f, 8)); });
    R.mass(pod, { facade: 'podium', plant: .8, skylights: 3, clear: clear });
    // the Boulevard Pool deck at the east end of the podium, the Chelsea pool deck at the south-west
    var y = pod.t + .05, bd = clipBox(K.offset(pod.o, 1.2), -112, -83, -595, -531);
    if (bd) R.deck(bd, [], y, .015, '#c3b8a6');
    pools.forEach(function (p) { if (p.fp === pod && p.c[0] < -200) poolDeck(R, p, 5, K.offset(pod.o, 1)); });
    // LED columns along the Boulevard entrance
    edgesFacing(pod.o, [1, 0], .8, function (a, b, l) {
      for (var s = 4; s < l - 3; s += 7.5) { var t0 = s / l, t1 = (s + 1.8) / l;
        panel(R, [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1], .4, pod.t - .6, R.L.led(0, '#fff', .9), .35); }
    });
    // the marquee: a tall LED screen by the Boulevard with the name above it
    var Ls = R.L.led(0, '#fff', 1.05);
    R.box(marq[0], marq[1], pod.t, 20, 3.2, 52, PI / 2, Ls, R.look(K.KIND.LIGHT, '#0b0b10', .02));
    var uv = K.nameUV('The Cosmopolitan'), w = 18, h = w / uv.aspect;
    R.box(marq[0], marq[1], pod.t + 52, 20, 3.2, h + 1.6, PI / 2, R.look(K.KIND.LIGHT, '#0b0b10', .02), R.L.light('#9fb8ff', 1.1));
    signFace(R, marq[0] + 1.65, marq[1], pod.t + 52.8, w, h, PI / 2, uv); signFace(R, marq[0] - 1.65, marq[1], pod.t + 52.8, w, h, -PI / 2, uv);
    R.glow(marq[0] + 10, marq[1], .4, 26, 18, 0, '#8fb0ff', .16);
  }
  drawPools(R, pools, { roofLoungers: true });
  towers.forEach(function (f) {
    R.mass(f, { facade: 'glass', color: col, lit: .3, crown: 6, parapet: 1.6, plant: .35, albedo: '#283646', light: '#8ea2c0', coat: .25 });
    fins(R, f.o, (pod ? pod.t : 10) + 3, f.t - 6, 6.8, { k: .06, color: '#8098c4', out: .9, th: .15 });
  });
  mid.forEach(function (f) { R.mass(f, { facade: 'glass', color: col, lit: .2, crown: 3, parapet: 1, plant: .6 }); });
  var east = towers.reduce(function (a, b) { return !a || b.c[0] > a.c[0] ? b : a; }, null);
  if (east) R.wallSign(east.o, east.t - .8, [1, 0], { h: 5, name: 'The Cosmopolitan' });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  PLANET HOLLYWOOD: the pale curved tower behind the Miracle Mile ring, LED screens along    */
/*  the Boulevard, the pool on the podium roof, the round theatre inside the ring.             */
/* ========================================================================================== */
SR.builders['planet-hollywood'] = function (ctx) {
  var col = '#f2dca0', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var towers = fpsWhere(R, function (f) { return f.kind === 'hotel' && f.t > 40; });
  var mall = fpsWhere(R, function (f) { return f.kind !== 'hotel' && f.kind !== 'parking' && f.area > 20000; })[0] || null;
  var th = R.at(212, -570); if (th && (th === mall || th.area > 20000)) th = null;
  if (mall) {
    var clear = poolClear(pools, 10); towers.forEach(function (f) { clear = clear.concat(clearFor(f, 8)); });
    R.mass(mall, { facade: 'podium', plant: .8, skylights: 5, clear: clear });
    // LED screens on the Boulevard faces
    edgesFacing(mall.o, [-1, 0], .3, function (a, b, l) { if (l > 6 && Math.min(a[0], b[0]) < 45) panel(R, a, b, 3.5, mall.t - 2.5, R.L.led(0, '#fff', .95), .4, .8); });
    edgesFacing(mall.o, [0, -1], .7, function (a, b, l) { if (l > 10 && Math.min(a[0], b[0]) < 60) panel(R, a, b, 3.5, mall.t - 2.5, R.L.led(0, '#fff', .95), .4, .8); });
    // the Miracle Mile: the gap around the theatre roofed with a glowing skylight ring
    if (th && mall.h.length) {
      var hr = K.orient(mall.h[0].slice(), true);
      if (K.inRing(th.c, hr)) R.cap(K.offset(hr, -.15), [], mall.t - 3, R.L.glassRoof('#ffd9a8', .3));
    }
    pools.forEach(function (p) { if (p.fp === mall) poolDeck(R, p, 6, K.offset(mall.o, 1.5)); });
  }
  drawPools(R, pools, { roofLoungers: true });
  if (th) {
    R.mass(th, { facade: 'podium', color: '#ffb36b', plant: .5, parapet: 1 });
    R.walls(K.offset(th.o, -.35), th.t - 6, th.t - 1.5, R.L.led(0, '#fff', .85), th.t - 6);
  }
  towers.forEach(function (f) {
    R.mass(f, { facade: 'stone', lit: .32, crown: f.t > 100 ? 8 : 6, cornice: { h: 1.1, out: .7 }, parapet: .8, plant: .5 });
    if (mall) R.floods(f.o, mall.t + .05, { off: 1.2 });
  });
  var tall = towers.reduce(function (a, b) { return !a || b.t > a.t ? b : a; }, null);
  if (tall) R.wallSign(tall.o, tall.t - .5, [-1, 0], { h: 5, name: 'Planet Hollywood' });
  pylonAt(R, [[-12, -600], [-10, -620], [-10, -580], [-8, -660]], PI / 2, { h: 26, w: 10, name: 'Planet Hollywood' });
  var park = R.at(391, -552); if (park && park.kind === 'parking') R.parking(park);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  ELARA: a tall slim slab of reflective gold-tinted glass on a low podium.                   */
/* ========================================================================================== */
SR.builders['elara'] = function (ctx) {
  var col = '#e2c992', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var t = fpsWhere(R, function (f) { return f.kind === 'hotel'; })[0];
  var pod = fpsWhere(R, function (f) { return f.t < 30 && f.kind !== 'hotel'; })[0];
  if (pod) R.mass(pod, { facade: 'podium', plant: .7, clear: (t ? clearFor(t, 6) : []).concat(poolClear(pools, 6)) });
  if (t) {
    R.mass(t, { facade: 'glass', color: col, lit: .3, crown: 6, parapet: 1.8, plant: .3 });
    blades(R, t.o, pod ? pod.t : 0, t.t + 1.8, 6.4, { k: .1, color: '#ffe6b8', depth: .8, width: .3 });
    R.wallSign(t.o, t.t - 1, [-1, 0], { h: 4, name: 'Elara' });
  }
  pools.forEach(function (p) { if (!p.fp) poolDeck(R, p, 3); });
  drawPools(R, pools, { loungers: true });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  HORSESHOE (formerly Bally's): two plain gold slabs with neon bands, the low casino toward  */
/*  the Boulevard with the bazaar stalls, the pool behind.                                     */
/* ========================================================================================== */
SR.builders['horseshoe'] = function (ctx) {
  var col = '#efc66c', R = K.begin(ctx, { color: col });
  dedupe(R);
  var pools = ownPools(R);
  var towers = fpsWhere(R, function (f) { return f.kind === 'hotel' && f.t > 40; });
  var low = fpsWhere(R, function (f) { return f.kind !== 'parking' && f.kind !== 'hotel' && f.t > 10 && f.area > 4000; });
  var clear = poolClear(pools, 4); towers.forEach(function (f) { clear = clear.concat(clearFor(f, 8)); });
  low.forEach(function (f) { R.mass(f, { facade: 'podium', plant: 1, skylights: 3, clear: clear }); });
  towers.forEach(function (f) {
    R.mass(f, { facade: 'stone', lit: .3, crown: 6, cornice: { h: 1, out: .6 }, parapet: .8, plant: .6 });
    neon(R, f.o, [f.t - 1.4, f.t - 4.2], '#ffd27a', 1.25, { out: .45, th: .45 });
    neon(R, f.o, [17.8], '#ff9a3c', 1.1, { out: .45, th: .5 });
    R.floods(f.o, low.length ? low[0].t + .05 : 0, { off: 1.3, glow: false });
  });
  var big = towers[0]; if (big) R.wallSign(big.o, big.t - .5, [-1, 0], { h: 5, name: 'Horseshoe' });
  // the bazaar: small stalls near the Boulevard with bright canvas tops
  var tops = ['#ff6a5a', '#ffd166', '#5ad1ff', '#c08cff', '#7dffb0', '#ff8fc8'];
  fpsWhere(R, function (f) { return f.kind === 'retail' && f.t <= 8 && f.area < 1200; }).forEach(function (f, k) {
    var fb = K.obb(f.o), rh = Math.min(1.8, fb.d * .25), n = Math.max(1, Math.round(fb.w / 7.5)), sw = fb.w / n, c = Math.cos(fb.rot), s = Math.sin(fb.rot);
    R.mass(f, { facade: 'podium', parapet: 0, roof: 'none', top: f.t - rh }); R.cap(f.o, f.h, f.t - rh - .02, R.L.roof(.3));
    for (var q = 0; q < n; q++) { var u = -fb.w / 2 + sw * (q + .5), px = fb.cx + u * c, py = fb.cy + u * s;
      if (!inFp(f, px, py)) continue;
      R.hip(px, py, sw - .5, fb.d - .5, fb.rot, f.t - rh, rh, R.L.canvas(tops[(k + q) % tops.length], .06)); }
  });
  pools.forEach(function (p) { if (!p.fp) poolDeck(R, p, 3); });
  drawPools(R, pools, { loungers: true });
  pylonAt(R, [[-14, -200], [-15, -120], [-12, -100], [-12, -70]], PI / 2, { h: 26, w: 10, name: 'Horseshoe' });
  var park = R.at(43, -183); if (park && park.kind === 'parking') R.parking(park);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  LAS VEGAS GRAND PRIX PLAZA: the long low pit building, a clean lit roof deck with an       */
/*  abstract stripe, a row of lit paddock garage doors.                                        */
/* ========================================================================================== */
SR.builders['grand-prix-plaza'] = function (ctx) {
  var col = '#a4b0c2', R = K.begin(ctx, { color: '#cfdcf0' });
  // the OSM parts overlap: draw the outer parts solid and drop the infills that would z-fight with them
  var outer = fpsWhere(R, function (f) { return f.h.length > 0; });
  var inOuter = function (f, list) { return f.o.filter(function (p) { return list.some(function (o) { return o !== f && K.inRing(p, o.o); }); }).length / f.o.length; };
  outer = outer.filter(function (o, k) { if (inOuter(o, outer.slice(0, k)) > .5) { R.use(o); return false; } return true; });
  R.fps.forEach(function (f) { if (R.used[f.i] || f.h.length) return; var top = Math.max.apply(null, outer.map(function (o) { return K.inRing(f.c, o.o) ? o.t : 0; }));
    if (inOuter(f, outer) > .5 && f.t <= top + .5) R.use(f); });
  for (var i = 0; i < outer.length; i++) for (var j = i + 1; j < outer.length; j++) { var a = outer[i], b = outer[j];
    if (Math.abs(a.t - b.t) < .4 && b.o.some(function (p) { return K.inRing(p, a.o); })) b.t += 1.4; }
  var deckL = R.L.deck('#8d98a8', .03);
  outer.forEach(function (f) {
    var info = R.mass(f, { facade: 'podium', holes: [], parapet: .9, roof: 'none' });
    R.cap(info.ring, [], info.top, deckL);
  });
  // abstract stripes along the main pit building roof
  var main = outer[0];
  if (main) {
    var bb = K.obb(main.o), ins = K.offset(main.o, 2), y = main.t + .12;
    [[-.22, '#eef4ff', 1.6], [.18, '#ff4a3d', 1.3]].forEach(function (q) {
      var c = Math.cos(bb.rot), s = Math.sin(bb.rot), v = q[0] * bb.d, cx = bb.cx - v * s, cy = bb.cy + v * c;
      for (var L = bb.w * .92; L > 20; L *= .85) { var r = K.rect(cx, cy, L, 2.2, bb.rot); if (r.every(function (p) { return K.inRing(p, ins); })) { R.cap(r, [], y, R.L.light(q[1], q[2] * .6)); break; } }
    });
    // paddock garage doors on the long north-west face
    var nrm = [-Math.sin(bb.rot), Math.cos(bb.rot)];
    [nrm, [-nrm[0], -nrm[1]]].forEach(function (dir, side) {
      edgesFacing(main.o, dir, .85, function (a, b, l) { if (l < 30) return;
        for (var sv = 3; sv < l - 5; sv += 7) { var t0 = sv / l, t1 = (sv + 4.6) / l;
          panel(R, [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1], .3, 4.4, R.L.light(side ? '#ffe7c4' : '#e8f0ff', side ? .5 : .75), .2); } });
    });
    R.glow(bb.cx, bb.cy, .3, bb.w * .6, bb.d + 22, bb.rot, '#dfe9ff', .08);
  }
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  THE CROMWELL: small gold boutique block at the corner, its rooftop pool club on top.       */
/* ========================================================================================== */
SR.builders['cromwell'] = function (ctx) {
  var col = '#f2c35a', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var h = fpsWhere(R, function (f) { return f.kind === 'hotel'; })[0];
  if (h) {
    R.mass(h, { facade: 'stone', lit: .36, crown: 4, cornice: { h: 1, out: .6 }, parapet: 1.1, plant: .7, clear: [[30, 4, 44]] });
    R.floods(h.o, 0, { off: 1.4 });
    var y = h.t + .05, deck = clipBox(K.offset(h.o, 1.6), -100, 66, -100, 100);
    if (deck) {
      R.deck(deck, [], y, .02, '#cbbba0');
      R.cabanas(50, -8, PI / 2, 4, y, { color: '#ffe7c4' }); R.cabanas(-2, 20, 0, 6, y, { color: '#ffe7c4' });
      R.box(56, 14, y, 9, 6, 3.2, 0, R.L.light('#ffcf8a', .5), R.L.canvas('#f6e7cc', .25));      // the bar pavilion
      R.glow(28, 4, y + .3, 40, 18, 0, '#ffcf8a', .14);
    }
    R.wallSign(h.o, h.t - .4, [-1, 0], { h: 3.6, name: 'The Cromwell' });
  }
  drawPools(R, pools, { roofLoungers: true });
  pylonAt(R, [[-16, 15], [-15, 0], [-14, 30]], PI / 2, { h: 20, w: 8, name: 'The Cromwell' });
  var park = fpsWhere(R, function (f) { return f.kind === 'parking'; })[0]; if (park) R.parking(park);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  FLAMINGO: pink-lit slab wings, the neon plume on the Boulevard front, the garden with its  */
/*  pools and wildlife habitat in the courtyard.                                               */
/* ========================================================================================== */
SR.builders['flamingo'] = function (ctx) {
  var col = '#ff4fa6', R = K.begin(ctx, { color: col }), D = ctx.data;
  var pools = ownPools(R);
  // the garden (green polygons inside the property) as lawn, under the pools
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; R.fps.forEach(function (f) { f.o.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); });
  (D.green || []).forEach(function (g) { var r = K.clean(g.p); if (!r) return; var c = K.centroid(r); if (c[0] < x0 || c[0] > x1 || c[1] < y0 || c[1] > y1 || K.area(r) > 40000) return;
    if (R.fps.some(function (f) { return f.t > 8 && inFp(f, c[0], c[1]); })) return; R.lawn(K.orient(r, true), [], .08); });
  var towers = fpsWhere(R, function (f) { return f.t > 40 && f.area > 1000; });
  var clear = poolClear(pools, 6); towers.forEach(function (f) { clear = clear.concat(clearFor(f, 8)); });
  fpsWhere(R, function (f) { return f.t <= 25 && f.area > 4000 && f.kind !== 'parking'; }).forEach(function (f) { R.mass(f, { facade: 'podium', plant: .9, skylights: 2, clear: clear }); });
  towers.forEach(function (f) {
    R.mass(f, { facade: 'stone', color: '#ff62b0', lit: .33, crown: 6, cornice: { h: .9, out: .5 }, parapet: .8, plant: .6 });
    neon(R, f.o, [f.t - .6, f.t - 3.4], '#ff5fb4', 1.35, { out: .4, th: .5 });
    R.floods(f.o, 10.05, { off: 1.2, color: '#ffd0e8', glow: false });
  });
  var big = towers[0]; if (big) R.wallSign(big.o, big.t - .3, [-1, 0], { h: 5, name: 'Flamingo', color: '#ffe0ef' });
  // the neon plume on the Boulevard frontage
  var front = R.at(12, 230);
  if (front) { var best = null; edgesFacing(front.o, [-1, 0], .85, function (a, b, l) { if (!best || l > best.l) best = { a: a, b: b, l: l }; });
    if (best && best.l > 20) plume(R, best.a, best.b, 2.5, Math.min(front.t * .95, best.l * .48), { k: 1.6, vanes: 13 }); }
  drawPools(R, pools, { loungers: true });
  // the wildlife habitat: little stone islands in the garden ponds
  pools.forEach(function (p, k) { if (!p.fp && p.A > 300 && k % 2 === 0) { var b = K.obb(p.ring); R.cyl(b.cx, b.cy, Math.min(3, b.d * .18), .2, 1.1, 10, R.L.lawn('#2f4a2a'), R.L.lawn('#3d5a34')); } });
  pylonAt(R, [[-16, 60], [-16, 75], [-14, 45]], PI / 2, { h: 26, w: 10, name: 'Flamingo', color: '#ff8cc6' });
  var park = R.at(289, 46); if (park && park.kind === 'parking') R.parking(park);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  THE LINQ: blue-lit hotel slabs over the casino, the LINQ Promenade running east to the     */
/*  High Roller (the wheel is a hero model) with shops on both sides and string lights.        */
/* ========================================================================================== */
SR.builders['linq'] = function (ctx) {
  var col = '#3fa3ff', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var hr = (ctx.special && ctx.special['high-roller']) || { x: 387.9, y: 284.4 };
  var towers = fpsWhere(R, function (f) { return f.kind === 'hotel' && f.t > 30; });
  var cas = fpsWhere(R, function (f) { return f.kind === 'casino'; })[0];
  var clear = poolClear(pools, 5); towers.forEach(function (f) { clear = clear.concat(clearFor(f, 8)); });
  if (cas) R.mass(cas, { facade: 'podium', plant: .9, skylights: 3, clear: clear });
  towers.forEach(function (f) {
    R.mass(f, { facade: 'stone', lit: .3, crown: 5, cornice: { h: .9, out: .5 }, parapet: .9, plant: .6 });
    neon(R, f.o, [f.t - .5], '#7cc8ff', 1.2, { out: .35, th: .45 });
    R.floods(f.o, 0, { off: 1.3, color: '#d8ecff', glow: false });
    R.wallSign(f.o, f.t - .4, [-1, 0], { h: 5, name: 'The LINQ' });
  });
  // the promenade: the long strip south of the hotel splits into two rows of shops and the street between
  var prom = R.at(150, 307);
  if (prom && prom.kind !== 'hotel' && prom.t < 15) {
    R.use(prom); var pb = K.obb(prom.o), sy = 307.5, hw = 6.5;
    var rows = [clipHalf(prom.o, 0, 1, sy + hw), clipHalf(prom.o, 0, -1, -(sy - hw))];
    var tints = ['#3fa3ff', '#ffb45e', '#ff6fb5', '#8fe8ff', '#ffd27a'], k = 0;
    rows.forEach(function (row) {
      if (!row) return; var rb = [1e9, -1e9]; row.forEach(function (p) { rb[0] = Math.min(rb[0], p[0]); rb[1] = Math.max(rb[1], p[0]); });
      for (var x = rb[0]; x < rb[1] - 1; ) {
        var w = 16 + R.rand() * 22, piece = clipHalf(clipHalf(row, 1, 0, x), -1, 0, -Math.min(rb[1], x + w)); x += w;
        if (!piece || K.area(piece) < 30) continue; var ht = 6 + R.rand() * 6, tint = tints[k++ % tints.length];
        var fake = { i: -1, o: piece, h: [], b: 0, t: ht, kind: 'retail', c: K.centroid(piece), area: K.area(piece) };
        R.mass(fake, { facade: 'podium', color: tint, parapet: .6, plant: .5, skylights: 0, frontage: .85 });
      }
    });
    // the street: pale paving, string lights zig-zagging across, warm light pools
    var street = clipHalf(clipHalf(prom.o, 0, 1, sy - hw), 0, -1, -(sy + hw));
    if (street) {
      R.deck(street, [], .12, .02, '#a89a86');
      var sx0 = 1e9, sx1 = -1e9; street.forEach(function (p) { sx0 = Math.min(sx0, p[0]); sx1 = Math.max(sx1, p[0]); });
      sx1 = Math.min(sx1, hr.x - 30);
      var Lb = R.L.light('#ffd59a', 1.25);
      for (var sx = sx0 + 4, z = 0; sx < sx1 - 6; sx += 7, z++) {
        var ya = z % 2 ? sy - hw + .8 : sy + hw - .8, yb = z % 2 ? sy + hw - .8 : sy - hw + .8, xb = sx + 7;
        var len = Math.hypot(xb - sx, yb - ya); R.box((sx + xb) / 2, (ya + yb) / 2, 6.8, len, .12, .12, Math.atan2(yb - ya, xb - sx), Lb, Lb);
        if (z % 3 === 0) R.glow(sx + 3.5, sy, .2, 6, hw, 0, '#ffcf8a', .12);
      }
    }
  }
  pools.forEach(function (p) { if (!p.fp) poolDeck(R, p, 3); });
  drawPools(R, pools, { loungers: true });
  pylonAt(R, [[-14, 340], [-15, 360], [-13, 390]], PI / 2, { h: 24, w: 9, name: 'The LINQ' });
  var park = fpsWhere(R, function (f) { return f.kind === 'parking'; })[0]; if (park) R.parking(park);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  HARRAH'S: purple-lit towers with a gold carnival crown, the low casino on the Boulevard,   */
/*  the pool on the casino roof.                                                               */
/* ========================================================================================== */
SR.builders['harrahs'] = function (ctx) {
  var col = '#a552e6', gold = '#ffcf5a', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var towers = fpsWhere(R, function (f) { return f.kind === 'hotel' && f.t > 30; });
  var cas = fpsWhere(R, function (f) { return f.kind === 'casino'; })[0];
  var clear = poolClear(pools, 8); towers.forEach(function (f) { clear = clear.concat(clearFor(f, 8)); });
  if (cas) {
    R.mass(cas, { facade: 'podium', color: gold, plant: .9, skylights: 3, clear: clear });
    edgesFacing(cas.o, [-1, 0], .7, function (a, b, l) { if (l > 12 && Math.min(a[0], b[0]) < 50) panel(R, a, b, 2.5, cas.t - 1.2, R.L.led(1, '#7a2fd0', .9), .35, 1); });
    pools.forEach(function (p) { if (p.fp === cas) poolDeck(R, p, 7, K.offset(cas.o, 1.5)); });
  }
  drawPools(R, pools, { roofLoungers: true });
  towers.forEach(function (f) {
    R.mass(f, { facade: 'stone', lit: .3, crown: 7, cornice: { h: 1.3, out: .8 }, parapet: 1.2, plant: .5, color: '#b066f0' });
    neon(R, f.o, [f.t + 1.15, f.t - 1.6, f.t - 4.4], gold, 1.35, { out: .5, th: .5 });
    R.floods(f.o, cas ? cas.t + .05 : 0, { off: 1.2, color: '#ffe3a0', glow: false });
  });
  var big = towers[0]; if (big) R.wallSign(big.o, big.t - 7.5, [-1, 0], { h: 5, name: "Harrah's", color: '#ffe7a8' });
  pylonAt(R, [[6, 470], [8, 455], [6, 490]], PI / 2, { h: 24, w: 10, name: "Harrah's", color: gold });
  var park = fpsWhere(R, function (f) { return f.kind === 'parking'; })[0]; if (park) R.parking(park);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  CASINO ROYALE: a small low casino and hotel block with an orange-lit fascia.               */
/* ========================================================================================== */
SR.builders['casino-royale'] = function (ctx) {
  var col = '#ff9038', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var b = fpsWhere(R, function (f) { return f.area > 2000; })[0];
  if (b) {
    R.mass(b, { facade: 'podium', plant: .8, clear: poolClear(pools, 5) });
    edgesFacing(b.o, [-1, .3], .6, function (a, c, l) { if (l > 10) panel(R, a, c, b.t - 2.6, b.t - .8, R.L.light(col, 1.2), .3, .5); });
    pools.forEach(function (p) { if (p.fp === b) poolDeck(R, p, 3, K.offset(b.o, 1)); });
    R.roofSign(b.c[0] - 15, b.c[1] + 20, b.t, PI / 2 + .3, 22, 3.5, { name: 'Casino Royale', color: '#ffd2a8' });
  }
  drawPools(R, pools, { roofLoungers: true });
  pylonAt(R, [[30, 590], [35, 575], [40, 650]], PI / 2 + .3, { h: 16, w: 7, name: 'Casino Royale' });
  R.autoAll({ tile: '#c8823c' });
  return R.finish();
};

/* ========================================================================================== */
/*  CAESARS FORUM: a very large, low, plain convention box with a clean roof.                  */
/* ========================================================================================== */
SR.builders['caesars-forum'] = function (ctx) {
  var col = '#a8b2c2', R = K.begin(ctx, { color: col });
  var b = fpsWhere(R, function (f) { return f.area > 10000; })[0];
  if (b) {
    R.mass(b, { facade: 'podium', color: '#c9d2e0', parapet: 1.2, plant: .55, skylights: 8 });
    R.wallSign(b.o, b.t - .3, [-1, 0], { h: 3.2, name: 'Caesars Forum' });
    edgesFacing(b.o, [-1, 0], .8, function (a, c, l) { if (l > 60) panel(R, a, c, .4, 6.5, R.L.light('#eef2ff', .42), .3, 6); });
    R.glow(b.c[0] - K.obb(b.o).w * .5, b.c[1], .3, 22, 60, 0, '#e8eeff', .07);
  }
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  THE FORUM SHOPS: the long Roman mall north of Caesars: big roof with domed rotundas and    */
/*  glazed vaults, a temple portico and fountains on the Boulevard. Warm white like Caesars.   */
/* ========================================================================================== */
SR.builders['forum-shops'] = function (ctx) {
  var col = '#f3e3c6', R = K.begin(ctx, { color: col });
  var m = fpsWhere(R, function (f) { return f.area > 20000; })[0];
  var domes = [[-513, 456, 17], [-322, 462, 21], [-152, 470, 16]], vaults = [[-488, 455, -350, 455], [-296, 468, -174, 468], [-130, 470, -72, 470]];
  if (m) {
    var y = m.t;
    domes = domes.filter(function (d) { return K.circle(d[0], d[1], d[2] + 3, 12).every(function (p) { return inFp(m, p[0], p[1]); }); });
    vaults = vaults.filter(function (v) { return K.rect((v[0] + v[2]) / 2, v[1], v[2] - v[0], 12, 0).every(function (p) { return inFp(m, p[0], p[1]); }); });
    var clear = domes.map(function (d) { return [d[0], d[1], d[2] + 5]; });
    vaults.forEach(function (v) { for (var x = v[0]; x <= v[2]; x += 12) clear.push([x, v[1], 8]); });
    R.mass(m, { facade: 'podium', color: '#ffd9a0', plant: .7, skylights: 2, cornice: { h: 1, out: .5 }, clear: clear });
    var Ld = R.L.tile('#d9d0bf', 1, .3), Lg = R.L.glassRoof('#ffdcaa', .24);
    domes.forEach(function (d) {
      R.lathe(d[0], d[1], [[d[2] + .8, y], [d[2] + .8, y + 2.2]], 32, R.facade('stone', { H: 2.2, crown: 0, lit: 'blank' }));
      R.lathe(d[0], d[1], [[d[2] + 1.2, y + 2.2], [d[2] + 1.2, y + 3]], 32, R.L.trim(.45, '#ffe2b4'));
      R.cap(K.circle(d[0], d[1], d[2] + 1.2, 32), [], y + 3, R.L.roof(.5));
      R.dome(d[0], d[1], d[2], y + 3, d[2] * .62, Ld, 32, 7);
      R.cyl(d[0], d[1], d[2] * .2, y + 3 + d[2] * .58, y + 3 + d[2] * .7, 12, R.L.light('#ffdca0', 1.2), Lg);
      R.glow(d[0], d[1], y + 3.2, d[2] * 1.7, d[2] * 1.7, 0, '#ffd9a8', .08);
    });
    vaults.forEach(function (v) { R.barrel((v[0] + v[2]) / 2, v[1], v[2] - v[0], 10, 0, y, 4, Lg, 10); });
  }
  // the Boulevard front: a temple portico and fountains
  if (siteClear(ctx.data, [[-33.5, 488]], 1)) { R.temple(-38.6, 488, 22, 8, PI / 2, 0, 10, { cols: 8, k: .42, color: '#fff3e0' }); R.floods(K.rect(-38.6, 488, 8, 22, 0), 0, { off: 2, spacing: 6, k: 2, glow: false }); }
  var pools = ownPools(R, { maxRoof: 12 });
  pools.forEach(function (p) { R.pool(p.ring, p.y, { color: '#5fc8ff', k: .75, halo: .08, coping: .9 }); if (!p.fp) R.jets(p.c[0], p.c[1], Math.min(4, Math.sqrt(p.A) * .25), p.y + .4, 8, 4.5); });
  R.autoAll();
  return R.finish();
};
})();
