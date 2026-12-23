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
    if (sky) return R.L.glassRoof('#b9ccd2', .06);
    // night: pale metal facets lit by the city glow and the Boulevard below (steep faces), dim where they face the sky
    var up = Math.max(0, n[1]), side = 1 - up, east = Math.max(0, n[0]);
    return R.L.trim(.17 + .05 * side * side + .05 * east * side + .02 * R.rand(), mixHexL('#dfe8f6', '#ffd9b0', .35 * east), R.rand() < .24 ? '#7d8287' : R.rand() < .5 ? '#d3d5d6' : '#bcc0c3');   // brushed steel, a few dark planes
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
/* =============================== helpers of 2026-12-22 (audit against photographs) =============================== */
function lite() { return !!(window.VX && VX.LITE); }
/* R.mass under a roof of a chosen sheet: .005 plain white membrane, .02 white with skylights, .05 grey. The photographs
   from the High Roller show nearly every roof here pale, not brown. */
function massRoof(R, f, shade, o) {
  var pl = o.plant, i; o.roof = 'none'; i = R.mass(f, o); if (!i) return null;
  var rot = K.obb(i.ring).rot, A = K.area(i.ring);
  R.cap(i.ring, i.holes, i.y, R.L.roof(shade, rot));
  [i.ring].concat(i.holes).forEach(function (r) { R.band(r, K.offset(r, 2.6), i.y + .1, i.y + .1, R.L.roof(shade, rot, 1)); });
  if (pl !== 0) R.plant(i.ring, i.holes, i.y, { density: pl == null ? 1 : pl, clear: o.clear, skylights: o.skylights || 0 });
  if (i.H > 25 && A > 400 && (!R._tall || i.y > R._tall.y)) R._tall = { ring: i.ring, y: i.y };
  return i;
}
/* a hotel slab as these are built: on the long faces glass behind pale floor bands and piers under a blank fascia, on the
   short ends blank wall. o: {glass mass options, wall, light, y0, minLen, floor, band, bay, pier, fascia, gap, margin, slot} */
function slab(R, f, o) {
  var ring = o.ring || f.o, n = ring.length, par = o.par == null ? 1.2 : o.par, top = f.t + par, y0 = o.y0 || 0, minLen = o.minLen || 24;
  if (o.mansard) R.mass(f, { facade: 'glass', albedo: o.glass, coat: o.coat, light: o.light, lit: o.lit, crown: 0, parapet: par, plant: o.plant, clear: o.clear, roof: o.mansard });
  else massRoof(R, f, o.roof == null ? .005 : o.roof, { facade: 'glass', albedo: o.glass, coat: o.coat, light: o.light, lit: o.lit, crown: 0, parapet: par, plant: o.plant, clear: o.clear });
  var Lb = R.L.trim(o.k == null ? .05 : o.k, o.light, o.band2 || o.wall), Lp = o.pierColor ? R.L.trim(.06, o.light, o.pierColor) : Lb;
  var blank = function (h) { return R.facade('stone', { H: h, crown: 0, lit: 'blank', albedo: o.wall, light: o.light, wash: o.wash }); };
  var step = o.floor || 3.1, band = o.band || 1.3; if (lite()) { step *= 2; band *= 2; }
  for (var i = 0; i < n; i++) {
    var a = ring[i], b = ring[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .6) continue;
    if (l < minLen || (o.blank && o.blank(a, b, l))) { panel(R, a, b, y0, top, blank(top - y0), .4, -.4);
      if (o.slot && l >= o.slot && l < minLen) { var m = l / 2 - .9; panel(R, a, b, y0 + 3, top - 7, R.L.trim(0, '#000', '#2c2a2c'), .55, m); }
      continue; }
    var fa = o.fascia == null ? 5 : o.fascia, mg = o.margin == null ? 3 : o.margin, gt = top - fa - (o.gap == null ? 4.5 : o.gap), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
    var at = function (s) { return [a[0] + tx * s, a[1] + ty * s]; };
    if (fa) panel(R, a, b, top - fa, top, R.L.trim(.1, o.light, o.wall), .55, -.4);
    if (mg) { panel(R, a, at(mg), y0, top - fa, blank(top), .5, 0); panel(R, at(l - mg), b, y0, top - fa, blank(top), .5, 0); }
    if (band) for (var y = gt; y - band > y0; y -= step) panel(R, at(mg), at(l - mg), y - band, y, Lb, .3, 0);
    var bays = Math.max(1, Math.round((l - 2 * mg) / (o.bay || 9))), w = (l - 2 * mg) / bays, pw = o.pier || .7, q;
    if (o.fasciaWin) for (q = 0; q < bays; q++) panel(R, at(mg + (q + .5) * w - .95), at(mg + (q + .5) * w + .95), top - fa + 1.6, top - fa + 4, R.L.trim(0, '#000', '#23272e'), .65, 0);
    for (q = 1; q < bays; q++) { var s = mg + q * w, big = o.midPier && l > 80 && q === Math.round(bays / 2); var hw = (big ? o.midPier : pw) / 2;
      panel(R, at(s - hw), at(s + hw), y0, top - fa, Lp, .45, 0); }
  }
}
/* the edge of a ring that faces dir best (longest first), as {a, b, l} */
function faceOf(ring, dir, min) { var best = null; edgesFacing(ring, dir, min || .7, function (a, b, l) { if (!best || l > best.l) best = { a: a, b: b, l: l }; }); return best; }

/* ---- block letters drawn as strokes in a wall plane: no dark plate behind them, any colour, never a broken glyph ---- */
var OCT = [[1, 0], [3, 0], [4, 1.1], [4, 4.9], [3, 6], [1, 6], [0, 4.9], [0, 1.1], [1, 0]];
var GLYPH = {
  A: [[[0, 0], [2, 6], [4, 0]], [[.8, 2], [3.2, 2]]], C: [[[4, 4.9], [3, 6], [1, 6], [0, 4.9], [0, 1.1], [1, 0], [3, 0], [4, 1.1]]],
  D: [[[0, 0], [0, 6], [2.6, 6], [4, 4.6], [4, 1.4], [2.6, 0], [0, 0]]], E: [[[3.6, 6], [0, 6], [0, 0], [3.6, 0]], [[0, 3], [3, 3]]],
  F: [[[3.6, 6], [0, 6], [0, 0]], [[0, 3], [3, 3]]], G: [[[4, 4.9], [3, 6], [1, 6], [0, 4.9], [0, 1.1], [1, 0], [3, 0], [4, 1.1], [4, 2.8], [2.4, 2.8]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]], I: [[[0, 0], [0, 6]]], L: [[[0, 6], [0, 0], [3.5, 0]]],
  M: [[[0, 0], [0, 6], [2.4, 2.2], [4.8, 6], [4.8, 0]]], N: [[[0, 0], [0, 6], [4, 0], [4, 6]]], O: [OCT],
  P: [[[0, 0], [0, 6], [3, 6], [4, 5.2], [4, 3.6], [3, 2.8], [0, 2.8]]], Q: [OCT, [[2.4, 1.8], [4.3, -.4]]],
  R: [[[0, 0], [0, 6], [3, 6], [4, 5.2], [4, 3.6], [3, 2.8], [0, 2.8]], [[2.2, 2.8], [4, 0]]],
  S: [[[4, 5.2], [3, 6], [1, 6], [0, 5.2], [0, 3.8], [1, 3.1], [3, 2.9], [4, 2.2], [4, .8], [3, 0], [1, 0], [0, .8]]],
  T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]], U: [[[0, 6], [0, 1.1], [1, 0], [3, 0], [4, 1.1], [4, 6]]], V: [[[0, 6], [2, 0], [4, 6]]],
  W: [[[0, 6], [1.3, 0], [2.6, 4.4], [3.9, 0], [5.2, 6]]], Y: [[[0, 6], [2, 3], [4, 6]], [[2, 3], [2, 0]]], "'": [[[0, 6], [0, 4.6]]]
};
var GW = { I: 0, "'": 0, L: 3.5, E: 3.6, F: 3.6, M: 4.8, W: 5.2 };
function glyphW(c) { return c === ' ' ? 1.2 : (GW[c] == null ? 4 : GW[c]); }
/* o: {h: letter height, hex, k, out, wt: stroke weight in grid units, at: 0..1 along the edge, alb: painted instead of lit, stack: vertical} */
function letters(R, a, b, yBase, text, o) {
  var l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, nx = ty, ny = -tx, M = R.M, u = o.h / 6, wt = (o.wt || .95) * u, sp = 1.7 * u, out = o.out == null ? .8 : o.out;
  var L = o.alb ? R.L.trim(.12, '#ffffff', o.alb) : R.L.light(o.hex || '#fff4e2', o.k == null ? .9 : o.k), W = 0, i; text = text.toUpperCase();
  for (i = 0; i < text.length; i++) W += glyphW(text[i]) * u + (i < text.length - 1 ? sp : 0);
  if (!o.stack && W > l * (o.max || .92)) { var q = {}; for (var z in o) q[z] = o[z]; q.h = o.h * l * (o.max || .92) / W; q.max = Infinity; return letters(R, a, b, yBase, text, q); }   // max off: shrink ONCE. The shrunk width can round to a hair over the limit again; Safari then repeats this call for ever, with no error
  var s0 = l * (o.at == null ? .5 : o.at) - (o.stack ? 0 : W / 2), y = yBase;
  var pt = function (s, h) { return M.v(a[0] + tx * s + nx * out, h, a[1] + ty * s + ny * out, nx, 0, -ny, s, h, L); };
  for (i = 0; i < text.length; i++) { var g = GLYPH[text[i]], gw = glyphW(text[i]) * u, sx = o.stack ? s0 - gw / 2 : s0;
    (g || []).forEach(function (pl) { for (var j = 0; j < pl.length - 1; j++) { var p = pl[j], r = pl[j + 1], dx = (r[0] - p[0]) * u, dy = (r[1] - p[1]) * u, d = Math.hypot(dx, dy); if (d < 1e-4) continue;
      var ex = dx / d * wt * .42, ey = dy / d * wt * .42, qx = -dy / d * wt / 2, qy = dx / d * wt / 2, X0 = sx + p[0] * u - ex, Y0 = y + p[1] * u - ey, X1 = sx + r[0] * u + ex, Y1 = y + r[1] * u + ey;
      M.quad(pt(X0 - qx, Y0 - qy), pt(X1 - qx, Y1 - qy), pt(X1 + qx, Y1 + qy), pt(X0 + qx, Y0 + qy), nx, 0, -ny); } });
    if (o.stack) y -= o.h * 1.32; else s0 += gw + sp; }
  return W;
}

/* Harrah's Boulevard front: a white wall that swells to a scrolled gable over an arched screen, gold balls, and the globe with
   the name on top. Sizes judged from the 2022 photograph against the palms and the street rail (gable about 22 m, 3 m either way) */
function harrahsFront(R, a, b) {
  var l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, nx = ty, ny = -tx, N = 32, M = R.M, D = 1.6, back = 4;
  var Lw = R.L.trim(.08, '#fff4e6', '#e8e4da'), Ld = R.L.trim(.05, '#fff4e6', '#c4beb2'), Lg = R.L.trim(.02, '#ffe0a0', '#8f7a48');
  var top = function (s) { var x = Math.abs(s / l - .5) * 2, g = 12.2 + 9.4 * Math.pow(Math.max(0, 1 - x / .62), .9); return g + (x > .5 && x < .66 ? 1.4 * Math.sin((x - .5) / .16 * PI) : 0); };
  var P = function (s, h, o, n, L) { return M.v(a[0] + tx * s + nx * o, h, a[1] + ty * s + ny * o, n[0], n[1], n[2], s, h, L); }, F = [nx, 0, -ny], U = [0, 1, 0], B = [-nx, 0, ny];
  for (var i = 0; i < N; i++) { var s0 = l * i / N, s1 = l * (i + 1) / N, h0 = top(s0), h1 = top(s1), L = i % 2 ? Lw : Ld;
    M.quad(P(s0, 5, D, F, L), P(s1, 5, D, F, L), P(s1, h1 - 1.6, D, F, L), P(s0, h0 - 1.6, D, F, L), nx, 0, -ny);                                    // the ribbed wall
    M.quad(P(s0, h0 - 1.6, D + .7, F, Lw), P(s1, h1 - 1.6, D + .7, F, Lw), P(s1, h1, D + .7, F, Lw), P(s0, h0, D + .7, F, Lw), nx, 0, -ny);            // the thick moulded edge
    M.quad(P(s0, h0, D + .7, U, Lw), P(s1, h1, D + .7, U, Lw), P(s1, h1, -back, U, Lw), P(s0, h0, -back, U, Lw), 0, 1, 0);
    M.quad(P(s0, 9, -back, B, Ld), P(s1, 9, -back, B, Ld), P(s1, h1, -back, B, Ld), P(s0, h0, -back, B, Ld), -nx, 0, ny); }
  [[0, -1], [l, 1]].forEach(function (e) { var n = [tx * e[1], 0, -ty * e[1]], h = top(e[0]); M.quad(P(e[0], 5, D, n, Ld), P(e[0], 5, -back, n, Ld), P(e[0], h, -back, n, Ld), P(e[0], h, D, n, Ld), n[0], 0, n[2]); });
  // the arched screen
  var Ls = R.L.led(0, '#4a66ff', .8), Lr = R.L.trim(.14, '#fff4e6', '#f0ebe0'), m = l / 2, arch = function (k, w, h) { var an = PI * k / 14; return [m - Math.cos(an) * w, 5.4 + Math.sin(an) * h]; };
  for (i = 0; i < 14; i++) { var p = arch(i, 10, 8.4), q = arch(i + 1, 10, 8.4), p2 = arch(i, 11.2, 9.6), q2 = arch(i + 1, 11.2, 9.6);
    M.quad(P(p[0], 5.4, D + .3, F, Ls), P(q[0], 5.4, D + .3, F, Ls), P(q[0], q[1], D + .3, F, Ls), P(p[0], p[1], D + .3, F, Ls), nx, 0, -ny);
    M.quad(P(p[0], p[1], D + .6, F, Lr), P(q[0], q[1], D + .6, F, Lr), P(q2[0], q2[1], D + .6, F, Lr), P(p2[0], p2[1], D + .6, F, Lr), nx, 0, -ny); }
  var at = function (s, o) { return [a[0] + tx * s + nx * o, a[1] + ty * s + ny * o]; };
  var ball = function (s, h, r, o, L, seg) { var c = at(s, o), pr = []; for (var k = 0; k <= seg; k++) { var an = -PI / 2 + PI * k / seg; pr.push([Math.max(.01, Math.cos(an) * r), h + Math.sin(an) * r]); } R.lathe(c[0], c[1], pr, seg * 2, L); };
  [[-3.4, 16.6, 1], [3.4, 16.6, 1], [-6.6, 15.4, .8], [6.6, 15.4, .8], [0, 19.4, .8], [-12.6, 12.4, .9], [12.6, 12.4, .9]].forEach(function (g) { ball(m + g[0], g[1], g[2], D + .9, Lg, 5); });
  // the globe: violet above, teal below, on a short post
  var c = at(m, -.6), R0 = 3, hc = 26.2, up = [], dn = []; for (i = 0; i <= 5; i++) { var an = PI / 2 * i / 5; up.push([Math.max(.01, Math.cos(an) * R0), hc + Math.sin(an) * R0]); dn.push([Math.max(.01, Math.sin(an) * R0), hc - Math.cos(an) * R0]); }
  R.cyl(c[0], c[1], .5, 21, 23.6, 8, Lw); R.lathe(c[0], c[1], dn, 18, R.L.trim(.12, '#8fd8d0', '#2f7f7c')); R.lathe(c[0], c[1], up, 18, R.L.trim(.12, '#b9b4ff', '#6a63b4'));
  letters(R, a, b, hc - 1, "Harrah's", { h: 2.4, hex: '#f2f2ff', k: .9, out: 3.1 });
  ['#e06aa0', '#f0c040', '#f0c040', '#58b8b0'].forEach(function (h, k) { var q = at(m - 2.4 + k * 1.6, -.6); R.box(q[0], q[1], hc + 3 + (k === 1 || k === 2 ? .7 : 0), 1, .3, 1, Math.atan2(ty, tx) + .3, R.L.light(h, .5), R.L.light(h, .5)); });
  R.nPylon = (R.nPylon || 0) + 1;   // this is the resort's own sign: the scene puts up no other
}
/* =============================== helpers of 2026-12-23 (second round) =============================== */
/* a tilted sheet of steel: pts [x, y, h] (the first three set the plane, the rest follow it), walls down to y0 along every edge.
   o: {top, side: hex, foot: height of the walls' foot per edge {index: h}, ribs: [dx, dy, step], open: true = no walls} */
function steel(R, pts, y0, o) {
  var a = pts[0], b = pts[1], c = pts[2], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], d = ux * vy - uy * vx;
  var A = (uz * vy - uy * vz) / d, B = (ux * vz - uz * vx) / d, H = function (x, y) { return a[2] + A * (x - a[0]) + B * (y - a[1]); };
  var ring = K.orient(pts.map(function (p) { return [p[0], p[1]]; }), true), cx = K.centroid(ring), ctr = [cx[0], cx[1], y0 - 30], Lt = R.L.trim(.12, '#e4ebf4', o.top), Ls = R.L.trim(.06, '#ffe4c8', o.side || o.top);
  K.triangulate(ring, []).forEach(function (t) { facet(R, t.map(function (p) { return [p[0], p[1], H(p[0], p[1])]; }), ctr, function () { return Lt; }); });
  if (!o.open) ring.forEach(function (p, i) { var q = ring[(i + 1) % ring.length], f = o.foot && pts.reduce(function (z, w, k) { return w[0] === p[0] && w[1] === p[1] && o.foot[k] != null ? o.foot[k] : z; }, null), y = f == null ? y0 : f;
    facet(R, [[p[0], p[1], y], [q[0], q[1], y], [q[0], q[1], H(q[0], q[1])], [p[0], p[1], H(p[0], p[1])]], [cx[0], cx[1], y0], function () { return Ls; }); });
  if (o.ribs && !lite()) { // the standing seams of the sheet
    var l = Math.hypot(o.ribs[0], o.ribs[1]), dx = o.ribs[0] / l, dy = o.ribs[1] / l, nx = -dy, ny = dx, mn = 1e9, mx = -1e9, Lr = R.L.trim(.03, '#e4ebf4', K.mixHex(o.top, '#33373b', .42));
    ring.forEach(function (p) { var v = p[0] * nx + p[1] * ny; mn = Math.min(mn, v); mx = Math.max(mx, v); });
    for (var v = mn + o.ribs[2] * .6; v < mx; v += o.ribs[2]) { var hit = [];
      ring.forEach(function (p, i) { var q = ring[(i + 1) % ring.length], e = p[0] * nx + p[1] * ny - v, f = q[0] * nx + q[1] * ny - v; if ((e < 0) !== (f < 0)) { var t = e / (e - f); hit.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
      hit.sort(function (p, q) { return (p[0] - q[0]) * dx + (p[1] - q[1]) * dy; });
      for (var k = 0; k + 1 < hit.length; k += 2) { var g = hit[k], h = hit[k + 1], w = .16, z = .09;
        facet(R, [[g[0] - nx * w, g[1] - ny * w, H(g[0], g[1]) + z], [h[0] - nx * w, h[1] - ny * w, H(h[0], h[1]) + z], [h[0] + nx * w, h[1] + ny * w, H(h[0], h[1]) + z], [g[0] + nx * w, g[1] + ny * w, H(g[0], g[1]) + z]], ctr, function () { return Lr; }); } } }
  return H;
}
/* a wall panel with its own heights at either end */
function trap(R, a, b, ya0, yb0, ya1, yb1, L, out) {
  var l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, M = R.M, o = out || 0;
  var P = function (p, s, h) { return M.v(p[0] + nx * o, h, p[1] + ny * o, nx, 0, -ny, s, h, L); };
  M.quad(P(a, 0, ya0), P(b, l, yb0), P(b, l, yb1), P(a, 0, ya1), nx, 0, -ny);
}
/* tall window strips in pairs down a wall: one dark pane per two floors with a pale line between */
function strips(R, a, b, y0, y1, o) {
  var l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = o.margin == null ? 1.6 : o.margin, n = Math.max(1, Math.round((l - 2 * m) / o.bay)), w = (l - 2 * m) / n, at = function (s) { return [a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]; };
  for (var i = 0; i < n; i++) (o.pair ? [-o.pair / 2, o.pair / 2] : [0]).forEach(function (d) { var s = m + (i + .5) * w + d; if (o.skip && o.skip(s, l)) return;
    if (!o.floor) { panel(R, at(s - o.w / 2), at(s + o.w / 2), y0, y1, o.L, o.out || .16, 0); return; }
    var st = lite() ? o.floor * 2 : o.floor; for (var y = y0; y < y1 - 1; y += st) panel(R, at(s - o.w / 2), at(s + o.w / 2), y, Math.min(y1, y + st - .8), o.L, o.out || .16, 0); });
}
/* every low part nobody has drawn yet, under a pale roof: from the High Roller the roofs along here are white and grey */
function paleRest(R, o) {
  o = o || {}; fpsWhere(R, function (f) { return f.kind !== 'parking' && f.roof === 'flat' && f.t <= 35 && f.area > 150 && f.b < 1; }).forEach(function (f, k) { massRoof(R, f, k % 3 === 2 ? .05 : .005, { facade: 'podium', plant: .6, skylights: 0, clear: o.clear }); });
}

/* the Casino Royale street row along a -> b (south to north), read off the wide photograph of 2018: a pink house, a blue bay with a
   slate cone, a blue house with two gables and the tall sign tower, a sage house with a small turret, a stone corner block.
   Widths are shares of that photograph (3 m either way), heights are judged against the corner tower (3 m either way) */
function royaleRow(R, a, b) {
  var l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, nx = -ty, ny = tx, rot = Math.atan2(ty, tx), slate = '#555a62', white = R.L.trim(.14, '#fff2de', '#e9e6df');
  // out = metres toward the street (west); the street side is the left of a -> b
  var at = function (s, out) { return [a[0] + tx * s + nx * out, a[1] + ty * s + ny * out]; };
  var win = function (s, w, y0, y1, out, k) { var p = at(s + w / 2, out), q = at(s - w / 2, out); panel(R, p, q, y0 - .3, y1 + .3, white, .1, -.25); panel(R, p, q, y0, y1, R.L.light('#ffd9a0', k || .34), .2, 0); };
  var house = function (s0, s1, hex, eave, rise, wins, cross) { var w = s1 - s0, c = at((s0 + s1) / 2, -5), L = R.L.trim(.16, '#fff0dc', hex); R.box(c[0], c[1], 0, w, 12, eave, rot, L, R.L.roof(.9), true);
    var Lt = R.L.tile(slate, 0, .1); if (cross) R.gable(c[0], c[1], 12.8, w + .8, rot + PI / 2, eave, rise, Lt, { pediment: L }); else R.gable(c[0], c[1], w + .4, 13, rot, eave, rise, Lt, { pediment: L });
    var p = at(s1, 1), q = at(s0, 1); panel(R, p, q, eave - .5, eave, white, .3, 0); panel(R, p, q, 3.9, 4.5, white, .5, 0); panel(R, p, q, .3, 3.7, R.L.light('#ffdcae', .42), .15, .8);
    wins.forEach(function (x) { win(s0 + x, 2.2, 5.6, 8.4, 1); }); };
  house(16, 31, '#b590b0', 10, 5.6, [4, 11], true);
  house(45, 68, '#6885a4', 10.4, 6, [3, 19.6], false);
  [47.8, 64.6].forEach(function (s) { var g = at(s, -1.6); R.box(g[0], g[1], 10.4, 5, 5.4, 2.4, rot, R.L.trim(.16, '#fff0dc', '#6885a4'), R.L.roof(.9), true); R.gable(g[0], g[1], 6, 5.6, rot + PI / 2, 12.8, 2.8, R.L.tile(slate, 0, .1), { pediment: R.L.trim(.16, '#fff0dc', '#6885a4') }); win(s, 1.8, 11, 12.8, 1.1); });
  house(68, 79, '#a9b8a4', 9.4, 4.6, [3.4, 8], false);
  house(79, l - .5, '#c9c2b4', 9, 2, [3], false);
  // the slate cone on its blue bay
  var t = at(38, -1.4); R.cyl(t[0], t[1], 6.6, 0, 9.6, 10, R.L.trim(.16, '#fff0dc', '#7590ac')); R.cyl(t[0], t[1], 7.2, 9.4, 10, 10, white); R.cone(t[0], t[1], 7.2, 10, 9.4, R.L.tile(slate, 0, .1), 10); R.cyl(t[0], t[1], .7, 18.6, 20, 8, white);
  [30.4, 35.4, 40.6, 45.4].forEach(function (s, k) { if (k === 1 || k === 2) win(s, 2.6, 5.4, 8.4, 5.1); });
  // the small turret of the sage house
  t = at(72, 0); R.cyl(t[0], t[1], 1.9, 0, 11.4, 10, R.L.trim(.16, '#fff0dc', '#b9c6b4')); R.cone(t[0], t[1], 2.4, 11.4, 3.6, R.L.tile(slate, 0, .1), 10);
  // the sign tower: white posts, the blue sign down its front, a steep slate cap
  t = at(56.4, -2.6); R.box(t[0], t[1], 0, 9, 8, 20, rot, R.L.trim(.14, '#fff0dc', '#8099b2'), R.L.roof(.9)); [16.4, 19.6].forEach(function (y) { R.box(t[0], t[1], y, 10.6, 9.6, .7, rot, white, white); });
  var r = K.rect(t[0], t[1], 9.8, 8.8, rot), top = R.slope(r, 20.3, 5.4, 3.3, R.L.tile(slate, 0, .12)); R.cap(top, [], 25.7, white); R.box(t[0], t[1], 25.7, 1.6, 1.6, 1.5, rot, white, white);
  var sa = at(59.6, 1.6), sb = at(53.2, 1.6); panel(R, sa, sb, 9.6, 17.6, R.L.trim(.4, '#a8c8ff', '#2f74c4'), .3, 0); panel(R, sa, sb, 5, 9, R.L.led(0, '#5dc8ff', .7), .4, 0);
  [['Casino', .27], ['Royale', .73]].forEach(function (w) { letters(R, sa, sb, 16.1, w[0], { h: .98, wt: 1.25, hex: '#ffffff', k: .9, out: .6, stack: true, at: w[1] }); });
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
    R.mass(f, { facade: 'glass', color: col, albedo: '#5f8aa6', coat: .6, lit: .2, crown: 0, parapet: 1.6, plant: .35 });
    fins(R, f.o, cas ? cas.t + 2 : 6, f.t - 7, 13.6, { k: .26, color: '#dcebff', out: .7 });
    // pale blue spandrels between the fins, and the tan metal screen round the head of each tower (photographs of 2015, 2019, 2023)
    var y1 = (cas ? cas.t : 6) + 5, Ls = R.L.trim(.09, '#cfe2f4', '#8aabc0'), st = lite() ? 6.8 : 3.4;
    for (var y = y1; y < f.t - 9; y += st) f.o.forEach(function (p, i) { var q = f.o[(i + 1) % f.o.length]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 3) panel(R, p, q, y, y + (lite() ? 2.6 : 1.3), Ls, .2, 0); });
    if (f.t > 90) { var hr = K.offset(f.o, -.9); for (var z = f.t - 6; z < f.t + 2; z += 2) { R.walls(hr, z, z + 1.3, R.L.trim(.1, '#ffe6bc', '#b59f78'), z); R.band(hr, f.o, z + 1.3, z + 1.3, R.L.trim(.06, '#ffe6bc', '#b59f78')); } }
  });
  var main = towers[0] && towers.reduce(function (a, b) { return b.t > a.t ? b : a; });
  if (main) { var me = faceOf(main.o, [1, -.2], .5); if (me) letters(R, me.a, me.b, main.t - 5.4, 'Aria', { h: 5, hex: '#f6faff', k: .9, out: 1.6 }); }

  // the resort's tall screen by the Boulevard, broad side to the traffic (photograph of April 2026: about 80 m by the towers behind it,
  // 10 m either way; it stands on the free ground at the south corner of Crystals, placed by eye along the sight line of that photograph)
  if (siteClear(ctx.data, [[-92, -901], [-101, -901], [-83, -901]], 1.5)) R.pylon(-92, -901, 0, { h: 78, w: 18, d: 3, name: 'Aria', color: '#c8ccd2' });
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
    R.mass(f, { facade: 'glass', color: col, albedo: '#4d7488', coat: .6, lit: .2, crown: 0, parapet: 1.5, plant: .3 });
    // alternate bands of pale and dark glass at every floor (photographs of 2010 and 2015)
    var st = lite() ? 6.4 : 3.2, th = lite() ? 2.6 : 1.4, Lb = R.L.trim(.1, '#cfe4f4', '#8fb0c0');
    for (var y = 12; y < f.t - 1.5; y += st) f.o.forEach(function (p, i) { var q = f.o[(i + 1) % f.o.length]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 2.4) panel(R, p, q, y, y + th, Lb, .2, 0); });
  });
  var top = arcs.reduce(function (a, b) { return !a || b.t > a.t ? b : a; }, null);
  pools.forEach(function (p) { if (!p.fp) poolDeck(R, p, 3.5); });
  drawPools(R, pools, { loungers: true });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  WALDORF ASTORIA: slender blade of silver-blue glass striped with champagne metal, one dark   */
/*  lit slot at the sky lobby half way up (photographs of 2019 and 2021).                        */
/* ========================================================================================== */
SR.builders['waldorf-astoria'] = function (ctx) {
  var col = '#e6d2a6', R = K.begin(ctx, { color: col });
  var t = fpsWhere(R, function (f) { return f.kind === 'hotel'; })[0];
  if (t) {
    R.mass(t, { facade: 'glass', color: col, albedo: '#7f97ae', coat: .7, light: '#e8f0fa', lit: .24, crown: 0, parapet: 2, plant: .4 });
    // champagne metal stripes from ground to roof, a pane or two of glass between them
    t.o.forEach(function (p, i) { var q = t.o[(i + 1) % t.o.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 5) return; var Lm = [R.L.trim(.14, '#fff2e0', '#c2baa8'), R.L.trim(.1, '#fff2e0', '#9f998e')], Lb = R.L.trim(.1, '#dcebfa', '#8fa8bd');
      for (var y = 9; y < t.t; y += lite() ? 6.4 : 3.2) panel(R, p, q, y, y + (lite() ? 2.6 : 1.3), Lb, .12, 0);
      for (var s = 1.2, k = 0; s < l - 1.6; s += [3.2, 4.4, 2.8, 3.8][k % 4], k++) panel(R, [p[0] + (q[0] - p[0]) * s / l, p[1] + (q[1] - p[1]) * s / l], [p[0] + (q[0] - p[0]) * (s + 1.3) / l, p[1] + (q[1] - p[1]) * (s + 1.3) / l], 6, t.t + 2, Lm[k % 3 === 2 ? 1 : 0], .22, 0); });
    var slot = K.offset(t.o, -.4), mid = t.t * .49; R.walls(slot, mid, mid + 2.4, R.L.trim(0, '#000', '#2c3138'), mid); neon(R, t.o, [mid], '#ffc98a', .32, { out: .55, th: .4 });
  }
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  CRYSTALS: a low mall under big tilted sheets of brushed steel. The sheets stand where the roof     */
/*  photograph of March 2010 and the street photograph of July 2015 put them: both cameras were      */
/*  found from the towers in view, so plan positions are good to about 6 m and heights to about 4 m. */
/* ========================================================================================== */
SR.builders['crystals'] = function (ctx) {
  var col = '#c9d3e2', R = K.begin(ctx, { color: '#b8c2d0' });
  var m = fpsWhere(R, function (f) { return f.area > 5000; })[0];
  if (m) {
    var y0 = 9, B = '#d9dcde', S = '#bfc3c6', G = '#999ea2', D = '#63686d', X = '#2e3033';
    var mi = R.mass(m, { facade: 'stone', lit: 'blank', albedo: '#878c91', light: '#ffe8d0', wash: .5, crown: 0, top: y0, parapet: .5, plant: 0, roof: 'none' }); R.cap(mi.ring, mi.holes, mi.y, R.L.trim(.08, '#e4ebf4', '#7f858a'));
    // the north crystal at the corner of Harmon: grey seamed roof, silver wall to the Boulevard with the black studded shopfront
    steel(R, [[-81.6, -738.6, 18], [-78.6, -757, 21.5], [-126, -761, 17], [-146, -747, 13.5]], y0, { top: G, side: B, foot: { 0: 0, 1: 0, 3: 0 }, ribs: [1, .1, 5] });
    steel(R, [[-78.6, -757, 21.5], [-89, -777, 12], [-126, -761, 17]], y0, { top: S, side: D, foot: { 1: 0 } });
    trap(R, [-78.6, -757], [-80.7, -744.4], .4, .4, 13.6, 16.4, R.L.trim(.03, '#fff', X), .3); trap(R, [-87.6, -774.4], [-78.6, -757], .4, .4, 5.5, 13.6, R.L.trim(.03, '#fff', X), .3);
    trap(R, [-78.6, -756], [-80.5, -745.6], .5, .5, 3.4, 3.4, R.L.light('#ffe2b8', .4), .45);
    // the dark blade over the Boulevard entrance, its tip to the north, and the glass wall under it
    var pS = [-78.5, -791, 13], pN = [-76.5, -763.5, 28], pB = [-87, -765, 15], pK = [-120, -773, 13.4], pc = [-91, -773, 16.5];
    facet(R, [pS, pN, pK], pc, function () { return R.L.trim(.12, '#e4ebf4', B); });
    [[pS, pN, pB], [pN, pB, pK], [pS, pB, pK]].forEach(function (f) { facet(R, f, pc, function () { return R.L.trim(.02, '#ffd8b0', X); }); });
    panel(R, [-92.2, -789.2], [-80.6, -763.9], .2, 12.4, R.L.glassRoof('#a9d8d0', .2), .5, 0);
    // the big silver crystal south of the entrance: a pale skin with a scaled panel set in it, lit doorway at the foot
    steel(R, [[-79, -785.5, 26], [-78.4, -816, 27.5], [-115, -820, 21], [-124, -794, 17]], y0, { top: B, side: S, foot: { 0: 0, 1: 0 }, ribs: [1, .25, 6] });
    trap(R, [-78.4, -812], [-78.9, -790], .3, .3, 17, 22, R.L.trim(.12, '#ffe6d0', '#a9adb1'), .35);
    trap(R, [-78.5, -807], [-78.8, -793], .3, .3, 3.4, 3.4, R.L.light('#ffe2b8', .5), .5);
    // the south crystal: a dark wall that climbs from the entrance side to a point, silver planes falling back behind it
    var pk = [-78.6, -857, 26.5], lo = [-82.5, -814, 8.5], bk = [-112, -822, 18], b2 = [-128, -838, 20], c1 = [-100, -838, 9];
    facet(R, [pk, lo, [-84, -822, 0], [-78.8, -851, 0]], c1, function () { return R.L.trim(.05, '#ffe4c8', D); });
    facet(R, [pk, lo, bk], c1, function () { return R.L.trim(.12, '#e4ebf4', B); }); facet(R, [pk, bk, b2], c1, function () { return R.L.trim(.12, '#e4ebf4', S); });
    steel(R, [pk, b2, [-140, -868, 13], [-88, -893, 8]], y0, { top: S, side: D, ribs: [.35, 1, 4.5] });
    panel(R, [-79, -846], [-83.6, -824], .8, 6.4, R.L.glassRoof('#c8d6da', .16), .5, 0); panel(R, [-79, -846], [-83.6, -824], .5, 3, R.L.light('#ffe6c4', .35), .6, 1);
    facet(R, [pk, [-88, -893, 8], [-85, -898, 0], [-79, -862, 0]], c1, function () { return R.L.trim(.05, '#cfe4ea', '#4b5a60'); });
    for (var g = .2; g < .95; g += .2) { var gx = pk[0] + (-86 - pk[0]) * g, gy = pk[1] + (-895 - pk[1]) * g; R.box(gx - .1, gy, 0, .35, .35, 26 - 19 * g, 0, R.L.trim(.1, '#e4ebf4', B), R.L.trim(.1, '#e4ebf4', B)); }
    // the gable behind it, with its big dark window to the west
    var A = [-98, -842, 25], gB = [-84, -838, 23], gL = [-100, -823, 13], gR = [-135, -829, 13], gc = [-104, -834, 14];
    facet(R, [A, gL, gR], gc, function () { return R.L.trim(.1, '#e4ebf4', '#aeb2b5'); }); facet(R, [A, gB, gL], gc, function () { return R.L.trim(.12, '#e4ebf4', B); }); facet(R, [A, gB, [-112, -852, 13], gR], gc, function () { return R.L.trim(.12, '#e4ebf4', S); });
    // the flat sheet in the middle, and the white-framed skylight
    steel(R, [[-126, -761, 15], [-131, -790, 17], [-166, -774, 13], [-150, -756, 13]], y0, { top: B, side: G });
    steel(R, [[-133, -796, 20], [-160, -799, 14], [-166, -776, 14]], y0, { top: B, side: S });
    facet(R, [[-138, -794, 19.1], [-157, -796, 14.9], [-161, -780.5, 14.9]], [-150, -790, 0], function () { return R.L.glassRoof('#b8d4d4', .1); });
    // the bright triangle, the seamed darker one over its glass, the dark-sided box with the lamps
    steel(R, [[-140, -757, 21], [-189, -762, 16], [-196, -739, 10.5], [-183, -734, 11]], y0, { top: '#e6e8e9', side: S, ribs: [1, -.35, 4] });
    steel(R, [[-184, -746, 21], [-196, -764, 17.4], [-213, -751, 14], [-211, -742, 13]], y0, { top: G, side: '#8fa6a8', ribs: [1, .15, 2.6] });
    steel(R, [[-175, -768, 15], [-158, -794, 15], [-178, -799, 15], [-191, -767, 15]], y0, { top: G, side: X });
    // the largest sheet of all, over the west end
    steel(R, [[-171, -788, 21], [-218, -748, 17.9], [-252, -746.5, 15.7], [-253.8, -721.4], [-257, -711.5], [-270, -711.6], [-270, -738.6], [-280.4, -752], [-268, -789.5], [-212, -796]], y0, { top: B, side: S, ribs: [.75, -.66, 7] });
    steel(R, [[-158, -819, 19], [-206, -801, 15], [-236, -808, 11], [-184, -827, 11.4]], y0, { top: S, side: G });
    steel(R, [[-208, -800, 14], [-264, -793, 12.5], [-272, -811, 11], [-254, -825, 11.2], [-238, -808]], y0, { top: G, side: D, ribs: [.3, 1, 4.5] });
    steel(R, [[-128, -839, 15], [-141, -831, 13], [-142, -868, 11], [-126, -874, 11]], y0, { top: S, side: G });
    R.glow(m.c[0], m.c[1], y0 + 1, 110, 80, 0, '#c9d8ff', .05);
  }
  R.nPylon = (R.nPylon || 0) + 1;   // no free-standing sign stands in front of the mall in either street photograph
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
    // a balcony slab with a pale front at every floor, as in the photographs of 2024 and 2026
    var st = lite() ? 7 : 3.5, Ls = R.L.trim(.03, '#c8d4ea', '#9aa2ab'), out = K.offset(f.o, -.9);
    for (var y = (pod ? pod.t : 10) + 3; y < f.t - 8; y += st) { R.walls(out, y, y + (lite() ? 2.6 : 1.3), Ls, y); R.band(out, f.o, y + (lite() ? 2.6 : 1.3), y + (lite() ? 2.6 : 1.3), Ls); }
  });
  // the hall between the towers is a pale panelled block, not blue glass (photograph of May 2026)
  mid.forEach(function (f) { massRoof(R, f, .005, { facade: 'stone', light: '#ffeef2', albedo: '#cfcac8', lit: 'blank', wash: .25, crown: 0, parapet: 1, plant: .7 }); });
  var east = towers.reduce(function (a, b) { return !a || b.c[0] > a.c[0] ? b : a; }, null);
  towers.forEach(function (f) { var ne = faceOf(f.o, [f === east ? 1 : 0, f === east ? 0 : 1], .6); if (ne && f !== east) { var x9 = ne.b[0] + .5, e9 = null; edgesFacing(f.o, [0, 1], .35, function (a, b, l) { if (a[0] <= x9 && (!e9 || l > e9.l)) e9 = { a: a, b: b, l: l }; }); if (e9 && e9.l > 14) ne = e9; else e9 = null; ne.end = !!e9; } if (ne) letters(R, ne.a, ne.b, f.t - 4.6, 'The Cosmopolitan', { h: 4.4, out: 1.5, hex: '#f4f7ff', k: .95, max: f === east || ne.end ? .9 : .42, at: f === east || ne.end ? .5 : .74 }); });
  // the Boulevard tower's crown carries screens on its north and south faces
  // and rises to a dark edge on the Boulevard side (photograph of April 2026)
  if (east) { var eb = K.obb(east.o), xs = east.o.map(function (p) { return p[0]; }), xe = Math.max.apply(null, xs), xw = Math.min.apply(null, xs), hOf = function (x) { return east.t + 1.4 + 6.6 * (x - xw) / (xe - xw); }, Lk = R.L.trim(.03, '#c8d4ea', '#17191e');
    [[0, 1], [0, -1]].forEach(function (d) { var e = faceOf(east.o, d, .7); if (!e) return; trap(R, e.a, e.b, east.t - 5, east.t - 5, hOf(e.a[0]), hOf(e.b[0]), Lk, .4);
      var a1 = [e.a[0] + (e.b[0] - e.a[0]) * .05, e.a[1] + (e.b[1] - e.a[1]) * .05], b1 = [e.a[0] + (e.b[0] - e.a[0]) * .95, e.a[1] + (e.b[1] - e.a[1]) * .95]; trap(R, a1, b1, east.t - 4, east.t - 4, hOf(a1[0]) - 1.2, hOf(b1[0]) - 1.2, R.L.led(0, '#fff', .55), .6);
      trap(R, e.b, e.a, east.t, east.t, hOf(e.b[0]), hOf(e.a[0]), Lk, .2); });
    var ee = faceOf(east.o, [1, 0], .7); if (ee) { trap(R, ee.a, ee.b, east.t - .5, east.t - .5, hOf(ee.a[0]), hOf(ee.b[0]), Lk, .4); trap(R, ee.b, ee.a, east.t, east.t, hOf(ee.b[0]), hOf(ee.a[0]), Lk, .2); } }
  // the end of the west tower under the name is smooth glass without balconies (same photograph)
  towers.forEach(function (f) { if (f === east) return; var e = faceOf(f.o, [0, 1], .6); if (!e) return; var xc = e.b[0] + .5, Ln = R.facade('glass', { H: f.t, crown: 0, lit: .16, albedo: '#56708c', coat: .6, light: '#cfe0f4' });
    edgesFacing(f.o, [0, 1], .35, function (a, b) { if (b[0] >= xc) return; var t = a[0] > xc ? (a[0] - xc) / (a[0] - b[0]) : 0; panel(R, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], b, (pod ? pod.t : 10) + 2, f.t + 1.2, Ln, 1.15, -.2); }); });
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
    // the casino's Boulevard front: two waving ribbons of silver bubbles with a dark gap between (photographs of May 2026)
    var bub = function (a, b) { var y = (a[1] + b[1]) / 2; return Math.max(a[0], b[0]) < 12 && y > -617 && y < -517; }, run = 0, hexes = 0;
    mall.o.forEach(function (a, i) { var b = mall.o[(i + 1) % mall.o.length]; if (!bub(a, b)) return; var l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, nx = ty, ny = -tx;
      var Lw = R.L.trim(.1, '#cfe0f4', '#5e6873'); panel(R, a, b, 5.2, 10.2, Lw, .9, 0); panel(R, a, b, 10.2, 11.6, R.L.trim(0, '#000', '#24272c'), .3, 0); panel(R, a, b, 11.6, mall.t + 1.4, Lw, 1.1, 0);
      panel(R, a, b, mall.t + 1.4, mall.t + 1.9, R.L.trim(.2, '#cfe0f4', '#aeb8c2'), 1.2, 0);
      var g = lite() ? 3 : 2, r = g * .42, c0 = Math.ceil(run / g); for (var c = c0; c * g < run + l; c++) { var s = c * g - run, odd = c % 2; if (s < r * .6 || s > l - r * .6) continue;
        [[5.2, 10.2, .98], [11.6, mall.t + 1.2, 1.18]].forEach(function (z) { for (var y = z[0] + g * (odd ? .95 : .5); y < z[1] - r; y += g * .92) {
          var L = R.L.trim(.16, ['#bfe8e0', '#cfe0f4', '#b8c8ff'][(c + Math.round(y)) % 3], ['#c3cdd6', '#b2bdc8', '#d2dae0'][(c * 7 + Math.round(y * 3)) % 3]), v = []; hexes++;
          for (var q = 0; q < 6; q++) { var an = q * PI / 3, u = s + Math.cos(an) * r; v.push(R.M.v(a[0] + tx * u + nx * z[2], y + Math.sin(an) * r, a[1] + ty * u + ny * z[2], nx, 0, -ny, u, y, L)); }
          for (q = 1; q < 5; q++) R.M.tri(v[0], v[q], v[q + 1], nx, 0, -ny); } }); }
      run += l; });
    // LED screens on the Boulevard faces
    edgesFacing(mall.o, [-1, 0], .3, function (a, b, l) { if (l > 6 && !bub(a, b) && Math.min(a[0], b[0]) < 45) panel(R, a, b, 3.5, mall.t - 2.5, R.L.led(0, '#fff', .95), .4, .8); });
    edgesFacing(mall.o, [0, -1], .7, function (a, b, l) { if (l > 10 && Math.min(a[0], b[0]) < 60) panel(R, a, b, 3.5, mall.t - 2.5, R.L.led(0, '#fff', .95), .4, .8); });
    // the Miracle Mile: the gap around the theatre roofed with a glowing skylight ring
    if (th && mall.h.length) {
      var hr = K.orient(mall.h[0].slice(), true);
      if (K.inRing(th.c, hr)) R.cap(K.offset(hr, -.15), [], mall.t - 3, R.L.roof(.05));   // the mall round the theatre is roofed with plain sheet, not glass
    }
    pools.forEach(function (p) { if (p.fp === mall) poolDeck(R, p, 6, K.offset(mall.o, 1.5)); });
  }
  drawPools(R, pools, { roofLoungers: true });
  if (th) {
    R.mass(th, { facade: 'podium', color: '#ffb36b', plant: .5, parapet: 1 });
    R.walls(K.offset(th.o, -.35), th.t - 6, th.t - 1.5, R.L.led(0, '#fff', .85), th.t - 6);
  }
  towers.forEach(function (f) {
    var big = f.t > 100, base = mall ? mall.t : 0;
    massRoof(R, f, .005, { facade: 'stone', lit: big ? 'blank' : .3, light: '#fff0d6', albedo: '#e6dfd0', crown: 6, cornice: { h: 1.1, out: .7 }, parapet: .8, plant: big ? 0 : .5 });
    // the tall tower's windows are dark strips in pairs, longer under the roof; the ends of the wings have one row of wide panes there.
    // The two low wings keep small windows under a row of arches (photographs of 2024 and May 2026)
    var Lg = R.facade('glass', { H: f.t, crown: 0, lit: .2, albedo: '#262b33', coat: .2, light: '#ffe0b0' }), Lc = R.L.trim(.2, '#fff0d6', '#efe8d8');
    if (big) { var zc = f.t - 21, rg = K.offset(f.o, -.8); R.walls(rg, zc, zc + 1.2, Lc, zc); R.band(rg, f.o, zc + 1.2, zc + 1.2, Lc); }
    f.o.forEach(function (a, i) { var b = f.o[(i + 1) % f.o.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 7) return;
      if (!big) { strips(R, a, b, f.t - 13, f.t - 5, { bay: 3.4, w: 1.9, L: Lg, margin: .8 }); panel(R, a, b, f.t - 15, f.t - 14.2, Lc, .5, 0); return; }
      var ea = Math.abs(a[1] + 546) > 70, eb2 = Math.abs(b[1] + 546) > 70, wide = function (s, L) { return l > 40 && ((ea && s < 26) || (eb2 && s > L - 26)); };
      strips(R, a, b, base + 17, zc - 1, { bay: 5.6, pair: 2.7, w: 1.75, floor: 9.4, L: Lg }); strips(R, a, b, base + 2, base + 14, { bay: 3.6, w: 1.5, floor: 3.1, L: Lg });
      strips(R, a, b, zc + 2.6, f.t - 3.4, { bay: 5.6, pair: 2.6, w: 1.7, L: Lg, skip: wide });
      if (l > 40) { strips(R, a, b, zc + 2.6, f.t - 9, { bay: 5.6, pair: 2.5, w: 1.35, floor: 5.2, L: Lg, skip: function (s, L) { return !wide(s, L); } }); strips(R, a, b, f.t - 7.6, f.t - 2.6, { bay: 5.6, w: 4.8, L: Lg, skip: function (s, L) { return !wide(s, L); } }); } });
    if (big) { // the dark glass corner toward the Boulevard, a tall picture on its north side
      var P0 = [100.9, -492.6], P1 = [74.7, -545.8], P2 = [91.1, -580.3], on = function (p, q, d) { var L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / L, p[1] + (q[1] - p[1]) * d / L]; };
      panel(R, P1, on(P1, P2, 7), base + 24, zc - 1.5, Lg, .5, 0); panel(R, on(P1, P0, 11), P1, base + 24, zc - 1.5, R.L.led(0, '#fff', .5), .5, 0); }
    if (mall) R.floods(f.o, mall.t + .05, { off: 1.2 });
  });
  var tall = towers.reduce(function (a, b) { return !a || b.t > a.t ? b : a; }, null);
  // the name stands in gold on the roof edge either side of the Boulevard corner (photographs of 2024 and 2026)
  if (tall) R.noRoofName = true;   // the standing name does that work; the painted one behind it made both hard to read
  if (tall) { letters(R, [101, -493], [75, -546], tall.t + 1.2, 'Planet', { h: 6.6, wt: 1.1, hex: '#ffb02c', k: 1, at: .68, max: .6 }); letters(R, [75, -546], [91.5, -580.5], tall.t + 1.2, 'Hollywood', { h: 6.6, wt: 1.1, hex: '#ffb02c', k: 1, at: .56, max: .86 }); }
  pylonAt(R, [[-12, -600], [-10, -620], [-10, -580], [-8, -660]], PI / 2, { h: 26, w: 10, name: 'Planet Hollywood' });
  var park = R.at(391, -552); if (park && park.kind === 'parking') R.parking(park);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  ELARA: a tall slim slab of blue mirror glass, a red glass wedge folded down its west end,   */
/*  the owner's name in white under the roof (photographs of 2015 and 2019).                    */
/* ========================================================================================== */
SR.builders['elara'] = function (ctx) {
  var col = '#9cc4ea', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var t = fpsWhere(R, function (f) { return f.kind === 'hotel'; })[0];
  var pod = fpsWhere(R, function (f) { return f.t < 30 && f.kind !== 'hotel'; })[0];
  if (pod) R.mass(pod, { facade: 'podium', plant: .7, clear: (t ? clearFor(t, 6) : []).concat(poolClear(pools, 6)) });
  if (t) {
    R.mass(t, { facade: 'glass', color: col, albedo: '#3f7cb4', light: '#cfe4ff', coat: .75, lit: .14, crown: 0, parapet: 3.4, plant: .3, helipad: false });
    // floor lines of the curtain wall: pale blue spandrels the evening light can catch
    var y0 = pod ? pod.t : 0, step = lite() ? 12.8 : 6.4, Lf = R.L.trim(.08, '#c4dcf4', '#7aa8cc');
    t.o.forEach(function (p, i) { var q = t.o[(i + 1) % t.o.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 10) return;
      for (var y = y0 + 6; y < t.t; y += step) panel(R, p, q, y, y + (lite() ? 2.6 : 1.3), Lf, .12, 0); });
    // the dark plant room behind the parapet
    var bb = K.obb(t.o); R.box(bb.cx + 2, bb.cy, t.t, bb.w * .34, bb.d * .5, 7, bb.rot, R.L.trim(.02, '#8899aa', '#33383f'), R.L.roof(.05));
    // the red wedge: a narrow foot low on the west wall, widening and leaning out toward the roof, open at the balcony floors
    var w = 284, yS = -683.4, yN = -668.6, lean = function (h) { return w - .6 - 9 * Math.max(0, (h - 82) / 104); };
    var south = function (h) { return yS + 5.6 * Math.max(0, 1 - (h - 82) / 104); }, north = function (h) { return yN - 6.4 * Math.max(0, 1 - (h - 82) / 104); };
    var Lr = function (nn) { return nn[0] < -.6 ? R.L.trim(.07, '#ff8a7a', '#b3222a') : R.L.trim(.03, '#ff8a7a', '#7e1a20'); };
    [[82, 155], [168, 188]].forEach(function (z) { var A = z[0], B = z[1], c = [w + 2, (yS + yN) / 2, (A + B) / 2], xi = w + .4;
      facet(R, [[lean(A), south(A), A], [lean(A), north(A), A], [lean(B), north(B), B], [lean(B), south(B), B]], c, Lr);
      facet(R, [[xi, south(A), A], [lean(A), south(A), A], [lean(B), south(B), B], [xi, south(B), B]], c, Lr);
      facet(R, [[xi, north(A), A], [lean(A), north(A), A], [lean(B), north(B), B], [xi, north(B), B]], c, Lr);
      facet(R, [[xi, south(B), B], [xi, north(B), B], [lean(B), north(B), B], [lean(B), south(B), B]], c, Lr);
      facet(R, [[xi, south(A), A], [xi, north(A), A], [lean(A), north(A), A], [lean(A), south(A), A]], c, Lr); });
    // two dark slots run up the south face, each with three short balconies near the top (photograph of July 2015)
    var fs = faceOf(t.o, [0, -1], .8); if (fs) [.5, .8].forEach(function (k, n) { var px = fs.a[0] + (fs.b[0] - fs.a[0]) * k, py = fs.a[1] + (fs.b[1] - fs.a[1]) * k; panel(R, [px - .6, py], [px + .6, py], 40, t.t - 12, R.L.trim(0, '#000', '#1d2733'), .3, 0);
      for (var q = 0; q < 3; q++) R.box(px, py - 1, t.t - 26 - n * 4 + q * 5, 7, 2.2, 1, 0, R.L.trim(.06, '#cfe4ff', '#39434e'), R.L.trim(.06, '#cfe4ff', '#8f9aa4')); });
    for (var g = 157; g < 168; g += 3.4) R.box(w - 3.2, -676, g, 7.2, 14, .5, 0, R.L.trim(.12, '#e8f2ff', '#cfd6da'), R.L.trim(.06, '#e8f2ff', '#cfd6da'));
    [[0, 1], [0, -1]].forEach(function (d) { var e = faceOf(t.o, d, .8); if (e) letters(R, e.a, e.b, t.t - 6.5, 'Hilton Grand Vacations', { h: 6, hex: '#f4f7ff', k: .8, max: .6, at: d[1] > 0 ? .7 : .3 }); });
  }
  pools.forEach(function (p) { if (!p.fp) poolDeck(R, p, 3); });
  drawPools(R, pools, { loungers: true });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  HORSESHOE (formerly Bally's): the dark glass slab with cream piers, sand end walls and a     */
/*  blue glass crown; the west tower, since 2024 the Versailles Tower of Paris Las Vegas, cream   */
/*  under a blue mansard (photographs of June 2024 and September 2026); the low casino toward     */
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
    if (f.area < 4000) { // the Versailles Tower: the approved plans make it 17 feet taller with the new roof
      slab(R, f, { glass: '#2c3542', coat: .25, light: '#fff0d4', lit: .26, wall: '#e8dabc', y0: 0, minLen: 25, floor: 3.1, band: 1.3, band2: '#565b62', bay: 4.2, pier: 1.1, pierColor: '#e8dabc',
        fascia: 7, fasciaWin: true, gap: 0, margin: 2.4, par: .8, plant: .3, mansard: { type: 'mansard', h: 5.2, inset: 2.6, color: '#4f74a6', uplight: .3 } });
      for (var by = 8; by < f.t - 7; by += 3.1) R.box(38.6, -174.5, by, 2.6, 8, 1.2, 0, R.L.trim(.08, '#fff0d4', '#f0ece2'), R.L.trim(.05, '#fff0d4', '#cfcabf'));   // the new balconies on the Boulevard end
      return; }
    slab(R, f, { glass: '#26324a', coat: .4, light: '#fff0d4', lit: .26, wall: '#dccca8', y0: low.length ? low[0].t : 0, minLen: 24, floor: 3.1, band: 1.3, band2: '#4b525e', bay: 4.3, pier: .9, pierColor: '#e0d4b8', fascia: 0, gap: 6, margin: 2.4, plant: .5, clear: clear });
    // the crown: a band of blue glass all the way round, a pale balcony line under it
    var cr = K.offset(f.o, -1), Lc = R.facade('glass', { H: 7, crown: 0, lit: .1, albedo: '#4f8ab4', coat: .7, light: '#cfe6ff' });
    R.walls(cr, f.t - 5, f.t + 1.4, R.L.trim(.05, '#bfe0ff', '#5d93ba'), f.t - 5); R.band(cr, f.o, f.t + 1.4, f.t + 1.4, R.L.trim(.04, '#dfefff', '#8fb2c8')); R.walls(K.offset(f.o, -.8), f.t - 6.4, f.t - 5, R.L.trim(.08, '#fff0d4', '#e8dfca'), f.t - 6.4);
    // the name down the west end
    R.walls(K.rect(208.6, -84.5, 3, 7, 0), low.length ? low[0].t : 0, f.t + 5, R.facade('stone', { H: f.t + 5, crown: 0, lit: 'blank', albedo: '#cbb48a', light: '#fff0d4' }), 0); R.cap(K.rect(208.6, -84.5, 3, 7, 0), [], f.t + 5, R.L.roof(.05));
    letters(R, [207.1, -81], [207.1, -88], f.t + .6, 'Horseshoe', { h: 3.6, hex: '#ffe9c0', k: .85, out: .3, stack: true });
    R.floods(f.o, low.length ? low[0].t + .05 : 0, { off: 1.3, glow: false });
  });
  // the enclosed walkway from the second floor of the Versailles Tower over the service road to Paris. That it exists is published;
  // its exact place is not on any page we could open: drawn plain, from the lift core to the wall opposite (assumed)
  // HELD BY THE LEAD, 2026-12-23: not drawn until its place and look are on a page we can open (nothing invented); the owner is asked
  if (false && R.at(120, -175)) { var bw = [[115.5, -217], [115.5, -186], [120.5, -186], [120.5, -217]], bk = K.orient(bw, true), Lb = R.L.trim(.12, '#fff0d4', '#dccfb2'); R.walls(bk, 5.4, 9.6, Lb, 5.4); R.cap(bk, [], 9.6, R.L.roof(.005)); R.cap(bk, [], 5.4, Lb, true);
    [[[120.5, -216], [120.5, -199]], [[115.5, -199], [115.5, -216]]].forEach(function (e) { panel(R, e[0], e[1], 6.6, 8.8, R.facade('glass', { H: 10, crown: 0, lit: .7, albedo: '#3a4652', light: '#ffe6c0' }), .1, .6); }); }
  // the porte-cochere: a deep canopy on round columns with a white ribbed vault along it (photograph of June 2024)
  var pc = R.fps.filter(function (f) { return !R.used[f.i] && f.b > 2.5 && f.area > 2000; })[0];
  if (pc) { R.use(pc); var pb = K.obb(pc.o); R.canopy(pc.o, 5.2, 8, { color: '#e8dcc0', top: '#dfe6ea', fascia: .4, soffit: .6 }); R.cap(K.offset(pc.o, .8), [], 8.02, R.L.roof(.005));
    R.barrel(pb.cx, pb.cy, pb.w * .92, 17, pb.rot, 8, 4.6, R.L.trim(.12, '#eef4f4', '#dfe4e0'), 10); }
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
    // three floors of open terraces: pale concrete floor edges in front of dark glass (the contractor's pictures, 2023)
    var Lg = R.L.trim(0, '#000', '#2b3138'), Le = R.L.trim(.12, '#eaf0ff', '#cfd2d2'), ot = K.offset(f.o, -1.4);
    if (f.area > 1200) { f.o.forEach(function (p, i) { var q = f.o[(i + 1) % f.o.length]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 14) panel(R, p, q, 4.6, f.t - .8, Lg, .15, 0); });
      for (var e = 4.4; e < f.t; e += (f.t - 4.4) / 2 - .3) { R.walls(ot, e, e + .9, Le, e); R.band(ot, f.o, e + .9, e + .9, Le); } }
  });
  // the race's logo as a lit screen on the south-west roof (ENR: 28,000 square feet; its night picture shows that end glowing red)
  var main = outer[0];
  if (main) {
    var bb = K.obb(main.o), an = 49.5 * PI / 180, ca = Math.cos(an), sa = Math.sin(an), LX = 92, LY = 25, yS = Math.max.apply(null, outer.map(function (f) { return f.t; })) + 1.1, U = 78 / 4;
    var at = function (u, v) { return [909 + (u - 2) * U * ca - (v - .5) * U * sa, -625 + (u - 2) * U * sa + (v - .5) * U * ca]; };
    R.box(909, -625, yS - .5, LX, LY, .5, an, R.L.trim(.05, '#fff', '#3a3e44'), R.L.trim(.02, '#fff', '#15171b'));
    // HELD BY THE LEAD, 2026-12-23: the logo itself (another company's mark, drawn by eye) is not drawn until the owner says; the screen stays as a plain plate
    if (false) [[[0, 0], [.46, 0], [.86, .5], [1.02, .6], [1.25, .64], [2.62, .64], [2.98, 1], [1.3, 1], [1.02, .95], [.8, .84]], [[.62, 0], [1.08, 0], [1.24, .2], [1.42, .26], [2.24, .26], [2.54, .56], [1.4, .56], [1.14, .5], [.98, .4]], [[2.36, 0], [2.9, 0], [3.9, 1], [3.36, 1]]].forEach(function (g) {
      R.cap(K.orient(g.map(function (q) { return at(q[0], q[1]); }), true), [], yS + .06, R.L.light('#f02a1e', .4)); });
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
/*  THE VANDERPUMP HOTEL (The Cromwell until 2026): small gold boutique block at the corner, its  */
/*  rooftop pool on top; the sign wall and the white drum at the Boulevard end (photograph of     */
/*  September 2026).                                                                             */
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
    // the Boulevard end: a blank gold-lit wall with the name, a black sign band over it, the white drum at its north corner
    var wa = [-10.6, 23.5], wb = [-12.6, -7.5], Lg = R.L.trim(.3, '#ffcf88', '#e4cc98');
    panel(R, wa, wb, 7, h.t - 2.6, Lg, 1.2, 0); panel(R, wa, wb, h.t - 2.6, h.t + 2.2, R.L.trim(0, '#000', '#17161a'), 1.5, 0);
    [[9, 9.8], [h.t - 6.4, h.t - 5.6]].forEach(function (z) { panel(R, wa, wb, z[0], z[1], R.L.trim(.5, '#ffd9a0', '#efe2c4'), 1.35, 2.6); });
    letters(R, wa, wb, 22, 'Vanderpump', { h: 3.4, wt: 1.2, hex: '#fff8ff', k: 1.1, out: 1.5, max: .74 }); letters(R, wa, wb, 18, 'Hotel', { h: 1.9, hex: '#fff8ff', k: 1.1, out: 1.5 });
    letters(R, wa, wb, h.t - 1.4, 'The Vanderpump Hotel', { h: 1.8, hex: '#fff8ff', k: 1.1, out: 1.8, max: .8 });
    var Lw = R.L.trim(.2, '#ffe2b4', '#ece6da'); R.cyl(-7.5, 28.5, 5.2, h.t - 7, h.t + 5.4, 20, Lw, R.L.roof(.005)); R.cyl(-7.5, 28.5, 5.4, h.t - 1.6, h.t + .2, 20, R.L.trim(0, '#000', '#3c4650'));
  }
  drawPools(R, pools, { roofLoungers: true });
  R.nPylon = (R.nPylon || 0) + 1;   // the sign wall is the hotel's own sign: no pylon stands here in the photograph of 2026
  var park = fpsWhere(R, function (f) { return f.kind === 'parking'; })[0]; if (park) R.parking(park);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/* the timeshare hotel at the east end of the garden: white wings, two dark red towers either side of a white middle bay
   with a tall window, and a crown of four fins (photographs from the High Roller, 2019) */
function timeshare(R, f) {
  massRoof(R, f, .005, { facade: 'stone', albedo: '#e2e2e0', light: '#eef0ff', lit: .22, crown: 0, parapet: 1.2, plant: .5, wash: .7 });
  var Lm = R.facade('stone', { H: f.t + 4, crown: 0, lit: .16, albedo: '#5c3034', light: '#ffd8c8', wash: .8 }), Lc = R.L.trim(.05, '#ffd8c8', '#5c3034');
  [-10.5, 10.5].forEach(function (s) { var r = K.rect(319.5, 186 + s, 17, 9.5, 0); R.walls(r, 0, f.t + 4, Lm, 0); R.cap(K.offset(r, .5), [], f.t + 3.2, R.L.roof(.005)); R.band(r, K.offset(r, .5), f.t + 4, f.t + 4, Lc);
    R.walls(K.offset(r, .5).slice().reverse(), f.t + 3.2, f.t + 4, Lc, f.t); });
  var Lw = R.L.trim(.05, '#eef0ff', '#dcdcda');
  [[-4, -3.4], [4, -3.4], [-4, 3.4], [4, 3.4]].forEach(function (q) { R.box(319.5 + q[0], 186 + q[1], f.t, 2.6, 2, 9, 0, Lw, Lw); });
  [[1, 327.2], [-1, 310.6]].forEach(function (q) { var x = q[1], A = q[0] > 0 ? [x, 184.4] : [x, 187.6], B = q[0] > 0 ? [x, 187.6] : [x, 184.4]; panel(R, A, B, 8, f.t - 3, R.facade('glass', { H: f.t, crown: 0, lit: .3, albedo: '#4a6a72' }), .4, 0); });
}

/* ========================================================================================== */
/*  FLAMINGO: rose glass slabs in a cream grid, the neon plume on the Boulevard front, the garden with its  */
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
  fpsWhere(R, function (f) { return f.t <= 25 && f.area > 4000 && f.kind !== 'parking'; }).forEach(function (f) { massRoof(R, f, .005, { facade: 'podium', plant: .9, skylights: 2, clear: clear }); });
  towers.forEach(function (f) {
    if (f.area < 2000) { timeshare(R, f); return; }
    // rose mirror glass behind a cream grid, a blank fascia with the name, blank ends with one dark slot (photographs 2019, 2020, 2023)
    slab(R, f, { glass: '#54404c', coat: .4, light: '#ffc9dc', lit: .1, wall: '#e9e0d6', y0: 10, minLen: 30, floor: 3.1, band: 1.3, bay: 9, pier: .8, midPier: 3.2, fascia: 5, gap: 4.6, margin: 4, slot: 11, plant: .5, clear: clear });
    R.floods(f.o, 10.05, { off: 1.2, color: '#ffd0e8', glow: false });
  });
  // the pink script name on the fascia (drawn in plain letters)
  var big = towers[0]; if (big) [[-1, 0], [0, -1]].forEach(function (d) { var e = faceOf(big.o, d, .8); if (e) letters(R, e.a, e.b, big.t - 3.4, 'Flamingo', { h: 4, wt: 1.05, hex: '#ff2f78', k: 1.1, at: d[0] ? .62 : .3, max: .4 }); });
  // the neon plume on the Boulevard frontage
  var front = R.at(12, 230);
  if (front) { var best = null; edgesFacing(front.o, [-1, 0], .85, function (a, b, l) { if (!best || l > best.l) best = { a: a, b: b, l: l }; });
    if (best && best.l > 20) plume(R, best.a, best.b, 2.5, Math.min(front.t * .95, best.l * .48), { k: 1.6, vanes: 13 }); }
  drawPools(R, pools, { loungers: true });
  // the wildlife habitat: little stone islands in the garden ponds
  pools.forEach(function (p, k) { if (!p.fp && p.A > 300 && k % 2 === 0) { var b = K.obb(p.ring); R.cyl(b.cx, b.cy, Math.min(3, b.d * .18), .2, 1.1, 10, R.L.lawn('#2f4a2a'), R.L.lawn('#3d5a34')); } });
  pylonAt(R, [[-16, 60], [-16, 75], [-14, 45]], PI / 2, { h: 26, w: 10, name: 'Flamingo', color: '#ff8cc6' });
  var park = R.at(289, 46); if (park && park.kind === 'parking') R.parking(park);
  paleRest(R, { clear: clear });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  THE LINQ: blue balcony slabs between white stair towers, the hexagon-tiled block on the     */
/*  Boulevard, the LINQ Promenade running east to the                                          */
/*  High Roller (the wheel is a hero model) with shops on both sides and string lights.        */
/* ========================================================================================== */
SR.builders['linq'] = function (ctx) {
  var col = '#3fa3ff', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var hr = (ctx.special && ctx.special['high-roller']) || { x: 387.9, y: 284.4 };
  var towers = fpsWhere(R, function (f) { return f.kind === 'hotel' && f.t > 30; });
  var cas = fpsWhere(R, function (f) { return f.kind === 'casino'; })[0];
  var clear = poolClear(pools, 5); towers.forEach(function (f) { clear = clear.concat(clearFor(f, 8)); });
  if (cas) massRoof(R, cas, .005, { facade: 'podium', plant: .9, skylights: 3, clear: clear });
  towers.forEach(function (f) {
    slab(R, f, { glass: '#1d4c94', coat: .45, light: '#dce9ff', lit: .24, wall: '#e8eaec', roof: .005, y0: cas ? cas.t : 0, minLen: 22, floor: 3.1, band: 1.3, band2: '#3a6fb8', bay: 4.4, pier: .5, pierColor: '#c9d6ea', fascia: 3.6, gap: 0, margin: 0, plant: .7, clear: clear });
    // the coloured fins between the balconies: coral and blue to the east, lime and blue over the pool court (photograph of October 2019)
    f.o.forEach(function (a, i) { var b = f.o[(i + 1) % f.o.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 22) return; var nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, n = Math.max(1, Math.round(l / 4.4)), two = nx > .7 ? '#c94c58' : ny < -.7 ? '#9db845' : null;
      for (var k = 1; k < n; k++) { var s = k * l / n; panel(R, [a[0] + (b[0] - a[0]) * (s - .32) / l, a[1] + (b[1] - a[1]) * (s - .32) / l], [a[0] + (b[0] - a[0]) * (s + .32) / l, a[1] + (b[1] - a[1]) * (s + .32) / l], cas ? cas.t + 1 : 1, f.t - 3.6, R.L.trim(.08, '#dce9ff', two && k % 2 ? two : '#2f74cc'), .75, 0); } });
    // the white sloping screen that runs round the edge of every roof
    var Lp = R.L.trim(.05, '#e6f0ff', '#e4e7ea'); R.band(K.offset(f.o, -1.1), K.offset(f.o, 1), f.t + .3, f.t + 2.6, Lp); R.walls(K.offset(f.o, 1).slice().reverse(), f.t, f.t + 2.6, R.L.trim(.02, '#e6f0ff', '#a9adb0'), f.t);
    // the white stair towers stand a storey above the roof at the end of every wing
    var Ls = R.facade('stone', { H: f.t + 5, crown: 0, lit: 'blank', albedo: '#e8eaec', light: '#e6f0ff' });
    [[246, 319.2, 16.6, 5.4], [155, 321.4, 18.6, 6], [196.6, 413, 5.4, 18.6], [86.6, 367.6, 4.6, 13.6], [95, 424, 16.6, 7], [157, 424, 19.6, 6.6]].forEach(function (s) {
      var r = K.rect(s[0], s[1], s[2] + .8, s[3] + .8, 0); if (!inFp(f, s[0], s[1])) return;
      R.walls(r, cas ? cas.t : 0, f.t + 5, Ls, 0); R.cap(r, [], f.t + 5, R.L.roof(.005)); });
    var e = faceOf(f.o, [1, 0], .9); if (e) letters(R, e.a, e.b, f.t - 9.5, 'The LINQ', { h: 5.4, hex: '#f6f8ff', k: .9, at: .72, max: .55 });
    letters(R, [84, 374.6], [84, 360.6], f.t - 1.5, 'The LINQ', { h: 2.6, alb: '#23306e', out: .3, max: .86 });
  });
  // the block on the Boulevard: white tile with coloured hexagons, a dark screen wall below (photographs 2020 and 2025; its
  // height, 27 m, is judged against the hotel behind it, likely within 4 m)
  if (cas && inFp(cas, 15, 347)) {
    var hb = K.rect(15.5, 347.5, 57, 45, 0), ht = 27, Lt = R.facade('stone', { H: ht, crown: 0, lit: 'blank', albedo: '#e3e8e8', light: '#e6f0ff', wash: .8 });
    R.walls(hb, cas.t, ht, Lt, 0); R.cap(K.offset(hb, .5), [], ht - .9, R.L.roof(.005)); R.band(hb, K.offset(hb, .5), ht, ht, R.L.trim(.03, '#fff', '#c8cccc')); R.walls(K.offset(hb, .5).slice().reverse(), ht - .9, ht, R.L.trim(.03, '#fff', '#9a9c9c'), 0);
    R.plant(K.offset(hb, 3), [], ht - .9, { density: .5, skylights: 0 });
    var pal = ['#93bfc2', '#262b63', '#a4966f', '#6a737c', '#c6b7ba', '#56636f', '#93bfc2', '#6a737c'];
    [[hb[3], hb[0], 45], [hb[2], hb[3], 57]].forEach(function (e, fi) { var l = e[2], tx = (e[1][0] - e[0][0]) / l, ty = (e[1][1] - e[0][1]) / l, nx = ty, ny = -tx, r = 1.75, c = 0;
      for (var sx = 2.4; sx < l - 2; sx += r * 1.5, c++) for (var sy = cas.t + 2 + (c % 2 ? r * .87 : 0); sy < ht - 2; sy += r * 1.74) {
        var nse = Math.sin(sx * .21 + fi * 2) + Math.sin(sy * .55 + sx * .12) + (R.rand() - .5) * 1.3; if (nse < -.25 || (sy > ht - 6.5 && sx > l * .55)) continue;
        var Lh = R.L.trim(.05, '#e6f0ff', pal[Math.floor(R.rand() * 8)]), v = [];
        for (var q = 0; q < 6; q++) { var an = q * PI / 3, u = sx + Math.cos(an) * r, h = sy + Math.sin(an) * r; v.push(R.M.v(e[0][0] + tx * u + nx * .15, h, e[0][1] + ty * u + ny * .15, nx, 0, -ny, u, h, Lh)); }
        for (q = 1; q < 5; q++) R.M.tri(v[0], v[q], v[q + 1], nx, 0, -ny); }
      letters(R, e[0], e[1], ht - 5, 'The LINQ', { h: 3, alb: '#262b63', out: .35, at: .76, max: .4 }); });
  }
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
        massRoof(R, fake, .005, { facade: 'podium', color: tint, parapet: .6, plant: .5, skylights: 0, frontage: .85 });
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
  paleRest(R, { clear: clear });
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  HARRAH'S: plain cream towers with the name in red, the baroque front and the globe sign on   */
/*  the Boulevard (photographs 2009, 2019, 2022, 2025),                                         */
/*  the pool on the casino roof.                                                               */
/* ========================================================================================== */
SR.builders['harrahs'] = function (ctx) {
  var col = '#a552e6', gold = '#ffcf5a', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var towers = fpsWhere(R, function (f) { return f.kind === 'hotel' && f.t > 30; });
  var cas = fpsWhere(R, function (f) { return f.kind === 'casino'; })[0];
  var clear = poolClear(pools, 8); towers.forEach(function (f) { clear = clear.concat(clearFor(f, 8)); });
  if (cas) {
    massRoof(R, cas, .005, { facade: 'podium', color: gold, plant: .9, skylights: 3, clear: clear });
    edgesFacing(cas.o, [-1, 0], .7, function (a, b, l) { if (l > 12 && Math.min(a[0], b[0]) < 50) panel(R, a, b, 6, cas.t + 2.2, R.L.trim(.12, '#ffeccc', '#e2dccd'), .5, -.3); panel(R, a, b, 5.2, 6, R.L.trim(.1, '#8a7cff', '#2c2a66'), .55, -.3); });
    pools.forEach(function (p) { if (p.fp === cas) poolDeck(R, p, 7, K.offset(cas.o, 1.5)); });
  }
  drawPools(R, pools, { roofLoungers: true });
  towers.forEach(function (f) {
    massRoof(R, f, .005, { facade: 'stone', albedo: '#e6dfd2', light: '#fff2e2', lit: .28, crown: 0, parapet: 1.2, plant: f.t > 100 ? 0 : .6 });
    R.floods(f.o, cas ? cas.t + .05 : 0, { off: 1.2, color: '#ffe3a0', glow: false });
  });
  // the name in red on the blank head of each wing of the tall tower
  var big = towers[0]; if (big) [[[175, 508], [175, 477], .5], [[252, 522], [252, 541], .5], [[220, 442], [232, 442], .5]].forEach(function (e) {
    var l = Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]); panel(R, e[0], e[1], big.t - 7.5, big.t + 1.2, R.L.trim(.08, '#fff2e2', '#ece6da'), 1.4, -.3);
    letters(R, e[0], e[1], big.t - 5.4, "Harrah's", { h: Math.min(5, l * .22), hex: '#ff3b50', k: 1, out: 1.7, max: .86 }); });
  if (cas) harrahsFront(R, [7.6, 487], [13.2, 439]);
  paleRest(R, { clear: clear });
  var park = fpsWhere(R, function (f) { return f.kind === 'parking'; })[0]; if (park) R.parking(park);
  R.autoAll();
  return R.finish();
};

/* ========================================================================================== */
/*  CASINO ROYALE: a row of painted gabled houses on the Boulevard, a copper dome and tower at the  */
/*  corner, the four-floor hotel wing behind (photographs of 2015 and 2018).                     */
/* ========================================================================================== */
SR.builders['casino-royale'] = function (ctx) {
  var col = '#ff9038', R = K.begin(ctx, { color: col });
  var pools = ownPools(R);
  var b = fpsWhere(R, function (f) { return f.area > 2000; })[0];
  if (b) {
    // the pool lies on this roof; plant is kept off it and off the street row
    massRoof(R, b, .05, { facade: 'stone', lit: .3, albedo: '#cbb79a', light: '#ffe6c0', wash: .5, crown: 0, parapet: .9, plant: .6, clear: poolClear(pools, 5).concat([[45, 600, 16], [52, 625, 18], [60, 655, 18]]) });
    royaleRow(R, [32.2, 594.3], [59.1, 676.3]);
    // the corner house is painted orange with white window frames
    b.o.forEach(function (p, i) { var q = b.o[(i + 1) % b.o.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (p[0] > 46 || q[0] > 46 || p[1] > 597 || q[1] > 597 || l < 1) return; panel(R, p, q, 0, b.t + .9, R.L.trim(.16, '#fff0dc', '#b88a58'), .12, 0); panel(R, p, q, b.t + .3, b.t + 1.1, R.L.trim(.14, '#fff2de', '#e9e6df'), .3, 0);
      if (l > 6) panel(R, [p[0] + (q[0] - p[0]) * .3, p[1] + (q[1] - p[1]) * .3], [p[0] + (q[0] - p[0]) * .6, p[1] + (q[1] - p[1]) * .6], 5.4, 8.2, R.L.light('#ffd9a0', .34), .25, 0); });
    // the hotel wing along the south side: four floors of brown stucco (photograph of 2015, behind the yellow arch; floors counted, 3.2 m each)
    var hw = K.orient([[74, 579.8], [134.4, 578.8], [134, 597], [74, 597.4]], true), Lh = R.facade('stone', { H: 13.6, crown: 0, lit: .3, albedo: '#8a6248', light: '#ffe0b8', wash: .7 });
    R.walls(hw, 0, 13.8, Lh, 0); R.cap(hw, [], 13, R.L.roof(.05)); R.band(K.offset(hw, -.3), K.offset(hw, .3), 13.9, 13.9, R.L.trim(.08, '#ffe0b8', '#5d4030')); R.plant(K.offset(hw, 1), [], 13, { density: .5, skylights: 0 });
    pools.forEach(function (p) { if (p.fp === b) poolDeck(R, p, 3, K.offset(b.o, 1)); });
    // the Boulevard corner: a copper dome on a round bay and a square tower with a flared copper mansard and the screen
    // (photograph of 2015; heights judged against the street, tower about 21 m, 3 m either way)
    var cop = '#8a5236', tw = K.rect(33.4, 587.6, 11, 11, .33), Lo = R.facade('podium', { H: 14, color: col, albedo: '#d29a5c' });
    R.walls(tw, 0, 14.5, Lo, 0); R.band(K.offset(tw, -1), tw, 14.5, 14.5, R.L.trim(.3, '#ffe2b8', '#e8d6b4')); R.walls(K.offset(tw, -1), 13.8, 14.5, R.L.trim(.3, '#ffe2b8', '#e8d6b4'), 13.8);
    var nk = R.slope(K.offset(tw, -1), 14.5, 6.4, 4, R.L.tile(cop, 1, .3)); R.cap(nk, [], 20.9, R.L.roof(.9));
    R.cyl(39.4, 601, 6, 0, 13.6, 16, Lo, R.L.roof(.9)); R.cyl(39.4, 601, 6.6, 13, 13.8, 16, R.L.trim(.3, '#ffe2b8', '#e8d6b4')); R.dome(39.4, 601, 6.1, 13.8, 5.6, R.L.tile(cop, 1, .3), 16, 5); R.cone(39.4, 601, 1.1, 19.1, 2, R.L.tile(cop, 1, .3), 8);
    var ta = tw[3], tb = tw[0]; panel(R, ta, tb, 4.6, 10.4, R.L.led(0, '#5dff7a', .9), .4, 1.2); letters(R, ta, tb, 11, 'Casino Royale', { h: 1.7, hex: '#eef4ff', k: 1, out: .6, max: .94 });
  }
  drawPools(R, pools, { roofLoungers: true });
  R.nPylon = (R.nPylon || 0) + 1;   // the screen on the corner tower is the sign here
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
/*  THE FORUM SHOPS: the long Roman mall north of Caesars: a big pale roof with three shallow      */
/*  eight-sided white tents over the rotundas (photographs from the High Roller, 2019), the     */
/*  columned entrance and fountains on the Boulevard. Warm white like Caesars.                     */
/* ========================================================================================== */
SR.builders['forum-shops'] = function (ctx) {
  var col = '#f3e3c6', R = K.begin(ctx, { color: col });
  var m = fpsWhere(R, function (f) { return f.area > 20000; })[0];
  var domes = [[-513, 456, 17], [-322, 462, 21], [-152, 470, 16]];
  if (m) {
    var y = m.t;
    domes = domes.filter(function (d) { return K.circle(d[0], d[1], d[2] + 3, 12).every(function (p) { return inFp(m, p[0], p[1]); }); });
    var clear = domes.map(function (d) { return [d[0], d[1], d[2] + 5]; });
    massRoof(R, m, .005, { facade: 'podium', color: '#ffd9a0', plant: .7, skylights: 2, cornice: { h: 1, out: .5 }, clear: clear });
    var Ld = R.L.trim(.03, '#fff2dc', '#dedbd2'), Le = R.L.trim(.12, '#ffe2b4', '#d6cdba');
    domes.forEach(function (d) { var o8 = K.circle(d[0], d[1], d[2] + 1, 8);
      R.walls(o8, y, y + 2.4, Le, y); R.cone(d[0], d[1], d[2] + 1.4, y + 2.4, d[2] * .36, Ld, 8); R.cyl(d[0], d[1], 1, y + 2.2 + d[2] * .33, y + 3.6 + d[2] * .36, 8, Le, Le); });
  }
  // the Boulevard front: a temple portico and fountains
  // the grand entrance of the 2004 wing, in the bay behind the round fountain: four giant columns, a deep arched niche, blue glass
  // above with the name, a balustrade, a low blue dome behind (photographs of July 2025 and October 2019; about 21 m high, 3 m either way)
  var ex = -53.6, ey = 461, Lst = R.L.trim(.26, '#ffe6c0', '#cdbb9c'), Lcp = R.L.trim(.34, '#ffe6c0', '#ddceb2'), Lwl = R.facade('stone', { H: 21, crown: 0, lit: 'blank', albedo: '#c4b092', light: '#ffe2b4', wash: .9 });
  if (m) {
    var er = K.rect(ex - 5, ey, 10, 22, 0), fa = [ex, ey - 11], fb = [ex, ey + 11]; R.walls(er, 0, 20.4, Lwl, 0); R.cap(er, [], 20.4, R.L.roof(.005));
    [[14.6, 15.4, .9], [19.4, 20.4, 1]].forEach(function (z) { var o1 = K.offset(er, -z[2]); R.walls(o1, z[0], z[1], Lcp, z[0]); R.band(o1, er, z[1], z[1], Lcp); });
    for (var q = -10; q <= 10; q += 1.25) R.box(ex + .5, ey + q, 20.4, .4, .4, 1, 0, Lcp, Lcp); R.box(ex + .5, ey, 21.4, .7, 22, .35, 0, Lcp, Lcp);
    // the niche: a dark gold half dome over a dark bay
    var Ln = R.L.trim(.3, '#ffcf80', '#7a6038'), Ld2 = R.L.trim(.12, '#ffcf80', '#4a3a24'), nv = function (dy, h, L) { return R.M.v(ex + .12, h, ey + dy, 1, 0, 0, dy, h, L); };
    R.M.quad(nv(-3.9, 1.6, Ld2), nv(3.9, 1.6, Ld2), nv(3.9, 8.6, Ld2), nv(-3.9, 8.6, Ld2), 1, 0, 0);
    for (q = 0; q < 12; q++) { var a0 = PI * q / 12, a1 = PI * (q + 1) / 12; R.M.tri(nv(0, 8.6, Ln), nv(Math.cos(a1) * 3.9, 8.6 + Math.sin(a1) * 3.9, Ln), nv(Math.cos(a0) * 3.9, 8.6 + Math.sin(a0) * 3.9, Ln), 1, 0, 0);
      var w0 = [Math.cos(a0), Math.sin(a0)], w1 = [Math.cos(a1), Math.sin(a1)], vv = function (w, r) { return R.M.v(ex + .3, 8.6 + w[1] * r, ey + w[0] * r, 1, 0, 0, 0, 0, Lcp); }; R.M.quad(vv(w0, 3.9), vv(w1, 3.9), vv(w1, 4.6), vv(w0, 4.6), 1, 0, 0); }
    // the blue glass storey and the name
    [[-9.2, -6.4], [-4, 4], [6.4, 9.2]].forEach(function (g) { panel(R, [ex, ey + g[0]], [ex, ey + g[1]], 15.6, 19.2, R.L.glassRoof('#4f86c8', .16), .15, 0); });
    letters(R, fa, fb, 17.2, 'The Forum Shops', { h: 1.35, wt: 1.2, hex: '#f6f8ff', k: 1, out: .6, max: .37 });
    [-9.6, -5.2, 5.2, 9.6].forEach(function (dy) { var x = ex + 2, y1 = ey + dy; R.box(x, y1, 0, 2.6, 2.6, 2.8, 0, Lst, Lst); R.cyl(x, y1, .92, 2.8, 12.6, 10, Lcp); R.box(x, y1, 12.6, 2.3, 2.3, 1.4, 0, Lcp, Lcp); R.box(x - .4, y1, 14, 3.4, 2.8, 1.2, 0, Lcp, Lcp);
      R.lathe(x, y1, [[.5, 15.2], [.42, 16.6], [.55, 17.6], [.24, 18], [.26, 18.4], [.02, 18.7]], 6, R.L.trim(.4, '#fff0dc', '#e6dfd0')); });
    // the fountain group in front of the niche
    R.lathe(ex + 4.6, ey, [[2.6, .2], [1.8, 1.6], [.8, 2.6], [.75, 4.4], [.35, 5], [.3, 5.5], [.02, 5.8]], 8, R.L.trim(.34, '#fff0dc', '#d8d2c6'));
    R.cyl(-74, ey, 7, m.t, m.t + 2.2, 20, Lcp); R.dome(-74, ey, 6.6, m.t + 2.2, 3, R.L.tile('#3f5f8c', 1, .16), 20, 4);
    R.floods(K.rect(ex, ey, 5, 22, 0), 0, { off: 2, spacing: 6, k: 2, glow: false }); R.glow(ex + 6, ey, .3, 14, 16, 0, '#ffd9a0', .14);
  }
  var pools = ownPools(R, { maxRoof: 12 });
  pools.forEach(function (p) { R.pool(p.ring, p.y, { color: '#5fc8ff', k: .75, halo: .08, coping: .9 }); if (!p.fp) R.jets(p.c[0], p.c[1], Math.min(4, Math.sqrt(p.A) * .25), p.y + .4, 8, 4.5); });
  R.autoAll();
  return R.finish();
};
})();
