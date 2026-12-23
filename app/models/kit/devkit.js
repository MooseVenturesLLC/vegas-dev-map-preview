/*
 * devkit.js - the modelling kit for Vegas Dev Map development models. A fork of the Las Vegas Guide's resortkit.js
 * (app/guide/js/resortkit.js, read only): the same looks (floodlit stone, tinted glass with lit rooms, LED, podiums, roofs
 * with plant, pools, decks, signs, glow), the same low draw-call design, plus the pieces a development needs.
 * Plain script, three.js r128 global THREE. Defines window.DevKit and window.VDMModels. No lights, cameras, DOM or host
 * globals (nothing from the Guide's VX.*). Deterministic: every random draw comes from R.rand, seeded by the project id.
 *
 * ---------------------------------------------------------------------------------------------
 * HOW IT WORKS
 *   A model file (app/models/p-<id>.js) calls VDMModels.define(id, {..., build: function (K, info) {...}}). build() calls
 *   R = K.begin(info, opts), adds parts with R.*, and returns R.finish(). Everything goes into ONE merged opaque mesh
 *   (one MeshStandardMaterial whose shader picks the look per vertex) plus ONE ground-and-glow mesh (soft light pools,
 *   the ground pad, the outline halo). So every model costs 2 draw calls, whatever it holds. All models share one shader
 *   program, the window textures and the sign atlas; each has its own small uniform state (hover, dim, height offset).
 *   DevKit.merge(list) can pack up to 32 models into one mesh when many are on screen.
 *
 *   Coordinates: LOCAL METRES around the project's map point, "data space": x east, y north. Heights in metres. The kit
 *   writes scene space X = x, Y = up, Z = -y (the engine's local frame: X east, Y up, Z south). Rotations "rot" are
 *   radians, counter-clockwise from east seen from above. There are no OpenStreetMap footprints: draw your own rings
 *   (counter-clockwise lists of [x, y]) or shapes {x, y, w, d, rot} (rectangle) or {x, y, r, n} (circle).
 *
 * ---------------------------------------------------------------------------------------------
 * API (R = DevKit.begin(info, {color: flood light hex, material: 'precast'|'stucco'|'blueGlass'|'darkGlass'|'goldGlass'|
 *      'silverGlass'|{stone, glass, coat, light, podium}, buildings: [{p: ring, h, b, kind, roof}], street: [[x,y],...]}))
 *   state       R.status 'uc' | 'planned' (from info.status), R.cat the category colour, R.info, R.rand() seeded 0..1
 *   footprints  R.fp(shape, {h, b, kind, roof, holes})   add a footprint (kind 'hotel' stone, 'casino' podium, 'office' glass,
 *                                                         'parking'); R.at(x, y), R.ground(fp), R.use(fp), R.autoAll() as in the Guide
 *               R.tower(shape, top, o)                    footprint + R.mass in one call; o.base stands it on a lower part;
 *                                                         o.uc = {clad, frame, storey, cols, lights} builds it under construction
 *   masses      R.mass(fp, o)  facade 'stone'|'glass'|'led'|'podium'|'parking'|'plain', color, lit, top, base, crown, parapet,
 *                              cornice, setbacks [{at, inset}], podium {h, facade}, roof 'flat'|'none'|{type:'slope'|'mansard', h,
 *                              inset, color}, plant, clear, skylights, helipad, style (1 = paired bays and a cornice band),
 *                              albedo, wash, coat, frontage 0..1 (shopfronts and LED fascia on podium walls);
 *                              style 2 = modern precast: tall floor-to-ceiling windows in a deep frame, no piers
 *               R.prism(shape, y0, top (number or f(x, y)), look, {parapet, step, roof, vBase})  sloped or curved roofs
 *               R.skin(ring, holes, y0, top, o) coated glass skin   R.facade(type, {H, crown, lit, color, albedo, coat})
 *   roofs       R.slope R.mansard R.hip R.gable R.dome R.cone R.cupola R.barrel R.temple R.plant R.helipad (as in the Guide)
 *   grounds     R.pool R.deck R.lawn R.loungers R.cabanas R.hedge R.canopy R.drive R.jets   (as in the Guide)
 *   signs       R.pylon(x, y, rot, {h, w, name})  R.wallSign(ring, yTop, [dx, dy], {h, name, color})  R.roofSign  R.roofName
 *               R.sign(x, y, y0, w, h, rot, {name, both})  a name panel facing the right of rot (only names the pictures show)
 *   glow        R.glow(x, y, h, rx, ry, rot, hex, k)  soft additive light pool;  R.glowLine(pts, w, y, hex, k, closed)
 *   primitives  R.box(cx,cy,y0,w,d,h,rot,look,topLook,noTop)  R.cyl  R.lathe(x,y,[[r,h],...],seg,look)  R.walls(ring,y0,y1,look)
 *               R.cap(ring, holes, y, look, down)  R.band(ringA, ringB, yA, yB, look)  R.facePoly
 *               R.member(A[x,y,h], B, w, hgt, look, caps)  a beam/strut/mast between two 3D points (u along, v across)
 *               R.surface(f(s,t)->[x,y,h], nu, nv, look, {flip, both})  any curved surface (shells, roofs, canopies)
 *               R.ribbon(pts, w, h or f(t), look)  flat strip along a polyline (u along, v across)
 *               R.along(pts, spacing) -> [{x, y, rot, t}]   R.sidePts(pts, d)   R.ring(shape) -> CCW ring
 *   building    R.block(shape, floors, {storey 3.3, balconies, base, lit})   mid-rise apartments with balconies
 *               R.shed(shape, H, {docks:[edge i], trailers, apron, skylights, color, clere, roofBoost})  shed + docks + truck court
 *               R.shedFrame(shape, H, {bay, colBay, deck 0..1})  a shed's bare steel frame (under construction)
 *               R.bowl(cx, cy, {rx, ry, rot, h, facade, field:[rx,ry], tiers:[[f0,f1,y0,y1]], seats, turf, lights})  stadium/arena
 *               R.parkingLot(shape, {lamp spacing, light, trees})   surface parking with stalls, cars, pole lamps and pools
 *   transport   R.road(pts, w, {lanes, lamps, y, kerb, light})   R.ramp(pts, w, y0, y1, {built 0..1, pier, lanes})
 *               R.track(pts, {y, w})   R.platform(x, y, len, w, rot, {h, canopy, light})
 *   planting    R.tree(x, y, {h, r})  R.palm(x, y, {h})  R.trees(list, 'palm'|'tree')  R.treeRow(pts, spacing, kind, {inset})
 *   building    R.crane(x, y, {y0, h, jib, counter, rot, mast, color, led, trolley, drop, head})  tower crane, red aviation
 *    site                   lights (blinking at the tips), lit jib
 *               R.hoist(x, y, y0, y1, wallRot)  R.scaffold(shape, y0, y1, {off, open})  R.frame(shape, y0, y1, {storey, cols,
 *               core, lights, net})  bare floors: slab edges, slabs, columns, core a floor ahead, formwork, rebar, work lights
 *               R.hoarding(shape, {h, spacing, open, color})  R.floodlight(x, y, {h, aim, color, k})
 *               R.machine('excavator'|'loader'|'truck'|'mixer'|'roller', x, y, rot)
 *   ground      R.pad(shape, {color, feather, alpha})  ground that fades into the dark ground (never a hard rectangle)
 *               R.site(shape, {status, color, pad, padColor, feather, width, dash, halo})  the site: pad + thin glowing
 *               outline in the category colour, SOLID when under construction, DASHED when planned
 *   looks       R.L.trim roof plant light tile glassRoof led canvas deck lawn water sign decktop (Guide) and
 *               R.L.concrete(k, alb) paint(alb, k) lattice(paint, k, w) scaffold(net, k) frame(storey, alb) seats(alb, k, aisle)
 *               road(lanes, halfW, lampSpacing, lightHex) shed(H, alb, clere) leaf(alb, k) hoard(H, alb, spacing) turf(alb, k)
 *               red(k, blinkSeconds) shell(alb, k, panel) (metal-clad curved roofs);  R.L.roof(shade, rot, edge, boost 0..9)
 *               (boost brightens big pale roofs that must read from afar: sheds use 3)
 *   finish      R.finish() -> {group, body, glow, update(t), setHover(on), setDim(k), state, offset, bounds {r, h, x, z},
 *               stats {calls, tris, verts}, spill, site (the outline ring, local metres)}
 *   round 2     R.text(c[x,y,h], u[dx,dy,dh], v[dx,dy,dh], w, h, {name, style 'lit'|'dark'|'letters'|'painted', mixed, both})
 *   (sunset)    R.sign(..., {style, mixed, vertical})  R.letters(text, x, y, y0, h, rot, {vertical, style})  R.signFlat  R.signSlope
 *               R.roofSign(..., {panel: false})  R.mobileCrane(x, y, rot, {boom, angle, slew})  R.crawlerCrane(x, y, rot, {boom,
 *               angle, jib})  R.pipe(A, B, r, look, {caps})  R.hall(shape, eave, ridge, {wall, roof, gable})  R.sail(corners, look)
 *               R.elevated(shape, h, {deck, cols, rail})  R.mirror(fn, {x} | {y})  R.grass  R.facePoly(pts, look, {down | from | toward
 *               | asGiven})  looks R.L.grass mesh(alb, open, pitch) solar() mat(name)  facade {storey: 4} (offices; also kind 'office')
 *   placement   VDMModels.define(id, {offset: [east, north] m, rot: degrees, scale}) -> r.offset, r.rot, r.scale
 * DevKit:       config({lite, ground, sky, day})  setTime(t)  merge([{r, matrix}], {per})  lightMap(tex, box)  CAT  MAT  MATS  lod
 *               GLSL_SKY (the Guide's skyLight / skyRefl, for hosts without VX.sky)
 *
 * DAYLIGHT (default, the sunset scene): every matte look draws albedo x skyLight(N) x .9, the Guide's own rule (app/base/LOOK.md);
 *   the scene's sun pass then reads the albedo back and adds the sun and shadows. Dark matte looks are lifted against ACES' toe and
 *   bright ones held under the pass's light threshold, so the read-back lands on the true albedo. Lit windows thin out on faces
 *   the low western sun reaches. DevKit.config({day: false}) gives the round-one blue-hour look.
 *               rect circle offset obb mainDir inRing area centroid clean orient triangulate mixHex lightOf look KIND C
 *
 * LIGHT LEVELS (linear, before ACES; bloom threshold .78 on tone-mapped output)
 *   floodlit stone peaks ~.6, lit windows ~.8; trims, LED, pools, signs 1.0 to 2.0; work lights and aviation lights 3 to 4.
 *   Roofs, slabs and site ground stay dark matte. Never make a whole surface glow to "show" it.
 *
 * WORKED EXAMPLE: see app/models/GUIDE.md and the three reference models p-1979.js, p-1910.js, p-1102.js.
 * ---------------------------------------------------------------------------------------------
 */
(function () {
'use strict';
if (!window.THREE) return;
var T = THREE, PI = Math.PI, TAU = PI * 2;
var K = window.DevKit = {};

var KIND = K.KIND = { ROOF: 0, TRIM: 1, PLANT: 2, STONE: 3, GLASS: 4, LED: 5, PODIUM: 6, LIGHT: 7, WATER: 8, DECK: 9,
  TILE: 10, GLASSROOF: 11, LAWN: 12, PAD: 13, PARKING: 14, SIGN: 15, DECKTOP: 16, PLAIN: 17, CANVAS: 18,
  LATTICE: 19, SCAFFOLD: 20, FRAME: 21, SEATS: 22, ROAD: 23, SHED: 24, LEAF: 25, HOARD: 26, TURF: 27, SHELL: 28, MESH: 29, SOLAR: 30, PAVE: 31, MASON: 32 };

/* palette (sRGB hex). Shared look tokens from the contract where they exist. */
var C = K.C = {
  roof: '#1c1e26', roofLight: '#262830', trim: '#d8cbb4', plant: '#4a4e58', slate: '#4a5566', verdigris: '#6d9085',
  copper: '#6aa595', terracotta: '#a8583c', redTile: '#9c3f33', gold: '#f0c060', deck: '#b8ab95', lawn: '#3d5a34',
  canvas: '#f2ead8', water: '#3fe0d0', warm: '#ffc985', sodium: '#ffb45e', led: '#eaf2ff', stone: '#efe3c8'
};

/* ============================ geometry helpers ============================ */
function area(r) { var s = 0; for (var i = 0, n = r.length; i < n; i++) { var a = r[i], b = r[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
function clean(r) {
  if (!r || r.length < 3) return null; var out = [];
  for (var i = 0; i < r.length; i++) { var p = r[i]; if (!p || !isFinite(p[0]) || !isFinite(p[1])) continue; var q = out[out.length - 1];
    if (q && Math.abs(q[0] - p[0]) < .05 && Math.abs(q[1] - p[1]) < .05) continue; out.push([+p[0], +p[1]]); }
  if (out.length > 3) { var f = out[0], l = out[out.length - 1]; if (Math.abs(f[0] - l[0]) < .05 && Math.abs(f[1] - l[1]) < .05) out.pop(); }
  return out.length >= 3 ? out : null;
}
function orient(r, ccw) { return ((area(r) > 0) !== ccw) ? r.slice().reverse() : r; }
function inRing(pt, r) { var x = pt[0], y = pt[1], c = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++) { var a = r[i], b = r[j];
  if (((a[1] > y) !== (b[1] > y)) && (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])) c = !c; } return c; }
function centroid(r) { var a = 0, x = 0, y = 0; for (var i = 0, n = r.length; i < n; i++) { var p = r[i], q = r[(i + 1) % n], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }
  if (Math.abs(a) < 1e-6) { x = 0; y = 0; r.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / r.length, y / r.length]; } return [x / (3 * a), y / (3 * a)]; }
/* move every vertex of a ring along its miter by d (positive = to the LEFT of travel = inward for CCW, into the solid for CW holes) */
function offset(r, d) {
  var n = r.length, out = [];
  for (var i = 0; i < n; i++) {
    var p = r[i], a = r[(i - 1 + n) % n], b = r[(i + 1) % n];
    var e1x = p[0] - a[0], e1y = p[1] - a[1], l1 = Math.hypot(e1x, e1y) || 1, e2x = b[0] - p[0], e2y = b[1] - p[1], l2 = Math.hypot(e2x, e2y) || 1;
    var n1x = -e1y / l1, n1y = e1x / l1, n2x = -e2y / l2, n2y = e2x / l2, mx = n1x + n2x, my = n1y + n2y, ml = Math.hypot(mx, my);
    if (ml < 1e-6) { mx = n1x; my = n1y; } else { mx /= ml; my /= ml; }
    var cs = mx * n1x + my * n1y, k = d / Math.max(cs, .4);
    out.push([p[0] + mx * k, p[1] + my * k]);
  }
  return out;
}
function rect(cx, cy, w, d, rot) { var c = Math.cos(rot || 0), s = Math.sin(rot || 0), hw = w / 2, hd = d / 2;
  return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(function (p) { return [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]; }); }
function circle(cx, cy, r, n) { var o = []; n = n || 24; for (var i = 0; i < n; i++) { var a = i / n * TAU; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }
/* minimum-area oriented box over the ring's edge directions */
function obb(r) {
  var best = null;
  for (var i = 0; i < r.length; i++) {
    var a = r[i], b = r[(i + 1) % r.length], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(ang), s = Math.sin(ang);
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (var j = 0; j < r.length; j++) { var u = r[j][0] * c + r[j][1] * s, v = -r[j][0] * s + r[j][1] * c; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    var A = (x1 - x0) * (y1 - y0);
    if (!best || A < best.A - 1e-3) { var cu = (x0 + x1) / 2, cv = (y0 + y1) / 2; best = { A: A, cx: cu * c - cv * s, cy: cu * s + cv * c, w: x1 - x0, d: y1 - y0, rot: ang }; }
  }
  if (best.d > best.w) { var t = best.w; best.w = best.d; best.d = t; best.rot += PI / 2; }
  return best;
}
/* the direction most of a ring's wall length runs along (radians, a quarter turn either way counts as the same). Unlike obb it is not
   pulled off by one slanted side: a lot with a cut corner keeps the direction of its long sides */
function mainDir(r) {
  var Q = PI / 2, n = r.length, e = [], best = 0, bl = -1;
  for (var i = 0; i < n; i++) { var a = r[i], b = r[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1]; e.push([Math.atan2(dy, dx), Math.hypot(dx, dy)]); }
  e.forEach(function (p) { var l = 0, t = 0; e.forEach(function (q) { var d = q[0] - p[0]; d -= Q * Math.round(d / Q); if (Math.abs(d) < .05) { l += q[1]; t += q[1] * d; } });
    if (l > bl + 1e-6) { bl = l; best = p[0] + t / l; } });
  return best - Q * Math.round(best / Q);
}
/* the turn DECKTOP takes, in hundredths of a degree on the map: ang (model metres) + rot (degrees), brought to within 45 degrees either way
   (the stalls lie square to the walls all the same); under half a degree counts as straight and gives 0, the pattern as it always was.
   Steps of half a degree, so that the parts of one roof, a hair apart in their outlines, share one pattern */
function deckTurn(ang, rot) { var d = ang * 180 / PI + (+rot || 0); d -= 90 * Math.round(d / 90); return Math.abs(d) < .5 ? 0 : Math.round(d * 2) * 50; }
function triangulate(outer, holes) {
  var c = outer.map(function (p) { return new T.Vector2(p[0], p[1]); });
  var hs = (holes || []).map(function (h) { return h.map(function (p) { return new T.Vector2(p[0], p[1]); }); });
  var f; try { f = T.ShapeUtils.triangulateShape(c, hs); } catch (e) { return []; }
  var all = c.concat.apply(c, hs), out = [];
  f.forEach(function (t) { var A = all[t[0]], B = all[t[1]], D = all[t[2]]; if (A && B && D) out.push([[A.x, A.y], [B.x, B.y], [D.x, D.y]]); });
  return out;
}
K.rect = rect; K.circle = circle; K.offset = offset; K.obb = obb; K.mainDir = mainDir; K.inRing = inRing; K.area = function (r) { return Math.abs(area(r)); };
K.centroid = centroid; K.clean = clean; K.orient = orient; K.triangulate = triangulate;

/* small seeded rng */
function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/* ============================ settings (no globals from any host page) ============================ */
/* DevKit.config({lite, ground, sky}) before the first model is built:
     lite   true on phones: no interior mapping in windows, a smaller sign atlas, earlier LOD
     ground {glsl, lm, ao, box, lms, amb}: an optional ground light interface (the Guide's VX.ground shape). Without it
            the kit uses its own light-map uniforms (DevKit.lightMap(tex, box)), off by default: no ground bounce.
     sky    {glsl} with vec3 skyLight(vec3) and vec3 skyRefl(vec3) (the Guide's VX.sky): the sky that lights every surface
     day    true (default): the sunset scene; every look draws its sky-lit colour and the host's sun pass adds the sun.
            false: the old blue-hour look (lit from within, dark matte roofs). */
var CFG = K.cfg = { lite: false, ground: null, sky: null, day: true };
K.config = function (o) { o = o || {}; Object.keys(o).forEach(function (k) { CFG[k] = o[k]; }); if (LMU) LMU.uLite.value = CFG.lite ? 1 : 0; return CFG; };
/* the site's own category colours (vegasdevmap.com) */
var CAT = K.CAT = { 'Tourism': '#5ba727', 'Non-Tourism': '#1c40b4', 'Transportation': '#5de2ef' };

/* ============================ name-sign atlas (shared) ============================ */
/* the shared name atlas: 2 columns of 96 px rows. 4096 tall on desktop (84 names), 2048 on phones (42, minor roof names skipped there).
   The last cell stays black: a name registered past capacity gets it (no text) instead of overwriting an earlier name. */
var ATL = { W: 2048, H: 4096, row: 96, col: 1024, canvas: null, ctx: null, tex: null, n: 0, map: {} };
function atlas() {
  if (ATL.tex) return ATL;
  ATL.H = CFG.lite ? 2048 : 4096; var c = document.createElement('canvas'); c.width = ATL.W; c.height = ATL.H;
  var g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, ATL.W, ATL.H);
  ATL.canvas = c; ATL.ctx = g; ATL.tex = new T.CanvasTexture(c); ATL.tex.anisotropy = 8; ATL.tex.minFilter = T.LinearMipmapLinearFilter;
  return ATL;
}
/* draws the text once in plain neutral type; returns {u0,v0,u1,v1,aspect} */
/* places renamed since the data: their painted, wall and pylon text is left blank */
K.noSignText = { cromwell: 1 };
K.nameUV = function (text, mixed) {
  text = String(text || '').trim(); if (!mixed) text = text.toUpperCase(); var key = (mixed ? '~' : '') + text, A = atlas();
  if (A.map[key]) return A.map[key];
  var perCol = Math.floor(A.H / A.row), cap = perCol * 2 - 1;
  if (A.n >= cap) { if (!A.blank) A.blank = { u0: (A.col + 24) / A.W, u1: (2 * A.col - 24) / A.W, v0: 1 - (perCol * A.row - 8) / A.H, v1: 1 - ((perCol - 1) * A.row + 8) / A.H, aspect: 8, blank: true }; return A.blank; }
  var k = A.n; A.n++;
  var cx = Math.floor(k / perCol) * A.col, cy = (k % perCol) * A.row, g = A.ctx;
  g.save(); g.fillStyle = '#000'; g.fillRect(cx, cy, A.col, A.row);
  var fs = 64, font = function (s) { return '500 ' + s + 'px "Helvetica Neue", Helvetica, Arial, sans-serif'; };
  g.font = font(fs); var sp = fs * .16, w = 0, i;
  for (i = 0; i < text.length; i++) w += g.measureText(text[i]).width + (i < text.length - 1 ? sp : 0);
  var maxW = A.col - 48; if (w > maxW) { var s = maxW / w; fs *= s; sp *= s; w = maxW; g.font = font(fs); }
  g.fillStyle = '#fff'; g.textBaseline = 'middle'; var x = cx + (A.col - w) / 2;
  for (i = 0; i < text.length; i++) { g.fillText(text[i], x, cy + A.row / 2 + 2); x += g.measureText(text[i]).width + sp; }
  g.restore(); A.tex.needsUpdate = true;
  var pad = 12, u0 = (cx + (A.col - w) / 2 - pad) / A.W, u1 = (cx + (A.col + w) / 2 + pad) / A.W;
  var r = { u0: u0, u1: u1, v0: 1 - (cy + A.row - 8) / A.H, v1: 1 - (cy + 8) / A.H, aspect: (w + 2 * pad) / (A.row - 16) };
  A.map[key] = r; return r;
};
/* ============================ shared uniforms ============================ */
/* Per-model state (accent rgb, w = dim + 2 * hover) and a per-model height offset live in two small uniform arrays of NB
   entries, indexed per vertex by aRid. A model built alone uses entry 0 of its own material (all models share one shader
   program); DevKit.merge packs up to NB models into one mesh and one material. 2 x 32 vec4 stays well inside the 128
   vertex uniform vectors every phone allows (with three's own matrices). */
var NB = K.NB = 32;
var SHARED = { uTime: { value: 0 } };
K.setTime = function (t) { SHARED.uTime.value = t; };
var DUMMY = new T.Vector4(0, 0, 0, 0);
function slotArr(list) { var a = []; for (var i = 0; i < NB; i++) a.push(list[i] || DUMMY); return a; }
function stateSet(v, hov, dim) { var h = hov != null ? hov : (v.w >= 1.5 ? 1 : 0), d = dim != null ? dim : v.w - (v.w >= 1.5 ? 2 : 0); v.w = d + 2 * h; }
/* distance LOD: triangles of small dressing are sorted to the end of the index; the body draws fewer of them far away */
K.lod = { near: 520, mid: 1350, scale: 1 };

/* LED screen content, shared with the scene's own marquees (strip.js reads ResortKit.GLSL_SCREEN). A video screen at
   night is mostly dark with soft bright masses: photo-like fields of a restrained palette (warm, amber, deep blue,
   red, teal, white), slow drift and push-in, a crossfade every ~9 s. p in metres on the screen, fw = metres per pixel. */
var GLSL_SCREEN = K.GLSL_SCREEN = [
  'float scH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
  'float scN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(scH(i),scH(i+vec2(1.,0.)),f.x),mix(scH(i+vec2(0.,1.)),scH(i+vec2(1.,1.)),f.x),f.y);}',
  'vec3 scPal(float h){return h<.2?vec3(1.,.58,.3):h<.36?vec3(.28,.45,1.):h<.52?vec3(1.,.82,.6):h<.64?vec3(1.,.24,.15):h<.76?vec3(.22,.78,.76):h<.86?vec3(.78,.38,.72):vec3(.86,.9,1.);}',
  'vec3 scScene(vec2 p,float t,float id,float seed,float fw,float tr){',
  ' float h1=scH(vec2(id,seed*13.+1.)),h2=scH(vec2(id+3.1,seed*7.+2.)),h3=scH(vec2(id+7.7,seed*3.+5.));',
  ' vec3 A=scPal(h1),B=scPal(fract(h1+.31+h3*.25));float sc=5.+7.*h3;',
  ' vec2 q=p/(sc*(1.-.06*tr))+vec2(h2*9.+t*.05*(h2-.5),h3*7.+t*.025);',
  ' float o3=1.-smoothstep(.15,.6,fw*4./sc);',
  ' float n=scN(q*1.3)*.62+scN(q*3.1+5.)*.26+mix(.5,scN(q*8.+9.),o3)*.12;',
  ' float se=clamp(fw/sc*2.,.012,.25);float sub=smoothstep(.6-se,.6+se,n)*.85+smoothstep(.42,.86,n)*.15;float gy=.5+.5*sin(p.y/sc*1.4+h2*6.28);',
  ' vec3 c=mix(B*.04,B*.32,gy*gy)+A*sub*sub*1.25+A*.06;',
  ' if(h2>.64){float sp=pow(max(0.,sin(p.x/sc*2.4+t*1.1+h3*6.)*sin(p.y/sc*1.9-t*.7)),6.);c=c*.55+mix(A,vec3(1.),.45)*sp*1.2;}',
  ' else if(h2<.26){float y=fract(p.y/(sc*1.6)+h3);float bd=smoothstep(.66,.69,y)*(1.-smoothstep(.8,.83,y));c=mix(c,vec3(.92,.9,.86)*.9,bd);}',
  ' else if(h2<.45){vec2 tq=(p+vec2(t*.5*(h1-.5)*sc,0.))/(sc*vec2(1.5,1.));vec2 tid=floor(tq);vec2 tf=fract(tq);float th=scH(tid+id*3.1);float e=clamp(fw/sc*1.5,.01,.3);',
  '  float tb=smoothstep(.05-e,.05+e,tf.x)*smoothstep(.05-e,.05+e,1.-tf.x)*smoothstep(.07-e,.07+e,tf.y)*smoothstep(.07-e,.07+e,1.-tf.y);',
  '  vec3 tc=th<.45?A*1.1:th<.72?B*.45:vec3(.92,.9,.86)*.85;tc*=.65+.35*sin(t*1.3+th*6.3);c=mix(c*.3,tc,tb*mix(1.,.55,smoothstep(.2,.6,e)));}',
  ' return c;}',
  'vec3 kScreen(vec2 p,float t,float seed,vec3 tint,float fw){',
  ' float T=t/9.+seed*7.,id=floor(T),tr=fract(T);vec3 c=scScene(p,t,id,seed,fw,tr);',
  ' if(tr>.93)c=mix(c,scScene(p,t,id+1.,seed,fw,0.),smoothstep(.93,1.,tr));',
  ' float lu=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(lu),c,.72);',
  ' float tl=max(dot(tint,vec3(.333)),.15);c=mix(c,c*tint/tl,.18);return c;}',
  ''].join('\n');

var GLSL_COMMON = [
  'uniform sampler2D uWinS;uniform sampler2D uWinG;uniform float uTime;uniform sampler2D uAtlas;uniform float uLMOn;uniform float uLite;varying vec2 vCor;varying vec4 vRes;varying float vH;varying float vRf;float kRoofA=1.;\n#define uWide 0.\n#define vMute 0.',
  '__GROUND__',
  '#ifndef K_SKYREFL\nvec3 skyRefl(vec3 R){return mix(vec3(.02,.025,.04),vec3(.05,.07,.14),clamp(R.y,0.,1.));}\n#endif',
  '#define uAcc vRes.rgb',
  'varying vec4 vK;varying vec3 vCol;varying vec4 vAlb;varying vec2 vKu;varying vec3 vWP;varying vec3 vWN;',
  'float kh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
  'float kband(float x,float lo,float hi,float fw){return smoothstep(lo-fw,lo+fw,x)*(1.-smoothstep(hi-fw,hi+fw,x));}',
  'float kbox(vec2 f,vec2 lo,vec2 hi,vec2 fw){return kband(f.x,lo.x,hi.x,fw.x)*kband(f.y,lo.y,hi.y,fw.y);}',
  // thin line of width w at d=0; keeps its average when smaller than a pixel (no shimmer)
  'float kline(float d,float w,float fw){float we=max(w,fw*1.5);return (1.-smoothstep(we*.5,we,abs(d)))*w/we;}',
  'float kfar(vec2 fw){return smoothstep(.28,.75,max(fw.x,fw.y));}',
  'float kvn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1.,0.)),f.x),mix(kh(i+vec2(0.,1.)),kh(i+vec2(1.,1.)),f.x),f.y);}',
  'float kTex(vec2 uv,float seed){vec2 q=uv/vec2(6.8,6.4);vec2 fq=fwidth(q);return mix(.58+.84*kh(floor(q)+seed*7.3),1.,smoothstep(.45,.95,max(fq.x,fq.y)));}',
  // the ground light map (roads, frontages, pools; owned by the scene) as light arriving from below
  // (kLM keeps the kit's original scale: sqrt-decoded light map without the scene's irradiance scale; kGL / kAOg are the
  // scene's own ground light and contact occlusion, defined in the __GROUND__ block from VX.ground)
  // the same light bounced off the ground onto a wall: mostly its brightness, a little of its colour
  // sky glow and city glow falling on a surface of normal N (times albedo = radiance)
  '#if defined(K_DAY)\nvec3 kAmb(vec3 N){return skyLight(N)*.9;}\n#elif defined(K_SKYREFL)\nvec3 kAmb(vec3 N){return skyLight(N)*.4;}\n#else\n',
  'vec3 kAmb(vec3 N){vec3 s=kSky();vec3 a=s*mix(vec3(.17,.165,.16),vec3(.36,.36,.4),max(N.y,0.));return mix(a,s*vec3(.32,.24,.15),max(-N.y,0.));}',
  '#endif',
  // night environment seen in glass: dusk sky above, the lit city below (the ground light map seen in the mirror)
  'vec3 kBounce(vec2 p){vec3 l=kLM(p);return mix(vec3(dot(l,vec3(.3,.5,.2)))*vec3(1.,.8,.62),l,.12);}',
  'vec3 kEnv(vec3 R){float y=R.y;',
  ' vec3 sky=mix(vec3(.11,.16,.32),vec3(.025,.05,.15),smoothstep(0.,.55,y));',
  '#ifdef K_SKYREFL\n sky=skyRefl(R);\n#endif\n',
  ' sky+=vec3(.12,.06,.03)*exp(-max(y,0.)*9.)*(.3+.7*smoothstep(-.6,.9,-R.x));',
  ' float t=min(clamp(vH,1.,400.)/max(-y,.03),700.);vec2 g=vec2(vWP.x+R.x*t,-(vWP.z+R.z*t));',
  ' vec3 gnd=vec3(.008,.007,.007)+vec3(.05,.03,.012)*exp(min(y,0.)*7.)+kSky()*vec3(.08,.075,.07)*(.4+.6*exp(min(y,0.)*2.5))*(1.+1.6*exp(-vH/70.))+(kBounce(g)+kBounce(g+R.xz*vec2(60.,-60.)))*.4;',
  '#ifdef K_DAY\n gnd=mix(gnd,vec3(.028,.025,.024)*(.6+.4*exp(min(y,0.)*3.)),.85);\n#endif',
  ' return mix(gnd,sky,smoothstep(-.02,.02,y));}',
  // ---------------- hotel rooms ----------------
  // occupancy: clustered (three bays by two floors), a per-floor bias, a per-room draw; thresholded to the lit share
  'float kThr(float s){return .5+.377*(.5-s)+max(.2-s,0.);}float kOffice=0.;',   // the last term: low shares (a few lit rooms) really come out low
  '#ifdef K_DAY\nconst vec3 kSunD=vec3(-.8394,.2498,-.4846);float kDayLit(vec3 N){return mix(.75,.3,smoothstep(-.1,.4,dot(N,kSunD)));}\n#endif',
  'float kClu(vec2 id,float seed){return kvn(id/vec2(3.,2.)+seed*17.);}',
  // occupancy: mostly room by room, a weaker pull toward clusters (suites, tour groups) and floors, so no camouflage blocks
  'float kOcc(vec2 id,float seed,float s){float n=.3*kClu(id,seed)+.5*kh(id+seed*41.)+.2*kh(vec2(id.y,seed*5.3));return step(kThr(s),n);}',
  'float kOccP(vec2 id,float seed,float s){return clamp(s+(kClu(id,seed)-.5)*.55*min(s,1.-s)*2.,0.,1.);}',
  // colour temperature and brightness: mostly warm 2700 K, some neutral, a few cool, the odd TV
  'vec3 kRoomCol(vec2 id,float seed){float t=kh(id*1.37+seed*7.);vec3 c=t<.58?vec3(1.,.56,.24):t<.82?vec3(1.,.7,.42):t<.95?vec3(1.,.86,.7):vec3(.5,.62,1.);',
  ' float b=.45+.75*kh(id+5.3);if(t>=.95)b*=.75+.25*sin(uTime*9.+id.x*3.1+sin(uTime*23.+id.y));return c*b;}',
  '#define KROOM vec3(.8,.52,.31)',
  // interior mapping: the ray through the glass hits the back wall, a side wall, the floor or the ceiling of a box room,
  // lit by one lamp. q = point on the glass (m, x from the room centre, y above the room floor), d = ray in room space (z in)
  'vec3 kRoom(vec2 q,vec3 d,float W,float Hc,float D,float s){',
  ' d.z=max(d.z,.05);d.x=abs(d.x)<1e-3?1e-3:d.x;d.y=abs(d.y)<1e-3?1e-3:d.y;',
  ' float tx=((d.x>0.?.5:-.5)*W-q.x)/d.x,ty=((d.y>0.?Hc:0.)-q.y)/d.y,tz=D/d.z,t=min(min(tx,ty),tz);vec3 h=vec3(q,0.)+d*t;',
  ' vec3 dl=h-vec3((s-.5)*W*.7,1.1,D*.72);float lamp=1./(1.+.5*dot(dl,dl));',
  ' float isB=step(tz,min(tx,ty)+1e-4),isY=step(ty,min(tx,tz)+1e-4)*(1.-isB);',
  ' vec3 c=mix(vec3(.53,.48,.42),vec3(.66,.6,.52),isB);c=mix(c,d.y>0.?vec3(.85,.82,.78):vec3(.2,.15,.12),isY);',
  ' c=mix(c,vec3(.75,.72,.68),isY*step(d.y,0.)*step(D*.38,h.z)*step(abs(h.x-(s-.5)*W*.2),W*.33));',
  ' return c*(.35+1.5*lamp);}',
  // ---------------- floodlit masonry / stucco / precast ----------------
  // real scale: bays 3.7-4.4 m, floors 3.1-3.3 m; a recessed pane inside each bay with wall, reveal, sill and slab line
  // around it. The wall is an albedo LIT by a floodlight wash from fixtures at its foot (fb = height of what it stands
  // on), uneven between fixtures, falling off up the wall; a crown wash under the top; sky glow; the ground light map.
  'vec3 kStone(float u,float v,float H,float cz,float fb,float wk,float seed,float share,vec3 L,vec3 alb,float cao,vec3 V,vec3 N,vec3 T,float sty){',
  ' float bay=3.7+.7*fract(seed*7.13),fl=mix(3.08+.22*fract(seed*3.71),3.95+.1*fract(seed*3.71),kOffice),g0=fb>1.?fb+.6:6.6,top=H-cz;',
  ' vec2 g=vec2(u/bay,(v-g0)/fl);vec2 fw=fwidth(g);vec2 id=floor(g),f=fract(g);float mf=max(fw.x,fw.y);',
  ' float blank=step(1.01,share),zone=step(g0,v)*step(v,top-.4)*(1.-blank);',
  ' float pn=4.+floor(fract(seed*5.3)*3.),pier=step(pn-.5,mod(id.x+floor(seed*11.),pn))*step(.4,fract(seed*2.9));',
  // style 1, Bellagio (photos): two bays of windows, then a broad pier, so the lower floors read as tall vertical stripes; a pale
  // cornice band on a floor line about two thirds up, lit from under it; above the band wider windows with no piers, arched on
  // the top floor; panel to panel the stucco varies a little and darkens in a streak under each sill
  ' float bU=0.,bB=0.,vb=1e5,arch=0.,pv=1.;',
  ' float sB=step(.5,sty)*step(sty,1.5),sM=step(1.5,sty);\n if(sB>.5){vb=g0+floor((top-g0)*.7/fl+.5)*fl;bU=step(vb+1.9,v);float pu=u/(3.*bay);pier=kband(fract(pu),.6667,.9999,fwidth(pu))*(1.-bU);',
  '  bB=kband(v,vb,vb+1.9,fwidth(v));zone*=1.-step(vb-.15,v)*step(v,vb+2.05);arch=step(top-fl,v)*bU;',
  '  pv=mix(.93+.14*kh(vec2(floor(pu),floor((v-g0)/(fl*5.)))+seed*3.1),1.,smoothstep(.25,.7,mf));}',
  ' float det=1.-smoothstep(.07,.16,mf),mid=smoothstep(.2,.5,mf);',
  ' float vv=max(v-fb,0.),S=8.+3.*fract(seed*9.7),fu=u/S,i0=floor(fu),d0=(fu-i0)*S,d1=S-d0,sp=.9+vv*.3;',
  ' float bm=((.55+.9*kh(vec2(i0,seed*31.)))*exp(-d0*d0/(sp*sp))+(.55+.9*kh(vec2(i0+1.,seed*31.)))*exp(-d1*d1/(sp*sp)))*S/(sp*1.772);',
  ' bm=mix(min(bm,3.),1.,smoothstep(.12,.4,fwidth(fu)));',
  '#ifdef K_DAY',
  ' float wash=(.11/(1.+vv*vv/420.))*mix(1.,bm*(.85+.3*kh(vec2(i0,seed*5.))),exp(-vv/32.))*step(fb-.3,v);',
  '#else',
  ' float wash=(.36/(1.+vv*vv/420.))*mix(1.,bm*(.85+.3*kh(vec2(i0,seed*5.))),exp(-vv/32.))*step(fb-.3,v);',
  '#endif',
  ' float cw=cz>.5?.34*smoothstep(top-15.,top-.5,v)*(1.-.35*smoothstep(top,H,v))*mix(.7+.6*kh(vec2(floor(u/6.),seed*7.)),1.,smoothstep(.15,.45,fwidth(u/6.))):0.;',
  ' float ao=(1.-.5*exp(-vv/2.4))*(1.-.45*cao);',
  ' vec3 lt=L*(wash+cw)*wk*(1.-.35*cao)+(kAmb(N)+kBounce(vec2(vWP.x,-vWP.z))*.35*exp(-vH/18.))*ao;',
  ' vec3 wall=alb*lt*(1.+(sB>.5?.2:.12)*pier)*pv;',
  ' if(sB>.5){wall*=1.+.3*bB;wall+=alb*L*wk*.22*smoothstep(vb-9.,vb-.2,v)*step(v,vb);}',
  ' wall*=1.-.22*kline(f.y-.985,.045,fw.y)*det*zone;',
  ' vec2 lo=vec2(.21,.33),hi=vec2(.79,.9);if(bU>.5){lo.x=.12;hi.x=.88;}if(sM>.5){lo=vec2(.17,.1);hi=vec2(.83,.93);pier*=0.;}vec2 glo=lo+vec2(.035,.03),ghi=hi-vec2(.035,.06);',
  ' float op=kbox(f,lo,hi,fw)*zone*(1.-pier),gl=kbox(f,glo,ghi,fw),head=kband(f.y,ghi.y,hi.y,fw.y);',
  ' if(arch>.5){float ar=1.-smoothstep(1.-fw.x*4.,1.+fw.x*4.,length(vec2((f.x-.5)/(hi.x-.5),max(f.y-(hi.y-.3),0.)/.3)));op*=ar;gl*=ar;}',
  ' if(sB>.5){wall*=1.-.1*det*(1.-pier)*zone*step(f.y,lo.y)*(1.-smoothstep(0.,.28,lo.y-f.y));}',
  ' vec3 rev=wall*mix(.55,1.35,head);',
  ' float occ=kOcc(id,seed,share);vec3 rc=kRoomCol(id,seed);',
  ' float ch=kh(id+seed*13.+2.7),gx=(f.x-.5)/(ghi.x-glo.x)*2.,gap=ch<.2?0.:mix(.2,1.1,kh(id+9.1)),curt=smoothstep(gap-.06,gap+.06,abs(gx));',
  ' vec3 room=vec3(.68);',
  ' if(det>.01&&uLite<.5){room=mix(room,kRoom(vec2((f.x-.5)*bay,f.y*fl),vec3(dot(V,T),V.y,-dot(V,N)),bay*.95,fl-.4,4.6,ch)*1.35,det);}',
  ' vec3 litc=rc*mix(room,vec3(.42)*(1.+.25*sin(gx*34.+ch*6.)*det),curt);',
  ' float F=.05+.95*pow(1.-clamp(-dot(V,N),0.,1.),5.);vec3 refl=kEnv(reflect(V,N))*F;',
  ' vec3 nearE=mix(wall,mix(rev,refl+mix(vec3(.003,.003,.004),litc,occ),gl),op);',
  // mid distance: each bay is its average (pane area x room state); rooms smaller than a pixel give way to their cluster
  ' float pa=(hi.x-lo.x)*(hi.y-lo.y)*zone*(1.-pier),ga=(ghi.x-glo.x)*(ghi.y-glo.y)/((hi.x-lo.x)*(hi.y-lo.y));',
  // the bay's deviation from the wall's mean fades as the bay shrinks toward a couple of pixels: a fine low-contrast grain
  // that converges smoothly to the evenly washed mean (no clusters, no blocks)
  ' float att=.85*(1.-smoothstep(.09,.4,mf))+.15*(1.-smoothstep(.55,1.2,mf));float spk=step(.955,kh(id+seed*7.7+.31))*(1.-smoothstep(.45,1.3,mf))*smoothstep(.12,.3,mf);',
  ' vec3 meanE=mix(wall,mix(wall*.8,refl+mix(vec3(.003),KROOM*.5,min(share,1.)),ga),pa);',
  ' vec3 cellE=mix(wall,mix(wall*.8,refl+mix(vec3(.003),rc*.5,occ),ga),pa);cellE=meanE+(cellE-meanE)*att*(1.-uWide)+rc*vec3(1.,.8,.6)*.75*pa*ga*spk*(1.-uWide);',
  ' float gmy=mix(1.,max(1.,(top-g0)/fl/12.),uWide),gmx=mix(1.,2.5,uWide);',
  ' vec4 wt=texture2D(uWinS,vec2(g.x/(32.*gmx)+fract(seed*7.31),g.y/(32.*gmy)+fract(seed*3.17)));',
  ' float slab=(1.-.16*smoothstep(.75,1.,fract(g.y/gmy)))*mix(1.,.93,kfar(fw));vec3 wsh=wall*slab*(1.-.28*kband(v,H-6.,H-2.,fwidth(v))*step(.5,cz));',
  ' float zT=zone*(1.-sB*pier);float kpR=step(kh(floor(g)+seed*5.7+.17),min(share,1.)/.28);vec3 texE=wsh*(1.-wt.a*zT)+(wall*.1+refl+vec3(.003))*wt.a*zT+wt.rgb*wt.rgb*1.15*zT*kpR;',
  ' vec3 E=mix(nearE,texE,max(smoothstep(.12,.32,mf),uWide));',
  // street level of a free-standing tower: lobby and shopfront glass, warm
  ' if(fb<1.){vec2 a=vec2(u/7.5,v/g0);vec2 fa=fwidth(a);float ar=kbox(fract(a),vec2(.12,.02),vec2(.88,.72),fa);ar=mix(ar,.55,kfar(fa));E=mix(E,vec3(1.,.66,.36)*.5,ar*step(v,g0)*(1.-blank));}',
  // crown: a cove line under the crown and a fainter one at the parapet, in the light colour (sparingly)
  ' float fwv=fwidth(v);E+=L*wk*(.75*kline(v-top,.3,fwv)*step(.5,cz)+.08*kline(v-(H-.25),.25,fwv));',
  ' return E;}',
  // ---------------- curtain-wall glass ----------------
  // dark reflective glass: fresnel reflection of the night environment through slightly uneven panels, tinted by the
  // glass colour (alb), opaque spandrels at the slabs, metal mullions, rooms behind. wk = coating (0 clear .. 1 heavily
  // metallic): coated glass returns some of the floodlight from the base and the crown (gold, bronze, emerald).
  'vec3 kGlass(float u,float v,float H,float cz,float fb,float wk,float seed,float share,vec3 L,vec3 alb,float cao,vec3 V,vec3 N,vec3 T){',
  ' float md=1.5,fl=mix(3.15+.2*fract(seed*3.7),3.95+.1*fract(seed*3.7),kOffice),g0=fb>1.?fb+.6:6.6,top=H-cz;',
  ' vec2 g=vec2(u/md,(v-g0)/fl);vec2 fw=fwidth(g);vec2 pid=floor(g),f=fract(g);float mf=max(fw.x,fw.y);',
  ' float det=1.-smoothstep(.12,.3,mf);vec2 id=vec2(floor(u/(md*3.)),pid.y);float frx=fract(u/(md*3.));',
  ' float zone=step(g0,v)*step(v,top-.3),coat=wk;',
  ' vec3 tn=alb/max(max(alb.r,alb.g),max(alb.b,.02));',
  ' vec3 Np=normalize(N+(T*(kh(pid+seed*3.)-.5)+vec3(0.,1.,0.)*(kh(pid*1.7+seed)-.5))*.007*det);',
  ' float cosv=clamp(-dot(V,Np),0.,1.),F0=mix(.07,.3,coat),F=F0+(1.-F0)*pow(1.-cosv,5.);',
  ' vec3 refl=kEnv(reflect(V,Np))*F*mix(vec3(1.),tn,.45+.45*coat)*1.2;',
  ' float spd=kband(f.y,-.02,.27,fw.y),mul=kline(fract(g.x+.5)-.5,.04,fw.x)*(1.-spd);',
  ' float occ=kOcc(id,seed,share);vec3 rc=kRoomCol(id,seed);',
  ' float ch=kh(id+seed*13.+2.7),gx=frx*2.-1.,gap=ch<.25?0.:mix(.25,1.1,kh(id+9.1)),curt=smoothstep(gap-.05,gap+.05,abs(gx));',
  ' vec3 room=vec3(.68);',
  ' if(det>.01&&uLite<.5){room=mix(room,kRoom(vec2((frx-.5)*md*3.,f.y*fl),vec3(dot(V,T),V.y,-dot(V,N)),md*3.,fl-.35,5.,ch)*1.35,det);}',
  ' vec3 tr=(1.-F)*mix(vec3(.62),tn*.7,.35+.4*coat);',
  ' vec3 litc=rc*mix(room,vec3(.4)*(1.+.2*sin(gx*30.+ch*5.)*det),curt);',
  ' float vv=max(v-fb,0.);',
  '#ifdef K_DAY',
  ' float wsh=.07/(1.+vv*vv/500.)+(cz>.5?.08*smoothstep(top-14.,top-.5,v):0.);',
  '#else',
  ' float wsh=.24/(1.+vv*vv/500.)+(cz>.5?.3*smoothstep(top-14.,top-.5,v):0.);',
  '#endif',
  ' vec3 surf=L*wsh*(.1+.55*coat)*mix(vec3(1.),tn,.5)*(1.-.4*cao);',
  ' vec3 amb=kAmb(N)*(1.-.4*cao)*(1.-.45*exp(-vv/2.4));',
  ' vec3 visE=refl+tr*mix(vec3(.003,.003,.004),litc,occ)+surf*.45;',
  ' vec3 spdE=refl*.85+alb*amb*.5+surf;',
  ' vec3 mulE=vec3(.45)*(amb+L*wsh*1.4);',
  ' vec3 nearE=mix(mix(visE,spdE,spd),mulE,mul);nearE=mix(spdE,nearE,zone);',
  ' float mr=max(fw.x/3.,fw.y),att=.85*(1.-smoothstep(.05,.3,mr))+.12*(1.-smoothstep(.5,1.1,mr));float spk=step(.96,kh(id+seed*7.7+.31))*(1.-smoothstep(.45,1.3,mr))*smoothstep(.1,.28,mr);',
  ' vec3 avgM=mix(spdE,refl+tr*mix(vec3(.003),KROOM*.6,share)+surf*.45,.73*zone);',
  ' vec3 avgE=mix(spdE,refl+tr*mix(vec3(.003),rc*.5,occ)+surf*.45,.73*zone);avgE=avgM+(avgE-avgM)*att*(1.-uWide)+rc*vec3(1.,.8,.6)*.6*.73*zone*spk*(1.-uWide);',
  ' float gmy=mix(1.,max(1.,(top-g0)/fl/12.),uWide),gmx=mix(1.,2.,uWide);',
  ' vec4 wg=texture2D(uWinG,vec2(u/(md*64.*gmx)+fract(seed*7.31),g.y/(32.*gmy)+fract(seed*3.17)));',
  ' float kpR=step(kh(vec2(floor(u/(md*4.)),pid.y)+seed*5.7+.17),min(share,1.)/.28);vec3 texE=mix(spdE,mix(spdE,refl+surf*.45+tr*vec3(.003),wg.a)+tr*wg.rgb*wg.rgb*1.05*kpR,zone);',
  ' vec3 E=mix(nearE,texE,max(smoothstep(.05,.18,mf),uWide));',
  ' if(fb<1.){float lb=step(v,g0)*step(.5,v);vec2 a=vec2(u/6.,v/g0);vec2 fa=fwidth(a);float ar=kbox(fract(a),vec2(.04,.02),vec2(.96,.85),fa);ar=mix(ar,.8,kfar(fa));E=mix(E,refl+vec3(1.,.72,.45)*.4,ar*lb);}',
  ' float fwv=fwidth(v);E+=L*(.25*kline(v-(H-.4),.35,fwv)+.6*kline(v-top,.3,fwv)*step(.5,cz));',
  ' float wz=smoothstep(1400.,3400.,length(vWP-cameraPosition));if(wz>0.){float ct=cz>.5?top:H-5.;',
  '  E+=wz*(mix(tn,vec3(dot(tn,vec3(.3,.5,.2))),.3)*kSky()*(.22+.38*smoothstep(fb,H,v))*(.6+.5*coat)*(1.-.6*coat)+L*.55*kband(v,ct-3.5,ct+.6,fwv)+mix(L,vec3(1.),.6)*.35*kband(v,H-1.6,H,fwv));}',
  ' return E;}',
  // ---------------- curtain-wall glass by day (the sunset scene) ----------------
  // alb = the colour the glass reads in daylight (pale silver-blue, dark navy, bronze...), so it really sets the facade's tone;
  // coat (0..1) = how much of a mirror it is: more sky and city in it, fewer rooms seen through it. What it mirrors is the
  // dusk sky above the horizon and, looking down, the Guide's tower-glass gradient of the lit city (never black). Spandrels
  // at each slab, mullions, a few lit rooms by share, a pale cap line at the top (as the Guide's towers).
  '#ifdef K_DAY',
  'vec3 kGlassDay(float u,float v,float H,float cz,float fb,float wk,float seed,float share,vec3 L,vec3 alb,float cao,vec3 V,vec3 N,vec3 T){',
  ' float md=1.5,fl=mix(3.15+.2*fract(seed*3.7),3.95+.1*fract(seed*3.7),kOffice),g0=fb>1.?fb+.6:6.6,top=H-cz;',
  ' vec2 g=vec2(u/md,(v-g0)/fl);vec2 fw=fwidth(g);vec2 f=fract(g);float mf=max(fw.x,fw.y);float zone=step(g0,v)*step(v,top-.3);',
  ' vec2 pid=floor(g);vec3 Np=normalize(N+(T*(kh(pid+seed*3.)-.5)+vec3(0.,1.,0.)*(kh(pid*1.7+seed)-.5))*.012*(1.-smoothstep(.1,.4,mf)));',
  ' float cosv=clamp(-dot(V,Np),0.,1.),F=.06+.94*pow(1.-cosv,4.);vec3 R=reflect(V,Np);float rel=clamp(v/max(H,1.),0.,1.);',
  ' vec3 city=mix(vec3(.09,.07,.075),vec3(.03,.045,.1),rel)*(1.+.35*smoothstep(0.,-.6,R.y));',
  ' vec3 mir=R.y>0.?mix(city,skyRefl(R),smoothstep(0.,.08,R.y)):city;',
  ' float al=dot(alb,vec3(.2126,.7152,.0722));vec3 tint=mix(vec3(1.),alb/max(al,.02),.4);',
  ' vec3 base=alb*kAmb(N)*mix(.5,.28,wk);vec3 refl=mir*tint*(F*mix(1.4,2.2,wk)+.16*wk+.05);',
  ' float pv=mix(.9+.2*kh(pid+seed*7.),1.,smoothstep(.15,.5,mf))*(.94+.12*kh(vec2(pid.y,seed*3.1)));',
  ' float spd=kband(f.y,-.02,.25,fw.y);spd=mix(spd,.25,smoothstep(.2,.6,fw.y));float mul=kline(fract(g.x+.5)-.5,.05,fw.x);mul=mix(mul,.05,smoothstep(.2,.6,fw.x));',
  ' vec3 E=(base+refl)*pv;E=mix(E,base*1.3+refl*.5,spd*.85);E=mix(E,vec3(.6,.62,.64)*kAmb(N)*.55,mul*.7);',
  ' vec2 id=vec2(floor(u/(md*3.)),pid.y);float occ=kOcc(id,seed,share*(1.-.5*wk));vec3 rc=kRoomCol(id,seed);',
  ' vec3 room=mix(rc*occ*.55,KROOM*share*(1.-.5*wk)*.35,smoothstep(.12,.45,mf));E+=room*(1.-spd)*zone*(1.-F);',
  ' if(fb<1.){float lb=step(v,g0)*step(.5,v);vec2 a=vec2(u/6.,v/g0);vec2 fa=fwidth(a);float ar=kbox(fract(a),vec2(.04,.02),vec2(.96,.85),fa);ar=mix(ar,.8,kfar(fa));E=mix(E,refl+vec3(1.,.74,.48)*.3,ar*lb);}',
  ' float fwv=fwidth(v);E+=vec3(.9,.95,1.)*.18*kband(v,H-1.,H,fwv)+L*.3*kline(v-top,.3,fwv)*step(.5,cz);',
  ' return E;}',
  '#endif',
  // ---------------- LED screen: abstract colour fields (mode 0) or neon outline (mode 1) ----------------
  'vec3 kLed(float u,float v,float seed,float mode,vec3 col){',
  ' float t=uTime;vec2 q=vec2(u,v)/.16;vec2 fq=fwidth(q);float px=kbox(fract(q),vec2(.14),vec2(.86),fq);px=mix(px,.53,kfar(fq*.7));',
  ' if(mode>1.5){float fwq=max(fwidth(u),fwidth(v));float y=v/110.;',
  '  vec3 top=mix(vec3(.06,.12,.45),vec3(.3,.06,.35),fract(seed*3.7)),bot=mix(vec3(1.,.42,.2),vec3(1.,.7,.35),fract(seed*5.1));',
  '  vec3 c=mix(bot,top,smoothstep(.05,.95,y+.08*sin(t*.06+seed*6.)));',
  '  float dsc=length(vec2(u-30.-14.*sin(t*.03+seed*3.),v-62.))-13.;c=mix(c,vec3(1.,.92,.75),1.-smoothstep(-fwq,fwq,dsc));',
  '  float h1=24.+9.*sin(u*.045+t*.05+seed*5.)+3.*sin(u*.13-t*.04);c=mix(c,mix(vec3(.08,.1,.3),top,.3),1.-smoothstep(-fwq,fwq,v-h1));',
  '  float h2=11.+5.*sin(u*.07-t*.07+seed);c=mix(c,vec3(.02,.03,.08),1.-smoothstep(-fwq,fwq,v-h2));',
  '  return c*(.55+.45*px);}',
  ' if(mode>.5){',
  '  float gx=u/2.45;float fg=fwidth(gx);float fv=fwidth(v);float vl=kline(fract(gx)-.5,.07,fg);',
  '  float hb=kline(v-7.,.25,fv)+kline(v-13.5,.25,fv)+kline(v-19.,.25,fv);',
  '  float ch=.5+.5*sin(v*.6-t*2.2+seed*6.);float gore=step(.5,fract(floor(gx)*.5));',
  '  return col*(.28+.12*gore)+vec3(1.,.8,.4)*vl*(1.+.4*ch)+vec3(1.,.22,.18)*hb*1.2;}',
  // video content: soft photo-like fields with real dark areas; the LED pitch shows only close up
  ' vec2 fu=fwidth(vec2(u,v));vec3 c=kScreen(vec2(u,v),t,seed,col,max(fu.x,fu.y));',
  ' return (c+.006)*(.5+.95*px);}',
  // ---------------- casino podium: stucco / EIFS, shopfronts, a sign band and a cove wash from the fascia ----------------
  'vec3 kPodium(float u,float v,float H,float seed,vec3 L,vec3 alb,float cao,vec3 N,float fr){',
  ' float fwv=fwidth(v),ao=(1.-.45*exp(-v/2.))*(1.-.45*cao),sfH=min(5.4,H*.62),fu=fwidth(u),tall=step(6.5,H);',
  ' float front=clamp(fr,0.,1.);',
  ' vec2 s=vec2(u/6.,v/sfH);vec2 fs=fwidth(s);float thr=mix(.72,.22,front);',
  // glazed shopfronts: bright warm interiors, mullions, a dark base kick; on the Blvd nearly every bay is open and lit
  ' float bay=step(thr,kh(vec2(floor(s.x),seed*3.)));',
  ' float sf=kbox(fract(s),vec2(.06,.04),vec2(.94,.9),fs)*step(v,sfH)*tall*bay;sf=mix(sf,.8*(1.-thr)*step(v,sfH)*tall,kfar(fs));',
  ' float mu=kline(fract(s.x*3.+.5)-.5,.06,fs.x*3.)*(1.-kfar(fs*3.));',
  ' vec3 shop=mix(vec3(1.,.66,.36),vec3(1.,.84,.64),kh(vec2(floor(s.x),seed)))*(.3+.6*kh(vec2(floor(s.x)+3.,seed)))*(1.-.6*mu)*(1.+.45*front)*mix(1.,.55+.45*smoothstep(0.,.8,fract(s.y)),1.-kfar(fs));',
  // recessed entries: tall, the brightest warm openings, every ~45 m of frontage
  ' float eu=fract(u/45.+seed)*45.;float ent=kband(eu,18.,27.,fu)*step(v,min(7.5,H-1.))*tall*step(.25,front);ent=mix(ent,.2*step(v,min(7.5,H-1.))*tall*step(.25,front),smoothstep(.5,2.,fu));',
  // LED fascia over the shopfronts on the Blvd: alternating screens (abstract content) and lit sign panels
  ' float fb0=sfH+.9,fb1=min(H-1.,sfH+6.);float band=kband(v,fb0,fb1,fwv)*step(.3,front)*step(9.,H);',
  ' float sid=floor(u/26.+seed*7.);float isScr=step(.4,kh(vec2(sid,seed*5.)));',
  ' vec3 scr=kScreen(vec2(u,v),uTime,fract(seed+sid*.137),L,max(fu,fwv))*1.5;',
  ' vec3 pan=mix(L,vec3(1.,.9,.75),.5)*(.35+.25*kh(vec2(sid,3.)))*(1.-.5*kline(fract(u/2.2)-.5,.08,fu/2.2)*(1.-smoothstep(.3,.8,fu/2.2)));',
  ' vec3 fasc=mix(pan,scr,isScr);',
  // canopy lamp row along the soffit line: small bright lamps that average to a glowing line far off
  ' float lr=kline(v-(sfH+.35),.22,fwv)*mix(kline(fract(u/1.7)-.5,.18,fu/1.7),.18/1.2,smoothstep(.3,.8,fu/1.7));',
  ' vec3 lt=(kAmb(N)+kBounce(vec2(vWP.x,-vWP.z)+vec2(N.x,-N.z)*6.)*.07*exp(-vH/10.))*ao+vec3(1.,.74,.5)*(.06+.55*front)*exp(-max(v-sfH,0.)/2.5)*tall+L*.06*front*exp(-(H-v)/3.5);',
  ' float pi=kline(fract(u/12.)-.5,.05,fwidth(u/12.))*step(sfH,v)*step(v,H-2.8);',
  ' vec3 wall=alb*lt*(1.+.25*pi);',
  ' vec3 E=mix(wall,shop,sf);E=mix(E,vec3(1.,.74,.46)*(1.1+.5*front),ent);E=mix(E,fasc,band);',
  ' return E+vec3(1.,.82,.6)*lr*(.6+3.*front)*tall;}',
  // ---------------- parking structure: concrete spandrels, open decks under cool LED light ----------------
  'vec3 kParking(float u,float v,float H,vec3 L,vec3 alb,vec3 N){',
  ' float g=v/3.1;float fg=fwidth(g);float far=smoothstep(.3,.75,fg);',
  ' float open=kband(fract(g),.36,.9,fg)*step(1.,v)*step(v,H-1.4);',
  ' float colm=kband(fract(u/8.5),0.,.07,fwidth(u/8.5));',
  ' vec3 ins=vec3(.78,.86,1.)*.07*mix(.6+.8*kh(vec2(floor(u/8.5),floor(g))),1.,far);',
  ' vec3 wall=alb*(kAmb(N)+kBounce(vec2(vWP.x,-vWP.z)+vec2(N.x,-N.z)*6.)*.07*exp(-vH/10.));',
  ' vec3 E=mix(mix(wall,ins*(1.-colm*.85),open),mix(wall,ins*.92,.54*step(1.,v)*step(v,H-1.4)),far);',
  ' return E+L*.05*kline(v-(H-.3),.25,fwidth(v));}',
  // ---------------- plain back-of-house wall (and parapet inner faces) ----------------
  'vec3 kPlain(float u,float v,float H,float seed,vec3 L,vec3 alb,float cao,vec3 N){',
  ' vec2 g=vec2(u/4.,v/3.6);vec2 fw=fwidth(g);vec2 id=floor(g);float far=kfar(fw);',
  ' float w=kbox(fract(g),vec2(.3,.3),vec2(.7,.75),fw)*step(.88,kh(id+seed*3.))*step(3.,H);',
  ' float ao=(1.-.5*exp(-v/1.6))*(1.-.45*cao);',
  ' vec3 wall=alb*((kAmb(N)+kBounce(vec2(vWP.x,-vWP.z)+vec2(N.x,-N.z)*6.)*.07*exp(-vH/10.))*ao+L*.06*exp(-v/3.));',
  ' return wall+vec3(1.,.72,.42)*mix(w*.45,.0,far)+L*.05*kline(v-(H-.3),.2,fwidth(v));}',
  ''
].join('\n');
/* the body material: MeshStandardMaterial (so scene lights and fog apply) with the look chosen per vertex.
   vH = height above the model's own base (the engine may lift a model onto the terrain; shading that depends on height
   above the ground uses vH, never the world y). */
function bodyMaterial(u) {
  var m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9, metalness: 0 });
  m.userData.u = u;
  m.onBeforeCompile = function (sh) {
    Object.keys(u).forEach(function (k) { sh.uniforms[k] = u[k]; });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aK;attribute vec3 aCol;attribute vec4 aAlb;attribute vec2 aUv;attribute vec2 aCor;attribute float aRid;attribute float aRf;varying float vRf;uniform vec4 uRes[' + NB + '];uniform vec4 uOff[' + NB + '];\nvarying vec2 vCor;varying vec4 vK;varying vec3 vCol;varying vec4 vAlb;varying vec2 vKu;varying vec3 vWP;varying vec3 vWN;varying vec4 vRes;varying float vH;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nint kri=int(aRid+.5);vH=(modelMatrix*vec4(transformed,1.)).y-modelMatrix[3].y;transformed.y+=uOff[kri].x;vCor=aCor;vRf=aRf;\nvRes=uRes[kri];vK=aK;vCol=pow(aCol,vec3(2.2));vAlb=vec4(pow(aAlb.rgb,vec3(2.2)),aAlb.a);vKu=aUv;vWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL_SCREEN + '\n' + GLSL_COMMON.replace('__GROUND__', groundGLSL()) + '\n' + GLSL_SHADE)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 kD;vec3 kE;float kR;float kM;kitShade(kD,kE,kR,kM);diffuseColor.rgb=kD;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kR;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=kM;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=kE;')
      .replace('#include <tonemapping_fragment>', '#include <tonemapping_fragment>\ngl_FragColor.a=kRoofA;');   // .8 = a roof for the scene's sun pass (LOOK.md 2b)
  };
  m.customProgramCacheKey = function () { return 'devkit-body-3' + (CFG.ground ? 'g' : '') + (isDay() ? 'd' : 'n'); };
  return m;
}

/* optional ground lighting interface (CFG.ground: light map, AO map, box, scale, GLSL gLight/gAO). Fallback: the kit's
   own light-map uniforms (DevKit.lightMap), off until set, and no contact occlusion. */
var GLSL_GROUND_FALLBACK = 'uniform sampler2D uLM;uniform vec4 uLMBox;\n' +
  'vec3 kLM(vec2 p){vec2 sz=uLMBox.zw-uLMBox.xy;vec2 uv=(p-uLMBox.xy)/sz;vec2 e=min(uv,1.-uv)*sz;float fe=smoothstep(0.,100.,min(e.x,e.y));vec3 t=texture2D(uLM,clamp(uv,0.,1.)).rgb;return t*t*fe*uLMOn;}\n' +
  'vec3 kGL(vec2 p){return kLM(p)*3.;}\nfloat kAOg(vec2 p){return 0.;}\nvec3 kSky(){return vec3(.12,.135,.18);}\n';
/* the Guide's sky functions (app/base/js/strip.js GLSL_SKY, copied): skyLight(N) is the diffuse light of the sunset sky dome on a
   surface facing N, skyRefl(R) what a mirror sees along R. Used when the host hands no sky over (the bench). */
var GLSL_SKY_COPY = ['vec3 skyLight(vec3 N){float up=clamp(N.y*.5+.5,0.,1.);vec3 c=mix(vec3(.04,.045,.06),vec3(.32,.43,.7),up*up*(3.-2.*up));',
  ' float w=max(dot(N,vec3(-.94,.34,0.)),0.);float e=max(N.x,0.)*(1.-abs(N.y));return c*(1.-.18*e)+vec3(.11,.11,.14)*w;}',
  'vec3 skyRefl(vec3 R){float e=R.y;float west=clamp(-R.x*.5+.5,0.,1.);',
  ' vec3 c=mix(vec3(.11,.13,.22),vec3(.03,.06,.19),smoothstep(0.,.5,e));',
  ' c+=vec3(.34,.16,.06)*west*west*exp(-abs(e)*16.);',
  ' c=mix(c,vec3(.045,.045,.055),smoothstep(0.,-.15,e));',
  ' c+=vec3(1.,.78,.5)*.3*exp(-pow((e+.06)*14.,2.));return c;}', ''].join('\n');
K.GLSL_SKY = GLSL_SKY_COPY;
/* by day (the scene is a sunset; DevKit.config({day: false}) gives the old blue-hour look) every matte look is drawn as its
   albedo under the Guide's sky light, skyLight(N) x .9, exactly as the Guide's own buildings are: the scene's sun pass reads
   the albedo back from that colour and adds the sun and shadows. */
function isDay() { return CFG.day !== false; }
function skyGLSL() {
  var g = CFG.sky && CFG.sky.glsl || '', hasL = /vec3\s+skyLight\s*\(/.test(g), hasR = /vec3\s+skyRefl\s*\(/.test(g);
  var out = (isDay() ? '#define K_DAY\n' : '');
  if (hasL && hasR) return out + '#define K_SKYREFL\n' + g + '\n';
  if (isDay()) return out + '#define K_SKYREFL\n' + GLSL_SKY_COPY + '\n';
  return hasR ? '#define K_SKYREFL\n' + g + '\n' : '';
}
function groundGLSL() {
  var g = CFG.ground;
  if (!g || !g.glsl || !g.lm || !g.ao) return skyGLSL() + GLSL_GROUND_FALLBACK;
  return g.glsl + '\n' + skyGLSL() + 'vec3 kSky(){return uAmb;}\nvec3 kLM(vec2 p){return gLight(p)/uLMS*uLMOn;}\nvec3 kGL(vec2 p){return gLight(p)*uLMOn;}\nfloat kAOg(vec2 p){return gAO(p).r*uLMOn;}\n';
}

var GLSL_SHADE = [
  'void kitShade(out vec3 D,out vec3 E,out float rough,out float metal){',
  ' float k=floor(vK.x+.5);float p1=vK.y,p2=vK.z,p3=vK.w;vec3 col=vCol;vec3 alb=vAlb.rgb;float cao=vAlb.a;',
  ' float uHover=step(1.5,vRes.w);float uDim=vRes.w-2.*uHover;',
  ' vec3 N=normalize(vWN);vec3 V=normalize(vWP-cameraPosition);vec3 T=normalize(vec3(N.z,0.,-N.x)+vec3(1e-5,0.,0.));vec2 wp=vec2(vWP.x,-vWP.z);',
  // facade parameters: p1 = H + 1024 * round(10 * wash/coat), p2 = 16384 * style + 32 * floor base + crown, p3 = 100 * lit share + seed
  ' float fH=mod(p1,1024.),fwk=floor(p1/1024.+.001)/10.,fsty=floor(p2/16384.+.001);p2-=fsty*16384.;kOffice=step(3.5,fsty)*step(k,4.5)*step(2.5,k);fsty-=4.*kOffice;float ffb=floor(p2/32.+.001),fcz=p2-ffb*32.;',
  ' D=alb*.04;E=vec3(0.);rough=.88;metal=0.;float fac=0.;float fb=0.;kRoofA=(vRf>.5||k<.5||abs(k-10.)<.5||abs(k-28.)<.5)?.8:1.;',
  ' if(k<.5){', // ROOF: what real roofs show from the air at night, lit by a neutral sky glow (not navy): white or grey
  // single-ply membrane with sheet laps, gravel ballast, dark bitumen, repaired and ponding patches; big low roofs
  // (casinos, malls) carry rows of skylights lit warm from inside
  '  float rbo=floor(p3/10.+.001),red=p3-rbo*10.;float an=p2;vec2 q=vec2(cos(an)*wp.x+sin(an)*wp.y,-sin(an)*wp.x+cos(an)*wp.y);float rid=fract(p1*7.31+.13);',
  '  vec2 g=q/vec2(1.83,7.6);vec2 fw=fwidth(g);float far=kfar(fw);float fq=max(fwidth(q.x),fwidth(q.y));',
  '  float ty=p1<.62?(rid<.34?0.:rid<.62?1.:2.):3.;', // 0 white membrane, 1 grey membrane, 2 gravel ballast, 3 dark bitumen
  '  vec3 a=ty<.5?vec3(.6,.6,.58):ty<1.5?vec3(.36,.36,.35):ty<2.5?vec3(.3,.28,.25):vec3(.2,.195,.19);',
  '  float big=kvn(q/31.+p1*9.),mid=kvn(q/7.3+p1*3.);',
  '  a*=.86+.28*(big*.65+mid*.35);',
  '  if(ty<1.5)a*=1.-.12*kline(fract(g.x+.5)-.5,.02,fw.x)*(1.-far);',
  '  if(ty>1.5&&ty<2.5){float gr=kvn(q*1.7+p1*5.);a*=mix(.84+.32*gr,1.,smoothstep(.2,.6,fq*1.7));}',
  // repairs are rectangles of newer or older sheet on the roll grid; ponding leaves soft faint stains
  '  vec2 pc=q/vec2(11.,7.6);vec2 pid=floor(pc);float ph=kh(pid+p1*17.);vec2 pf=(fract(pc)-.5)*vec2(11.,7.6);vec2 pb=vec2(2.+3.*kh(pid+1.),1.5+2.*kh(pid+2.));',
  '  float rpat=kbox(pf,-pb,pb,vec2(fq))*step(.86,ph);rpat=mix(rpat,.14*4.*pb.x*pb.y/83.6,smoothstep(.15,.5,fq/pb.y));',
  '  a=mix(a,a*(ph>.93?1.25:.62),rpat*step(ty,2.5));',
  '  float pond=smoothstep(.72,.86,kvn(q/8.+p1*29.));a*=1.-.12*pond*step(ty,1.5);',
  '  float edge=red>.5?mix(.5,1.,smoothstep(0.,2.6,vKu.y)):1.;',
  '#ifdef K_DAY',
  '  vec3 sky=kAmb(N);a*=.66;rbo*=.08;',
  '#else',
  '  vec3 sky=kSky()*vec3(.27,.285,.32)*(.8+.2*max(N.y,0.));',
  '#endif',
  '  vec3 bl=vec3(min(dot(kBounce(wp),vec3(.3,.5,.2)),1.2))*vec3(1.,.86,.7);D=a*.012;E=a*(sky+bl*.13)*edge*(1.+rbo);',
  '  if(vH<40.&&N.y>.9&&ty<2.5&&rid>.18){',
  '   vec2 cs=vec2(36.,26.)+8.*rid,cq=q/cs;vec2 cid=floor(cq);float on=step(.55,kh(cid+p1*13.));',
  '   vec2 sf=(fract(cq)-.5)*cs;vec2 hb=vec2(5.5+4.*kh(cid+2.),2.2+1.2*kh(cid+5.));',
  '   vec2 sfw=vec2(fq);float cov=kbox(sf,-hb,hb,sfw)*on;',
  '   vec2 mq=sf/vec2(1.5,1.1);vec2 mfw=fwidth(mq);float mul=max(kline(fract(mq.x)-.5,.08,mfw.x),kline(fract(mq.y)-.5,.08,mfw.y))*(1.-kfar(mfw*.6));',
  '#ifdef K_DAY',
  '   vec3 inside=skyRefl(reflect(V,N))*.35*(1.-.5*mul)+vec3(1.,.74,.46)*.02*(1.-.6*mul);',
  '#else',
  '   vec3 inside=vec3(1.,.74,.46)*(.1+.08*kh(cid+9.))*(1.-.6*mul);',
  '#endif',
  '   float avg=on*4.*hb.x*hb.y/(cs.x*cs.y);cov=mix(cov,avg,smoothstep(.12,.4,fq/hb.y));',
  '   E=mix(E,inside+vec3(.004),cov);D=mix(D,vec3(.004),cov);}',
  // mechanical yards: fenced patches of chillers / air handlers on a gravel pad, units with dark fan discs; each yard and
  // each unit settles to its average cover when small, so big roofs show plant from the opening view without geometry
  '  if(N.y>.9&&red<.5){',
  '   vec2 ys=vec2(52.,40.),yq=(q+vec2(17.,11.))/ys;vec2 yid=floor(yq);float yon=step(.58,kh(yid+p1*23.+.5));',
  '   vec2 yf=(fract(yq)-.5)*ys;vec2 yb=vec2(7.+6.*kh(yid+3.3),4.5+4.*kh(yid+4.4));float yc=kbox(yf,-yb,yb,vec2(fq))*yon;',
  '   vec2 uq=yf/vec2(3.4,2.6);vec2 ufw=fwidth(uq);vec2 uf=fract(uq);float ufar=smoothstep(.3,.8,max(ufw.x,ufw.y));',
  '   float unit=kbox(uf,vec2(.12,.15),vec2(.88,.85),ufw);float fan=(1.-smoothstep(.2,.3,length((uf-.5)*vec2(1.3,1.))))*unit;',
  '   unit=mix(unit,.49,ufar);fan=mix(fan,.07,ufar);',
  '   vec3 ya=mix(vec3(.15,.15,.16),vec3(.5,.51,.53),unit)*(1.-.55*fan);',
  '   yc=mix(yc,yon*4.*yb.x*yb.y/(ys.x*ys.y),smoothstep(.12,.4,fq/yb.y));',
  '   E=mix(E,ya*(sky+kBounce(wp)*.06)*1.1,yc);}',
  ' }else if(k<1.5){', // TRIM: precast / coping / column, lit in a colour at strength p1, plus sky glow
  '#ifdef K_DAY',
  '  D=alb*.05;E=alb*(col*p1*.5+kAmb(N));fac=.6;fb=.6;',
  '#else',
  '  D=alb*.05;E=alb*(col*p1*1.35+kAmb(N)*.55);fac=.6;fb=.6;',
  '#endif',
  ' }else if(k<2.5){', // PLANT: galvanised equipment, sky-lit tops brighter than sides, fan openings on top faces
  '  vec3 a=alb*(.82+.36*kh(vec2(p2*13.,3.)));',
  '  if(N.y>.5&&p1>.5){vec2 q=vec2(vKu.x*p1,vKu.y);vec2 f=fract(q)-.5;vec2 fq=fwidth(q);float d=length(f);float fwd=max(fq.x,fq.y);',
  '   float disc=1.-smoothstep(.36-fwd,.36+fwd,d);a*=mix(1.,.3,disc*(1.-kfar(fq*.5)));}',
  '  D=a*.05;E=a*(kAmb(N)*mix(.75,1.2,max(N.y,0.))+kBounce(wp)*.08);',
  ' }else if(k<3.5){', // STONE facade
  '#ifdef K_DAY',
  '  E=kStone(vKu.x,vKu.y,fH,fcz,ffb,fwk>0.?fwk:1.,fract(p3),floor(p3)/100.*(floor(p3)>100.5?1.:kDayLit(N)),col,alb,cao,V,N,T,fsty);fac=1.;fb=1.;',
  '#else',
  '  E=kStone(vKu.x,vKu.y,fH,fcz,ffb,fwk>0.?fwk:1.,fract(p3),floor(p3)/100.,col,alb,cao,V,N,T,fsty);fac=1.;fb=1.;',
  '#endif',
  ' }else if(k<4.5){', // GLASS facade
  '#ifdef K_DAY',
  '  D=alb*.015;rough=.2;metal=.5;E=kGlassDay(vKu.x,vKu.y,fH,fcz,ffb,fwk,fract(p3),floor(p3)/100.*kDayLit(N)*.8,col,alb,cao,V,N,T);fac=1.;fb=1.;',
  '#else',
  '  D=alb*.015;rough=.2;metal=.5;E=kGlass(vKu.x,vKu.y,fH,fcz,ffb,fwk,fract(p3),floor(p3)/100.,col,alb,cao,V,N,T);fac=1.;fb=1.;',
  '#endif',
  ' }else if(k<5.5){', // LED
  '  D=vec3(.01);E=kLed(vKu.x,vKu.y,fract(p3),p1,col)*(p2>0.?p2:1.);fac=.5;',
  ' }else if(k<6.5){', // PODIUM
  '  D=alb*.04;E=kPodium(vKu.x,vKu.y,fH,fract(p3),col,alb,cao,N,p2);fac=1.;fb=.45;',
  ' }else if(k<7.5){', // LIGHT: pure emissive
  '  D=vec3(.02);E=col*p1*(p2>0.?mix(.2,1.,step(.45,fract(uTime/p2+p3))):1.);fac=.5;',
  ' }else if(k<8.5){', // WATER: lit pool, brighter at the walls (underwater lights), moving caustics
  '  float t=uTime;vec2 q=wp;',
  '  float c1=sin(q.x*1.6+t*1.2+sin(q.y*1.2+t*.7)*1.3),c2=sin(q.y*1.8-t*1.0+sin(q.x*1.1-t*.5)*1.3);',
  '  float ca=pow(1.-abs(c1*c2),5.);ca=mix(ca,.28,smoothstep(.25,.9,fwidth(q.x*1.7)));',
  '  float edge=1.-smoothstep(0.,1.,vKu.y);',
  // night pools: lit from underwater lamps in the walls, so the floor falls off to a deeper blue-green away from them
  '  vec3 deep=col*vec3(.09,.3,.42),lite=mix(col,vec3(.78,1.,.96),.3);float lamp=kvn(q/8.+3.)*.6+.4*kvn(q/2.6);',
  '  vec3 w=mix(deep,lite,.03+.28*ca*(.5+lamp)+.6*edge*edge+.22*lamp*lamp);w=mix(vec3(dot(w,vec3(.3,.55,.15))),w,.82);',
  '  D=vec3(.005,.02,.025);rough=.15;E=w*p1*.62;fac=.5;',
  ' }else if(k<9.5){', // DECK: pale paving with joints
  '  vec2 g=wp/1.2;vec2 fw=fwidth(g);float far=kfar(fw);float j=max(kline(fract(g.x)-.5,.04,fw.x),kline(fract(g.y)-.5,.04,fw.y));',
  // deck life as fine texture: rows of loungers, umbrellas, planted beds; each fades to its mean coverage when small
  '  vec2 lc=wp/vec2(2.6,6.);vec2 lid=floor(lc);vec2 lf=(fract(lc)-.5)*vec2(2.6,6.);vec2 lw=fwidth(wp);float lfar=smoothstep(.35,1.,max(lw.x,lw.y));',
  '  float lh=kh(lid+.37);float lo=step(.5,lh)*kbox(lf,vec2(-.38,-1.),vec2(.38,1.),lw);lo=mix(lo,.5*.76*2./15.6,lfar);',
  '  float ud=length(lf-vec2(0.,2.)),um=step(.88,lh)*(1.-smoothstep(1.15-lw.x,1.15+lw.x,ud));um=mix(um,.12*4.15/15.6,lfar);',
    // planters in a loose grid (raised beds with a palm canopy each), not noise
  '  vec2 pc=wp/vec2(10.,8.);vec2 pid=floor(pc);vec2 pf=(fract(pc)-.5)*vec2(10.,8.)-(vec2(kh(pid+.7),kh(pid+2.3))-.5)*vec2(3.,2.);float pon=step(.3,kh(pid+1.9));',
  '  vec2 pb=vec2(1.8+1.6*kh(pid+4.1),1.4+1.2*kh(pid+5.3));float lawn=kbox(pf,-pb,pb,lw)*pon;',
  '  float cn=(1.-smoothstep(1.7-lw.x,1.7+lw.x,length(pf-vec2(pb.x*.5,0.))))*pon*step(.3,kh(pid+6.6));',
  '  float pfar=smoothstep(.9,2.2,max(lw.x,lw.y));lawn=mix(lawn,.58*.45*4.*2.6*2./80.,pfar);cn=mix(cn,.58*.7*9./80.,pfar);',
  '  vec3 base=col*(1.-.2*mix(j,.06,far));float pth=1.-smoothstep(.02,.045+lw.x*.02,abs(kvn(wp/26.+1.7)-.5));pth=mix(pth,.12,smoothstep(.8,2.,max(lw.x,lw.y)));lawn*=1.-pth;cn*=1.-pth;base*=.58;base=mix(base,vec3(.09,.17,.06),lawn*.9);base=mix(base,vec3(.035,.07,.03),cn);base=mix(base,col*.75,pth*.7);base=mix(base,vec3(.92,.9,.86),lo);base=mix(base,vec3(.95,.88,.74),um);',
  '#ifdef K_DAY',
  '  D=base*.2;E=base*(kAmb(N)+p1*.3)+vec3(1.,.7,.4)*.002;',
  '#else',
  '  D=base*.2;E=base*(.03+p1+kAmb(N)*.25+kBounce(wp)*.1+kGL(wp)*.05)+vec3(1.,.7,.4)*.004;',
  '#endif',
  ' }else if(k<10.5){', // TILE: shaped roofs (slate courses, ribbed copper, terracotta rows), uplit from below
  '  float per=p1>1.5?.45:(p1>.5?1.8:.8);float c=p1>.5&&p1<1.5?vKu.x:vKu.y;float g=c/per;float fg=fwidth(g);',
  '  float ln=kline(fract(g)-.5,.12,fg);ln=mix(ln,.12,smoothstep(.3,.8,fg));',
  '  D=col*.5*(1.-.35*ln);rough=p1>.5&&p1<1.5?.5:.8;metal=p1>.5&&p1<1.5?.25:0.;',
  '#ifdef K_DAY',
  '  float up=exp(-max(vKu.y,0.)/4.);E=col*(1.-.3*ln)*kAmb(N)*.9+col*p2*.04*up;fac=.4;',
  '#else',
  '  float up=exp(-max(vKu.y,0.)/4.);E=col*(.05+p2*.24*up)*(1.-.3*ln)+col*kAmb(N)*.6;fac=.4;',
  '#endif',
  ' }else if(k<11.5){', // GLASSROOF: skylights / conservatory / vaults, mullions glowing from inside
  '  vec2 g=vKu/vec2(2.4,1.6);vec2 fw=fwidth(g);float far=kfar(fw);',
  '  float gr=max(kline(fract(g.x)-.5,.05,fw.x),kline(fract(g.y)-.5,.05,fw.y));gr=mix(gr,.08,far);',
  '  vec2 rq=vKu/vec2(4.8,3.2);vec2 fr2=fwidth(rq);float rv=mix(.8+.4*kh(floor(rq)+floor(p1*97.)),1.,smoothstep(.35,.9,max(fr2.x,fr2.y)));',
  '  float fl=kline(fract(rq.y)-.5,.07,fr2.y)*(1.-smoothstep(.3,.8,fr2.y));',
  '#ifdef K_DAY',
  '  D=vec3(.008,.01,.013);rough=.2;metal=.3;float Fg=.05+.95*pow(1.-clamp(-dot(V,N),0.,1.),5.);E=(col*p1*.3*rv*(1.-.45*fl)*kTex(vKu*1.4,floor(p1*31.))+skyRefl(reflect(V,N))*(.25+.75*Fg))*(1.-.7*gr)+vec3(.55,.56,.58)*kAmb(N)*gr;fac=.6;fb=1.;',
  '#else',
  '  D=vec3(.008,.01,.013);rough=.2;metal=.3;E=col*p1*rv*(1.-.45*fl)*kTex(vKu*1.4,floor(p1*31.))*(1.-.7*gr)+vec3(.004,.0045,.006)*gr;fac=.6;fb=1.;',
  '#endif',
  ' }else if(k<12.5){', // LAWN
  '#ifdef K_DAY',
  '  float n=kh(floor(wp/5.))*.6+kvn(wp/2.3)*.4;D=col*.05;E=col*(.8+.4*n)*kAmb(N)*.45;',   // matched to the nature layer\'s turf by the scene probe
  '#else',
  '  float n=kh(floor(wp/5.));D=col*.5*(.85+.3*n);E=col*(.05+kBounce(wp)*.2);',
  '#endif',
  ' }else if(k<13.5){', // PAD: helipad (uv -1..1)
  '  vec2 q=vKu;float fw=max(fwidth(q.x),fwidth(q.y));float d=length(q);',
  '  float ring=kline(d-.82,.06,fw);float hh=max(kband(q.x,-.42,-.3,fw)*kband(q.y,-.5,.5,fw),max(kband(q.x,.3,.42,fw)*kband(q.y,-.5,.5,fw),kband(q.x,-.42,.42,fw)*kband(q.y,-.06,.06,fw)));',
  '  vec3 a=vec3(.25,.26,.27);D=a*.05;E=a*kAmb(N)+vec3(.9,.95,1.)*(ring*.35+hh*.28)+vec3(.2,1.,.4)*kline(d-.97,.03,fw)*.8;',
  ' }else if(k<14.5){', // PARKING facade
  '  D=alb*.04;E=kParking(vKu.x,vKu.y,fH,col,alb,N);',
  ' }else if(k<15.5){', // SIGN from the name atlas
  // p2: 0 lit letters on a dark panel, 1 dark letters (albedo) on a lit panel (colour x p1), 2 lit letters alone, 3 painted
  // letters alone (albedo, sky-lit): 2 and 3 cut the background away so only the letters stand
  '  float a=texture2D(uAtlas,vKu).r;D=vec3(.01);',
  '  if(p2<.5)E=col*p1*a+col*.012;else if(p2<1.5){E=mix(col*p1,alb*kAmb(N),smoothstep(.3,.7,a));}',
  '  else{if(a<.42)discard;E=p2<2.5?col*p1:alb*kAmb(N)*1.6;}fac=.5;',
  ' }else if(k<16.5){', // DECKTOP: open parking deck: asphalt, bay stripes, lamp pools
  // p1 = the turn of the pattern on the map (R.L.decktop), hundredths of a degree from east; 0 = rows along the compass
  '  vec2 dq=wp;if(abs(p1)>.5){float dt=floor(p1+.5)*1.74532925e-4,dc=cos(dt),ds=sin(dt);dq=vec2(dc*wp.x+ds*wp.y,dc*wp.y-ds*wp.x);}',
  // evenly lit (overlapping pole pools settle to their mean), stall paint, rows of parked cars that become bands far off
  '  vec2 fq2=fwidth(dq);float fwq=max(fq2.x,fq2.y);vec3 a=vec3(.12,.12,.125)*(.92+.16*kvn(dq/9.));',
  '  float y=mod(dq.y,16.);float row=y<5.?1.:(y>11.?2.:0.);float cx=floor(dq.x/2.6+.5);float fx=dq.x-cx*2.6;',
  '  float pnt=step(.5,row)*kline(abs(fx)-1.3,.07,fq2.x);pnt=mix(pnt,.03,smoothstep(.45,1.3,fwq));a=mix(a,vec3(.5,.5,.47),pnt);',
  '  vec2 cell=vec2(cx,floor(dq.y/16.)*2.+row);float has=step(.5,row)*step(kh(cell+3.7),.62);vec2 f=vec2(fx,y-(row<1.5?2.5:13.5));',
  '  float cov=kbox(f,vec2(-.85,-2.15),vec2(.85,2.15),fq2)*has*(1.-smoothstep(.5,1.3,fwq));',
  '  float ct=kh(cell+5.1);vec3 cb=ct<.35?vec3(.7,.7,.68):ct<.6?vec3(.05):ct<.82?vec3(.32,.33,.35):vec3(.42,.1,.08);a=mix(a,cb,cov);',
  '  float fy=max(fq2.y,1e-3);float rwm=clamp((2.5-abs(y-2.5))/fy+.5,0.,1.)+clamp((2.5-abs(y-13.5))/fy+.5,0.,1.);rwm=mix(min(rwm,1.),.625,smoothstep(.25,.7,fy/16.));',
  '  a=mix(a,mix(a,vec3(.22,.22,.23),rwm*.4),smoothstep(.5,1.3,fwq));',
  '  vec2 c=(fract(dq/vec2(26.,32.))-.5)*vec2(26.,32.);float pool=exp(-dot(c,c)/260.);pool=mix(pool,.36,smoothstep(.08,.35,fwq/26.));',
  '#ifdef K_DAY',
  '  D=a*.04;E=a*(kAmb(N)+vec3(.95,.93,.88)*.012*pool);',
  '#else',
  '  D=a*.04;E=a*(kAmb(N)+kBounce(wp)*.12+vec3(.95,.93,.88)*(.08+.07*pool));',
  '#endif',
  ' }else if(k<17.5){', // PLAIN
  '  D=alb*.04;E=kPlain(vKu.x,vKu.y,fH,fract(p3),col,alb,cao,N);',
  ' }else if(k<18.5){', // CANVAS: cabana tops, umbrellas, softly lit fabric
  '#ifdef K_DAY',
  '  D=col*.03;E=col*(kAmb(N)*.95+p1*.25);',
  '#else',
  '  D=col*.3;E=col*p1;',
  '#endif',
  // ======== DevKit kinds ========
  ' }else if(k<19.5){', // LATTICE: crane and hoist steel; open between the bars (discarded close up, a mean far off)
  '  float w=max(p2,.3),bw=.12/w;vec2 q=vKu/w;vec2 fq=fwidth(q);float mf=max(fq.x,fq.y);',
  '  float bay=floor(q.x),fx=fract(q.x),vy=clamp(q.y,0.,1.);float dg=mod(bay,2.)<.5?abs(fx-vy):abs(fx-(1.-vy));',
  '  float ch=1.-smoothstep(bw,bw+fq.y*1.5,min(vy,1.-vy));float rg=1.-smoothstep(bw*.7,bw*.7+fq.x*1.5,min(fx,1.-fx));float di=1.-smoothstep(bw*.6,bw*.6+mf*1.5,dg*.7071);',
  '  float bar=max(max(ch,rg),di);float far=smoothstep(.1,.3,mf);',
  '  if(far<.5&&bar<.5)discard;',
  '#ifdef K_DAY',
  '  vec3 a=alb*(kAmb(N)+col*p1*.12);',
  '#else',
  '  vec3 a=alb*(kAmb(N)*.9+col*p1*(.55+.45*max(N.y,0.))+kBounce(wp)*.05);',
  '#endif',
  '  D=alb*.06;E=mix(a,a*.55,far);rough=.6;metal=.2;',
  ' }else if(k<20.5){', // SCAFFOLD: tube frame, boards at each lift, debris netting, work lights behind it
  '  float u=vKu.x,v=vKu.y;vec2 g=vec2(u/2.5,v/2.);vec2 fg=fwidth(g);float far=kfar(fg);',
  '  float tub=max(kline(fract(g.x+.5)-.5,.03,fg.x),kline(fract(g.y+.5)-.5,.045,fg.y));tub=mix(tub,.1,far);',
  '  float brd=kband(fract(g.y),0.,.1,fg.y);brd=mix(brd,.1,far);',
  '  float n=kvn(vec2(u/7.,v/5.)+p3*9.);vec3 net=alb*(kAmb(N)*.8+kBounce(wp)*.1*exp(-vH/20.))*(.8+.4*n);',
  '  vec2 cq=vec2(u/5.,v/4.);vec2 cid=floor(cq);float on=step(1.-.14*p1,kh(cid+p3*5.));vec2 cf=fract(cq)-.5;',
  '  float glo=exp(-dot(cf,cf)*7.)*on;glo=mix(glo,on*.3,far);',
  '  vec3 tube=vec3(.55,.56,.58)*(kAmb(N)+col*.1);',
  '#ifdef K_DAY',
  '  tube=vec3(.55,.56,.58)*kAmb(N);E=mix(mix(net+col*glo*.05*p1,tube*.9,brd),tube,tub);',
  '#else',
  '  E=mix(mix(net+col*glo*.2*p1,tube*.9,brd),tube,tub);',
  '#endif',
  '  float lp=step(.985,kh(cid+p3*7.+.5))*(1.-far)*exp(-dot(cf,cf)*90.);E+=col*lp*3.;D=alb*.05;',
  ' }else if(k<21.5){', // FRAME: an unfinished floor plate's edge: slab edges and edge protection, open between (columns are geometry)
  '  float fl=max(p1,2.8),v=vKu.y;float g=v/fl,fg=fwidth(g);float fy=fract(g)*fl,fwy=fwidth(v);',
  '  float slab=1.-smoothstep(.5,.5+fwy*1.5,fy);',
  '  float rail=max(kline(fy-1.1,.07,fwy),kline(fy-.55,.05,fwy))*step(.45,kh(vec2(floor(vKu.x/6.),floor(g))+p3));',
  '  float far=smoothstep(.22,.55,fg);',
  '  if(far<.5&&max(slab,rail)<.5)discard;',
  '  vec3 conc=alb*(kAmb(N)*1.1+kBounce(wp)*.15*exp(-vH/25.));',
  '  float wl=step(.9,kh(vec2(floor(vKu.x/9.),floor(g))+p3*3.));',
  '  vec3 nearE=conc*(1.+.3*slab)+col*wl*.1*slab;',
  '#ifdef K_DAY',
  '  vec3 voidE=alb*kAmb(N)*.38+col*.03*wl;',
  '#else',
  '  vec3 voidE=vec3(.004,.0045,.006)+col*.06*wl;',
  '#endif',
  '#ifdef K_DAY',
  '  E=mix(conc*(1.+.2*slab),mix(voidE,conc*1.1,.62),far);D=alb*.04;',
  '#else',
  '  E=mix(nearE,mix(voidE,conc,.36),far);D=alb*.04;',
  '#endif',
  ' }else if(k<22.5){', // SEATS: stadium rows (u along the bowl, v up the rake), aisles, lit by the bowl lights
  '  float r=vKu.y/.86,fr=fwidth(r);float far=smoothstep(.3,.7,fr);',
  '  float seat=kband(fract(r),.2,.62,fr);seat=mix(seat,.42,far);',
  '  float as=p2>0.?p2:16.;float fu=fwidth(vKu.x);float ai=1.-smoothstep(.6,.6+fu*1.5,abs(fract(vKu.x/as+.5)-.5)*as);ai=mix(ai,1.2/as,smoothstep(.2,.6,fu));',
  '  vec3 a=mix(vec3(.1,.1,.11),alb,seat);a=mix(a,vec3(.42,.42,.4),ai);',
  '#ifdef K_DAY',
  '  D=a*.1;E=a*(kAmb(N)+col*p1*.2);',
  '#else',
  '  D=a*.1;E=a*(col*p1+kAmb(N)*.6);',
  '#endif',
  ' }else if(k<23.5){', // ROAD: u along, v across; p1 lanes (0 plain, -1 track bed with rails, -2 platform paving), p2 half width, p3 lamp spacing
  '  float u=vKu.x,v=vKu.y,hw=max(p2,1.);vec2 fw2=fwidth(vKu);float far=kfar(fw2/2.);',
  '  vec3 a=vec3(.085,.085,.09)*(.9+.2*kvn(wp/6.));',
  '  if(p1>.5){float ln=hw*2./p1;float lx=(v+hw)/ln;float fl=fract(lx+.5)-.5;',
  '   float dash=kline(fl*ln,.13,fw2.y)*step(.5,lx)*step(lx,p1-.5)*step(fract(u/12.),.33);dash=mix(dash,.04*.33,far);',
  '   float edge=kline(abs(v)-(hw-.4),.14,fw2.y);a=mix(a,vec3(.62,.6,.55),max(dash,edge));}',
  '  else if(p1<-1.5){vec2 g=wp/.6;vec2 fg=fwidth(g);float j=max(kline(fract(g.x)-.5,.04,fg.x),kline(fract(g.y)-.5,.04,fg.y));a=vec3(.3,.29,.27)*(1.-.25*mix(j,.07,kfar(fg)));',
  '   float tac=kband(abs(v),hw-.95,hw-.35,fw2.y);a=mix(a,vec3(.78,.6,.12),tac);}',
  '  else if(p1<-.5){float fs=fwidth(u/.65);float sl=kband(fract(u/.65),0.,.42,fs);sl=mix(sl,.42,smoothstep(.3,.8,fs));a=vec3(.17,.16,.15)*(.85+.3*kh(floor(wp*3.)));a=mix(a,vec3(.3,.29,.27),sl*step(abs(v),1.4));',
  '   float rl=kline(abs(v)-.72,.08,fw2.y);a=mix(a,vec3(.7,.71,.75),rl);}',
  '  float lamp=0.;if(p3>0.){float d=(fract(u/p3+.5)-.5)*p3;float e=hw-abs(v);lamp=exp(-d*d/150.)*exp(-e*e/60.);lamp=mix(lamp,.35,smoothstep(.2,.6,fwidth(u/p3)));}',
  '#ifdef K_DAY',
  '  D=a*.05;E=a*(kAmb(N)+col*.1*lamp);rough=.85;',
  '#else',
  '  D=a*.05;E=a*(kAmb(N)*.9+kGL(wp)*.3+col*(.05+.55*lamp));rough=.85;',
  '#endif',
  ' }else if(k<24.5){', // SHED: insulated metal panels, wall packs washing down, a clerestory band; p1 = wall height, p2 = clerestory light
  '  float u=vKu.x,v=vKu.y,H=p1;float fu=fwidth(u),fv=fwidth(v);float far=smoothstep(.15,.5,max(fu,fv));',
  '  float rib=mix(.9+.2*smoothstep(.3,.5,abs(fract(u/.33)-.5)),1.,smoothstep(.05,.15,fu));',
  '  float jt=1.-.25*kline(fract(v/1.22+.5)-.5,.03,fv/1.22)*(1.-far);',
  '  float wu=fract(u/24.+p3)*24.-12.,wy=min(7.5,H-1.6);float pk=kbox(vec2(wu,v-wy),vec2(-.35,-.22),vec2(.35,.22),vec2(fu,fv));pk=mix(pk,.0,smoothstep(.3,.8,fu));',
  '  float dv=max(wy-v,0.);float cone=exp(-wu*wu/(2.5+.8*dv*dv))*exp(-dv/6.)*step(v,wy+.3);cone=mix(cone,.12,smoothstep(.4,1.2,fu/3.));',
  '  float cl=kband(v,H-2.4,H-1.3,fv)*p2;',
  '#ifdef K_DAY',
  '  vec3 wall=alb*rib*jt*(kAmb(N)+col*cone*.12);cl*=.3;pk*=.6;',
  '#else',
  '  vec3 wall=alb*rib*jt*(kAmb(N)*1.7+kBounce(wp)*.12*exp(-vH/8.)+col*(cone*.9+.025));',
  '#endif',
  '  E=wall+col*pk*2.4+vec3(1.,.82,.6)*cl*.14*(1.-.35*kline(fract(u/1.5)-.5,.06,fu/1.5));D=alb*.05;',
  ' }else if(k<25.5){', // LEAF: tree and palm canopies at night, uplit from the ground
  '  vec3 q=vWP*vec3(.9,1.1,.9);float n=kvn(q.xz+q.y*.7)*.6+kvn(q.xz*2.7-q.y)*.4;',
  '  vec3 a=alb*(.6+.8*n);float up=exp(-max(vH-1.,0.)/6.)*p1;',
  '#ifdef K_DAY',
  '  D=a*.02;E=a*(kAmb(N)*.85+col*up*.12);rough=.95;',
  '#else',
  '  D=a*.15;E=a*(kAmb(N)*.8+kGL(wp)*.25+col*up*(.6+.6*max(-N.y,0.)));rough=.95;',
  '#endif',
  ' }else if(k<26.5){', // HOARD: site hoarding panels under lamps on the top rail; p1 = height, p2 = lamp spacing
  '  float u=vKu.x,v=vKu.y,H=max(p1,1.);float fu=fwidth(u),fv=fwidth(v);',
  '  float pj=kline(fract(u/2.44+.5)-.5,.03,fu/2.44);float band=kband(v,H*.6,H*.8,fv);',
  '  float sp=p2>0.?p2:10.;float d=(fract(u/sp+.5)-.5)*sp;float wash=exp(-d*d/5.)*exp(-(H-v)/1.1);wash=mix(wash,.4,smoothstep(.3,.9,fu/3.));',
  '  vec3 a=mix(alb,mix(alb,vec3(.8,.8,.78),.55),band)*(1.-.4*pj);',
  '#ifdef K_DAY',
  '  E=a*(kAmb(N)+col*.15*wash);D=a*.05;',
  '#else',
  '  E=a*(kAmb(N)*.9+col*(.05+.75*wash))+kGL(wp)*.1*a;D=a*.05;',
  '#endif',
  ' }else if(k<27.5){', // TURF: a playing field under its lights, mowing stripes
  '  float s=step(.5,fract(wp.x/6.))*.12+step(.5,fract(wp.y/6.))*.06*p2;float fs=fwidth(wp.x/6.);s=mix(s,.09,smoothstep(.3,.8,fs));',
  '#ifdef K_DAY',
  '  vec3 a=alb*(.92+s+.08*kvn(wp/3.));D=a*.02;E=a*(kAmb(N)+col*p1*.15);',
  '#else',
  '  vec3 a=alb*(.92+s+.08*kvn(wp/3.));D=a*.2;E=a*(col*p1+kAmb(N)*.4);',
  '#endif',
  ' }else if(k<28.5){', // SHELL: metal panel cladding on a curved roof: diagonal panel grid, the night sky and city in the metal, a flood from below
  '  vec2 q=vKu/(p2>0.?p2:2.6);vec2 d=vec2(q.x+q.y,q.x-q.y)*.7071;vec2 fd=fwidth(d);float far=kfar(fd);',
  '  float j=max(kline(fract(d.x)-.5,.05,fd.x),kline(fract(d.y)-.5,.05,fd.y));j=mix(j,.09,far);',
  '  float pv=mix(.96+.08*kh(floor(d)+3.1),1.,far);vec3 Rf=reflect(V,N);float F=.08+.92*pow(1.-clamp(-dot(V,N),0.,1.),5.);',
  '  float wash=p1*(.45+.55*exp(-vH/30.))*(.8+.2*kvn(wp/40.));vec3 a=alb*pv*(1.-.28*j);vec3 env=mix(vec3(.05,.045,.04),vec3(.07,.08,.12),smoothstep(-.15,.35,Rf.y))+vec3(.06,.04,.025)*exp(-abs(Rf.y)*6.);',
  '#ifdef K_DAY',
  '  D=a*.08;rough=.35;metal=.6;E=a*(kAmb(N)+col*wash*.15)+skyRefl(Rf)*F*.7*pv;fac=.6;',
  '#else',
  '  D=a*.08;rough=.35;metal=.6;E=a*(kAmb(N)*.5+col*wash)+env*F*1.4*pv;fac=.6;',
  '#endif',
  ' }else if(k<29.5){', // MESH: perforated metal or wire mesh screen; p1 = open share, p2 = hole pitch (m); holes cut close up, a mean far off
  '  vec2 q=vKu/max(p2,.02);vec2 fq=fwidth(q);float far=smoothstep(.25,.6,max(fq.x,fq.y));vec2 f=fract(q+vec2(.5*step(1.,mod(floor(q.y),2.)),0.))-.5;',
  '  float r=sqrt(clamp(p1,0.,.9)/3.1416);float hole=1.-smoothstep(r-fq.x,r+fq.x,length(f));if(far<.5&&hole>.5)discard;',
  '  vec3 a=alb*(1.-p1*far*.85);float F=.06+.94*pow(1.-clamp(-dot(V,N),0.,1.),5.);',
  '  D=a*.05;rough=.45;metal=.5;E=a*kAmb(N)+skyRefl(reflect(V,N))*F*.25*(1.-p1);',
  ' }else if(k<30.5){', // SOLAR: photovoltaic modules: dark blue cells in a silver frame, mirroring the sky
  '  vec2 q=vKu/vec2(1.05,2.1);vec2 fq=fwidth(q);float far=kfar(fq);vec2 f=fract(q);',
  '  float fr=max(kband(f.x,0.,.03,fq.x)+kband(f.x,.97,1.,fq.x),kband(f.y,0.,.02,fq.y)+kband(f.y,.98,1.,fq.y));fr=mix(fr,.08,far);',
  '  vec2 cq=vKu/.16;vec2 cfq=fwidth(cq);float cl=max(kline(fract(cq.x)-.5,.04,cfq.x),kline(fract(cq.y)-.5,.04,cfq.y))*(1.-kfar(cfq));',
  '  vec3 cell=vec3(.018,.024,.045)*(1.+.25*cl);float F=.04+.96*pow(1.-clamp(-dot(V,N),0.,1.),5.);',
  '  D=cell*.2;rough=.15;metal=.2;E=mix(cell*kAmb(N)*2.+skyRefl(reflect(V,N))*(.12+.88*F),vec3(.7,.72,.75)*kAmb(N),fr);',
  ' }else if(k<31.5){', // PAVE: paving: slabs with joints, a bond, tone variation slab to slab, optional banding; p1 slab size, p2 band period, p3 1 = running bond
  '  float sz=max(p1,.15);vec2 q=vKu/sz;if(p3>.5)q.x+=.5*step(1.,mod(floor(q.y),2.));vec2 fq=fwidth(q);float far=kfar(fq);',
  '  float j=max(kline(fract(q.x+.5)-.5,.05,fq.x),kline(fract(q.y+.5)-.5,.05,fq.y));j=mix(j,.09,far);',
  '  float tv=mix(.9+.2*kh(floor(q)+3.7),1.,smoothstep(.2,.7,max(fq.x,fq.y)))*(.93+.14*kvn(vKu/9.));',
  '  float bd=0.;if(p2>0.){float b=fract(vKu.y/p2);bd=kband(b,0.,1.2/p2,fwidth(vKu.y/p2));}',
  '  vec3 a=alb*tv*(1.-.25*j);a=mix(a,a*vec3(.74,.71,.68),bd);D=a*.05;E=a*kAmb(N);',
  ' }else if(k<32.5){', // MASON: p1 0 brick in running bond, 1 vertical timber boards, 2 horizontal timber siding, 3 stone blocks; p3 seed
  '  vec2 cs=p1<.5?vec2(.225,.075):p1<1.5?vec2(.16,3.):p1<2.5?vec2(3.6,.2):vec2(.6,.3);vec2 q=vKu/cs;if(p1<.5||p1>2.5)q.x+=.5*step(1.,mod(floor(q.y),2.));',
  '  vec2 fq=fwidth(q);float far=smoothstep(.25,.7,max(fq.x,fq.y));vec2 id=floor(q);float jw=p1<.5?.13:p1<2.5?.06:.08;',
  '  float j=max(kline(fract(q.x+.5)-.5,jw,fq.x),kline(fract(q.y+.5)-.5,jw*(p1<.5?1.8:1.),fq.y));',
  '  float tv=(.86+.28*kh(id+floor(p3*31.)))*(.9+.2*kvn(vKu/1.7+p3*9.));if(p1>.5&&p1<2.5)tv*=.9+.2*kvn(vec2(vKu.x*3.,vKu.y*.3));',
  '  vec3 mort=p1<.5?vec3(.6,.58,.54):alb*.55;vec3 ab=p1<.5?mix(alb,vec3(dot(alb,vec3(.3,.5,.2))),.2):alb;vec3 a=mix(ab*tv,mort,j);a=mix(a,mix(ab,mort,p1<.5?.24:.08)*(.9+.2*kvn(vKu/2.3+p3*5.)),far);',
  '  D=a*.05;E=a*kAmb(N);',

  ' }',
  // ground light and contact occlusion where walls meet the lit pavement (same light map and AO as the ground)
  ' float wall=(1.-abs(N.y))*(step(2.5,k)*step(k,4.5)+step(5.5,k)*step(k,6.5)+step(13.5,k)*step(k,14.5)+step(16.5,k)*step(k,17.5)+step(.5,k)*step(k,1.5));',
  ' if(wall>0.&&vH<30.){vec2 gp=wp+vec2(N.x,-N.z)*1.2;float hy=max(vH,0.),ga=kAOg(gp);',
  '  E+=max(alb,vec3(.05))*kGL(gp)*.16*exp(-hy/4.)*wall*(1.-.55*ga);E*=1.-.4*ga*exp(-hy/2.5)*wall;}',
  ' if(wall>0.&&vH<70.){vec2 gq=wp+vec2(N.x,-N.z)*14.;vec3 bl=kGL(gq);E+=max(alb,vec3(.08))*bl*vec3(1.,.9,.75)*.07*exp(-max(vH,0.)/22.)*wall;}',
  // distance compensation: lit facades keep their luminance and colour from the opening view (2 to 4 km), where the
  // fine structure they are made of averages out; close up nothing changes
  ' float dk=smoothstep(600.,2600.,length(vWP-cameraPosition))*fb;',
  ' float tw=smoothstep(1500.,3600.,length(vWP-cameraPosition))*step(.99,fb)*step(.99,fac);',
  ' if(dk>0.){E*=1.+.1*dk;float lu=dot(E,vec3(.2126,.7152,.0722));float sat=length(E-lu)/max(lu,1e-3);}',
    ' if(uWide>.001){float isF=(step(2.5,k)*step(k,4.5)+step(5.5,k)*step(k,6.5))*(1.-abs(N.y));',
  '  vec3 hv=normalize(vec3(V.x,0.,V.z)+1e-5);float face=max(0.,-dot(N,hv));E*=mix(1.,.5+.7*face,uWide*isF*(1.-step(1e-4,vMute)));',
  '  float fwv=fwidth(vKu.y),fwu=fwidth(vKu.x);float edge=(1.-smoothstep(fwv*.5,fwv*1.5,fH-vKu.y))*step(fH-2.,vKu.y)*isF;',
  '  float cd=min(vCor.x,vCor.y);float cor=(1.-smoothstep(fwu*.5,fwu*1.5,cd))*isF*step(.5,vKu.y);',
  '  float fl=(1.-smoothstep(fwv*.5,fwv*1.5,abs(fract(vKu.y/26.+.5)-.5)*26.))*step(8.,vKu.y)*step(vKu.y,fH-6.)*isF*step(3.5,k)*step(k,4.5);',
  '  float lv=1.-step(1e-4,vMute);E*=1.-.1*fl*uWide*lv;E+=mix(col,vec3(1.),.35)*(edge*.1+cor*.05)*uWide*lv;',
  '  if(k<.5||k>16.5&&k<17.5)E*=1.-.25*uWide;}',
  ' E=mix(E,vec3(dot(E,vec3(.2126,.7152,.0722))),.7*vMute)*(1.-.8*vMute);D*=1.-.7*vMute;',
  // by day: the scene's sun pass reads a surface's albedo back from this colour after ACES (alb = 3.9 c + .016), and ACES' toe
  // crushes dark colours (an albedo of .11 drawn at .023 reads back as .05). Dark matte looks are lifted so the read-back lands on
  // their true albedo (measured with the scene probe); lights, LED, water, glass and the Guide's own facades are left alone.
  // and a bright matte surface (white render, a white roof) is held just under the pass's light threshold (.26 after ACES, about
  // .19 before), or the pass would take it for a lamp and give it no sun; its albedo read-back is capped at .66 anyway
  '#ifdef K_DAY\n D*=.15;\n if(!(k>2.5&&k<8.5)&&abs(k-15.)>.5&&abs(k-12.)>.5){float lu=dot(E,vec3(.2126,.7152,.0722));E*=mix(1.8,1.,smoothstep(.015,.1,lu));',
  '  if(!((abs(k-1.)<.5||abs(k-18.)<.5)&&p1>=.2)){lu=dot(E,vec3(.2126,.7152,.0722));if(lu>.19)E*=.19/lu;}}\n#endif',
  ' E*=1.+uHover*(.5*fac+.22);E+=uAcc*uHover*.012;',
  ' E*=1.-.6*uDim;D*=1.-.45*uDim;',
  '}'
].join('\n');
/* the glow and ground mesh: one material, premultiplied blending, three modes per vertex (aM):
   0 a soft additive light pool (ellipse; aQ = -1..1 across it), 1 a ground pad that blends into the dark ground at its edge
   (aQ.x = 0 inside .. 1 at the outer edge; aG.a = opacity), 2 a soft additive line (aQ.y = -1..1 across the line).
   Additive parts write alpha 0, so they add; pads write alpha, so they cover the ground and fade out. */
function glowMaterial(u) {
  var uni = T.UniformsUtils.merge([T.UniformsLib.fog, {}]); Object.keys(u).forEach(function (k) { uni[k] = u[k]; });
  return new T.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false, fog: true, side: T.DoubleSide,
    blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, defines: isDay() ? { K_DAY: '' } : {},
    vertexShader: '#include <fog_pars_vertex>\nattribute vec4 aG;attribute vec2 aQ;attribute float aM;attribute float aRid;uniform vec4 uRes[' + NB + '];uniform vec4 uOff[' + NB + '];' +
      'varying vec4 vG;varying vec2 vQ;varying float vM;varying float vHov;varying float vDim;varying vec2 vXZ;void main(){int ri=int(aRid+.5);vG=aG;vQ=aQ;vM=aM;vec4 r=uRes[ri];vHov=step(1.5,r.w);vDim=r.w-2.*vHov;' +
      'vec3 ps=position;ps.y+=uOff[ri].x;vec4 wq=modelMatrix*vec4(ps,1.);vXZ=wq.xz;vec4 mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: '#include <fog_pars_fragment>\nvarying vec4 vG;varying vec2 vQ;varying float vM;varying float vHov;varying float vDim;varying vec2 vXZ;' +
      'float gh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
      'float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1.,0.)),f.x),mix(gh(i+vec2(0.,1.)),gh(i+vec2(1.,1.)),f.x),f.y);}' +
      'void main(){vec4 c;float lt=(1.+.45*vHov)*(1.-.6*vDim);' +
      'if(vM<.5){float d=length(vQ);float a=1.-smoothstep(0.,1.,d);a*=a;c=vec4(vG.rgb*a*lt,0.);\n#ifdef K_DAY\nc.rgb*=.3;\n#endif\n}' +
      'else if(vM<1.5){float t=clamp(vQ.x,0.,1.);float n1=gn(vXZ/19.),n2=gn(vXZ/6.3+3.1),n3=gn(vXZ/43.+7.);' +
      ' float e=t+(n1-.5)*.8+(n2-.5)*.22;float a=vG.a*(1.-smoothstep(.02,.98,e))*(.65+.5*n3);' +
      ' vec2 fw=fwidth(vXZ);float gr=mix(.88+.24*gh(floor(vXZ*.9)),1.,smoothstep(.3,1.,max(fw.x,fw.y)));vec3 pc=vG.rgb*gr*(.9+.2*n2);' +
      '\n#ifdef K_DAY\npc*=vec3(.29,.39,.63);\n#endif\n#if defined(TONE_MAPPING)\npc=toneMapping(pc);\n#endif\nc=vec4(pc*a,a);}' +
      'else{float q=vQ.y;float a=exp(-q*q*4.)*(1.-smoothstep(.7,1.,abs(q)));c=vec4(vG.rgb*a*lt,0.);\n#ifdef K_DAY\nc.rgb*=.35;\n#endif\n}' +
      '\n#ifdef USE_FOG\n#ifdef FOG_EXP2\nfloat ff=1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth);\n#else\nfloat ff=smoothstep(fogNear,fogFar,fogDepth);\n#endif\n' +
      'c.rgb=mix(c.rgb,fogColor*c.a,ff);\n#endif\ngl_FragColor=c;}'
  });
}


/* ============================ mesh builder ============================ */
function MB() { this.p = []; this.n = []; this.u = []; this.k = []; this.c = []; this.a = []; this.i = []; this.cnt = 0; this.ao = 0; this.sl = []; this.slot = -1; this.rf = 0; this.rfa = []; this.e = []; this.cor = null; }
/* per vertex: position, normal, uv, look (kind + 3 params), light colour, albedo + corner occlusion (this.ao) */
MB.prototype.v = function (x, h, y, nx, ny, nz, u, v, L) {
  this.p.push(x, h, -y); this.n.push(nx, ny, nz); this.u.push(u, v); this.k.push(L.k, L.p1, L.p2, L.p3); this.c.push(L.r, L.g, L.b);
  this.a.push(L.ar == null ? .5 : L.ar, L.ag == null ? .5 : L.ag, L.ab == null ? .5 : L.ab, this.ao); this.sl.push(this.slot); this.rfa.push(this.rf); var cr = this.cor; this.e.push(cr ? cr[0] : 1e4, cr ? cr[1] : 1e4); return this.cnt++;
};
MB.prototype.tri = function (a, b, c, nx, ny, nz) {
  var P = this.p, ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
  var ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az;
  var cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
  if (cx * cx + cy * cy + cz * cz < 1e-10) return;
  if (cx * nx + cy * ny + cz * nz < 0) this.i.push(a, c, b); else this.i.push(a, b, c);
};
MB.prototype.quad = function (a, b, c, d, nx, ny, nz) { this.tri(a, b, c, nx, ny, nz); this.tri(a, c, d, nx, ny, nz); };

function GB() { this.p = []; this.g = []; this.q = []; this.m = []; this.i = []; this.cnt = 0; }

/* ============================ looks ============================ */
function rgbOf(hex) { var c = new T.Color(hex == null ? '#ffffff' : hex); return [Math.round(Math.min(1, c.r) * 255), Math.round(Math.min(1, c.g) * 255), Math.round(Math.min(1, c.b) * 255)]; }
/* daylight material colour (albedo) by look kind, used when a look does not name one */
var DEF_ALB = {}; DEF_ALB[KIND.TRIM] = '#cdc5b6'; DEF_ALB[KIND.PLANT] = '#8a8e94'; DEF_ALB[KIND.STONE] = '#d8ccb6'; DEF_ALB[KIND.GLASS] = '#3c4858';
DEF_ALB[KIND.PODIUM] = '#b9ae9c'; DEF_ALB[KIND.PLAIN] = '#a29a8e'; DEF_ALB[KIND.PARKING] = '#aaa69e';
/* look(kind, light/accent hex, p1, p2, p3, albedo hex) */
function look(kind, hex, p1, p2, p3, alb) { var c = rgbOf(hex), a = rgbOf(alb || DEF_ALB[kind] || '#8a8a8a');
  return { k: kind, r: c[0] / 255, g: c[1] / 255, b: c[2] / 255, p1: p1 || 0, p2: p2 || 0, p3: p3 || 0, ar: a[0] / 255, ag: a[1] / 255, ab: a[2] / 255 }; }
K.look = look;

/* ============================ materials ============================ */
/* Each resort's real materials (daylight colours) and the colour of the light that washes them at night. A facade's
   night colour comes from the light, not the paint: stone = masonry / stucco / precast albedo; glass = curtain-wall
   tint; coat = how metallic the glass coating is (0 clear .. 1 gold / bronze / emerald mirror); light = flood colour;
   podium = casino podium cladding. Builders may override any of these per mass (o.albedo, o.color, o.coat). */
var MAT = K.MAT = {
  // presets a model may name with begin(info, {material: 'precast'}) or pass as an object {stone, glass, coat, light, podium}
  precast: { stone: '#e6e2da', light: '#fff1de', podium: '#d6d0c6' },          // white precast frame, neutral warm flood
  stucco: { stone: '#e2d4bc', light: '#ffe0b4', podium: '#cdbfa8' },           // cream stucco, warm flood
  blueGlass: { glass: '#2c4a6a', coat: .35, light: '#cfe4ff', podium: '#c4c6c8' },
  darkGlass: { glass: '#2e3238', coat: .25, light: '#eef0f4', podium: '#bcbcbc' },
  goldGlass: { glass: '#b08a40', coat: .8, light: '#ffd9a0', podium: '#cbb894' },
  silverGlass: { glass: '#8e98a4', coat: .4, light: '#eaeef4', podium: '#c6c8ca' }
};
/* a believable floodlight colour from an accent: keep the hue, never paint-saturated */
function lightOf(hex) { var c = new T.Color(hex), h = {}; c.getHSL(h); c.setHSL(h.h, Math.min(h.s, .9), Math.max(h.l, .68)); return '#' + c.getHexString(); }
K.lightOf = lightOf;

/* the Boulevard's centre lines (segments), for street frontage: walls facing it within ~90 m get shopfronts, entries, LED fascia */
/* DevKit: the street is the model's own (begin opts.street = [[x,y], ...] polyline in local metres). Podium walls facing it
   within ~90 m get shopfronts, entries and LED fascia. Without a street, use R.front (0..1) or a mass's o.frontage. */
var BLVD = { seg: [] };
function blvdSegs(pts) {
  BLVD.seg = []; if (!pts || pts.length < 2) return BLVD.seg;
  for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1]; if (a && b) BLVD.seg.push([a[0], a[1], b[0], b[1]]); }
  return BLVD.seg;
}
function blvdNear(x, y) {
  var best = null, bd = 1e18, S = BLVD.seg;
  for (var i = 0; i < S.length; i++) { var q = S[i], dx = q[2] - q[0], dy = q[3] - q[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - q[0]) * dx + (y - q[1]) * dy) / l)) : 0;
    var px = q[0] + dx * t - x, py = q[1] + dy * t - y, d = px * px + py * py; if (d < bd) { bd = d; best = [px, py]; } }
  if (!best) return null; var d = Math.sqrt(bd) || 1; return { d: d, dx: best[0] / d, dy: best[1] / d };
}

/* ============================ the model builder ============================ */
/* R = DevKit.begin(info, opts). info: what VDMModels.build passes (id, name, status, category, color = category colour).
   opts: color (the flood light accent, default warm white), material (preset name or object), buildings (synthetic
   footprints [{p: ring, h, b, kind, roof}]), street (polyline for podium frontage), seed. */
K.begin = function (info, opts) {
  info = info || {}; opts = opts || {};
  var place = { id: String(info.id || 'model'), name: info.name || '', x: 0, y: 0 }, hex = opts.color || '#ffe6c8';
  var ctx = { place: place, buildings: opts.buildings || [] };
  var R = { ctx: ctx, info: info, place: place, hex: hex, M: new MB(), G: new GB(), used: {}, fps: [], pools: [], poolReg: [], spill: [],
    rand: rng(hashStr(place.id + ':' + (opts.seed || 0))), front: 0,
    status: 'planned', realStatus: /under/i.test(info.status || '') ? 'uc' : 'planned', cat: info.color || CAT[info.category] || '#5ba727' };
  /* design first (owner, 2026-12-21): every model is built in its finished-design form whatever its status (R.status is 'planned'
     for all); the real status stays in R.realStatus, which the site outline (solid when under construction) and the one sign of
     work (a tower crane beside a tall model, R.finish) follow. K.config({forms: 'site'}) gives back the old work-site forms. */
  R.designFirst = CFG.forms !== 'site'; if (!R.designFirst) R.status = R.realStatus;
  blvdSegs(opts.street);
  var mt = Object.assign({}, typeof opts.material === 'string' ? (MAT[opts.material] || {}) : (opts.material || {}));
  R.mat = { stone: mt.stone || '#d8ccb6', glass: mt.glass || '#3c4858', coat: mt.coat == null ? .3 : mt.coat, light: mt.light || lightOf(hex), hasLight: !!mt.light, podium: mt.podium || mt.stone || '#bcb2a2' };
  var anchor = [+place.x || 0, +place.y || 0];

  /* ---- footprints ---- */
  (ctx.buildings || []).forEach(function (b, n) {
    if (!b || b.hero) return; var o = clean(b.p); if (!o) return; o = orient(o, true);
    var hs = (b.holes || []).map(clean).filter(Boolean).map(function (h) { return orient(h, false); });
    var base = Math.max(0, +b.b || 0), top = +b.h || 0; if (!(top > 0)) top = base + (b.kind === 'parking' ? 12 : 9); if (top < base + 1) top = base + 2;
    var c = centroid(o), a = Math.abs(area(o));
    R.fps.push({ i: b.i != null ? b.i : n, o: o, h: hs, b: base, t: top, kind: b.kind || 'other', roof: b.roof || 'flat', c: c, area: a, raw: b,
      far: Math.hypot(c[0] - anchor[0], c[1] - anchor[1]) > 600 });
  });
  R.byIndex = function (i) { for (var k = 0; k < R.fps.length; k++) if (R.fps[k].i === i) return R.fps[k]; return null; };
  R.at = function (x, y) {
    var best = null;
    R.fps.forEach(function (f) { if (inRing([x, y], f.o) && !f.h.some(function (h) { return inRing([x, y], h); })) { if (!best || f.t > best.t) best = f; } });
    if (best) return best;
    var bd = 30; R.fps.forEach(function (f) { var d = Math.hypot(f.c[0] - x, f.c[1] - y); if (d < bd) { bd = d; best = f; } });
    return best;
  };
  R.use = function (fp) { if (fp) R.used[fp.i] = true; return fp; };
  /* what a footprint stands on: 0, or the top of another footprint of this place under its centre */
  R.ground = function (fp) {
    if (!(fp.b > .3)) return 0; var g = 0;
    R.fps.forEach(function (f) { if (f === fp || f.t > fp.b + .5) return; if (inRing(fp.c, f.o) && f.t > g) g = f.t; });
    return g;
  };

  /* ---- looks ---- */
  R.look = look;
  R.L = {
    roof: function (shade, rot, edge, boost) { return look(KIND.ROOF, '#000', shade == null ? R.rand() : shade, rot || 0, (edge ? 1 : 0) + 10 * Math.max(0, Math.min(9, Math.round(boost || 0)))); },
    trim: function (k, h, alb) { return look(KIND.TRIM, h || hex, k == null ? .2 : k, 0, 0, alb); },
    plant: function (fans, alb) { return look(KIND.PLANT, C.plant, fans || 0, R.rand(), 0, alb); },
    light: function (h, k) { return look(KIND.LIGHT, h || hex, k == null ? 1.2 : k); },
    tile: function (h, pattern, uplight) { return look(KIND.TILE, h || C.slate, pattern || 0, uplight == null ? .18 : uplight); },
    glassRoof: function (h, k) { return look(KIND.GLASSROOF, h || C.warm, k == null ? .22 : k); },
    led: function (mode, h, k) { return look(KIND.LED, h || hex, mode || 0, k || 1, R.rand()); },
    canvas: function (h, k) { return look(KIND.CANVAS, h || C.canvas, k == null ? .16 : k); },
    deck: function (h, k) { return look(KIND.DECK, h || C.deck, k || 0); },
    lawn: function (h) { return look(KIND.LAWN, h || C.lawn); },
    water: function (h, k) { return look(KIND.WATER, h || C.water, k == null ? 1.0 : k); },
    sign: function (h, k) { return look(KIND.SIGN, h || '#fff4e0', k == null ? 1.6 : k); },
    /* open deck or car park. ang = the direction of its walls in the model's own metres (radians, counter-clockwise from east);
       the model's own turn (rot in its definition) is added here, since the pattern is painted from the map position */
    decktop: function (ang) { return look(KIND.DECKTOP, '#888', deckTurn(ang || 0, info._rot)); }
  };
  /* facade look: type stone|glass|led|podium|parking|plain; H = facade top above its ground; crown = lit crown zone height.
     o.color = the light that washes it (default the resort's flood colour); o.albedo = its material colour (default the
     resort's); o.fb = height (above its ground) of what it stands on, where its floodlights sit; o.wash = flood strength
     (stone, default 1); o.coat = glass coating (default the resort's) */
  R.facade = function (type, o) {
    o = o || {}; var H = o.H || 30, cz = Math.min(31, o.crown || 0), share = o.lit == null ? .32 : (o.lit === 'blank' ? 1.01 : o.lit), seed = R.rand() * .98;
    var p3 = Math.round(share * 100) + seed, fb = Math.max(0, Math.min(400, Math.round(o.fb || 0))), p2 = fb * 32 + cz + 16384 * ((o.style | 0) + (o.storey >= 3.7 ? 4 : 0));
    var lt = o.light || (R.mat.hasLight ? R.mat.light : lightOf(o.color || hex));
    if (type === 'glass') { var gc = o.coat == null ? R.mat.coat : o.coat;
      return look(KIND.GLASS, lt, H + 1024 * Math.round(Math.max(0, Math.min(1, gc)) * 10), p2, p3, o.albedo || R.mat.glass); }
    if (type === 'led') return look(KIND.LED, o.color || hex, o.mode || 0, o.k || 1, seed);
    if (type === 'podium') return look(KIND.PODIUM, o.color || hex, H, 0, p3, o.albedo || R.mat.podium);
    if (type === 'parking') return look(KIND.PARKING, o.color || hex, H, 0, p3, o.albedo);
    if (type === 'plain') return look(KIND.PLAIN, o.color || hex, H, 0, p3, o.albedo);
    var wk = o.wash == null ? 1 : o.wash;
    return look(KIND.STONE, lt, H + 1024 * Math.max(1, Math.round(wk * 10)), p2, p3, o.albedo || R.mat.stone);
  };

  /* ---- primitives ---- */
  var M = R.M;
  /* vertical walls along a ring (outer CCW faces out, hole CW faces into the courtyard). vBase = ground for facade v */
  R.walls = function (ring, y0, y1, L, vBase, u0, open) {
    var n = ring.length, en = [], i; vBase = vBase || 0; var u = u0 || 0;
    for (i = 0; i < n; i++) { var a = ring[i], c = ring[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; en.push([dy / l, -dx / l, l]); }
    // re-entrant (inside) corners get contact darkening a few metres either side: the quad is split there
    var occl = !open && (L.k === KIND.STONE || L.k === KIND.GLASS || L.k === KIND.PODIUM || L.k === KIND.PLAIN) && y1 - y0 > 2.5, re = [];
    if (occl) for (i = 0; i < n; i++) { var ep = en[(i - 1 + n) % n], ec = en[i]; re.push(ep[2] > .5 && ec[2] > .5 && (ep[1] * ec[0] - ep[0] * ec[1]) > .45); }
    var pod = L.k === KIND.PODIUM && y1 - y0 > 6, L0 = L;
    for (i = 0; i < (open ? n - 1 : n); i++) {
      var e = en[i]; if (e[2] < .05) continue;
      if (pod) { // street frontage: facing the Boulevard (or the builder's own frontage, e.g. a promenade)
        var ma = ring[i], mc = ring[(i + 1) % n], mx = (ma[0] + mc[0]) / 2, my = (ma[1] + mc[1]) / 2, bn = blvdNear(mx, my), fr = R.front || 0;
        if (bn && bn.d < 95) fr = Math.max(fr, Math.max(0, Math.min(1, (95 - bn.d) / 35)) * Math.max(0, Math.min(1, ((e[0] * bn.dx + e[1] * bn.dy) - .25) / .3)));
        if (fr > 0 && e[2] > 4) { fr = Math.round(fr * 20) / 20; L = Object.assign({}, L0, { p2: fr });
          if (fr > .5 && e[2] > 12 && R.spill.length < 700) R.spill.push({ x: mx + e[0] * 8, y: my + e[1] * 8, r: Math.min(60, e[2] * .6 + 12), c: '#ffc890', k: .45 * fr }); }
        else L = L0;
      }
      var pr = (open && i === 0) ? e : en[(i - 1 + n) % n], nx2 = (open && i === n - 2) ? e : en[(i + 1) % n], a2 = ring[i], c2 = ring[(i + 1) % n];
      var sk0 = (pr[0] * e[0] + pr[1] * e[1]) < .72 ? 0 : 1e4, sk1 = (nx2[0] * e[0] + nx2[1] * e[1]) < .72 ? 0 : 1e4;
      var na = (pr[0] * e[0] + pr[1] * e[1] > .88) ? norm2(pr[0] + e[0], pr[1] + e[1]) : [e[0], e[1]];
      var nc = (nx2[0] * e[0] + nx2[1] * e[1] > .88) ? norm2(nx2[0] + e[0], nx2[1] + e[1]) : [e[0], e[1]];
      var cs = occl && re[i], ce = occl && re[(i + 1) % n], st = [[0, cs ? 1 : 0, na]];
      if (cs || ce) { var w = Math.min(6, e[2] * (cs && ce ? .45 : .7)); if (cs) st.push([w, 0, [e[0], e[1]]]); if (ce) st.push([e[2] - w, 0, [e[0], e[1]]]); }
      st.push([e[2], ce ? 1 : 0, nc]);
      for (var s = 0; s < st.length - 1; s++) {
        var A = st[s], B = st[s + 1], ta = A[0] / e[2], tb = B[0] / e[2];
        var ax = a2[0] + (c2[0] - a2[0]) * ta, ay = a2[1] + (c2[1] - a2[1]) * ta, bx = a2[0] + (c2[0] - a2[0]) * tb, by = a2[1] + (c2[1] - a2[1]) * tb;
        M.cor = [sk0 + A[0], sk1 + e[2] - A[0]]; M.ao = A[1]; var i0 = M.v(ax, y0, ay, A[2][0], 0, -A[2][1], u + A[0], y0 - vBase, L), i3 = M.v(ax, y1, ay, A[2][0], 0, -A[2][1], u + A[0], y1 - vBase, L);
        M.cor = [sk0 + B[0], sk1 + e[2] - B[0]]; M.ao = B[1]; var i1 = M.v(bx, y0, by, B[2][0], 0, -B[2][1], u + B[0], y0 - vBase, L), i2 = M.v(bx, y1, by, B[2][0], 0, -B[2][1], u + B[0], y1 - vBase, L);
        M.ao = 0; M.cor = null; M.quad(i0, i1, i2, i3, e[0], 0, -e[1]);
      }
      u += e[2];
    }
    L = L0;
    return u;
  };
  function norm2(x, y) { var l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
  /* flat polygon at height y (down = facing down); uv = data metres */
  R.cap = function (ring, holes, y, L, down) {
    var ny = down ? -1 : 1;
    triangulate(ring, holes).forEach(function (t) {
      var a = M.v(t[0][0], y, t[0][1], 0, ny, 0, t[0][0], t[0][1], L), b = M.v(t[1][0], y, t[1][1], 0, ny, 0, t[1][0], t[1][1], L), c = M.v(t[2][0], y, t[2][1], 0, ny, 0, t[2][0], t[2][1], L);
      M.tri(a, b, c, 0, ny, 0);
    });
  };
  /* band between a ring and a vertex-wise partner ring (e.g. its offset), possibly at another height: parapet caps, slopes */
  R.band = function (ra, rb, ya, yb, L, uvMode) {
    var n = ra.length, u = 0;
    for (var i = 0; i < n; i++) {
      var a = ra[i], c = ra[(i + 1) % n], a2 = rb[i], c2 = rb[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < .02) continue;
      // face normal from the geometry, pointing up / outward
      var ex = c[0] - a[0], ey = yb - yb, ez = -(c[1] - a[1]);
      var mx = (a2[0] + c2[0]) / 2 - (a[0] + c[0]) / 2, my = yb - ya, mz = -((a2[1] + c2[1]) / 2 - (a[1] + c[1]) / 2);
      var nx = ey * mz - ez * my, ny = ez * mx - ex * mz, nz = ex * my - ey * mx, nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      if (ny < 0 || (Math.abs(ny) < 1e-3 && (nx * mx + nz * mz) > 0)) { nx = -nx; ny = -ny; nz = -nz; }
      var sl = Math.hypot(mx, my, mz);
      var i0 = M.v(a[0], ya, a[1], nx, ny, nz, u, 0, L), i1 = M.v(c[0], ya, c[1], nx, ny, nz, u + l, 0, L);
      var i2 = M.v(c2[0], yb, c2[1], nx, ny, nz, u + l, sl, L), i3 = M.v(a2[0], yb, a2[1], nx, ny, nz, u, sl, L);
      M.quad(i0, i1, i2, i3, nx, ny, nz); u += l;
    }
  };
  /* box: centre (cx,cy), size w (along rot) x d, from y0 up h; topL optional look for the top face (uv 0..1) */
  R.box = function (cx, cy, y0, w, d, h, rot, L, topL, noTop) {
    var c = Math.cos(rot || 0), s = Math.sin(rot || 0), hw = w / 2, hd = d / 2;
    var P = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(function (p) { return [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]; });
    R.walls(P, y0, y0 + h, L, y0);
    if (noTop) return P; var T2 = topL || L, y = y0 + h;
    var a = M.v(P[0][0], y, P[0][1], 0, 1, 0, 0, 0, T2), b = M.v(P[1][0], y, P[1][1], 0, 1, 0, 1, 0, T2), e = M.v(P[2][0], y, P[2][1], 0, 1, 0, 1, 1, T2), f = M.v(P[3][0], y, P[3][1], 0, 1, 0, 0, 1, T2);
    M.quad(a, b, e, f, 0, 1, 0); return P;
  };
  /* surface of revolution: prof = [[r, y], ...] bottom to top; repeat a point to make a crease */
  R.lathe = function (x, y, prof, seg, L, rot, uR) {
    seg = seg || 16; rot = rot || 0; var sn = [], j;
    for (j = 0; j < prof.length - 1; j++) { var dr = prof[j + 1][0] - prof[j][0], dy = prof[j + 1][1] - prof[j][1], l = Math.hypot(dr, dy); sn.push(l < 1e-6 ? null : [dy / l, -dr / l]); }
    var arcU = 0;
    for (j = 0; j < sn.length; j++) {
      if (!sn[j]) continue;
      var n0 = sn[j], n1 = sn[j], pv = sn[j - 1], nx = sn[j + 1];
      if (pv && pv[0] * n0[0] + pv[1] * n0[1] > .8) n0 = norm2(pv[0] + n0[0], pv[1] + n0[1]);
      if (nx && nx[0] * n1[0] + nx[1] * n1[1] > .8) n1 = norm2(nx[0] + n1[0], nx[1] + n1[1]);
      var r0 = prof[j][0], y0 = prof[j][1], r1 = prof[j + 1][0], y1 = prof[j + 1][1], sl = Math.hypot(r1 - r0, y1 - y0), ur = uR || Math.max(r0, r1);
      for (var i = 0; i < seg; i++) {
        var a0 = rot + i / seg * TAU, a1 = rot + (i + 1) / seg * TAU, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        var q0 = M.v(x + c0 * r0, y0, y + s0 * r0, c0 * n0[0], n0[1], -s0 * n0[0], i / seg * TAU * ur, y0 - prof[0][1], L);
        var q1 = M.v(x + c1 * r0, y0, y + s1 * r0, c1 * n0[0], n0[1], -s1 * n0[0], (i + 1) / seg * TAU * ur, y0 - prof[0][1], L);
        var q2 = M.v(x + c1 * r1, y1, y + s1 * r1, c1 * n1[0], n1[1], -s1 * n1[0], (i + 1) / seg * TAU * ur, y1 - prof[0][1], L);
        var q3 = M.v(x + c0 * r1, y1, y + s0 * r1, c0 * n1[0], n1[1], -s0 * n1[0], i / seg * TAU * ur, y1 - prof[0][1], L);
        var am = (a0 + a1) / 2, nm = [(n0[0] + n1[0]) / 2, (n0[1] + n1[1]) / 2];
        M.quad(q0, q1, q2, q3, Math.cos(am) * nm[0], nm[1], -Math.sin(am) * nm[0]);
      }
      arcU += sl;
    }
  };
  R.cyl = function (x, y, r, y0, y1, seg, L, capL) {
    R.lathe(x, y, [[r, y0], [r, y1]], seg || 12, L);
    if (capL) R.cap(circle(x, y, r, seg || 12), [], y1, capL);
  };
  R.cone = function (x, y, r, y0, h, L, seg) { R.lathe(x, y, [[r, y0], [r * .02, y0 + h]], seg || 12, L); };
  /* dome: profile of an ellipsoid quarter, optionally on a short vertical kick */
  R.dome = function (x, y, r, y0, h, L, seg, rings) {
    var pr = [], n = rings || 7; for (var i = 0; i <= n; i++) { var a = i / n * PI / 2; pr.push([Math.max(r * Math.cos(a), r * .01), y0 + h * Math.sin(a)]); }
    R.lathe(x, y, pr, seg || 20, L);
  };

  /* ---- roofs ---- */
  R.slope = function (ring, y, h, inset, L) { var inner = offset(ring, inset); R.band(ring, inner, y, y + h, L); return inner; };
  /* mansard: steep slate band, small dormers with lit windows, flat dark top */
  R.mansard = function (ring, y, h, inset, o) {
    o = o || {}; var Lt = R.L.tile(o.color || C.slate, 0, o.uplight == null ? .22 : o.uplight), inner = R.slope(ring, y, h, inset, Lt);
    if (o.dormers !== false) {
      var Lw = look(KIND.LIGHT, '#ffcf90', 1), Ld = look(KIND.LIGHT, '#ffcf90', .05), sp = o.spacing || 3.4;
      for (var i = 0; i < ring.length; i++) {
        var a = ring[i], c = ring[(i + 1) % ring.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < sp * 1.5) continue;
        var tx = dx / l, ty = dy / l, nx = ty, ny = -tx, cnt = Math.floor((l - 2) / sp), st = (l - (cnt - 1) * sp) / 2, rot = Math.atan2(dy, dx);
        for (var j = 0; j < cnt; j++) {
          var px = a[0] + tx * (st + j * sp) - nx * inset * .45, py = a[1] + ty * (st + j * sp) - ny * inset * .45, dh = Math.min(2.4, h * .38), yy = y + h * .3;
          R.box(px, py, yy, 1.5, 1.2, dh, rot, Lt, Lt);
          // lit (or dark) window on the outward face, a hair proud of the box
          var wx = px + nx * .62, wy = py + ny * .62, ww = .5, wl = R.rand() < .45 ? Lw : Ld;
          var q0 = M.v(wx - tx * ww, yy + .3, wy - ty * ww, nx, 0, -ny, 0, 0, wl), q1 = M.v(wx + tx * ww, yy + .3, wy + ty * ww, nx, 0, -ny, 1, 0, wl),
            q2 = M.v(wx + tx * ww, yy + dh - .4, wy + ty * ww, nx, 0, -ny, 1, 1, wl), q3 = M.v(wx - tx * ww, yy + dh - .4, wy - ty * ww, nx, 0, -ny, 0, 1, wl);
          M.quad(q0, q1, q2, q3, nx, 0, -ny);
        }
      }
    }
    return inner;
  };
  /* true hip roof over a rectangle (ridge along w) */
  R.hip = function (cx, cy, w, d, rot, y, h, L) {
    var c = Math.cos(rot), s = Math.sin(rot), P = function (u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; };
    var hw = w / 2, hd = d / 2, rr = Math.max(0, hw - hd);
    var A = P(-hw, -hd), B = P(hw, -hd), Cc = P(hw, hd), D = P(-hw, hd), r0 = P(-rr, 0), r1 = P(rr, 0);
    facePoly([[A, y], [B, y], [r1, y + h], [r0, y + h]], L); facePoly([[Cc, y], [D, y], [r0, y + h], [r1, y + h]], L);
    facePoly([[B, y], [Cc, y], [r1, y + h]], L); facePoly([[D, y], [A, y], [r0, y + h]], L);
  };
  /* gable roof along len with optional pediment look on the triangular ends */
  R.gable = function (cx, cy, len, w, rot, y, h, L, o) {
    o = o || {}; var c = Math.cos(rot), s = Math.sin(rot), P = function (u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; };
    var hl = len / 2, hw = w / 2, A = P(-hl, -hw), B = P(hl, -hw), Cc = P(hl, hw), D = P(-hl, hw), r0 = P(-hl, 0), r1 = P(hl, 0);
    facePoly([[A, y], [B, y], [r1, y + h], [r0, y + h]], L); facePoly([[Cc, y], [D, y], [r0, y + h], [r1, y + h]], L);
    var pe = o.pediment || L, ins = [cx, cy, y + h * .3]; facePoly([[B, y], [Cc, y], [r1, y + h]], pe, { from: ins }); facePoly([[D, y], [A, y], [r0, y + h]], pe, { from: ins });
  };
  /* planar polygon [[ [x,y], h ], ...] with a computed normal facing up/outward from its own centre */
  /* planar polygon [[ [x,y], h ], ...]. Its normal (Newell's, robust to collinear first points) faces up or outward by default
     (a face pointing down is turned up, as before). o.down: face down (soffits); o.from: [x, y, h] a point it faces away from
     (the inside of a solid: walls, gable ends); o.toward: [dx, dy, dh] a direction it faces; o.asGiven: counter-clockwise as
     seen from the side it faces (no turning at all). uv: metres from the first point in plan, and up from it. */
  function facePoly(pts, L, o) {
    o = o || {};
    var P3 = pts.map(function (q) { return [q[0][0], q[1], -q[0][1]]; }), nx = 0, ny = 0, nz = 0, k, m = P3.length, cx = 0, cy = 0, cz = 0;
    for (k = 0; k < m; k++) { var a = P3[k], b = P3[(k + 1) % m]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); cx += a[0] / m; cy += a[1] / m; cz += a[2] / m; }
    var nl = Math.hypot(nx, ny, nz); if (nl < 1e-9) return; nx /= nl; ny /= nl; nz /= nl;
    var flip = false;
    if (o.asGiven) flip = false;
    else if (o.down) flip = ny > 0;
    else if (o.from) flip = (nx * (cx - o.from[0]) + ny * (cy - o.from[2]) + nz * (cz + o.from[1])) < 0;
    else if (o.toward) flip = (nx * o.toward[0] + ny * o.toward[2] - nz * o.toward[1]) < 0;
    else flip = ny < -1e-3;
    if (flip) { nx = -nx; ny = -ny; nz = -nz; }
    var o0 = pts[0], ids = pts.map(function (q) { var d = Math.hypot(q[0][0] - o0[0][0], q[0][1] - o0[0][1]); return M.v(q[0][0], q[1], q[0][1], nx, ny, nz, d, q[1] - o0[1], L); });
    for (k = 1; k < ids.length - 1; k++) M.tri(ids[0], ids[k], ids[k + 1], nx, ny, nz);
  }
  R.facePoly = facePoly;
  /* cupola: drum with lit windows, ribbed dome, lantern */
  R.cupola = function (x, y, r, y0, o) {
    o = o || {}; var dr = o.drum == null ? r * .9 : o.drum, dh = o.dome == null ? r * .8 : o.dome;
    R.cyl(x, y, r * 1.08, y0, y0 + .9, 20, R.L.trim(.3));
    R.lathe(x, y, [[r, y0 + .9], [r, y0 + .9 + dr]], 20, R.facade('stone', { H: dr + .9, crown: 1.2, lit: .5, color: o.color }));
    R.cyl(x, y, r * 1.06, y0 + .9 + dr, y0 + 1.6 + dr, 20, R.L.trim(.35));
    R.dome(x, y, r, y0 + 1.6 + dr, dh, R.L.tile(o.tile || C.verdigris, 1, .3), 20, 6);
    var ly = y0 + 1.6 + dr + dh * .93; R.cyl(x, y, r * .22, ly, ly + r * .35, 8, R.L.light('#ffe2b0', 1.3));
    R.cone(x, y, r * .26, ly + r * .35, r * .3, R.L.tile(o.tile || C.verdigris, 1, .2), 8);
    return ly + r * .65;
  };
  /* barrel vault (half cylinder) along len */
  R.barrel = function (cx, cy, len, w, rot, y0, h, L, seg) {
    seg = seg || 10; var c = Math.cos(rot), s = Math.sin(rot), hl = len / 2, hw = w / 2;
    var P = function (u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; };
    for (var i = 0; i < seg; i++) {
      var a0 = i / seg * PI, a1 = (i + 1) / seg * PI, v0 = Math.cos(a0) * hw, v1 = Math.cos(a1) * hw, z0 = Math.sin(a0) * h, z1 = Math.sin(a1) * h;
      var am = (a0 + a1) / 2, nv = Math.cos(am), nz = Math.sin(am) * (hw / h), nl = Math.hypot(nv, nz); nv /= nl; nz /= nl;
      var nx = -s * nv, ny = c * nv;
      var A = P(-hl, v0), B = P(hl, v0), Cc = P(hl, v1), D = P(-hl, v1);
      var ua = a0 * hw, ub = a1 * hw;
      var q0 = M.v(A[0], y0 + z0, A[1], nx, nz, -ny, 0, ua, L), q1 = M.v(B[0], y0 + z0, B[1], nx, nz, -ny, len, ua, L), q2 = M.v(Cc[0], y0 + z1, Cc[1], nx, nz, -ny, len, ub, L), q3 = M.v(D[0], y0 + z1, D[1], nx, nz, -ny, 0, ub, L);
      M.quad(q0, q1, q2, q3, nx, nz, -ny);
    }
    // end caps
    [-1, 1].forEach(function (sg) {
      var pts = []; for (var i = 0; i <= seg; i++) { var a = i / seg * PI; pts.push([P(sg * hl, Math.cos(a) * hw), y0 + Math.sin(a) * h]); }
      var nx = c * sg, ny = s * sg, ctr = M.v(P(sg * hl, 0)[0], y0, P(sg * hl, 0)[1], nx, 0, -ny, 0, 0, L);
      for (var k = 0; k < seg; k++) { var a = M.v(pts[k][0][0], pts[k][1], pts[k][0][1], nx, 0, -ny, 0, 0, L), b = M.v(pts[k + 1][0][0], pts[k + 1][1], pts[k + 1][0][1], nx, 0, -ny, 0, 0, L); M.tri(ctr, a, b, nx, 0, -ny); }
    });
  };
  /* temple front: stylobate, columns, entablature, pediment (faces +rot direction's left normal = "front" along -d) */
  R.temple = function (cx, cy, w, d, rot, y0, colH, o) {
    o = o || {}; var n = o.cols || Math.max(4, Math.round(w / 3.2)), c = Math.cos(rot), s = Math.sin(rot);
    var P = function (u, v) { return [cx + u * c - v * s, cy + u * s + v * c]; };
    var Ls = R.L.trim(o.k == null ? .32 : o.k, o.color || C.stone), Lc = R.L.trim((o.k == null ? .32 : o.k) * 1.35, o.color || C.stone);
    R.box(cx, cy, y0, w, d, .9, rot, Ls);
    var cr = Math.min(.55, w / n * .22);
    for (var i = 0; i < n; i++) { var u = -w / 2 + .9 + i * (w - 1.8) / (n - 1); [-d / 2 + .9].concat(o.deep ? [d / 2 - .9] : []).forEach(function (v) { var p = P(u, v); R.cyl(p[0], p[1], cr, y0 + .9, y0 + .9 + colH, 8, Lc); }); }
    var ey = y0 + .9 + colH; R.box(cx, cy, ey, w, d, 1.4, rot, Ls);
    R.gable(cx, cy, d, w, rot + PI / 2, ey + 1.4, Math.min(w * .18, 4), R.L.tile(o.roof || '#b9ae9c', 2, .25), { pediment: look(KIND.TRIM, o.color || C.stone, (o.k == null ? .32 : o.k) * 1.2) });
    return ey + 1.4;
  };
  R.helipad = function (x, y, r, h) {
    R.cyl(x, y, r, h, h + .5, 24, R.L.trim(.05, '#555'));
    var L = look(KIND.PAD, '#fff'), n = 24, ctr = M.v(x, h + .55, y, 0, 1, 0, 0, 0, L);
    for (var i = 0; i < n; i++) { var a0 = i / n * TAU, a1 = (i + 1) / n * TAU;
      var a = M.v(x + Math.cos(a0) * r, h + .55, y + Math.sin(a0) * r, 0, 1, 0, Math.cos(a0), Math.sin(a0), L), b = M.v(x + Math.cos(a1) * r, h + .55, y + Math.sin(a1) * r, 0, 1, 0, Math.cos(a1), Math.sin(a1), L);
      M.tri(ctr, a, b, 0, 1, 0); }
  };

  /* floodlight fixtures along a ring (offset outward by off), at y; spaced like the facade shader's beams (8.5 m) */
  R.floods = function (ring, y, o) {
    o = o || {}; var sp = o.spacing || 8.5, off = o.off == null ? 1.2 : o.off, L = R.L.light(o.color || '#fff0d8', o.k || 2.2), n = ring.length, u = 0;
    for (var i = 0; i < n; i++) { var a = ring[i], c = ring[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < .05) continue;
      var nx = dy / l, ny = -dx / l, first = Math.ceil((u - sp / 2) / sp) * sp + sp / 2 - u;
      for (var s = first; s < l; s += sp) R.box(a[0] + dx * s / l + nx * off, a[1] + dy * s / l + ny * off, y, .55, .55, .35, Math.atan2(dy, dx), L, L);
      u += l; }
    var sb = obb(ring); R.spill.push({ x: sb.cx, y: sb.cy, r: Math.max(sb.w, sb.d) * .5 + 22, c: o.color || '#fff0d8', k: .28 });
    if (o.glow !== false) { var gb = obb(ring); R.glow(gb.cx, gb.cy, y + .3, gb.w / 2 + 14, gb.d / 2 + 14, gb.rot, o.color || hex, o.glowK == null ? .07 : o.glowK); }
  };
  /* round temple: ring of columns, entablature ring, dome */
  R.tholos = function (x, y, r, y0, colH, o) {
    o = o || {}; var n = o.cols || Math.max(8, Math.round(r * 2.2)), Lc = R.L.trim(o.k || .42, o.color || C.stone);
    R.cyl(x, y, r + .6, y0, y0 + .8, 24, R.L.trim(.2, o.color || C.stone), R.L.trim(.12, o.color || C.stone));
    for (var i = 0; i < n; i++) { var a = i / n * TAU; R.cyl(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.min(.5, r * .1), y0 + .8, y0 + .8 + colH, 8, Lc); }
    R.lathe(x, y, [[r + .5, y0 + .8 + colH], [r + .5, y0 + 1.9 + colH]], 24, R.L.trim(.3, o.color || C.stone));
    R.dome(x, y, r + .4, y0 + 1.9 + colH, r * .7, R.L.tile(o.dome || '#cfc6b4', 1, .3), 20, 6);
    R.glow(x, y, y0 + .4, r * 2.2, r * 2.2, 0, '#ffd9a8', .14);
  };
  /* curved wall segment (LED screens on drums, colonnades) from angle a0 to a1 (radians, CCW from east) */
  R.arcWall = function (x, y, r, a0, a1, y0, y1, L, seg) {
    seg = seg || Math.max(4, Math.round(Math.abs(a1 - a0) * r / 3)); var pts = [];
    for (var i = 0; i <= seg; i++) { var a = a0 + (a1 - a0) * i / seg; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    if (a1 < a0) pts.reverse(); // increasing angle (CCW) keeps the face outward
    R.walls(pts, y0, y1, L, y0, 0, true);
  };

  /* rooftop plant: tidy clusters of chillers, air handlers, cooling towers, ducts, stair bulkheads and skylights,
     aligned to the roof's main axis; avoids holes, edges and keep-clear circles */
  R.plant = function (ring, holes, y, o) {
    o = o || {}; var A = Math.abs(area(ring)) - (holes || []).reduce(function (s, h) { return s + Math.abs(area(h)); }, 0);
    if (A < 120) return; var dens = o.density == null ? 1 : o.density; if (dens <= 0) return;
    var bx = obb(ring), rot = bx.rot, c = Math.cos(rot), s = Math.sin(rot), clear = o.clear || [], placed = [];
    var inner = offset(ring, 1.6), ih = (holes || []).map(function (h) { return offset(h, 1.6); });
    function ok(px, py, hw, hd) {
      var pts = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [0, 0]].map(function (p) { return [px + p[0] * c - p[1] * s, py + p[0] * s + p[1] * c]; });
      for (var k = 0; k < pts.length; k++) { if (!inRing(pts[k], inner)) return false; for (var j = 0; j < ih.length; j++) if (inRing(pts[k], ih[j])) return false; }
      for (k = 0; k < clear.length; k++) if (Math.hypot(px - clear[k][0], py - clear[k][1]) < clear[k][2] + Math.hypot(hw, hd)) return false;
      for (k = 0; k < placed.length; k++) { var q = placed[k]; if (Math.abs((px - q[0]) * c + (py - q[1]) * s) < hw + q[2] + 1.2 && Math.abs(-(px - q[0]) * s + (py - q[1]) * c) < hd + q[3] + 1.2) return false; }
      return true;
    }
    var nClus = Math.max(1, Math.min(9, Math.round(Math.sqrt(A) / 45))), units = Math.min(o.max || Math.round(14 + A / 1400), Math.round(A / 380 * dens) + 1);
    var types = [ // w, d, h, fans
      [8, 2.6, 2.2, 3], [6.5, 2.6, 2.4, 2], [4.2, 4.2, 3.2, 1], [5, 3, 2.6, 0], [3.2, 5.4, 3.1, 0], [7.2, 3.8, 3.6, -1]];
    var Lcase = R.L.plant(0, '#9aa0a4'), Ldark = R.L.plant(0, '#2a2c30');
    for (var cl = 0; cl < nClus; cl++) {
      var cu = (R.rand() - .5) * bx.w * .6, cv = (R.rand() - .5) * bx.d * .5;
      var ccx = bx.cx + cu * c - cv * s, ccy = bx.cy + cu * s + cv * c, per = Math.ceil(units / nClus), tries = 0;
      for (var k = 0; k < per && tries < per * 12; tries++) {
        var ty = types[Math.floor(R.rand() * types.length)], gu = Math.round((R.rand() - .5) * Math.min(bx.w * .5, 40) / 3) * 3, gv = Math.round((R.rand() - .5) * Math.min(bx.d * .5, 26) / 3) * 3;
        var px = ccx + gu * c - gv * s, py = ccy + gu * s + gv * c, w = ty[0], d = ty[1], h = ty[2];
        if (!ok(px, py, w / 2, d / 2)) continue;
        placed.push([px, py, w / 2, d / 2]); k++;
        var Lp = R.L.plant(ty[3]);
        if (ty[3] === 0 && ty[1] > 5) { R.box(px, py, y, w, d, h, rot, R.facade('plain', { H: h, color: '#000', albedo: '#aaa498' }), R.L.roof(.3)); // stair bulkhead with a lit door
          R.box(px + (w / 2 + .05) * c, py + (w / 2 + .05) * s, y + 2.1, .1, .9, .35, rot, R.L.light('#ffe6c0', 1.5)); R.glow(px + (w / 2 + 1.5) * c, py + (w / 2 + 1.5) * s, y + .1, 3, 3, rot, '#ffd9a8', .12); }
        else if (ty[3] < 0) { // cooling tower: louvred casing, two fan stacks with dark throats
          R.box(px, py, y, w, d, h, rot, Lcase, Lcase);
          for (var fs = -1; fs <= 1; fs += 2) { var fx = px + fs * w * .25 * c, fy = py + fs * w * .25 * s;
            R.cyl(fx, fy, 1.45, y + h, y + h + .8, 10, Lcase, Ldark); }
        }
        else R.box(px, py, y, w, d, h, rot, Lp, Lp);
        if (R.rand() < .3) R.box(px + (w / 2 + .3) * c, py + (w / 2 + .3) * s, y + h * .55, .25, .25, .25, rot, R.L.light(R.rand() < .5 ? '#5fffc8' : '#ffb060', 1.6));
      }
      // roof hatches and vent stacks scattered near the cluster
      for (var hk = 0; hk < 2; hk++) { var hu = (R.rand() - .5) * 26, hv = (R.rand() - .5) * 18, hx = ccx + hu * c - hv * s, hy = ccy + hu * s + hv * c;
        if (ok(hx, hy, .8, .8)) { placed.push([hx, hy, .8, .8]); R.box(hx, hy, y, 1.1, 1.1, .7, rot, Lcase, Lcase); } }
      // a duct run off the cluster
      if (R.rand() < .8) { var len = 8 + R.rand() * 18, dpx = ccx + (len / 2 + 4) * c, dpy = ccy + (len / 2 + 4) * s; if (ok(dpx, dpy, len / 2, .5)) { placed.push([dpx, dpy, len / 2, .5]); R.box(dpx, dpy, y + .4, len, .9, .9, rot, R.L.plant(0)); } }
    }
    // raised roof sections on big podium roofs (show rooms, atriums): stepped massing reads from above
    var nb = o.blocks == null ? Math.min(5, Math.floor(A / 9000)) : o.blocks;
    for (var bi = 0, bt = 0; bi < nb && bt < nb * 14; bt++) {
      var bw = 18 + R.rand() * 34, bd2 = 14 + R.rand() * 22, bh = 2.5 + R.rand() * 3.5, bu = (R.rand() - .5) * bx.w * .75, bv = (R.rand() - .5) * bx.d * .7;
      var bpx = bx.cx + bu * c - bv * s, bpy = bx.cy + bu * s + bv * c;
      if (!ok(bpx, bpy, bw / 2 + 2, bd2 / 2 + 2)) continue; placed.push([bpx, bpy, bw / 2, bd2 / 2]); bi++;
      var br = rect(bpx, bpy, bw, bd2, rot);
      R.walls(br, y, y + bh, R.facade('podium', { H: bh, color: '#000' }), y);
      R.band(br, offset(br, .4), y + bh, y + bh, R.L.trim(.02, '#b8b8c0', '#a8a8a8'));
      R.cap(offset(br, .4), [], y + bh, R.L.roof(R.rand(), rot));
      for (var pk = 0; pk < 3; pk++) { var pu = (R.rand() - .5) * (bw - 7), pv = (R.rand() - .5) * (bd2 - 5);
        R.box(bpx + pu * c - pv * s, bpy + pu * s + pv * c, y + bh, 4.2, 2.4, 2, rot, R.L.plant(2), R.L.plant(2)); }
    }
    var sky = o.skylights == null ? Math.round(A / 3000) : o.skylights, Lg = R.L.glassRoof(o.skyColor || '#ffe2bd', .07);
    for (var q = 0, t = 0; q < sky && t < sky * 10; t++) {
      var su = (R.rand() - .5) * bx.w * .8, sv = (R.rand() - .5) * bx.d * .7, spx = bx.cx + su * c - sv * s, spy = bx.cy + su * s + sv * c, sw = 6 + R.rand() * 8, sd = 3 + R.rand() * 3;
      if (!ok(spx, spy, sw / 2, sd / 2)) continue; placed.push([spx, spy, sw / 2, sd / 2]); q++;
      R.box(spx, spy, y, sw + .6, sd + .6, .45, rot, R.L.trim(.02, '#888', '#55575c'), R.L.trim(.02, '#888', '#55575c'), true);
      var P2 = rect(spx, spy, sw, sd, rot), Lk = Lg, a2 = M.v(P2[0][0], y + .5, P2[0][1], 0, 1, 0, 0, 0, Lk), b2 = M.v(P2[1][0], y + .5, P2[1][1], 0, 1, 0, sw, 0, Lk),
        c2 = M.v(P2[2][0], y + .5, P2[2][1], 0, 1, 0, sw, sd, Lk), d2 = M.v(P2[3][0], y + .5, P2[3][1], 0, 1, 0, 0, sd, Lk);
      M.quad(a2, b2, c2, d2, 0, 1, 0);
    }
  };

  /* walls along a ring with a look that changes from L0 at y0 to L1 at y1 (parameters interpolate per vertex) */
  R.gwalls = function (ring, y0, y1, L0, L1, vBase) {
    var n = ring.length, u = 0;
    for (var i = 0; i < n; i++) {
      var a = ring[i], c = ring[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < .05) continue;
      var nx = dy / l, ny = -dx / l;
      var i0 = M.v(a[0], y0, a[1], nx, 0, -ny, u, y0 - vBase, L0), i1 = M.v(c[0], y0, c[1], nx, 0, -ny, u + l, y0 - vBase, L0);
      var i2 = M.v(c[0], y1, c[1], nx, 0, -ny, u + l, y1 - vBase, L1), i3 = M.v(a[0], y1, a[1], nx, 0, -ny, u, y1 - vBase, L1);
      M.quad(i0, i1, i2, i3, nx, 0, -ny); u += l;
    }
  };
  /* luminous glass skin (gold, emerald, red, silver...): glowing mullion grid with room-to-room variation and floor
     slabs, brightest at the base and under the crown, a lit crown band, parapet, dark roof with plant. Returns the roof ring.
     o: color, base, mid, crownK (glow levels), crown (m), parapet, band (crown band colour), bandK, plant, clear */
  R.skin = function (ring, holes, y0, top, o) {
    o = o || {}; var col = o.color || hex, cz = o.crown == null ? 7 : o.crown, par = o.parapet == null ? 1 : o.parapet, H = top - y0;
    // a coated curtain wall (gold, bronze, emerald): the kit's glass, strongly metallic so it returns the floodlight
    var L = R.facade('glass', { H: H + par, crown: cz, lit: o.lit == null ? .24 : o.lit, color: col, coat: o.coat == null ? Math.max(R.mat.coat, .6) : o.coat, fb: o.fb, albedo: o.albedo, light: o.light });
    var lc = o.light || (R.mat.hasLight ? R.mat.light : lightOf(col));
    [ring].concat(holes || []).forEach(function (r) {
      R.walls(r, y0, top + par, L, y0);
      if (cz > 0) R.walls(offset(r, -.15), top - cz - .2, top - cz + .5, R.L.light(o.band || lc, (o.bandK || 1.2) * .7), top - cz);
    });
    var inn = offset(ring, .45), ih = (holes || []).map(function (h) { return offset(h, .45); });
    R.band(ring, inn, top + par, top + par, R.L.trim(.003, lc, '#6c6a66'));
    R.walls(inn.slice().reverse(), top, top + par, R.facade('plain', { H: par, color: '#000', albedo: '#8e8a84' }), top);
    var rsh = R.rand(), rrot = obb(inn).rot;
    R.cap(inn, ih, top, R.L.roof(rsh, rrot)); if (!R._tall || top > R._tall.y) R._tall = { ring: inn, y: top };
    if (Math.abs(area(inn)) > 150) [inn].concat(ih).forEach(function (r) { R.band(r, offset(r, 2.6), top + .1, top + .1, R.L.roof(rsh, rrot, 1)); });
    if (o.plant !== 0) R.plant(inn, ih, top, { density: o.plant == null ? .7 : o.plant, clear: o.clear, skylights: 0 });
    return inn;
  };

  /* height (above gnd) of what a mass visibly stands on: the roofs of this place's lower parts just outside its walls,
     length-weighted median. A tower on a casino podium is washed from fixtures on the podium roof. */
  R.visBase = function (fp, ring, gnd, top) {
    var hs = [], tot = 0;
    for (var i = 0; i < ring.length; i++) {
      var a = ring[i], c = ring[(i + 1) % ring.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < 1) continue;
      var p = [(a[0] + c[0]) / 2 + dy / l * 2.5, (a[1] + c[1]) / 2 - dx / l * 2.5], h = gnd;
      for (var j = 0; j < R.fps.length; j++) { var f = R.fps[j]; if (f === fp || f.t > top - 3 || f.t <= h) continue;
        if (inRing(p, f.o) && !f.h.some(function (q) { return inRing(p, q); })) h = f.t; }
      hs.push([h, l]); tot += l;
    }
    if (!hs.length) return 0; hs.sort(function (x, y) { return x[0] - y[0]; });
    for (var k = 0, acc = 0; k < hs.length; k++) { acc += hs[k][1]; if (acc >= tot / 2) return Math.max(0, hs[k][0] - gnd); }
    return 0;
  };

  /* ---- the main workhorse: extrude and dress a footprint ---- */
  R.mass = function (fp, o) {
    o = o || {}; if (!fp) return null; R.use(fp);
    var ring = o.ring || fp.o, holes = o.holes || fp.h, gnd = o.ground != null ? o.ground : R.ground(fp);
    var base = o.base != null ? o.base : gnd, top = o.top != null ? o.top : fp.t;
    var H = top - gnd, type = o.facade || autoFacade(fp, H), col = o.color || hex;
    var par = o.parapet != null ? o.parapet : (H > 30 ? 1.2 : .9);
    var cz = o.crown != null ? o.crown : ((type === 'stone' || type === 'glass') && H > 30 ? Math.max(4, Math.min(10, H * .07)) : 0);
    var fb = o.fb != null ? o.fb : ((type === 'stone' || type === 'glass') ? R.visBase(fp, ring, gnd, top) : 0);
    var lc = o.light || (R.mat.hasLight ? R.mat.light : lightOf(col));
    var L = R.facade(type, { H: H + par, crown: cz, lit: o.lit, color: col, fb: fb, albedo: o.albedo, wash: o.wash, coat: o.coat, light: o.light, style: o.style, storey: o.storey || (fp.kind === 'office' && fp.explicitKind ? 4 : 0) });
    var front0 = R.front; R.front = o.frontage || 0;
    // a floodlit tower's wash spills onto the paving and the podium roof at its foot (ground light map)
    if ((type === 'stone' || type === 'glass') && H > 30 && R.spill.length < 400) { var sbx = obb(ring); R.spill.push({ x: sbx.cx, y: sbx.cy, r: Math.max(sbx.w, sbx.d) * .5 + 26, c: type === 'glass' ? mixHex(lc, '#ffe2c0', .75) : lc, k: type === 'stone' ? .3 : .12 }); }
    // stages (setbacks)
    var stages = [], y = base, cur = ring, curH = holes;
    (o.setbacks || []).slice().sort(function (a, b) { return a.at - b.at; }).forEach(function (sb) {
      if (sb.at <= y + 1 || sb.at >= top - 1) return; stages.push({ r: cur, h: curH, y0: y, y1: sb.at, inset: sb.inset }); y = sb.at;
      cur = offset(cur, sb.inset); curH = curH.map(function (h) { return offset(h, sb.inset); });
    });
    stages.push({ r: cur, h: curH, y0: y, y1: top });
    stages.forEach(function (st, si) {
      var last = si === stages.length - 1, yt = st.y1 + (last ? par : 0);
      [st.r].concat(st.h).forEach(function (r) {
        if (o.podium && st.y0 < base + o.podium.h) {
          var ph = Math.min(base + o.podium.h, yt), Lp = R.facade(o.podium.facade || 'podium', { H: o.podium.h, color: o.podium.color || col });
          R.walls(r, st.y0, ph, Lp, gnd); if (ph < yt) R.walls(r, ph, yt, L, gnd);
        } else R.walls(r, st.y0, yt, L, gnd);
      });
      if (!last) { // ledge at the setback
        var nr = offset(st.r, st.inset); R.band(st.r, nr, st.y1, st.y1, R.L.roof(.3)); R.band(st.r, offset(st.r, .4), st.y1 + .05, st.y1 + .05, R.L.trim(.04, lc, o.albedo || R.mat.stone));
      }
    });
    var tr = stages[stages.length - 1].r, th = stages[stages.length - 1].h;
    // cornice: projecting lit band at the top of the facade
    if (o.cornice) {
      var cc = o.cornice === true ? {} : o.cornice, ch = cc.h || 1.1, co = cc.out || .7, out = offset(tr, -co), yc = top + par - ch;
      var ca = o.albedo || (type === 'glass' ? '#b8b4ac' : R.mat.stone);
      R.walls(out, yc, top + par + .15, R.L.trim(cc.k || .22, lc, ca), yc); R.band(out, tr, yc, yc, R.L.trim(.34, lc, ca)); R.band(out, tr, top + par + .15, top + par + .15, R.L.trim(.08, lc, ca));
    }
    var roofRing = tr, roofHoles = th, ry = top;
    if (par > 0) { // parapet: lit cap, dark inner face
      var rings = [tr].concat(th);
      rings.forEach(function (r) {
        var inn = offset(r, .45), Lin = R.facade('plain', { H: par, color: '#000', albedo: '#5e5c58' });
        // coping: precast or metal cap, catching a little of the crown light
        R.band(r, inn, top + par, top + par, R.L.trim(.003, lc, '#6c6a66'));
        R.walls(inn.slice().reverse(), top, top + par, Lin, top);
      });
      roofRing = offset(tr, .45); roofHoles = th.map(function (h) { return offset(h, .45); });
    }
    R.front = front0;
    var rf = o.roof || 'flat', info = { top: top, ring: roofRing, holes: roofHoles, y: ry, H: H, L: L };
    if (rf === 'none') return info;
    if (typeof rf === 'object' && (rf.type === 'slope' || rf.type === 'mansard' || rf.type === 'hip')) {
      var sr = par > 0 ? roofRing : tr, rh = rf.h || 6, ins = rf.inset || rh * .6, yb = top + (par > 0 ? .02 : 0), inner;
      if (rf.type === 'mansard') inner = R.mansard(sr, yb, rh, ins, rf);
      else inner = R.slope(sr, yb, rh, ins, R.L.tile(rf.color || C.slate, rf.pattern || 0, rf.uplight == null ? .2 : rf.uplight));
      if (rf.ridge !== false) R.band(inner, offset(inner, .35), yb + rh, yb + rh, R.L.trim(rf.ridgeK || .03, rf.ridgeColor || col));
      var innerCap = rf.ridge === false ? inner : offset(inner, .35);
      R.cap(innerCap, [], yb + rh, rf.ridge === false ? R.L.tile(rf.color || C.slate, rf.pattern || 0, 0) : R.L.roof());
      if (o.plant !== 0) R.plant(innerCap, [], yb + rh, { density: o.plant == null ? .6 : o.plant, clear: o.clear, skylights: 0 });
      if (H > 25 && Math.abs(area(innerCap)) > 300 && (!R._tall || yb + rh > R._tall.y)) R._tall = { ring: innerCap, y: yb + rh };
      info.top = yb + rh; info.ring = innerCap; return info;
    }
    var rsh = R.rand(), rrot = obb(roofRing).rot, rA = Math.abs(area(roofRing));
    R.cap(roofRing, roofHoles, ry, R.L.roof(rsh, rrot)); if (H > 25 && rA > 400 && (!R._tall || ry > R._tall.y)) R._tall = { ring: roofRing, y: ry };
    // dirt and shadow along the foot of the parapet
    if (par > 0 && rA > 150) [roofRing].concat(roofHoles).forEach(function (r) { R.band(r, offset(r, 2.6), ry + .1, ry + .1, R.L.roof(rsh, rrot, 1)); });
    if (!o.helipad && o.helipad !== false && (type === 'stone' || type === 'glass') && H > 140 && rA > 900 && R.rand() < .3) o.helipad = {};
    if (o.helipad) { var hb = obb(roofRing); R.helipad(o.helipad.x || hb.cx, o.helipad.y || hb.cy, o.helipad.r || Math.min(10, hb.d * .4), ry); }
    if (o.plant !== 0) R.plant(roofRing, roofHoles, ry, { density: o.plant == null ? 1 : o.plant, clear: (o.clear || []).concat(o.helipad ? [[(o.helipad.x || obb(roofRing).cx), (o.helipad.y || obb(roofRing).cy), 12]] : []), skylights: o.skylights });
    return info;
  };
  function autoFacade(fp, H) {
    if (fp.kind === 'parking') return 'parking';
    if (fp.kind === 'hotel') return 'stone';
  if (H > 40 && fp.kind !== 'casino') return 'glass';   // office / condo towers: curtain wall
    if (H < 3.5) return 'plain';
    return 'podium';
  }

  /* ---- grounds ---- */
  R.deck = function (ring, holes, y, k, hexc) { R.cap(ring, holes || [], y, R.L.deck(hexc, k)); };
  R.lawn = function (ring, holes, y, hexc) { R.cap(ring, holes || [], y, R.L.lawn(hexc)); };
  /* pool: water recessed a little, bright edge band (underwater lights), pale coping, soft turquoise halo */
  R.pool = function (ring, y, o) {
    o = o || {}; ring = orient(clean(ring) || ring, true); var A = Math.abs(area(ring)), cop = o.coping == null ? .7 : o.coping;
    // one pool, one drawing: a ring that another builder (or this one) already drew is skipped
    var pc = centroid(ring);
    for (var pi = 0; pi < R.poolReg.length; pi++) { var q = R.poolReg[pi]; if (inRing(pc, q.ring) && inRing(q.c, ring)) return ring; }
    R.poolReg.push({ ring: ring, c: pc, id: R.place.id }); R.pools.push(ring);
    var Lw = R.L.water(o.color, o.k), wy = y + .3, d = Math.min(2.4, Math.sqrt(A) * .16), inner = offset(ring, d);
    // water edge band (uv.y 0 at the wall, 1 inside) then the centre
    var n = ring.length;
    for (var i = 0; i < n; i++) { var a = ring[i], c = ring[(i + 1) % n], a2 = inner[i], c2 = inner[(i + 1) % n];
      var q0 = M.v(a[0], wy, a[1], 0, 1, 0, 0, 0, Lw), q1 = M.v(c[0], wy, c[1], 0, 1, 0, 0, 0, Lw), q2 = M.v(c2[0], wy, c2[1], 0, 1, 0, 0, 1, Lw), q3 = M.v(a2[0], wy, a2[1], 0, 1, 0, 0, 1, Lw);
      M.quad(q0, q1, q2, q3, 0, 1, 0); }
    triangulate(inner, []).forEach(function (t) { var ids = t.map(function (p) { return M.v(p[0], wy, p[1], 0, 1, 0, 0, 1, Lw); }); M.tri(ids[0], ids[1], ids[2], 0, 1, 0); });
    if (cop > 0) { var out = offset(ring, -cop); R.band(out, ring, wy + .12, wy + .12, R.L.trim(o.copingK == null ? .07 : o.copingK, '#e8e0d0')); R.walls(ring.slice().reverse(), wy, wy + .12, Lw, wy); R.walls(out, y, wy + .12, R.L.trim(.04, '#e8e0d0'), y); }
    var bb = obb(ring); R.glow(bb.cx, bb.cy, wy + .4, bb.w * .75 + 3, bb.d * .75 + 3, bb.rot, o.color || C.water, o.halo == null ? .11 : o.halo);
    if (A > 30) R.glow(bb.cx, bb.cy, wy + .2, bb.w * .5 + 9, bb.d * .5 + 9, bb.rot, '#9fe8e0', .05);   // the water's glow on the deck round it
    return ring;
  };
  /* loungers in pairs around a pool ring, umbrellas every few */
  R.loungers = function (ring, y, o) {
    o = o || {}; ring = orient(ring, true); var off = o.off || 2.6, sp = o.spacing || 2.3, path = offset(ring, -off), Lb = R.L.canvas('#efe9dc', .05), Lu = R.L.canvas(o.umbrella || '#f4efe4', .12), n = path.length, k = 0;
    for (var i = 0; i < n; i++) { var a = path[i], c = path[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < sp) continue;
      var rot = Math.atan2(dy, dx) + PI / 2;
      for (var s = sp / 2; s < l; s += sp) { var px = a[0] + dx * s / l, py = a[1] + dy * s / l; if (o.clear && o.clear.some(function (q) { return Math.hypot(px - q[0], py - q[1]) < q[2]; })) continue;
        R.box(px, py, y, 2.0, .75, .35, rot, Lb, Lb);
        if (k++ % 4 === 1) R.lathe(px - Math.cos(rot) * 1.6, py - Math.sin(rot) * 1.6, [[.06, y], [.06, y + 2.2], [1.5, y + 2.2], [.02, y + 2.75]], 8, Lu);
      } }
  };
  /* a row of n cabanas (4 x 4 m, tented tops) starting at (x,y) along rot */
  R.cabanas = function (x, y, rot, n, y0, o) {
    o = o || {}; var c = Math.cos(rot), s = Math.sin(rot), Lw = R.L.trim(.06, '#d9cfbd'), Lt = R.L.canvas(o.color || '#f6efe0', .2), sp = o.spacing || 5;
    for (var i = 0; i < n; i++) { var px = x + c * i * sp, py = y + s * i * sp;
      R.box(px, py, y0, 4, 4, 2.6, rot, Lw, Lw, true);
      R.facePoly([[[px - 2.2 * c + 2.2 * s, py - 2.2 * s - 2.2 * c], y0 + 2.6], [[px + 2.2 * c + 2.2 * s, py + 2.2 * s - 2.2 * c], y0 + 2.6], [[px, py], y0 + 3.6]], Lt);
      R.facePoly([[[px + 2.2 * c + 2.2 * s, py + 2.2 * s - 2.2 * c], y0 + 2.6], [[px + 2.2 * c - 2.2 * s, py + 2.2 * s + 2.2 * c], y0 + 2.6], [[px, py], y0 + 3.6]], Lt);
      R.facePoly([[[px + 2.2 * c - 2.2 * s, py + 2.2 * s + 2.2 * c], y0 + 2.6], [[px - 2.2 * c - 2.2 * s, py - 2.2 * s + 2.2 * c], y0 + 2.6], [[px, py], y0 + 3.6]], Lt);
      R.facePoly([[[px - 2.2 * c - 2.2 * s, py - 2.2 * s + 2.2 * c], y0 + 2.6], [[px - 2.2 * c + 2.2 * s, py - 2.2 * s - 2.2 * c], y0 + 2.6], [[px, py], y0 + 3.6]], Lt);
      R.glow(px, py, y0 + .4, 4, 4, rot, '#ffc88a', .05);
    }
  };
  /* low clipped hedge along a polyline */
  R.hedge = function (pts, y, w, h) {
    var L = R.L.lawn('#2f4a2a'); w = w || .9; h = h || 1.1;
    for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], c = pts[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < .3) continue;
      R.box((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, y, l + w, w, h, Math.atan2(c[1] - a[1], c[0] - a[0]), L, L); }
  };
  /* driveway ribbon (pale paving with lit kerbs) */
  R.drive = function (pts, w, y) {
    var Ld = R.L.deck('#6d665c', .01), hw = w / 2;
    for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], c = pts[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < .3) continue;
      var r = rect((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, l + w * .5, w, Math.atan2(c[1] - a[1], c[0] - a[0])); R.cap(r, [], y, Ld); }
  };
  /* porte-cochere canopy: slab on columns, lit fascia, glowing soffit, pool of light underneath */
  R.canopy = function (ring, y0, y1, o) {
    R.nCanopy = (R.nCanopy || 0) + 1;
    o = o || {}; ring = orient(clean(ring) || ring, true); var col = o.color || hex;
    // fascia: metal panel washed by its own cove light, a fine bright line of LED along the soffit edge
    var fk = o.fascia == null ? .85 : o.fascia;
    R.walls(ring, y0 + .25, y1, R.L.trim(fk * .3, mixHex(col, '#fff2dc', .55), '#d6d0c6'), y0);
    R.walls(ring, y0, y0 + .45, look(KIND.LIGHT, mixHex(col, '#fff2dc', .6), fk * 2.2), y0);
    R.cap(ring, [], y0, look(KIND.LIGHT, '#ffd9a8', o.soffit == null ? 1.0 : o.soffit), true);
    var inn = offset(ring, .8); R.band(ring, inn, y1, y1, look(KIND.LIGHT, mixHex(col, '#fff0d8', .6), 1.5)); R.cap(inn, [], y1 - .05, R.L.glassRoof(o.top || C.warm, .42));
    var cs = offset(ring, 1.2), per = 0; for (var i = 0; i < cs.length; i++) per += Math.hypot(cs[(i + 1) % cs.length][0] - cs[i][0], cs[(i + 1) % cs.length][1] - cs[i][1]);
    var step = Math.max(7, per / 14), acc = 0;
    for (i = 0; i < cs.length; i++) { var a = cs[i], c = cs[(i + 1) % cs.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]);
      for (var s = (step - acc) % step; s < l; s += step) R.cyl(a[0] + (c[0] - a[0]) * s / l, a[1] + (c[1] - a[1]) * s / l, .4, o.ground || 0, y0, 6, R.L.trim(.3, col));
      acc = (acc + l) % step; }
    var bb = obb(ring); R.glow(bb.cx, bb.cy, (o.ground || 0) + .35, bb.w * .75 + 4, bb.d * .75 + 4, bb.rot, '#ffcf96', o.pool == null ? .3 : o.pool);
    R.glow(bb.cx, bb.cy, (o.ground || 0) + .3, bb.w + 16, bb.d + 16, bb.rot, '#ffc27a', .16);
    if (!(o.ground > 1)) R.spill.push({ x: bb.cx, y: bb.cy, r: Math.max(bb.w, bb.d) * .9 + 20, c: '#ffc98a', k: .95 });
  };
  /* fountain jets: n thin white columns in a ring */
  R.jets = function (x, y, r, y0, n, h) {
    var L = look(KIND.LIGHT, '#eef6ff', 1.25); n = n || 8; h = h || 4;
    for (var i = 0; i < n; i++) { var a = i / n * TAU; R.lathe(x + Math.cos(a) * r, y + Math.sin(a) * r, [[.22, y0], [.12, y0 + h * .7], [.02, y0 + h]], 5, L); }
    if (r > .5) R.lathe(x, y, [[.35, y0], [.2, y0 + h * 1.4], [.02, y0 + h * 1.7]], 6, L);
  };

  /* ---- signs ---- */
  function signQuad(cx, cy, y0, w, h, rot, uv, L, out) {
    var c = Math.cos(rot), s = Math.sin(rot), nx = s, ny = -c; // front faces the right of rot (outward)
    var px = cx + nx * (out || 0), py = cy + ny * (out || 0), hw = w / 2;
    var a = M.v(px - c * hw, y0, py - s * hw, nx, 0, -ny, uv.u0, uv.v0, L), b = M.v(px + c * hw, y0, py + s * hw, nx, 0, -ny, uv.u1, uv.v0, L),
      e = M.v(px + c * hw, y0 + h, py + s * hw, nx, 0, -ny, uv.u1, uv.v1, L), f = M.v(px - c * hw, y0 + h, py - s * hw, nx, 0, -ny, uv.u0, uv.v1, L);
    M.quad(a, b, e, f, nx, 0, -ny);
  }
  /* pylon marquee: plinth, two LED screens, a name panel on both faces, lit cap. rot = direction the pylon's broad face runs */
  R.pylon = function (x, y, rot, o) {
    R.nPylon = (R.nPylon || 0) + 1;
    o = o || {}; var h = o.h || 26, w = o.w || 10, d = o.d || 2.4, col = o.color || hex, name = K.noSignText[R.place.id] ? '' : (o.name || R.place.name || '');
    var Lp = R.L.trim(.12, col), uv = K.nameUV(name), Ls = R.L.sign(o.signColor || '#fff6e8', 1.7), Ll = R.L.led(0, '#fff', 1.15);
    R.box(x, y, 0, w * .55, d * 1.3, h * .18, rot, Lp, Lp);
    // cabinet: dark painted metal, the screens sit inside it with a bezel all round; a metal cap with a thin lit reveal
    R.box(x, y, h * .18, w, d, h * .82, rot, R.L.trim(.035, mixHex(col, '#c8c8cc', .6), '#2a2b30'), R.L.trim(.05, '#d8d4cc', '#3a3b40'));
    R.box(x, y, h - .05, w + .2, d + .2, .35, rot, R.L.light(mixHex(col, '#fff2e0', .55), .9), R.L.trim(.04, '#cfcac0', '#44454a'));
    var sh = h * .45, sy = h * .2, nh = Math.min(h * .2, w / uv.aspect * 1.0 + 1.2), ny = h - nh - .6;
    [1, -1].forEach(function (sg) {
      var rr = sg > 0 ? rot : rot + PI, c = Math.cos(rot), s = Math.sin(rot);
      // screen
      var px = x, py = y, nx = s * sg, nyy = -c * sg, off = d / 2 + .06;
      var L2 = Ll, hw = w / 2 - .5, X = px + nx * off, Y = py + nyy * off, cr = Math.cos(rr), sr = Math.sin(rr);
      var a = M.v(X - cr * hw, sy, Y - sr * hw, nx, 0, -nyy, 0, 0, L2), b = M.v(X + cr * hw, sy, Y + sr * hw, nx, 0, -nyy, hw * 2, 0, L2),
        e = M.v(X + cr * hw, sy + sh, Y + sr * hw, nx, 0, -nyy, hw * 2, sh, L2), f = M.v(X - cr * hw, sy + sh, Y - sr * hw, nx, 0, -nyy, 0, sh, L2);
      M.quad(a, b, e, f, nx, 0, -nyy);
      var tw = Math.min(w - 1, (nh - 1) * uv.aspect);
      signQuad(x, y, ny + .5, tw, (nh - 1), rr, uv, Ls, d / 2 + .06);
    });
    R.glow(x, y, .4, w * 1.25, w * .8, rot, mixHex(col, '#ffe8d0', .55), .07);
    R.spill.push({ x: x, y: y, r: w * 1.6, c: mixHex(col, '#ffe6cc', .6), k: .55 });
    return h;
  };
  /* name on a wall: finds the edge of ring facing dir [dx,dy] best (length-weighted), places the name under yTop */
  R.wallSign = function (ring, yTop, dir, o) {
    if (K.noSignText[R.place.id]) return false;
    o = o || {}; var uv = K.nameUV(o.name || R.place.name || ''), best = null, dl = Math.hypot(dir[0], dir[1]) || 1;
    for (var i = 0; i < ring.length; i++) { var a = ring[i], c = ring[(i + 1) % ring.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy);
      var f = (dy / l * dir[0] - dx / l * dir[1]) / dl; var sc = f * Math.min(l, 60); if (f > .5 && (!best || sc > best.sc)) best = { a: a, c: c, l: l, sc: sc, rot: Math.atan2(dy, dx) }; }
    if (!best) return null; var h = o.h || 5, w = Math.min(best.l * .8, h * uv.aspect); h = w / uv.aspect;
    signQuad((best.a[0] + best.c[0]) / 2, (best.a[1] + best.c[1]) / 2, yTop - h - (o.drop || .6), w, h, best.rot, uv, R.L.sign(o.color || '#fff4e2', o.k || 1.5), .35);
    return best;
  };
  /* free-standing rooftop name sign (both faces) */
  R.roofSign = function (x, y, y0, rot, w, h, o) {
    if (K.noSignText[R.place.id]) return false;
    o = o || {}; var uv = K.nameUV(o.name || R.place.name || ''); w = Math.min(w, h * uv.aspect); h = w / uv.aspect;
    if (o.panel !== false) R.box(x, y, y0, w + .6, .5, h + .8, rot, look(KIND.LIGHT, '#0b0b10', .02));
    var Ls = o.panel === false ? look(KIND.SIGN, o.color || '#fff4e0', o.k == null ? 1.6 : o.k, 2) : R.L.sign(o.color, o.k);   // no panel: the letters alone
    signQuad(x, y, y0 + .4, w, h, rot, uv, Ls, .27); signQuad(x, y, y0 + .4, w, h, rot + PI, uv, Ls, .27);
    for (var i = 0; i < 3; i++) R.box(x + Math.cos(rot) * (i - 1) * w * .4, y + Math.sin(rot) * (i - 1) * w * .4, y0 - .01, .3, 1.4, .4, rot, R.L.plant(0));
  };

  /* ---- additive glow decals ---- */
  R.glow = function (x, y, h, rx, ry, rot, hexc, k) {
    var G = R.G, c = new T.Color(hexc || hex).convertSRGBToLinear().multiplyScalar(k == null ? .2 : k), cs = Math.cos(rot || 0), sn = Math.sin(rot || 0);
    var base = G.cnt;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var u = q[0] * rx, v = q[1] * ry; G.p.push(x + u * cs - v * sn, h, -(y + u * sn + v * cs)); G.g.push(c.r, c.g, c.b, 0); G.q.push(q[0], q[1]); G.m.push(0); G.cnt++; });
    G.i.push(base, base + 2, base + 1, base, base + 3, base + 2);
  };

  /* ---- build everything not used yet ---- */
  R.autoAll = function (o) {
    o = o || {};
    R.fps.forEach(function (fp) {
      if (R.used[fp.i]) return; R.use(fp);
      var g = R.ground(fp), H = fp.t - g, A = fp.area;
      if (fp.roof !== 'dome' && fp.b > 2.5 && g < .5 && fp.t - fp.b <= 4.5) { R.canopy(fp.o, fp.b, fp.t, { ground: g }); return; }  // floating slab: canopy / walkway
      if (fp.roof === 'dome') {
        var r = Math.sqrt(A / PI), dh = Math.max(Math.min(r * .55, H * .6), Math.min(fp.t - fp.b, r));
        var wall = Math.max(g + 1, fp.t - dh);
        R.walls(fp.o, g, wall, R.facade(fp.kind === 'hotel' ? 'stone' : 'podium', { H: wall - g }), g);
        R.band(fp.o, offset(fp.o, .4), wall, wall, R.L.trim(.2));
        var bx = obb(fp.o); if (bx.w / Math.max(1, bx.d) > 1.8) R.barrel(bx.cx, bx.cy, bx.w * .96, bx.d * .92, bx.rot, wall, Math.min(dh, bx.d * .45), R.L.tile(C.verdigris, 1, .25));
        else R.dome(fp.c[0], fp.c[1], r * .92, wall, dh, R.L.tile(C.verdigris, 1, .25));
        return;
      }
      if (fp.roof === 'pyramid' || fp.roof === 'gabled') {
        var bb = obb(fp.o), rh = Math.min(bb.d * .35, Math.max(3, H * .3)), wt = fp.t - rh;
        R.mass(fp, { top: wt, ground: g, parapet: 0, roof: 'none' });
        R.hip(bb.cx, bb.cy, bb.w, bb.d, bb.rot, wt, rh, R.L.tile(o.tile || C.terracotta, 2, .2));
        R.cap(fp.o, fp.h, wt - .02, R.L.roof());
        return;
      }
      if (fp.kind === 'parking') { R.parking(fp); return; }
      R.mass(fp, { ground: g, plant: H < 3 ? 0 : 1, parapet: H < 3 ? 0 : undefined, cornice: fp.kind === 'hotel' && H > 30 });
    });
  };
  /* parking structure: open decks, a lit top deck with lamp poles, stair and lift towers */
  R.parking = function (fp, o) {
    o = o || {}; R.use(fp); var g = R.ground(fp), top = fp.t;
    R.walls(fp.o, g, top + 1.1, R.facade('parking', { H: top + 1.1 - g, color: o.color || hex }), g);
    fp.h.forEach(function (h) { R.walls(h, g, top + 1.1, R.facade('parking', { H: top + 1.1 - g }), g); });
    var inn = offset(fp.o, .35); R.band(fp.o, inn, top + 1.1, top + 1.1, R.L.trim(.003, '#c9c4b8', '#6c6a66')); R.walls(inn.slice().reverse(), top, top + 1.1, R.L.trim(.03, '#777'), top);
    R.cap(inn, fp.h.map(function (h) { return offset(h, .35); }), top, R.L.decktop(mainDir(fp.o)));
    var bb = obb(fp.o), c = Math.cos(bb.rot), s = Math.sin(bb.rot);
    [[-.5, -.5], [.5, .5]].forEach(function (q) { var u = q[0] * (bb.w - 8), v = q[1] * (bb.d - 8), px = bb.cx + u * c - v * s, py = bb.cy + u * s + v * c;
      if (inRing([px, py], inn)) R.box(px, py, top, 5, 6, 4.2, bb.rot, R.facade('plain', { H: 4.2 }), R.L.roof(.8)); });
    for (var u = -bb.w / 2 + 12; u < bb.w / 2 - 6; u += 26) for (var v = -bb.d / 2 + 12; v < bb.d / 2 - 6; v += 26) {
      var px = bb.cx + u * c - v * s, py = bb.cy + u * s + v * c; if (!inRing([px, py], inn)) continue;
      if ((Math.round(u / 26) + Math.round(v / 26)) % 2) continue; R.box(px, py, top, .25, .25, 6, bb.rot, R.L.plant(0)); R.box(px, py, top + 6, 1.2, .5, .25, bb.rot, R.L.light('#eef0ff', .95));
    }
  };

  /* ====================================================================================================== */
  /*  DevKit: pieces a development needs (all in the same merged mesh and the same looks)                    */
  /* ====================================================================================================== */
  var toRing = function (s) {
    if (!s) return null;
    if (Array.isArray(s)) { var c = clean(s); return c ? orient(c, true) : null; }
    if (s.r) return circle(s.x || 0, s.y || 0, s.r, s.n || 32);
    return rect(s.x || 0, s.y || 0, s.w || 20, s.d || s.w || 20, s.rot || 0);
  };
  R.ring = toRing;
  /* more looks */
  R.L.concrete = function (k, alb) { return look(KIND.TRIM, '#fff2e0', k == null ? .015 : k, 0, 0, alb || '#a7a39b'); };
  R.L.paint = function (alb, k, lt) { return look(KIND.TRIM, lt || '#ffe6c0', k == null ? .05 : k, 0, 0, alb || '#d9a414'); };
  R.L.lattice = function (paint, k, w) { return look(KIND.LATTICE, '#ffd9a8', k == null ? .2 : k, w || 2, 0, paint || '#e3b31c'); };
  R.L.scaffold = function (net, k) { return look(KIND.SCAFFOLD, '#ffe6c4', k == null ? .7 : k, 0, R.rand(), net || '#36414c'); };
  R.L.frame = function (fl, alb) { return look(KIND.FRAME, '#fff0d8', fl || 3.3, 0, R.rand(), alb || '#b4b0a8'); };
  R.L.seats = function (alb, k, aisle) { return look(KIND.SEATS, '#f2f4ff', k == null ? .45 : k, aisle || 16, 0, alb || '#2f5e3e'); };
  R.L.road = function (lanes, hw, lamp, lt) { return look(KIND.ROAD, lt || '#ffb46a', lanes || 0, hw || 5, lamp || 0); };
  R.L.shed = function (H, alb, clere, lt) { return look(KIND.SHED, lt || '#ffd9ae', H || 10, clere == null ? .6 : clere, R.rand(), alb || '#c6c9cd'); };
  R.L.leaf = function (alb, k, lt) { return look(KIND.LEAF, lt || '#ffc890', k == null ? .3 : k, 0, 0, alb || '#3b5733'); };
  R.L.hoard = function (H, alb, sp, lt) { return look(KIND.HOARD, lt || '#fff0d8', H || 2.4, sp || 10, 0, alb || '#26303c'); };
  R.L.turf = function (alb, k) { return look(KIND.TURF, '#f2f6ff', k == null ? .9 : k, 1, 0, alb || '#3f8a3a'); };
  R.L.shell = function (alb, k, panel, lt) { return look(KIND.SHELL, lt || '#e8eeff', k == null ? .35 : k, panel || 2.6, 0, alb || '#c4c8ce'); };
  /* a free-standing name panel (both faces with o.both): text from the shared atlas, facing the right of rot */
  R.sign = function (x, y, y0, w, h, rot, o) {
    o = o || {};
    if (o.style || o.mixed || o.vertical || o.turn) {   // the newer styles go through R.text (same placement: bottom at y0, facing the right of rot)
      if (o.vertical) return R.letters(o.name || R.place.name || '', x, y, y0, h, rot, o);
      var uv2 = K.nameUV(o.name || R.place.name || '', !!o.mixed), w2 = Math.min(w, h * uv2.aspect), h2 = w2 / uv2.aspect, c2 = Math.cos(rot), s2 = Math.sin(rot), ot = o.out || 0;
      if (o.turn) {   // the word turned on its side in the wall's plane: turn 90 reads bottom to top, -90 top to bottom; w is then its height
        var tr = o.turn * PI / 180, ct = Math.cos(tr), st2 = Math.sin(tr), ub = [c2, s2, 0], vb = [0, 0, 1];
        var u3 = [ub[0] * ct + vb[0] * st2, ub[1] * ct + vb[1] * st2, ub[2] * ct + vb[2] * st2], v3 = [-ub[0] * st2 + vb[0] * ct, -ub[1] * st2 + vb[1] * ct, -ub[2] * st2 + vb[2] * ct];
        var ext = Math.abs(st2) > .5 ? w2 : h2; return R.text([x + s2 * ot, y - c2 * ot, y0 + ext / 2], u3, v3, w2, h2, o);
      }
      return R.text([x + s2 * ot, y - c2 * ot, y0 + h2 / 2], [c2, s2, 0], [0, 0, 1], w2, h2, o);
    }
    var uv = K.nameUV(o.name || R.place.name || ''); w = Math.min(w, h * uv.aspect); h = w / uv.aspect; var L = R.L.sign(o.color || '#fff4e2', o.k || 1.6);
    signQuad(x, y, y0, w, h, rot, uv, L, o.out || 0); if (o.both) signQuad(x, y, y0, w, h, rot + PI, uv, L, o.out || 0); return { w: w, h: h };
  };
  R.L.red = function (k, blink) { return look(KIND.LIGHT, '#ff2a14', k == null ? 3.2 : k, blink || 0, R.rand()); };

  /* ---- footprints you draw yourself ---- */
  /* R.fp(shape, {h, b, kind, roof, holes}) adds a footprint (shape: ring [[x,y],...] | {x,y,w,d,rot} | {x,y,r,n}) so R.at,
     R.mass and R.autoAll work as in the Guide. kind: 'hotel' (stone), 'casino' (podium), 'parking', 'office' (glass) */
  R.fp = function (shape, o) {
    o = o || {}; var r = toRing(shape); if (!r) return null;
    var fp = { i: 100000 + R.fps.length, o: r, h: (o.holes || []).map(function (h) { return orient(clean(h), false); }), b: o.b || 0, t: o.h || 10,
      kind: o.kind || 'other', roof: o.roof || 'flat', c: centroid(r), area: Math.abs(area(r)), raw: {}, far: false };
    R.fps.push(fp); return fp;
  };
  /* R.tower(shape, top, o): a footprint and its mass in one call. o = R.mass options plus base (what it stands on; a lower
     footprint under it is found by itself) and kind. o.uc = {clad: m, frame: m}: under construction, the finished facade
     up to clad, the bare frame above it to frame (R.frame), nothing higher. Returns R.mass info (+ frame info). */
  R.tower = function (shape, top, o) {
    o = Object.assign({}, o || {}); var fp = R.fp(shape, { h: top, b: o.base || 0, kind: o.kind || (o.facade === 'glass' ? 'office' : 'hotel'), holes: o.holes }); fp.explicitKind = !!o.kind;
    if (o.uc) { var clad = o.uc.clad, fr = o.uc.frame || top;
      var info = R.mass(fp, Object.assign({}, o, { top: clad, roof: 'none', parapet: 0, crown: 0, cornice: false }));
      info.frame = R.frame(info.ring || fp.o, clad, fr, Object.assign({ storey: o.storey }, o.uc)); return info; }
    return R.mass(fp, o);
  };

  /* ---- generic geometry ---- */
  /* a straight member of rectangular section w x hgt between 3D points A=[x,y,h] and B (data space); faces get u along
     the member and v across the face (0..face width): the lattice look reads that. caps: close the ends */
  R.member = function (A, B, w, hgt, L, caps) {
    var ax = B[0] - A[0], ah = B[2] - A[2], az = -(B[1] - A[1]), len = Math.hypot(ax, ah, az); if (len < .01) return;
    ax /= len; ah /= len; az /= len;
    var up = Math.abs(ah) > .9 ? [1, 0, 0] : [0, 1, 0];
    var s1 = [ah * up[2] - az * up[1], az * up[0] - ax * up[2], ax * up[1] - ah * up[0]], l1 = Math.hypot(s1[0], s1[1], s1[2]); s1 = [s1[0] / l1, s1[1] / l1, s1[2] / l1];
    var s2 = [s1[1] * az - s1[2] * ah, s1[2] * ax - s1[0] * az, s1[0] * ah - s1[1] * ax];
    var a = w / 2, b = hgt / 2, cs = [[a, b], [-a, b], [-a, -b], [a, -b]];
    var off = cs.map(function (q) { return [s1[0] * q[0] + s2[0] * q[1], s1[1] * q[0] + s2[1] * q[1], s1[2] * q[0] + s2[2] * q[1]]; });
    var PA = [A[0], A[2], -A[1]], PB = [B[0], B[2], -B[1]];
    for (var k = 0; k < 4; k++) {
      var o0 = off[k], o1 = off[(k + 1) % 4], nx = o0[0] + o1[0], ny = o0[1] + o1[1], nz = o0[2] + o1[2], nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      var fw = (k % 2) ? hgt : w;
      var i0 = M.v(PA[0] + o0[0], PA[1] + o0[1], -(PA[2] + o0[2]), nx, ny, nz, 0, 0, L), i1 = M.v(PA[0] + o1[0], PA[1] + o1[1], -(PA[2] + o1[2]), nx, ny, nz, 0, fw, L);
      var i2 = M.v(PB[0] + o1[0], PB[1] + o1[1], -(PB[2] + o1[2]), nx, ny, nz, len, fw, L), i3 = M.v(PB[0] + o0[0], PB[1] + o0[1], -(PB[2] + o0[2]), nx, ny, nz, len, 0, L);
      M.quad(i0, i1, i2, i3, nx, ny, nz);
    }
    if (caps) [[PA, -1], [PB, 1]].forEach(function (e) { var P = e[0], sg = e[1], ids = off.map(function (q) { return M.v(P[0] + q[0], P[1] + q[1], -(P[2] + q[2]), ax * sg, ah * sg, az * sg, q[0], q[1], L); });
      M.quad(ids[0], ids[1], ids[2], ids[3], ax * sg, ah * sg, az * sg); });
  };
  /* parametric surface: f(s, t) -> [x, y, h] (data space), s, t in 0..1 on an nu x nv grid; uv in metres along s and t.
     o.flip turns it inside out, o.from = [x, y, h] makes it face away from that point, o.both draws both faces */
  R.surface = function (f, nu, nv, L, o) {
    o = o || {};
    if (o.roof) { var oo = Object.assign({}, o, { roof: false }); return R.asRoof(function () { return R.surface(f, nu, nv, L, oo); }); } var P = [], i, j;
    for (i = 0; i <= nu; i++) { P.push([]); for (j = 0; j <= nv; j++) { var q = f(i / nu, j / nv); P[i].push([q[0], q[2], -q[1]]); } }
    var U = [], V = [];
    for (i = 0; i <= nu; i++) { U.push([]); V.push([]); for (j = 0; j <= nv; j++) {
      U[i].push(i ? U[i - 1][j] + d3(P[i][j], P[i - 1][j]) : 0); V[i].push(j ? V[i][j - 1] + d3(P[i][j], P[i][j - 1]) : 0); } }
    if (o.from) { // face away from a point inside (data space [x, y, h]): test the grid's middle
      var mi = Math.floor(nu / 2), mj = Math.floor(nv / 2), pa = P[Math.min(nu, mi + 1)][mj], pb = P[Math.max(0, mi - 1)][mj], pc = P[mi][Math.min(nv, mj + 1)], pd = P[mi][Math.max(0, mj - 1)];
      var u1 = [pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]], v1 = [pc[0] - pd[0], pc[1] - pd[1], pc[2] - pd[2]], nn = [u1[1] * v1[2] - u1[2] * v1[1], u1[2] * v1[0] - u1[0] * v1[2], u1[0] * v1[1] - u1[1] * v1[0]];
      var pm = P[mi][mj], fc = [o.from[0], o.from[2], -o.from[1]]; o.flip = (nn[0] * (pm[0] - fc[0]) + nn[1] * (pm[1] - fc[1]) + nn[2] * (pm[2] - fc[2])) < 0;
    }
    // vertex normals; where a row or column collapses to a point (an apex, a pole) the cross product is zero: those take the
    // mean of their non-zero neighbours, or the surface's mean normal (never a zero normal, which draws black)
    var NR = [], mean = [0, 0, 0];
    for (i = 0; i <= nu; i++) { NR.push([]); for (j = 0; j <= nv; j++) {
      var a = P[Math.min(nu, i + 1)][j], b = P[Math.max(0, i - 1)][j], c = P[i][Math.min(nv, j + 1)], d = P[i][Math.max(0, j - 1)];
      var du = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dv = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
      var n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]], nl = Math.hypot(n[0], n[1], n[2]);
      if (nl > 1e-9) { n = [n[0] / nl, n[1] / nl, n[2] / nl]; mean[0] += n[0]; mean[1] += n[1]; mean[2] += n[2]; } else n = null;
      NR[i].push(n); } }
    var ml = Math.hypot(mean[0], mean[1], mean[2]) || 1; mean = [mean[0] / ml, mean[1] / ml, mean[2] / ml];
    for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) if (!NR[i][j]) { var acc = [0, 0, 0], cnt = 0;
      [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(function (dd) { var q = NR[i + dd[0]] && NR[i + dd[0]][j + dd[1]]; if (q) { acc[0] += q[0]; acc[1] += q[1]; acc[2] += q[2]; cnt++; } });
      var al = Math.hypot(acc[0], acc[1], acc[2]); NR[i][j] = cnt && al > 1e-9 ? [acc[0] / al, acc[1] / al, acc[2] / al] : mean; }
    [1].concat(o.both ? [-1] : []).forEach(function (sg) {
      var ids = [];
      for (i = 0; i <= nu; i++) { ids.push([]); for (j = 0; j <= nv; j++) {
        var fl = (o.flip ? -1 : 1) * sg, n = NR[i][j];
        ids[i].push(M.v(P[i][j][0], P[i][j][1], -P[i][j][2], n[0] * fl, n[1] * fl, n[2] * fl, U[i][j], V[i][j], L)); } }
      for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) {
        var p0 = P[i][j], p1 = P[i + 1][j], p2 = P[i][j + 1], e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], e2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
        var fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], fl2 = (o.flip ? -1 : 1) * sg;
        if (Math.hypot(fn[0], fn[1], fn[2]) < 1e-9) { var p3 = P[i + 1][j + 1]; e1 = [p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]]; fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; }
        M.quad(ids[i][j], ids[i + 1][j], ids[i + 1][j + 1], ids[i][j + 1], fn[0] * fl2, fn[1] * fl2, fn[2] * fl2);
      }
    });
  };
  function d3(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  /* a prism whose top follows top(x, y) (a number or a function: sloped or curved roofs). Walls are cut every o.step m
     (6) so the top edge follows the function; the facade look's v counts from vBase (default y0). Returns the roof ring.
     o = {vBase, step, roof: look for the top (default dark roof), parapet: m (a band of the same wall above the top)} */
  R.prism = function (shape, y0, top, L, o) {
    o = o || {}; var ring = toRing(shape), tf = typeof top === 'function' ? top : function () { return top; }, vb = o.vBase == null ? y0 : o.vBase, sp = o.step || 6, par = o.parapet || 0, u = 0;
    for (var i = 0; i < ring.length; i++) { var a = ring[i], c = ring[(i + 1) % ring.length], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); if (l < .05) continue;
      var nx = dy / l, ny = -dx / l, k = Math.max(1, Math.ceil(l / sp));
      for (var j = 0; j < k; j++) { var t0 = j / k, t1 = (j + 1) / k, x0 = a[0] + dx * t0, y0p = a[1] + dy * t0, x1 = a[0] + dx * t1, y1p = a[1] + dy * t1, h0 = tf(x0, y0p) + par, h1 = tf(x1, y1p) + par;
        var q0 = M.v(x0, y0, y0p, nx, 0, -ny, u + l * t0, y0 - vb, L), q1 = M.v(x1, y0, y1p, nx, 0, -ny, u + l * t1, y0 - vb, L), q2 = M.v(x1, h1, y1p, nx, 0, -ny, u + l * t1, h1 - vb, L), q3 = M.v(x0, h0, y0p, nx, 0, -ny, u + l * t0, h0 - vb, L);
        M.quad(q0, q1, q2, q3, nx, 0, -ny); }
      u += l; }
    var inn = par > 0 ? offset(ring, .45) : ring, Lr = o.roof || R.L.roof(R.rand(), obb(ring).rot);
    if (par > 0) { var Lin = R.facade('plain', { H: par, color: '#000', albedo: '#5e5c58' });
      for (i = 0; i < inn.length; i++) { var p = inn[(i + 1) % inn.length], q = inn[i], ex = q[0] - p[0], ey = q[1] - p[1], el = Math.hypot(ex, ey) || 1, mx = ey / el, my = -ex / el, hp = tf(p[0], p[1]), hq = tf(q[0], q[1]);
        M.quad(M.v(p[0], hp, p[1], mx, 0, -my, 0, 0, Lin), M.v(q[0], hq, q[1], mx, 0, -my, el, 0, Lin), M.v(q[0], hq + par, q[1], mx, 0, -my, el, par, Lin), M.v(p[0], hp + par, p[1], mx, 0, -my, 0, par, Lin), mx, 0, -my); }
      for (i = 0; i < ring.length; i++) { var r0 = ring[i], r1 = ring[(i + 1) % ring.length], i0 = inn[i], i1 = inn[(i + 1) % ring.length];
        R.facePoly([[r0, tf(r0[0], r0[1]) + par], [r1, tf(r1[0], r1[1]) + par], [i1, tf(i1[0], i1[1]) + par], [i0, tf(i0[0], i0[1]) + par]], R.L.trim(.004, '#fff', '#6c6a66')); } }
    triangulate(inn, []).forEach(function (t) { var ids = t.map(function (p) { var hh = tf(p[0], p[1]); return [p, hh]; }); R.facePoly(ids, Lr); });
    return inn;
  };
  /* a flat ribbon along a polyline: u = metres along, v = metres across (-w/2..w/2); h may be a number or function(t 0..1) */
  R.ribbon = function (pts, w, h, L, o) {
    o = o || {}; var n = pts.length, hw = w / 2, len = [0], i; if (n < 2) return 0;
    for (i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var tot = len[n - 1], hf = typeof h === 'function' ? h : function () { return h; }, prev = null;
    for (i = 0; i < n; i++) {
      var a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, k = 1;
      if (i > 0 && i < n - 1) { var e0 = norm2(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); k = 1 / Math.max(.5, -e0[1] * nx + e0[0] * ny); }
      var y = hf(len[i] / tot), p = pts[i];
      var L0 = M.v(p[0] + nx * hw * k, y, p[1] + ny * hw * k, 0, 1, 0, len[i], -hw, L), R0 = M.v(p[0] - nx * hw * k, y, p[1] - ny * hw * k, 0, 1, 0, len[i], hw, L);
      if (prev) M.quad(prev[1], R0, L0, prev[0], 0, 1, 0);
      prev = [L0, R0];
    }
    return tot;
  };
  /* offset a polyline sideways by d (+ = left of travel) */
  function sidePts(pts, d) { return pts.map(function (p, i) { var a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], n = norm2(-(c[1] - a[1]), c[0] - a[0]); return [p[0] + n[0] * d, p[1] + n[1] * d]; }); }
  R.sidePts = sidePts;
  /* points every sp metres along a polyline: [{x, y, rot, t}] */
  R.along = function (pts, sp, o) {
    o = o || {}; var out = [], acc = o.start == null ? sp / 2 : o.start, tot = 0, i, segs = [];
    for (i = 0; i < pts.length - 1; i++) { var l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(l); tot += l; }
    var d = 0; for (i = 0; i < segs.length; i++) { var a = pts[i], c = pts[i + 1], l2 = segs[i];
      while (acc <= d + l2 + 1e-6) { var f = l2 ? (acc - d) / l2 : 0; out.push({ x: a[0] + (c[0] - a[0]) * f, y: a[1] + (c[1] - a[1]) * f, rot: Math.atan2(c[1] - a[1], c[0] - a[0]), t: acc / tot }); acc += sp; }
      d += l2; }
    return out;
  };

  /* ---- construction ---- */
  /* tower crane: o = {y0: base height (a roof), h: mast height above y0, jib: m, counter: m, rot: jib direction (radians, CCW
     from east), mast: m, color, led: lit jib (true), trolley: 0..1, drop: hook drop m, head: tower head m (0 = flat top)} */
  R.crane = function (x, y, o) {
    R._nCrane = (R._nCrane || 0) + 1; o = o || {}; var y0 = o.y0 || 0, H = o.h || 60, mw = o.mast || 2, jl = o.jib || 50, cj = o.counter || Math.max(12, jl * .3), rot = o.rot == null ? R.rand() * TAU : o.rot;
    var paint = o.color || '#e3b31c', Lm = R.L.lattice(paint, .5, mw), Lj = R.L.lattice(paint, .5, 1.7), Lg = R.L.concrete(.02, '#7b7770'), Ld = R.L.paint('#3a3c42', .03);
    var c = Math.cos(rot), s = Math.sin(rot);
    if (y0 < .5) R.box(x, y, 0, mw * 2.8, mw * 2.8, 1.2, rot, Lg, Lg);
    R.member([x, y, y0], [x, y, y0 + H], mw, mw, Lm);
    var yt = y0 + H; R.box(x, y, yt, mw * 1.5, mw * 1.5, 1.6, rot, Ld, Ld);
    var cx = x - s * (mw * .75 + 1), cy = y + c * (mw * .75 + 1);
    R.box(cx, cy, yt + .1, 2.2, 1.8, 2.2, rot, R.L.paint('#d8d6d0', .04), Ld);
    R.box(cx + c * 1.12, cy + s * 1.12, yt + 1.0, .06, 1.4, .9, rot, R.L.light('#ffe2b8', .9));
    var yj = yt + 1.6;
    R.member([x - c * mw * .5, y - s * mw * .5, yj + .9], [x + c * jl, y + s * jl, yj + .9], 1.6, 1.8, Lj);
    R.member([x + c * mw * .5, y + s * mw * .5, yj + .5], [x - c * cj, y - s * cj, yj + .5], 1.8, 1.0, Lj);
    for (var i = 0; i < 3; i++) R.box(x - c * (cj - 1.4 - i * 1.15), y - s * (cj - 1.4 - i * 1.15), yj - 2.0, 1.0, 2.4, 3.0, rot, Lg, Lg);
    R.box(x - c * cj * .5, y - s * cj * .5, yj + 1.0, 3.2, 2.2, 1.9, rot, R.L.paint('#d8d6d0', .03), Ld);
    var hh = o.head == null ? Math.max(6, jl * .14) : o.head, tie = R.L.paint('#6a6a6a', .04), red = R.L.red(3.2), redB = R.L.red(3.2, 1.6);
    if (hh > 0) { R.member([x, y, yj + 1.8], [x, y, yj + 1.8 + hh], mw * .8, mw * .8, Lm); var ty = yj + 1.8 + hh;
      R.member([x, y, ty], [x + c * jl * .62, y + s * jl * .62, yj + 1.8], .14, .14, tie); R.member([x, y, ty], [x - c * cj * .95, y - s * cj * .95, yj + 1.0], .14, .14, tie);
      R.box(x, y, ty, .5, .5, .45, rot, red, red); }
    else R.box(x, y, yj + 1.8, .5, .5, .45, rot, red, red);
    R.box(x + c * (jl + .3), y + s * (jl + .3), yj + 1.8, .45, .45, .4, rot, redB, redB);
    R.box(x - c * (cj + .3), y - s * (cj + .3), yj + 1.0, .45, .45, .4, rot, redB, redB);
    if (o.led !== false) { var Ll = R.L.light(o.ledColor || '#fff2dc', o.ledK || 1.6);
      R.member([x + c * mw * .6, y + s * mw * .6, yj - .03], [x + c * jl, y + s * jl, yj - .03], .14, .1, Ll);
      R.member([x - c * mw * .6, y - s * mw * .6, yj - .03], [x - c * cj, y - s * cj, yj - .03], .14, .1, Ll); }
    var tf = o.trolley == null ? .35 + .5 * R.rand() : o.trolley, tx = x + c * jl * tf, tyy = y + s * jl * tf, drop = o.drop == null ? H * .45 : o.drop;
    R.box(tx, tyy, yj - .5, 1.6, 1.9, .5, rot, Ld, Ld);
    R.member([tx, tyy, yj - .5], [tx, tyy, yj - .5 - drop], .07, .07, R.L.paint('#888888', .02));
    R.box(tx, tyy, yj - 1.5 - drop, .8, .8, 1.0, rot, R.L.paint('#e0b020', .1), R.L.paint('#e0b020', .1));
    return { top: yj + 1.8 + hh, jib: yj };
  };
  /* construction hoist up a building face: (x, y) on the wall, rot = direction the wall runs (its outside on the right) */
  R.hoist = function (x, y, y0, y1, rot, o) {
    o = o || {}; if (!o._auto) R._nHoist = (R._nHoist || 0) + 1; var c = Math.cos(rot), s = Math.sin(rot), nx = s, ny = -c, mx = x + nx * 1.4, my = y + ny * 1.4;
    var Lm = R.L.lattice('#c8c8c0', .18, .9), Lc = R.L.paint('#c9ccd0', .04), Lw = R.L.light('#fff0d6', .8);
    R.member([mx, my, y0], [mx, my, y1 + 2], .9, .9, Lm);
    for (var t = y0 + 9; t < y1; t += 9) R.member([mx, my, t], [x + nx * .1, y + ny * .1, t], .12, .12, Lc);
    [o.car1 == null ? y0 + 1.5 : o.car1, o.car2 == null ? y0 + (y1 - y0) * (.35 + .4 * R.rand()) : o.car2].forEach(function (cy) {
      [-1, 1].forEach(function (sd) { var px = mx + c * sd * 1.6 + nx * .9, py = my + s * sd * 1.6 + ny * .9;
        R.box(px, py, cy, 2.6, 1.6, 2.5, rot, Lc, Lc); R.box(px + nx * .82, py + ny * .82, cy + 1.2, 1.6, .05, .8, rot, Lw); });
    });
    R.box(mx, my, y1 + 2, .4, .4, .35, rot, R.L.red(3), R.L.red(3));
  };
  /* scaffold wrap around a ring (or open polyline with o.open), stood off the wall by o.off (1.2 m) */
  R.scaffold = function (shape, y0, y1, o) {
    o = o || {}; var ring = o.open ? shape : toRing(shape), out = o.open ? sidePts(ring, -(o.off || 1.2)) : offset(ring, -(o.off || 1.2)), L = R.L.scaffold(o.color, o.k);
    R.walls(out, y0, y1, L, y0, 0, !!o.open);
    R.band(out, o.open ? sidePts(ring, -.2) : offset(ring, .1), y1, y1, R.L.concrete(.03, '#6c6a66'));
    return out;
  };
  /* bare structural frame of floors under construction between y0 and y1: slab edges (FRAME look, open between), slabs,
     columns, a concrete core rising a floor ahead, formwork on top, rebar, a few work lights.
     o = {storey: 3.3, cols: column spacing 8.5, core: shape (default the centre third), lights: 6, net: true, albedo} */
  R.frame = function (shape, y0, y1, o) {
    o = o || {}; var ring = toRing(shape), fl = o.storey || 3.3, cs = o.cols || 8.5, Lf = R.L.frame(fl, o.albedo), Lcc = R.L.concrete(.02, o.albedo || '#aeaaa2');
    if (!ring || y1 - y0 < .5) return null;
    var nf = Math.max(1, Math.round((y1 - y0) / fl)), top = y0 + nf * fl, i, j;
    R.walls(ring, y0, top, Lf, y0);
    R.walls(offset(ring, .3).slice().reverse(), y0, top, Lf, y0);   // the slab edges seen across the open floor from inside
    var soff = R.L.concrete(.012, '#8e8a84'), deck = R.L.concrete(.025, '#b3aea4');
    for (i = 1; i <= nf; i++) { var yy = y0 + i * fl; R.cap(offset(ring, .02), [], yy, i === nf ? R.L.paint('#a08660', .02) : deck); R.cap(offset(ring, .02), [], yy - .36, soff, true); }
    var bb = obb(ring), core = o.core ? toRing(o.core) : rect(bb.cx, bb.cy, bb.w * .32, bb.d * .4, bb.rot);
    R.walls(core, y0, top + fl, R.facade('plain', { H: top + fl - y0, color: '#000', albedo: '#9e9a92' }), y0);
    var cbx = obb(core); R.box(cbx.cx, cbx.cy, top + fl - .2, cbx.w + 1.2, cbx.d + 1.2, 3.2, cbx.rot, R.L.hoard(3.2, '#b49a6c', 6, '#fff4e0'), R.L.paint('#9a8a6c', .01));   // the core's jump form, timber and steel
    var inn = offset(ring, .55), n = inn.length;
    for (i = 0; i < n; i++) { var a = inn[i], c = inn[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]), k = Math.max(1, Math.round(l / cs));
      for (j = 0; j < k; j++) { var px = a[0] + (c[0] - a[0]) * j / k, py = a[1] + (c[1] - a[1]) * j / k;
        R.member([px, py, y0], [px, py, top], .62, .62, Lcc);
        if (o.rebar !== false) R.member([px, py, top], [px, py, top + 1.3], .3, .3, R.L.paint('#3a2c22', .01)); } }
    var nl = o.lights == null ? 6 : o.lights, Lw = R.L.light('#fff4e2', 3);
    for (i = 0; i < nl; i++) { var e = Math.floor(R.rand() * n), t = R.rand(), f = 1 + Math.floor(R.rand() * nf), q = inn[e], w2 = inn[(e + 1) % n];
      R.box(q[0] + (w2[0] - q[0]) * t, q[1] + (w2[1] - q[1]) * t, y0 + f * fl, .5, .5, .4, 0, Lw, Lw); }
    // edge protection on the top floor: a pale mesh barrier (reads from the air, and you see through it), a top rail
    if (o.net !== false) { var er = offset(ring, -.2), Lmb = R.L.mesh(o.netColor || '#cfc8ae', .62, .12);
      R.walls(er, top, top + 1.15, Lmb, top); R.walls(er.slice().reverse(), top, top + 1.15, Lmb, top);
      R.band(er, offset(er, .08), top + 1.15, top + 1.15, R.L.paint('#d8b040', .04)); }
    // a hoist up the longest face, and stacked materials on the top slab
    if (o.hoist !== false) { var bi = 0, bl = 0; for (i = 0; i < ring.length; i++) { var p0 = ring[i], p1 = ring[(i + 1) % ring.length], ll = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (ll > bl) { bl = ll; bi = i; } }
      var h0 = ring[bi], h1 = ring[(bi + 1) % ring.length], ht = .3 + .15 * R.rand(); (R._autoHoist = R._autoHoist || []).push([h0[0] + (h1[0] - h0[0]) * ht, h0[1] + (h1[1] - h0[1]) * ht, 0, top, Math.atan2(h1[1] - h0[1], h1[0] - h0[0])]); }   // drawn at finish() unless the model draws a hoist of its own
    for (i = 0; i < 3; i++) { var sx = bb.cx + (R.rand() - .5) * bb.w * .6, sy = bb.cy + (R.rand() - .5) * bb.d * .6; if (!inRing([sx, sy], ring) || inRing([sx, sy], core)) continue;
      R.box(sx, sy, top, 2.4 + R.rand() * 2, 1.2 + R.rand(), .5 + R.rand() * .5, bb.rot, R.L.mat(i % 2 ? 'timber' : 'steel'), R.L.mat(i % 2 ? 'timber' : 'steel')); }
    return { top: top, ring: ring, core: core, coreTop: top + fl + 3 };
  };
  /* site hoarding along a ring (closed) or polyline (o.open): printed panels, lamps on the top rail every o.spacing m */
  R.hoarding = function (shape, o) {
    o = o || {}; var pts = o.open ? shape : toRing(shape), h = o.h || 2.4, sp = o.spacing || 10, lt = o.light || '#fff0d8';
    R.walls(pts, 0, h, R.L.hoard(h, o.color, sp, lt), 0, 0, !!o.open);
    R.walls(pts.slice().reverse(), 0, h, R.L.concrete(.01, '#5a5650'), 0, 0, !!o.open);
    var path = o.open ? pts : pts.concat([pts[0]]), Ll = R.L.light(lt, 2.2);
    R.along(path, sp).forEach(function (p) { var nx = Math.sin(p.rot), ny = -Math.cos(p.rot);
      R.box(p.x + nx * .25, p.y + ny * .25, h + .05, .5, .3, .22, p.rot, Ll, Ll);
      if (o.glow !== false) R.glow(p.x + nx * 2.5, p.y + ny * 2.5, .25, 4.5, 3, p.rot, lt, .1); });
  };
  /* mast floodlight aimed at aim (radians; default toward the model's origin) with its light pool on the ground */
  R.floodlight = function (x, y, o) {
    o = o || {}; var h = o.h || 14, aim = o.aim == null ? Math.atan2(-y, -x) : o.aim, c = Math.cos(aim), s = Math.sin(aim), lt = o.color || '#eef0ff', k = o.k == null ? .16 : o.k;
    R.member([x, y, 0], [x, y, h], .3, .3, R.L.paint('#45464a', .02));
    R.box(x + c * .35, y + s * .35, h - .7, .6, 2.4, .9, aim, R.L.paint('#2a2b2e', .02), R.L.paint('#2a2b2e', .02));
    R.box(x + c * .68, y + s * .68, h - .6, .06, 2.1, .7, aim, R.L.light(lt, 4));
    R.glow(x + c * h * 1.1, y + s * h * 1.1, .3, h * 1.5, h * .95, aim, lt, k);
  };
  /* site machinery, kept simple: 'excavator' | 'loader' | 'truck' | 'mixer' | 'roller'; rot = heading */
  R.machine = function (type, x, y, rot, o) {
    o = o || {}; var c = Math.cos(rot || 0), s = Math.sin(rot || 0), Y = R.L.paint(o.color || '#d9a414', .06), Dk = R.L.paint('#2a2a2c', .02), W = R.L.paint('#d6d6d2', .04);
    var P = function (u, v) { return [x + u * c - v * s, y + u * s + v * c]; }, B = function (u, v, h0, w, d, hh, L) { var p = P(u, v); R.box(p[0], p[1], h0, w, d, hh, rot || 0, L, L); };
    var win = R.L.light('#ffe2b8', .35), bea = look(KIND.LIGHT, '#ffa020', 2.4, 1.1, R.rand());
    if (type === 'excavator') { B(0, 1.25, 0, 4.6, .75, .9, Dk); B(0, -1.25, 0, 4.6, .75, .9, Dk); B(-.3, 0, .9, 3.2, 2.6, 1.3, Y); B(.6, .75, 2.2, 1.1, 1.0, 1.6, Y); B(1.17, .75, 2.9, .05, .8, .7, win);
      var b0 = P(1.2, -.3), b1 = P(4.0, -.3), b2 = P(5.4, -.3); R.member([b0[0], b0[1], 2.0], [b1[0], b1[1], 4.6], .55, .6, Y); R.member([b1[0], b1[1], 4.6], [b2[0], b2[1], 1.3], .4, .45, Y); B(5.5, -.3, .2, 1.1, 1.0, 1.0, Dk); B(-.8, .6, 3.8, .2, .2, .15, bea); }
    else if (type === 'loader') { B(0, 0, .5, 4.4, 2.3, 1.5, Y); B(-.6, 0, 2.0, 1.6, 1.6, 1.4, Y); B(.22, 0, 2.6, .05, 1.3, .7, win); B(3.0, 0, .2, .9, 2.7, 1.1, Dk);
      [[-1.4, 1.2], [1.4, 1.2], [-1.4, -1.2], [1.4, -1.2]].forEach(function (q) { B(q[0], q[1], 0, 1.4, .5, 1.4, Dk); }); B(-.6, .5, 3.45, .2, .2, .15, bea); }
    else if (type === 'truck' || type === 'mixer') { B(3.0, 0, .6, 2.2, 2.5, 2.4, W); B(4.12, 0, 1.8, .05, 2.0, .9, win); B(-1.2, 0, .9, 6, 2.5, .3, Dk);
      if (type === 'mixer') { R.member(P(-3.6, 0).concat([2.2]), P(1.4, 0).concat([3.2]), 2.0, 2.0, R.L.paint('#e8e6e0', .05), true); }
      else B(-1.2, 0, 1.2, 5.6, 2.5, 1.6, Y);
      [[2.8, 1.1], [2.8, -1.1], [-2.4, 1.1], [-2.4, -1.1], [-.8, 1.1], [-.8, -1.1]].forEach(function (q) { B(q[0], q[1], 0, 1.0, .4, 1.0, Dk); }); B(3.0, .8, 3.05, .2, .2, .15, bea); }
    else { B(0, 0, .3, 3.2, 1.9, 1.4, Y); R.member(P(1.9, -1.0).concat([.75]), P(1.9, 1.0).concat([.75]), 1.5, 1.5, Dk, true); B(-.6, 0, 1.7, 1.2, 1.4, 1.3, Y); B(-.6, .5, 3.05, .2, .2, .15, bea); }
  };
  /* surface car park: asphalt with stalls and parked cars (the kit's deck-top look), a kerb, LED pole lamps and their pools */
  R.parkingLot = function (shape, o) {
    o = o || {}; var ring = toRing(shape), y = o.y == null ? .1 : o.y, lt = o.light || '#eef0ff', sp = o.lamp || 32;
    R.cap(ring, [], y, R.L.decktop(mainDir(ring)));
    R.walls(offset(ring, -.25), 0, y + .16, R.L.concrete(.03, '#bdb8ae'), 0);
    R.band(offset(ring, -.25), ring, y + .16, y + .16, R.L.concrete(.03, '#bdb8ae'));
    var bb = obb(ring), c = Math.cos(bb.rot), s = Math.sin(bb.rot), inn = offset(ring, 5), Lp = R.L.paint('#5a5b5e', .02), Ll = R.L.light(lt, 1.7), cnt = 0;
    for (var u = -bb.w / 2 + sp / 2; u < bb.w / 2; u += sp) for (var v = -bb.d / 2 + sp / 2; v < bb.d / 2; v += sp) {
      var px = bb.cx + u * c - v * s, py = bb.cy + u * s + v * c; if (!inRing([px, py], inn) || cnt > 80) continue; cnt++;
      R.member([px, py, y], [px, py, y + 9], .22, .22, Lp); R.box(px, py, y + 9, 1.6, .5, .22, bb.rot, Lp, Lp); R.box(px, py, y + 8.96, 1.3, .35, .05, bb.rot, Ll, Ll);
      R.glow(px, py, y + .12, 15, 15, 0, lt, o.k == null ? .13 : o.k); }
    if (o.trees) R.treeRow(ring.concat([ring[0]]), o.trees === true ? 16 : o.trees, o.treeKind || 'tree', { inset: 2.5 });
    return ring;
  };
  /* low industrial shed: insulated metal panel walls with wall packs, a pale roof with skylight rows and plant, loading
     docks on chosen edges (indices into the ring, edge i runs ring[i] -> ring[i+1]) with doors, dock lamps, trailers and a
     truck court. o = {color, docks: [i...], trailers: share 0..1, apron: m, skylights, plant, roofShade, clere, light} */
  R.shed = function (shape, H, o) {
    o = o || {}; var ring = toRing(shape), lt = o.light || '#ffd9ae', Lw = R.L.shed(H, o.color, o.clere, lt);
    R.walls(ring, 0, H + .8, Lw, 0);
    var inn = offset(ring, .35); R.band(ring, inn, H + .8, H + .8, R.L.concrete(.01, '#9a9690')); R.walls(inn.slice().reverse(), H, H + .8, R.L.concrete(.005, '#6a6660'), H);
    var rot = obb(inn).rot; R.cap(inn, [], H, R.L.roof(o.roofShade == null ? .25 : o.roofShade, rot, false, o.roofBoost == null ? 3 : o.roofBoost));
    R.plant(inn, [], H, { density: o.plant == null ? .22 : o.plant, skylights: o.skylights == null ? Math.min(60, Math.round(Math.abs(area(inn)) / 1800)) : o.skylights, blocks: 0, max: 24 });
    (o.docks || []).forEach(function (ei) {
      var a = ring[ei % ring.length], b = ring[(ei + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ex = dx / l, ey = dy / l, nx = ey, ny = -ex, er = Math.atan2(dy, dx);
      var ap = o.apron == null ? 38 : o.apron;
      if (ap > 0) { var q = [[a[0] + nx * .3, a[1] + ny * .3], [b[0] + nx * .3, b[1] + ny * .3], [b[0] + nx * ap, b[1] + ny * ap], [a[0] + nx * ap, a[1] + ny * ap]];
        R.cap(orient(q, true), [], .06, R.L.road(0, ap / 2, 0, '#ffc890')); }
      var Ld = R.L.paint('#2c2e33', .01), Lo = R.L.light('#ffcf96', .45), Llamp = R.L.light('#ffe6c4', 2.2);
      for (var t = 8; t < l - 8; t += 4.2) { var px = a[0] + ex * t + nx * .06, py = a[1] + ey * t + ny * .06, open = R.rand() < .18;
        R.box(px, py, 1.2, 2.9, .06, 3.0, er, open ? Lo : Ld, open ? Lo : Ld);
        R.box(px + nx * .2, py + ny * .2, 4.6, .4, .3, .2, er, Llamp, Llamp);
        R.glow(px + nx * 3, py + ny * 3, .15, 2.5, 3.5, er, '#ffd6a0', .07);
        if (R.rand() < (o.trailers == null ? .45 : o.trailers)) { var tx = px + nx * 8.6, ty = py + ny * 8.6;
          R.box(tx, ty, 1.15, 2.6, 15.6, 2.95, er, R.L.paint(R.rand() < .7 ? '#d8d8d4' : '#9a3a2c', .025), R.L.paint('#cfcfca', .02)); } }
    });
    return { ring: ring, top: H + .8 };
  };
  /* a shed's bare steel frame (under construction): columns on a bay grid, lattice roof trusses across the short span,
     purlins, part of the roof deck laid (o.deck 0..1 from one end). shape: rectangle {x, y, w, d, rot} or ring (its box).
     o = {bay: 15, colBay: 25, deck: .3, color: primer grey} */
  R.shedFrame = function (shape, H, o) {
    o = o || {}; var ring = toRing(shape), b = obb(ring), c = Math.cos(b.rot), s = Math.sin(b.rot), bay = o.bay || 15, cb = o.colBay || 25, deck = o.deck == null ? .3 : o.deck;
    var P = function (u, v, h) { return [b.cx + u * c - v * s, b.cy + u * s + v * c, h]; }, Lc = R.L.paint(o.color || '#8c9096', .05), Lt = R.L.lattice(o.color || '#9aa0a6', .25, 1.6);
    var nu = Math.max(1, Math.round(b.w / bay)), nv = Math.max(1, Math.round(b.d / cb)), i, j;
    for (i = 0; i <= nu; i++) { var u = -b.w / 2 + b.w * i / nu;
      R.member(P(u, -b.d / 2, H), P(u, b.d / 2, H), .9, 1.8, Lt);
      for (j = 0; j <= nv; j++) { var v = -b.d / 2 + b.d * j / nv; R.member(P(u, v, 0), P(u, v, H - .9), .5, .5, Lc); } }
    for (j = 0; j <= 6; j++) { var vv = -b.d / 2 + b.d * j / 6; R.member(P(-b.w / 2, vv, H + .95), P(b.w / 2, vv, H + .95), .25, .3, Lc); }
    if (deck > 0) { var du = b.w * deck; R.cap(rect(b.cx + (-b.w / 2 + du / 2) * c, b.cy + (-b.w / 2 + du / 2) * s, du, b.d, b.rot), [], H + 1.12, R.L.roof(.3, b.rot, false, 2));
      R.cap(rect(b.cx + (-b.w / 2 + du / 2) * c, b.cy + (-b.w / 2 + du / 2) * s, du, b.d, b.rot), [], H + 1.1, R.L.concrete(.01, '#55585c'), true); }
    R.cap(ring, [], .12, R.L.concrete(.02, '#77736b'));                                        // the slab
    return { box: b, P: P };
  };
  /* mid-rise apartment block: floors x storey (3.3 m), floodlit stucco with lit rooms, balconies on the long faces */
  R.block = function (shape, floors, o) {
    o = o || {}; var ring = toRing(shape), st = o.storey || 3.3, base = o.base || 0, top = base + floors * st + (o.extra || 0);
    var info = R.tower(ring, top, Object.assign({ facade: 'stone', lit: .38, crown: 0, parapet: 1, plant: .4, wash: .7 }, o));
    if (o.balconies !== false) {
      var Ls = R.L.concrete(.05, o.balconyColor || '#d8d2c6'), Lr = R.L.paint('#2c2e32', .02), bw = o.bay || 7.4;
      for (var i = 0; i < ring.length; i++) { var a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 24) continue;
        var ex = dx / l, ey = dy / l, nx = ey, ny = -ex, er = Math.atan2(dy, dx), nb = Math.floor((l - 4) / bw);
        for (var f = 1; f < floors; f++) for (var j = 0; j < nb; j++) { if ((j + f) % 3 === 2) continue;
          var t = (l - nb * bw) / 2 + (j + .5) * bw, px = a[0] + ex * t + nx * .8, py = a[1] + ey * t + ny * .8, yy = base + f * st;
          R.box(px, py, yy - .22, 3.6, 1.6, .22, er, Ls, Ls); R.box(px + nx * .78, py + ny * .78, yy, 3.6, .05, 1.0, er, Lr, Lr); } }
    }
    return info;
  };
  /* bowl: stadium or arena around an elliptical field. o = {rx, ry, rot, h (outer wall), facade ('podium'|'glass'|'stone'),
     field: [rx, ry] (default 45% of the bowl), tiers: [[from, to, y0, y1], ...] as fractions field..outer, seats colour,
     turf: look or false, lights: true}. Returns {ell(f, extra) ring at fraction f, h} */
  R.bowl = function (cx, cy, o) {
    o = o || {}; var rx = o.rx || 110, ry = o.ry || 95, rot = o.rot || 0, H = o.h || 32, n = o.seg || 56, fx = (o.field || [rx * .45, ry * .45])[0], fy = (o.field || [rx * .45, ry * .45])[1];
    var c = Math.cos(rot), s = Math.sin(rot);
    function ell(f, add) { add = add || 0; var ax = fx + (rx - fx) * f + add, ay = fy + (ry - fy) * f + add, out = [];
      for (var i = 0; i < n; i++) { var a = i / n * TAU, u = Math.cos(a) * ax, v = Math.sin(a) * ay; out.push([cx + u * c - v * s, cy + u * s + v * c]); } return out; }
    var outer = ell(1);
    R.walls(outer, 0, H, R.facade(o.facade || 'podium', { H: H, lit: .4, color: o.light }), 0);
    R.band(outer, ell(.93), H, H, R.L.roof(.35, rot));
    var tiers = o.tiers || [[.04, .5, 1.2, H * .42], [.54, .92, H * .48, H - .6]], Ls = R.L.seats(o.seats, o.seatK, o.aisle);
    tiers.forEach(function (t) { var lo = ell(t[0]), hi = ell(t[1]); R.band(lo, hi, t[2], t[3], Ls);
      R.walls(lo.slice().reverse(), Math.max(0, t[2] - 2.6), t[2], R.L.concrete(.06, '#cfcac0'), 0);
      R.walls(lo.slice().reverse(), t[2] - .5, t[2] - .2, R.L.light(o.fasciaColor || '#f4f6ff', .9), 0); });
    if (o.turf !== false) R.cap(ell(0), [], .3, o.turf || R.L.turf());
    R.cap(ell(.04), [ell(0).reverse()], .3, R.L.concrete(.03, '#6b675f'));
    if (o.lights !== false) { R.walls(ell(.93).reverse(), H - 1.6, H - .9, R.L.light('#f2f6ff', 2.2), 0); R.glow(cx, cy, .5, fx * 1.15, fy * 1.15, rot, '#dfeeff', .12); }
    return { ell: ell, h: H, outer: outer };
  };
  /* roads and rails */
  /* road ribbon with lanes, edge lines and (o.lamps = spacing) street lamps with their pools. o.y lifts it, o.light colour */
  R.road = function (pts, w, o) {
    o = o || {}; var y = o.y == null ? .08 : o.y, lt = o.light || '#ffb46a';
    R.ribbon(pts, w, y, R.L.road(o.lanes == null ? 2 : o.lanes, w / 2, o.lamps || 0, lt));
    if (o.kerb !== false) [1, -1].forEach(function (sd) { var e = sidePts(pts, sd * (w / 2 + .15)); R.ribbon(e, .3, y + .14, R.L.concrete(.04, '#bdb8ae')); });
    if (o.lamps) R.along(pts, o.lamps).forEach(function (p, i) { var sd = i % 2 ? 1 : -1, nx = -Math.sin(p.rot) * sd, ny = Math.cos(p.rot) * sd, px = p.x + nx * (w / 2 + 1), py = p.y + ny * (w / 2 + 1);
      R.member([px, py, y], [px, py, y + 10], .22, .22, R.L.paint('#55565a', .02)); R.member([px, py, y + 10], [px - nx * 2.4, py - ny * 2.4, y + 10], .14, .14, R.L.paint('#55565a', .02));
      R.box(px - nx * 2.6, py - ny * 2.6, y + 9.8, .9, .4, .2, p.rot, R.L.light(lt, 1.8), R.L.light(lt, 1.8)); R.glow(px - nx * 3, py - ny * 3, y + .1, 12, 9, p.rot, lt, .07); });
  };
  /* elevated ramp or viaduct from height y0 to y1 along pts: deck, parapets, piers every o.pier m. o.built (0..1): the share
     of the deck in place; beyond it only piers stand, with falsework on the next span (under construction) */
  R.ramp = function (pts, w, y0, y1, o) {
    o = o || {}; var built = o.built == null ? 1 : o.built, len = 0, i;
    for (i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    var hAt = function (t) { var e = t * t * (3 - 2 * t); return y0 + (y1 - y0) * e; }, Lc = R.L.concrete(.03, '#c4bfb5');
    var cut = []; var acc = 0; cut.push(pts[0]);
    for (i = 1; i < pts.length && built > 0; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if ((acc + l) / len <= built) { cut.push(pts[i]); acc += l; } else { var f = (built * len - acc) / l; cut.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]); break; } }
    var bl = built * len, hb = function (t) { return hAt(t * built); };
    if (cut.length > 1 && bl > 1) {
      R.ribbon(cut, w, hb, R.L.road(o.lanes == null ? 2 : o.lanes, w / 2, o.lamps || 0, o.light));
      [1, -1].forEach(function (sd) { var e = sidePts(cut, sd * w / 2), m = 0, prev = null;
        R.along(e, 4, { start: 0 }).concat([{ x: e[e.length - 1][0], y: e[e.length - 1][1], t: 1 }]).forEach(function (p) {
          var yy = hb(p.t); if (prev) { var a = prev, nx2 = p.x - a.x, ny2 = p.y - a.y, l2 = Math.hypot(nx2, ny2); if (l2 > .05) {
            var en = sd > 0 ? [-ny2 / l2, nx2 / l2] : [ny2 / l2, -nx2 / l2];
            var q0 = M.v(a.x, a.yy - 1.5, a.y, en[0], 0, -en[1], m, 0, Lc), q1 = M.v(p.x, yy - 1.5, p.y, en[0], 0, -en[1], m + l2, 0, Lc), q2 = M.v(p.x, yy + 1.0, p.y, en[0], 0, -en[1], m + l2, 2.5, Lc), q3 = M.v(a.x, a.yy + 1.0, a.y, en[0], 0, -en[1], m, 2.5, Lc);
            M.quad(q0, q1, q2, q3, en[0], 0, -en[1]); m += l2; } }
          prev = { x: p.x, y: p.y, yy: yy }; }); });
      R.ribbon(cut, w + .2, function (t) { return hb(t) - 1.5; }, R.L.concrete(.01, '#77736c'));   // soffit seen from above edges only
    }
    R.along(pts, o.pier || 30, { start: 0 }).forEach(function (p) { var yy = hAt(p.t); if (yy < 3) return;
      R.box(p.x, p.y, 0, 1.8, w * .45, yy - 2.6, p.rot, Lc, Lc); R.box(p.x, p.y, yy - 2.6, 2.4, w * .9, 1.1, p.rot, Lc, Lc);
      if (p.t > built && p.t < built + (o.pier || 30) / len * 1.5) R.box(p.x, p.y, 0, 6, w * .9, yy - 2.6, p.rot, R.L.scaffold('#3a4048', .35)); });
    return len;
  };
  /* rail track bed (ballast, sleepers, two rails) along pts, optionally raised (o.y) */
  R.track = function (pts, o) { o = o || {}; R.ribbon(pts, o.w || 3.4, o.y == null ? .15 : o.y, R.L.road(-1, (o.w || 3.4) / 2)); };
  /* station platform: slab len x w (rot = its long direction), pale paving with a yellow edge band, a canopy on columns with
     lit soffit strips, light pools. o = {h: platform height 1.1, canopy: true, roofColor, light} */
  R.platform = function (x, y, len, w, rot, o) {
    o = o || {}; var h = o.h == null ? 1.1 : o.h, c = Math.cos(rot), s = Math.sin(rot), lt = o.light || '#f4f1ea';
    R.box(x, y, 0, len, w, h, rot, R.L.concrete(.03, '#bbb6ac'), null, true);
    R.ribbon([[x - c * len / 2, y - s * len / 2], [x + c * len / 2, y + s * len / 2]], w, h, R.L.road(-2, w / 2, 0, lt));
    if (o.canopy !== false) { var ch = h + 5.2, cw = w * .8, Lp = R.L.paint('#c8c8c6', .04);
      R.along([[x - c * len / 2, y - s * len / 2], [x + c * len / 2, y + s * len / 2]], 12).forEach(function (p) { R.member([p.x, p.y, h], [p.x, p.y, ch], .35, .35, Lp); });
      R.box(x, y, ch, len + 2, cw, .55, rot, R.L.paint(o.roofColor || '#d4d2cc', .05), R.L.roof(.2, rot));
      [-1, 1].forEach(function (sd) { R.box(x - s * sd * cw * .22, y + c * sd * cw * .22, ch - .06, len, .3, .06, rot, R.L.light(lt, 1.8)); });
      R.glow(x, y, h + .1, len * .55, w * .7, rot, lt, .14); }
  };
  /* trees: a broadleaf (o.h 7, o.r) and a palm (o.h 11); R.trees(list, kind), R.treeRow(polyline, spacing, kind, {inset}) */
  R.tree = function (x, y, o) {
    o = o || {}; var h = o.h || 6 + 3 * R.rand(), r = o.r || h * (.36 + .1 * R.rand()), y0 = o.y0 || 0, Ll = R.L.leaf(o.color || (R.rand() < .5 ? '#3b5733' : '#4a5c30'), o.k);
    R.cyl(x, y, .16 * h / 7, y0, y0 + h * .5, 5, R.L.paint('#4a3a2c', .01));
    R.lathe(x, y, [[r * .3, y0 + h * .36], [r, y0 + h * .55], [r * .9, y0 + h * .78], [r * .42, y0 + h * .95], [.05, y0 + h]], 7, Ll, R.rand() * TAU);
  };
  R.palm = function (x, y, o) {
    o = o || {}; var h = o.h || 9 + 4 * R.rand(), y0 = o.y0 || 0, Ll = R.L.leaf(o.color || '#4b6236', o.k == null ? .45 : o.k), n = 8, a0 = R.rand() * TAU, ht = y0 + h;
    R.lathe(x, y, [[.3, y0], [.2, ht - .6]], 5, R.L.paint('#6a5a48', .03));
    R.lathe(x, y, [[.34, ht - .9], [.5, ht - .2], [.1, ht + .5]], 5, R.L.leaf('#5a6a3a', .3));
    for (var i = 0; i < n; i++) { var a = a0 + i / n * TAU + (R.rand() - .5) * .4, ca = Math.cos(a), sa = Math.sin(a), L = 3.6 + R.rand() * 1.2, dr = 1.6 + R.rand() * 1.4;
      var f = function (t) { return [x + ca * L * t, y + sa * L * t, ht + .2 + 1.1 * t - dr * t * t]; };
      R.surface(function (s, t) { var p = f(s), wd = .55 * (1 - .75 * s) * (t - .5) * 2; return [p[0] - sa * wd, p[1] + ca * wd, p[2] - Math.abs(wd) * .25]; }, 3, 1, Ll, { both: true }); }
  };
  R.trees = function (list, kind, o) { list.forEach(function (p) { var q = Array.isArray(p) ? { x: p[0], y: p[1] } : p; (kind === 'palm' ? R.palm : R.tree)(q.x, q.y, Object.assign({}, o || {}, q.h ? { h: q.h } : {})); }); };
  R.treeRow = function (pts, sp, kind, o) { o = o || {}; var path = o.inset ? sidePts(pts, o.inset) : pts; R.along(path, sp || 14).forEach(function (p) { (kind === 'palm' ? R.palm : R.tree)(p.x, p.y, o); }); };

  /* ====================================================================================================== */
  /*  DevKit 2: text, more site machinery, halls, screens, sails, platforms, mirror                           */
  /* ====================================================================================================== */
  R.L.grass = function (alb) { return look(KIND.LAWN, alb || '#4f6a3a'); };            // a natural lawn or park grass (dim, not a floodlit pitch)
  R.grass = function (ring, holes, y, alb) { R.cap(ring, holes || [], y || .05, R.L.grass(alb)); };
  R.L.mesh = function (alb, open, pitch) { return look(KIND.MESH, '#ffffff', open == null ? .4 : open, pitch || .08, 0, alb || '#a8acb0'); };
  R.L.solar = function () { return look(KIND.SOLAR, '#ffffff', 0, 0, 0, '#1c2433'); };
  /* materials with a true daylight albedo (sRGB): R.L.mat('concrete' | 'whiteRender' | 'brick' | 'timber' | 'stone' | 'asphalt' |
     'sand' | 'gravel' | 'steel' | 'paintedSteel' | 'metalPanel' | 'copper' | 'bronze' | 'fabric' | 'rubber', glow k) */
  var MATS = K.MATS = { concrete: '#a9a59c', whiteRender: '#e6e1d8', render: '#d2c6b2', brick: '#7e5446', timber: '#8a6a4c', paving: '#b0aaa0', stone: '#c4b393',
    asphalt: '#4a4a4c', sand: '#c9b48e', gravel: '#9a9286', steel: '#8e949a', paintedSteel: '#c8ccd0', metalPanel: '#b4b8be', copper: '#a86a48',
    bronze: '#7a5a42', fabric: '#ece6da', rubber: '#2c2c2e' };
  R.L.mat = function (name, k) {
    if (name === 'fabric') return R.L.canvas(MATS.fabric, k || .02);
    if (name === 'brick') return R.L.brick(); if (name === 'timber') return R.L.timber(); if (name === 'siding') return R.L.timber(null, true);
    if (name === 'stone') return R.L.stoneBlock(); if (name === 'paving') return R.L.paving();
    return look(KIND.TRIM, '#fff2e0', k == null ? .01 : k, 0, 0, MATS[name] || name); };

  /* paving and masonry with real texture (daylight albedos that sit with the city's sidewalks, about .35 to .45) */
  R.L.paving = function (alb, size, band, bond) { return look(KIND.PAVE, '#ffffff', size || .6, band || 0, bond ? 1 : 0, alb || '#b0aaa0'); };
  R.L.brick = function (alb) { return look(KIND.MASON, '#ffffff', 0, 0, R.rand(), alb || '#7e5446'); };
  R.L.timber = function (alb, horizontal) { return look(KIND.MASON, '#ffffff', horizontal ? 2 : 1, 0, R.rand(), alb || '#8a6a4c'); };
  R.L.stoneBlock = function (alb) { return look(KIND.MASON, '#ffffff', 3, 0, R.rand(), alb || '#c4b393'); };
  /* a paved plaza, promenade or terrace: paving (o.size .6 m slabs, o.band m between darker bands, o.bond running bond, o.color)
     at height o.y (.06) with a kerb edge (o.kerb .15 m, false for none). Returns the ring. */
  R.paving = function (shape, o) {
    o = o || {}; var ring = toRing(shape), y = o.y == null ? .06 : o.y, kb = o.kerb === false ? 0 : (o.kerb || .15);
    R.cap(ring, o.holes || [], y + kb * .5, R.L.paving(o.color, o.size, o.band, o.bond));
    if (kb > 0) { var kr = offset(ring, -.15); R.walls(kr, Math.max(0, y - .1), y + kb, R.L.mat('concrete'), 0); R.band(kr, ring, y + kb, y + kb * .5, R.L.mat('concrete')); }
    return ring;
  };

  /* ---- text ---- */
  /* text in any plane: c = [x, y, h] centre, u = the baseline direction, v = the letters' up direction (both [dx, dy, dh], data
     space), w x h the box it fits in. Reads correctly from the side the normal u x v points to. o = {name (the text), style
     'lit' (default: light letters on a dark panel) | 'dark' (dark letters, o.albedo, on a lit panel o.color x o.k) | 'letters'
     (lit letters only, nothing behind) | 'painted' (letters in o.albedo only, unlit, sky-lit), mixed (keep upper and lower case),
     both (also the back face), color, k, albedo} */
  R.text = function (c, u, v, w, h, o) {
    o = o || {}; var uv = K.nameUV(o.name || R.place.name || '', !!o.mixed), mode = { lit: 0, dark: 1, letters: 2, painted: 3 }[o.style || 'lit'] || 0;
    var us = [u[0], u[2], -u[1]], vs = [v[0], v[2], -v[1]], ul = Math.hypot(us[0], us[1], us[2]) || 1, vl = Math.hypot(vs[0], vs[1], vs[2]) || 1;
    us = us.map(function (q) { return q / ul; }); vs = vs.map(function (q) { return q / vl; });
    w = Math.min(w, h * uv.aspect); h = w / uv.aspect;
    var L = look(KIND.SIGN, o.color || '#fff4e2', o.k == null ? (mode === 1 ? .9 : 1.6) : o.k, mode, 0, o.albedo || (mode === 1 ? '#1c1c1e' : '#e8e4dc'));
    var C = [c[0], c[2], -c[1]];
    [1].concat(o.both ? [-1] : []).forEach(function (sg) {
      var uu = us.map(function (q) { return q * sg; }), n = [uu[1] * vs[2] - uu[2] * vs[1], uu[2] * vs[0] - uu[0] * vs[2], uu[0] * vs[1] - uu[1] * vs[0]], off = o.out || .02;
      var Pt = function (a, b) { return [C[0] + uu[0] * a + vs[0] * b + n[0] * off, C[1] + uu[1] * a + vs[1] * b + n[1] * off, C[2] + uu[2] * a + vs[2] * b + n[2] * off]; };
      var q0 = Pt(-w / 2, -h / 2), q1 = Pt(w / 2, -h / 2), q2 = Pt(w / 2, h / 2), q3 = Pt(-w / 2, h / 2);
      var i0 = M.v(q0[0], q0[1], -q0[2], n[0], n[1], n[2], uv.u0, uv.v0, L), i1 = M.v(q1[0], q1[1], -q1[2], n[0], n[1], n[2], uv.u1, uv.v0, L),
        i2 = M.v(q2[0], q2[1], -q2[2], n[0], n[1], n[2], uv.u1, uv.v1, L), i3 = M.v(q3[0], q3[1], -q3[2], n[0], n[1], n[2], uv.u0, uv.v1, L);
      M.quad(i0, i1, i2, i3, n[0], n[1], n[2]); });
    return { w: w, h: h };
  };
  /* text lying flat (on the ground or a roof), facing up, reading along rot (radians); the letters' tops toward the left of rot */
  R.signFlat = function (x, y, y0, w, h, rot, o) { return R.text([x, y, y0 + .05], [Math.cos(rot), Math.sin(rot), 0], [-Math.sin(rot), Math.cos(rot), 0], w, h, o); };
  /* text on a slope: reading along rot, its up direction climbing the slope at pitch (radians, 0 flat .. PI/2 upright, facing
     the right of rot at PI/2 like R.sign) */
  R.signSlope = function (x, y, y0, w, h, rot, pitch, o) { var c = Math.cos(rot), s = Math.sin(rot), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return R.text([x, y, y0], [c, s, 0], [-s * cp, c * cp, sp], w, h, o); };
  /* single letters or a word stacked top to bottom (o.vertical) or set one by one (o.spacing m between letter boxes), each
     letter its own box h high: for letters that stand apart on a facade or a roof edge. Same styles as R.text. */
  R.letters = function (text, x, y, y0, h, rot, o) {
    o = o || {}; var ch = String(text).split(''), c = Math.cos(rot), s = Math.sin(rot), out = 0, nx = s, ny = -c;
    var ws = ch.map(function (q) { return q === ' ' ? h * .45 : h * K.nameUV(q, !!o.mixed).aspect * .62; });
    if (o.vertical) { var yy = y0 + ch.length * h * (1 + (o.gap == null ? .12 : o.gap)) - h;
      ch.forEach(function (q) { if (q !== ' ') R.text([x + nx * (o.out || .05), y + ny * (o.out || .05), yy + h / 2], [c, s, 0], [0, 0, 1], h * 3, h, Object.assign({}, o, { name: q })); yy -= h * (1 + (o.gap == null ? .12 : o.gap)); }); return; }
    var tot = ws.reduce(function (a, b) { return a + b; }, 0) + (ch.length - 1) * (o.spacing || h * .12), u = -tot / 2;
    ch.forEach(function (q, i) { var cx = u + ws[i] / 2; if (q !== ' ') R.text([x + c * cx + nx * (o.out || .05), y + s * cx + ny * (o.out || .05), y0 + h / 2], [c, s, 0], [0, 0, 1], ws[i] * 1.8, h, Object.assign({}, o, { name: q })); u += ws[i] + (o.spacing || h * .12); });
    return tot;
  };

  /* raised lettering: real letters h high and o.depth (.35) deep, standing o.out (.3) off a wall or on a roof edge, for big
     names that must read from the map's height. The text is traced from a canvas into runs of boxes (a few thousand
     triangles for a long name). Faces the right of rot like R.sign; bottom at y0. o = {name, style 'lit' (channel letters
     glowing, default) | 'painted' (o.albedo, unlit), color, k, albedo, font ('600'), turn 90 / -90 (on its side), rows (28:
     the tracing's height in cells)}. Returns {w, h}. */
  R.letters3D = function (x, y, y0, h, rot, o) {
    o = o || {}; var text = String(o.name || R.place.name || ''), rows = o.rows || 28, fs = rows * 1.25;
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), font = (o.font || '600') + ' ' + fs + 'px "Helvetica Neue", Helvetica, Arial, sans-serif';
    g.font = font; var tw = Math.ceil(g.measureText(text).width) + 4, th = Math.ceil(fs * 1.1); cv.width = tw; cv.height = th; g.font = font;
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(text, 2, th / 2 + 1);
    var px = g.getImageData(0, 0, tw, th).data, on = function (cx, cy) { return px[(cy * tw + cx) * 4 + 3] > 110; };
    var y0r = th, y1r = 0; for (var cy = 0; cy < th; cy++) for (var cx = 0; cx < tw; cx++) if (on(cx, cy)) { if (cy < y0r) y0r = cy; if (cy > y1r) y1r = cy; }
    if (y1r < y0r) return null; var cell = h / (y1r - y0r + 1), W = tw * cell, rects = [], open = {};
    for (cy = y0r; cy <= y1r + 1; cy++) { var runs = {}, cx2 = 0;
      while (cy <= y1r && cx2 < tw) { if (on(cx2, cy)) { var a = cx2; while (cx2 < tw && on(cx2, cy)) cx2++; runs[a + ':' + cx2] = 1; } else cx2++; }
      Object.keys(open).forEach(function (key) { if (!runs[key]) { rects.push(open[key].concat([cy])); delete open[key]; } else delete runs[key]; });
      Object.keys(runs).forEach(function (key) { var p = key.split(':'); open[key] = [+p[0], +p[1], cy]; }); }
    var dep = o.depth || .35, out = o.out == null ? .3 : o.out, mode = o.style === 'painted' ? 'p' : 'l';
    var Lf = mode === 'p' ? R.L.paint(o.albedo || '#f2f0ea', .02) : R.L.light(o.color || '#fff4e0', o.k == null ? 1.6 : o.k), Ls = mode === 'p' ? Lf : R.L.paint(o.sideColor || '#3a3a3e', .03);
    var c = Math.cos(rot), s2 = Math.sin(rot), nx = s2, ny = -c, tr = (o.turn || 0) * PI / 180, ct = Math.cos(tr), st = Math.sin(tr);
    var ext = Math.abs(st) > .5 ? W : h;
    rects.forEach(function (r) {   // r = [x0, x1, row0, row1) in canvas cells; centred on (x, y), turned in the wall's plane
      var lx = ((r[0] + r[1]) / 2 - tw / 2) * cell, lz = (y1r + 1 - (r[2] + r[3]) / 2) * cell - h / 2, rw = (r[1] - r[0]) * cell, rh = (r[3] - r[2]) * cell;
      var ux = lx * ct - lz * st, uz = lx * st + lz * ct, bw = Math.abs(st) > .5 ? rh : rw, bh = Math.abs(st) > .5 ? rw : rh;
      var px2 = x + c * ux + nx * (out + dep / 2), py2 = y + s2 * ux + ny * (out + dep / 2);
      R.box(px2, py2, y0 + ext / 2 + uz - bh / 2, bw, dep, bh, rot, Ls, Ls);
      // the face: a hair proud of the box, facing out
      R.box(px2 + nx * (dep / 2 + .01), py2 + ny * (dep / 2 + .01), y0 + ext / 2 + uz - bh / 2, bw, .02, bh, rot, Lf, Lf, true);
    });
    return { w: W, h: h, rects: rects.length };
  };

  /* ---- more machinery ---- */
  /* mobile (truck) crane: carrier with outriggers, turret, telescopic boom raised at angle (degrees) to length boom, slewed by slew
     (radians, from the carrier's heading); o = {boom 32, angle 55, slew 0, color (boom paint), hook drop} */
  R.mobileCrane = function (x, y, rot, o) {
    R._nCrane = (R._nCrane || 0) + 1; o = o || {}; var c = Math.cos(rot), s = Math.sin(rot), Y = R.L.paint(o.color || '#e8b81c', .05), W = R.L.paint('#dcdcd8', .04), Dk = R.L.paint('#2a2a2c', .02);
    var P = function (u, v) { return [x + u * c - v * s, y + u * s + v * c]; }, B = function (u, v, h0, w, d, hh, L) { var p = P(u, v); R.box(p[0], p[1], h0, w, d, hh, rot, L, L); };
    B(0, 0, .9, 11.5, 2.6, 1.1, Y); B(5.2, 0, .9, 2.2, 2.6, 2.4, W); B(6.3, 0, 2.2, .05, 2.0, .8, R.L.light('#ffe2b8', .3));
    [-3.6, -1.2, 1.4, 3.8].forEach(function (u) { [1.1, -1.1].forEach(function (v) { B(u, v, 0, 1.2, .5, 1.1, Dk); }); });
    [[-4.8, 1], [3.6, 1], [-4.8, -1], [3.6, -1]].forEach(function (q) { var a = P(q[0], q[1] * 1.3), b = P(q[0], q[1] * 3.6); R.member([a[0], a[1], 1.2], [b[0], b[1], .5], .35, .3, Y); B(q[0], q[1] * 3.6, 0, .9, .9, .5, Dk); });
    var sl = rot + (o.slew || 0), cs = Math.cos(sl), ss = Math.sin(sl), tp = P(-2, 0); R.box(tp[0], tp[1], 2.0, 4.2, 2.6, 1.4, sl, Y, Y); R.box(tp[0] - cs * 2.4, tp[1] - ss * 2.4, 2.1, 1.4, 2.6, 1.6, sl, Dk, Dk);
    var L = o.boom || 32, an = (o.angle == null ? 55 : o.angle) * Math.PI / 180, b0 = [tp[0] + cs * 1.2, tp[1] + ss * 1.2, 3.2], tip = [b0[0] + cs * L * Math.cos(an), b0[1] + ss * L * Math.cos(an), b0[2] + L * Math.sin(an)];
    [[0, .55, 1.3, 1.5], [.45, 1, 1.0, 1.15]].forEach(function (sg) { var a = [b0[0] + (tip[0] - b0[0]) * sg[0], b0[1] + (tip[1] - b0[1]) * sg[0], b0[2] + (tip[2] - b0[2]) * sg[0]], b = [b0[0] + (tip[0] - b0[0]) * sg[1], b0[1] + (tip[1] - b0[1]) * sg[1], b0[2] + (tip[2] - b0[2]) * sg[1]]; R.member(a, b, sg[2], sg[3], Y); });
    var drop = o.drop == null ? tip[2] * .6 : o.drop; R.member(tip, [tip[0], tip[1], tip[2] - drop], .06, .06, R.L.paint('#888', .02)); R.box(tip[0], tip[1], tip[2] - drop - .9, .6, .6, .9, sl, Y, Y);
    R.box(tip[0], tip[1], tip[2], .4, .4, .35, sl, R.L.red(3, 1.4), R.L.red(3, 1.4));
    return tip;
  };
  /* crawler crane: tracks, body, counterweight, lattice boom at angle (degrees) to length boom with pendant lines, hook;
     o = {boom 60, angle 62, color (paint), jib (luffing jib m, 0)} */
  R.crawlerCrane = function (x, y, rot, o) {
    R._nCrane = (R._nCrane || 0) + 1; o = o || {}; var c = Math.cos(rot), s = Math.sin(rot), Y = R.L.paint(o.color || '#c8281c', .05), Dk = R.L.paint('#2a2a2c', .02), Lt = R.L.lattice(o.color || '#c8281c', .2, 1.8);
    var P = function (u, v) { return [x + u * c - v * s, y + u * s + v * c]; }, B = function (u, v, h0, w, d, hh, L) { var p = P(u, v); R.box(p[0], p[1], h0, w, d, hh, rot, L, L); };
    B(0, 2.6, 0, 9, 1.2, 1.3, Dk); B(0, -2.6, 0, 9, 1.2, 1.3, Dk); B(0, 0, .5, 4, 4, .9, Dk);
    B(-.5, 0, 1.4, 6, 3.6, 2.6, Y); B(-4.2, 0, 1.4, 2.4, 3.8, 3.2, R.L.concrete(.02, '#77736c')); B(1.8, 1.4, 1.6, 1.6, 1.0, 2.0, Y);
    var L = o.boom || 60, an = (o.angle == null ? 62 : o.angle) * Math.PI / 180, b0 = P(2.4, 0), A = [b0[0], b0[1], 3.0], tip = [b0[0] + c * L * Math.cos(an), b0[1] + s * L * Math.cos(an), 3 + L * Math.sin(an)];
    R.member(A, tip, 1.8, 1.8, Lt);
    var gm = P(-2.5, 0); R.member([gm[0], gm[1], 4], [gm[0] + c * 1.5, gm[1] + s * 1.5, 12], .5, .5, Y);
    R.member([gm[0] + c * 1.5, gm[1] + s * 1.5, 12], tip, .1, .1, R.L.paint('#666', .02)); R.member([gm[0] + c * 1.5, gm[1] + s * 1.5, 12], [gm[0] - c * 1, gm[1] - s * 1, 4.6], .1, .1, R.L.paint('#666', .02));
    var end = tip; if (o.jib) { var ja = an - .55; end = [tip[0] + c * o.jib * Math.cos(ja), tip[1] + s * o.jib * Math.cos(ja), tip[2] + o.jib * Math.sin(ja)]; R.member(tip, end, 1.2, 1.2, Lt); }
    var drop = o.drop == null ? end[2] * .55 : o.drop; R.member(end, [end[0], end[1], end[2] - drop], .07, .07, R.L.paint('#888', .02)); R.box(end[0], end[1], end[2] - drop - 1.2, .9, .9, 1.2, rot, R.L.paint('#e0b020', .1), R.L.paint('#e0b020', .1));
    R.box(end[0], end[1], end[2] + .9, .45, .45, .4, rot, R.L.red(3.2, 1.6), R.L.red(3.2, 1.6));
    return end;
  };
  /* a cylinder between two points (pipe, tank lying on its side, culvert, column at any angle): r radius, o = {seg 12, caps} */
  R.pipe = function (A, B, r, L, o) {
    o = o || {}; var seg = o.seg || 12, a = [A[0], A[2], -A[1]], b = [B[0], B[2], -B[1]], ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(ax[0], ax[1], ax[2]); if (len < .01) return;
    ax = ax.map(function (q) { return q / len; }); var up = Math.abs(ax[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    var e1 = [ax[1] * up[2] - ax[2] * up[1], ax[2] * up[0] - ax[0] * up[2], ax[0] * up[1] - ax[1] * up[0]], l1 = Math.hypot(e1[0], e1[1], e1[2]); e1 = e1.map(function (q) { return q / l1; });
    var e2 = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]], ring = [];
    for (var i = 0; i <= seg; i++) { var t = i / seg * TAU, n = [e1[0] * Math.cos(t) + e2[0] * Math.sin(t), e1[1] * Math.cos(t) + e2[1] * Math.sin(t), e1[2] * Math.cos(t) + e2[2] * Math.sin(t)];
      ring.push([M.v(a[0] + n[0] * r, a[1] + n[1] * r, -(a[2] + n[2] * r), n[0], n[1], n[2], t * r, 0, L), M.v(b[0] + n[0] * r, b[1] + n[1] * r, -(b[2] + n[2] * r), n[0], n[1], n[2], t * r, len, L), n]); }
    for (i = 0; i < seg; i++) { var m = [(ring[i][2][0] + ring[i + 1][2][0]) / 2, (ring[i][2][1] + ring[i + 1][2][1]) / 2, (ring[i][2][2] + ring[i + 1][2][2]) / 2]; M.quad(ring[i][0], ring[i + 1][0], ring[i + 1][1], ring[i][1], m[0], m[1], m[2]); }
    if (o.caps) [[a, -1], [b, 1]].forEach(function (e) { var P = e[0], sg = e[1], cen = M.v(P[0], P[1], -P[2], ax[0] * sg, ax[1] * sg, ax[2] * sg, 0, 0, L), ids = [];
      for (var k = 0; k <= seg; k++) { var t = k / seg * TAU, n = [e1[0] * Math.cos(t) + e2[0] * Math.sin(t), e1[1] * Math.cos(t) + e2[1] * Math.sin(t), e1[2] * Math.cos(t) + e2[2] * Math.sin(t)];
        ids.push(M.v(P[0] + n[0] * r, P[1] + n[1] * r, -(P[2] + n[2] * r), ax[0] * sg, ax[1] * sg, ax[2] * sg, Math.cos(t) * r, Math.sin(t) * r, L)); }
      for (k = 0; k < seg; k++) M.tri(cen, ids[k], ids[k + 1], ax[0] * sg, ax[1] * sg, ax[2] * sg); });
  };
  /* gabled hall: walls to the eaves, gable ends in the wall look, a pitched roof along the long side.
     shape: rectangle {x, y, w, d, rot} or ring (its box); o = {wall: look, roof: look (default standing-seam metal), gable: look,
     overhang .6} . Returns the box. */
  R.hall = function (shape, eave, ridge, o) {
    o = o || {}; var b = obb(toRing(shape)), Lw = o.wall || R.L.shed(eave, '#c6c9cd'), Lr = o.roof || R.L.tile('#9aa0a6', 1, .05), Lg = o.gable || Lw, ov = o.overhang == null ? .6 : o.overhang;
    var ring = rect(b.cx, b.cy, b.w, b.d, b.rot); R.walls(ring, 0, eave, Lw, 0);
    var c = Math.cos(b.rot), s = Math.sin(b.rot), ins = [b.cx, b.cy, eave * .5];
    [1, -1].forEach(function (sg) { var ex = b.cx + c * sg * b.w / 2, ey = b.cy + s * sg * b.w / 2;
      R.facePoly([[[ex - s * b.d / 2, ey + c * b.d / 2], eave], [[ex + s * b.d / 2, ey - c * b.d / 2], eave], [[ex, ey], ridge]], Lg, { from: ins }); });
    R.gable(b.cx, b.cy, b.w + ov * 2, b.d + ov * 2, b.rot, eave, ridge - eave, Lr, { pediment: Lg });
    return b;
  };
  /* fabric shade sail: 3 or 4 corners [x, y, h], sagging by o.sag (m, default 4% of the span) in the middle, both faces;
     posts from the ground to each corner (o.posts false: none) */
  R.sail = function (corners, L, o) {
    o = o || {}; L = L || R.L.canvas('#ece6da', .02); var C = corners.length === 3 ? [corners[0], corners[1], corners[2], corners[2]] : corners;
    var span = Math.hypot(C[0][0] - C[2][0], C[0][1] - C[2][1]), sag = o.sag == null ? span * .04 : o.sag;
    R.surface(function (s, t) { var a = C[0], b = C[1], c = C[2], d = C[3], p = [0, 1, 2].map(function (k) { return (a[k] * (1 - s) + b[k] * s) * (1 - t) + (d[k] * (1 - s) + c[k] * s) * t; });
      p[2] -= sag * 4 * s * (1 - s) * 4 * t * (1 - t) * .5; return p; }, 6, 6, L, { both: true });
    if (o.posts !== false) corners.forEach(function (q) { R.member([q[0], q[1], 0], [q[0], q[1], q[2] + .3], .18, .18, R.L.paint(o.postColor || '#d8d8d4', .04)); });
  };
  /* elevated platform: a deck at height h on columns (every o.cols m, 8) with a railing; o = {deck: look (top), thick .7,
     rail: true, colLook} . Returns the deck ring. */
  R.elevated = function (shape, h, o) {
    o = o || {}; var ring = toRing(shape), th = o.thick || .7, Lc = o.colLook || R.L.concrete(.02, '#b4b0a8');
    R.walls(ring, h - th, h, R.L.concrete(.03, '#c4c0b8'), h - th); R.cap(ring, [], h - th, R.L.concrete(.01, '#8e8a84'), true); R.cap(ring, [], h, o.deck || R.L.concrete(.02, '#b8b2a8'));
    var inn = offset(ring, 1.2), n = inn.length, cs = o.cols || 8;
    for (var i = 0; i < n; i++) { var a = inn[i], c = inn[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]), k = Math.max(1, Math.round(l / cs));
      for (var j = 0; j < k; j++) { var px = a[0] + (c[0] - a[0]) * j / k, py = a[1] + (c[1] - a[1]) * j / k; R.member([px, py, 0], [px, py, h - th], .7, .7, Lc); } }
    if (o.rail !== false) { var rr = offset(ring, .15); R.walls(rr, h, h + 1.05, R.L.mesh('#9a9ea2', .55, .1), h); R.band(rr, offset(rr, .1), h + 1.05, h + 1.05, R.L.paint('#b8bcc0', .05)); }
    return ring;
  };
  /* mirror: build part of a model once and get its mirror image too. axis {x: x0} mirrors across the north-south line x = x0,
     {y: y0} across the east-west line y = y0. Everything fn adds (body and glow) is copied mirrored, faces kept outward. */
  R.mirror = function (fn, axis) {
    var M0 = M.cnt, I0 = M.i.length, G = R.G, G0 = G.cnt, GI0 = G.i.length; fn();
    var mx = axis && axis.x != null, c = mx ? axis.x : (axis && axis.y != null ? axis.y : 0), base = M.cnt, i;
    for (i = M0; i < base; i++) {
      var px = M.p[i * 3], py = M.p[i * 3 + 1], pz = M.p[i * 3 + 2], nx = M.n[i * 3], ny = M.n[i * 3 + 1], nz = M.n[i * 3 + 2];
      if (mx) { px = 2 * c - px; nx = -nx; } else { pz = -2 * c - pz; nz = -nz; }
      M.p.push(px, py, pz); M.n.push(nx, ny, nz); M.u.push(M.u[i * 2], M.u[i * 2 + 1]);
      for (var k = 0; k < 4; k++) { M.k.push(M.k[i * 4 + k]); M.a.push(M.a[i * 4 + k]); }
      if (M.k[i * 4] === KIND.DECKTOP) M.k[M.k.length - 3] = deckTurn(-M.k[i * 4 + 1] * PI / 18000, 2 * (+info._rot || 0));   // a mirrored deck turns the other way
      M.c.push(M.c[i * 3], M.c[i * 3 + 1], M.c[i * 3 + 2]); M.sl.push(M.sl[i]); M.rfa.push(M.rfa[i]); M.e.push(M.e[i * 2], M.e[i * 2 + 1]); M.cnt++;
    }
    var off = base - M0, I1 = M.i.length; for (i = I0; i < I1; i += 3) M.i.push(M.i[i] + off, M.i[i + 2] + off, M.i[i + 1] + off);
    var gb = G.cnt; for (i = G0; i < gb; i++) { var gx = G.p[i * 3], gz = G.p[i * 3 + 2]; if (mx) gx = 2 * c - gx; else gz = -2 * c - gz;
      G.p.push(gx, G.p[i * 3 + 1], gz); for (k = 0; k < 4; k++) G.g.push(G.g[i * 4 + k]); G.q.push(G.q[i * 2], G.q[i * 2 + 1]); G.m.push(G.m[i]); G.cnt++; }
    var goff = gb - G0, GI1 = G.i.length; for (i = GI0; i < GI1; i += 3) G.i.push(G.i[i] + goff, G.i[i + 2] + goff, G.i[i + 1] + goff);
  };

  /* roofs for the scene's sun pass: everything fn draws is marked a roof (alpha .8, LOOK.md 2b), so its up-tilted faces take the
     roof shade in shadow at any slope and height; its near-vertical faces stay walls. The roof helpers below do it themselves;
     wrap your own roof geometry (a surface, facePoly faces, a prism top) in R.asRoof(function () { ... }). The looks ROOF, TILE
     and SHELL are always roofs. Never wrap ground, roads, pads or decks. */
  R.asRoof = function (fn) { var p = M.rf; M.rf = 1; try { return fn(); } finally { M.rf = p; } };
  ['hip', 'gable', 'slope', 'mansard', 'dome', 'cone', 'barrel', 'sail', 'cupola'].forEach(function (n) { var f0 = R[n]; if (typeof f0 !== 'function') return;
    R[n] = function () { var a = arguments; return R.asRoof(function () { return f0.apply(R, a); }); }; });
  /* a small construction site at an early stage, ready made, so it never reads as a tan square: graded yard (feathered pad),
     the first slab (o.stage 'slab', default) with a timber formwork edge and rebar mats on the part not yet poured, or
     'excavation' (a dug pit with a ramp) or 'footings' (strip footings and starter bars); stacked materials, site cabins with
     lit windows, a machine or two, floodlights, hoarding. shape: the site; o = {stage, slab: share of the site (.55), cabins 3,
     stacks 5, machines 2, lights true, hoarding true, rot (of the slab), outline true (R.site)}. Returns {slab: ring}. */
  R.worksite = function (shape, o) {
    o = o || {}; var ring = toRing(shape), b = obb(ring), rot = o.rot == null ? b.rot : o.rot, c = Math.cos(rot), s2 = Math.sin(rot), sh = o.slab || .55;
    var P = function (u, v) { return [b.cx + u * c - v * s2, b.cy + u * s2 + v * c]; }, sw = b.w * Math.sqrt(sh), sd = b.d * Math.sqrt(sh), sc = P(-b.w * .12, b.d * .05);
    var slab = rect(sc[0], sc[1], sw, sd, rot), stage = o.stage || 'slab';
    R.pad(offset(ring, 2), { color: '#a2927a', feather: 18, alpha: .3 });
    if (stage === 'excavation') {
      R.cap(slab, [], .08, R.L.mat('#6e5c48', .005)); R.walls(slab.slice().reverse(), -0.5, .08, R.L.mat('#7e6a52', .005), -0.5);
      var r0 = P(-b.w * .12 + sw / 2 + 4, b.d * .05); R.cap(rect(r0[0], r0[1], 8, 5, rot), [], .1, R.L.mat('#8a7660', .005));
    } else if (stage === 'footings') {
      R.cap(slab, [], .06, R.L.mat('#8a7a64', .005));
      for (var fi = -1; fi <= 1; fi++) { var fp = P(-b.w * .12, b.d * .05 + fi * sd * .35); R.box(fp[0], fp[1], 0, sw * .92, .8, .45, rot, R.L.mat('concrete'), R.L.mat('concrete'));
        for (var bi2 = 0; bi2 < 10; bi2++) { var bp = P(-b.w * .12 - sw * .45 + bi2 * sw * .1, b.d * .05 + fi * sd * .35); R.member([bp[0], bp[1], .45], [bp[0], bp[1], 1.6], .05, .05, R.L.paint('#5a3a2a', .01)); } }
    } else {
      R.cap(slab, [], .35, R.L.paving('#9a968c', 6.2)); R.walls(slab, 0, .35, R.L.mat('concrete'), 0);
      R.walls(offset(slab, -.15), .25, .75, R.L.timber('#9a7a54', true), .25); R.walls(offset(slab, .05).slice().reverse(), .35, .75, R.L.timber('#8a6c4a', true), .35);
      var mt = P(-b.w * .12 + sw * .2, b.d * .05 - sd * .15); R.cap(rect(mt[0], mt[1], sw * .45, sd * .5, rot), [], .42, R.L.mesh('#6a4a38', .7, .2));
      var cp = P(-b.w * .12 - sw * .25, b.d * .05 + sd * .2); R.box(cp[0], cp[1], .35, 2.4, 2.4, 1.2, rot, R.L.mat('steel'), R.L.mat('steel'));   // a column cage waiting
    }
    var yard = function (u, v) { return P(b.w * (.5 - .1) - u, -b.d * .5 + 6 + v); };
    for (var k = 0; k < (o.stacks == null ? 5 : o.stacks); k++) { var q = yard(R.rand() * b.w * .3, R.rand() * b.d * .25), kind = k % 3;
      if (kind === 0) for (var pz = 0; pz < 3; pz++) R.pipe([q[0] - c * 3, q[1] - s2 * 3, .35 + pz * .5], [q[0] + c * 3, q[1] + s2 * 3, .35 + pz * .5], .22, R.L.paint('#8a5a3a', .02));
      else R.box(q[0], q[1], 0, 2.4 + R.rand() * 2, 1.2 + R.rand(), .6 + R.rand() * .8, rot, R.L.mat(kind === 1 ? 'timber' : 'steel'), R.L.mat(kind === 1 ? 'timber' : 'steel')); }
    var nc = o.cabins == null ? 3 : o.cabins, cb = P(-b.w * .5 + 5, -b.d * .5 + 4);
    for (k = 0; k < nc; k++) { var cx3 = cb[0] + c * k * 6.4, cy3 = cb[1] + s2 * k * 6.4, lvl = k === nc - 1 && nc > 2 ? 2.7 : 0, Lc = R.L.paint(k % 2 ? '#e8e6e0' : '#3a5a8a', .03);
      if (lvl) { cx3 = cb[0] + c * 3.2; cy3 = cb[1] + s2 * 3.2; }
      R.box(cx3, cy3, lvl, 6, 2.5, 2.6, rot, Lc, R.L.paint('#cfcfcf', .02));
      R.box(cx3 - s2 * 1.27, cy3 + c * 1.27, lvl + 1.1, 1.6, .04, .9, rot, R.L.light('#ffe6c4', .6), R.L.light('#ffe6c4', .6)); }
    var mm = o.machines == null ? 2 : o.machines, types = ['excavator', 'loader', 'truck', 'roller'];
    for (k = 0; k < mm; k++) { var mq = yard(b.w * .15 + R.rand() * b.w * .2, b.d * .4 + R.rand() * b.d * .2); R.machine(types[k % 4], mq[0], mq[1], rot + R.rand() * 2); }
    if (o.lights !== false) [P(-b.w * .5 + 1, -b.d * .5 + 1), P(b.w * .5 - 1, b.d * .5 - 1)].forEach(function (q2) { R.floodlight(q2[0], q2[1], { h: 10, aim: Math.atan2(b.cy - q2[1], b.cx - q2[0]), k: .08 }); });
    if (o.hoarding !== false) R.hoarding(offset(ring, .5), { h: 2.2, spacing: 14 });
    if (o.outline !== false) R.site(ring, { pad: false });
    return { slab: slab };
  };

  /* ---- the ground under a model and the site outline ---- */
  function gv(x, h, y, col, a, qx, qy, m) { var G = R.G; G.p.push(x, h, -y); G.g.push(col.r * (m === 1 ? 1 : 1), col.g, col.b, a); G.q.push(qx, qy); G.m.push(m); return G.cnt++; }
  /* ground pad: a faint tint of graded ground over the ring that fades out over o.feather m with an irregular edge (never a
     hard rectangle); by day it is see-through enough (alpha .34) that the city's roads and lots show where the model paves
     nothing, and it lies under the model's own paving (y -0.04). o = {color (the ground's albedo as sRGB hex: graded earth
     '#8a7a64', caliche '#b4a68c', gravel '#7a746a', fresh asphalt '#3c3c3e'), alpha, feather 22, y} */
  R.pad = function (shape, o) {
    o = o || {}; var ring = toRing(shape), fe = o.feather == null ? 22 : o.feather, y = o.y == null ? -.04 : o.y, a = o.alpha == null ? (isDay() ? .34 : .95) : o.alpha;
    var col = new T.Color(o.color || (isDay() ? '#8a7a64' : '#1f1e22')).convertSRGBToLinear(), G = R.G, out = offset(ring, -fe), n = ring.length;
    triangulate(ring, []).forEach(function (t) { var i0 = gv(t[0][0], y, t[0][1], col, a, 0, 0, 1), i1 = gv(t[1][0], y, t[1][1], col, a, 0, 0, 1), i2 = gv(t[2][0], y, t[2][1], col, a, 0, 0, 1); G.i.push(i0, i2, i1); });
    for (var i = 0; i < n; i++) { var p = ring[i], q = ring[(i + 1) % n], po = out[i], qo = out[(i + 1) % n];
      var a0 = gv(p[0], y, p[1], col, a, 0, 0, 1), a1 = gv(q[0], y, q[1], col, a, 0, 0, 1), a2 = gv(qo[0], y, qo[1], col, a, 1, 0, 1), a3 = gv(po[0], y, po[1], col, a, 1, 0, 1);
      G.i.push(a0, a1, a2, a0, a2, a3); }
    return ring;
  };
  /* how many pieces a side of l metres is cut into, each at most step long; a side up to a quarter longer than step stays whole (rings
     that a model already gave a point every 10 to 12 m gain nothing from another cut) */
  function sideCuts(l, step) { return l <= step * 1.25 ? 1 : Math.ceil(l / step); }
  /* soft additive line on the ground (a halo under an outline). step (metres, optional): cut every side into pieces of at most that
     length, end to end without overlap, so it can lie on uneven land (R.site asks for it under a solid outline; roof lines do not) */
  R.glowLine = function (pts, w, y, hexc, k, closed, step) {
    var col = new T.Color(hexc).convertSRGBToLinear().multiplyScalar(k == null ? .15 : k), G = R.G, hw = w / 2, path = closed ? pts.concat([pts[0]]) : pts;
    for (var i = 0; i < path.length - 1; i++) { var a = path[i], b = path[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < .05) continue;
      var nx = -dy / l * hw, ny = dx / l * hw, ex = dx / l * hw * .5, ey = dy / l * hw * .5;
      var x0 = a[0] - ex, y0 = a[1] - ey, dX = b[0] + ex - x0, dY = b[1] + ey - y0, c = step > 0 ? sideCuts(l, step) : 1;
      var i0 = gv(x0 + nx, y, y0 + ny, col, 0, 0, -1, 2), i3 = gv(x0 - nx, y, y0 - ny, col, 0, 0, 1, 2);
      for (var s = 1; s <= c; s++) { var X = x0 + dX * s / c, Y = y0 + dY * s / c, i1 = gv(X + nx, y, Y + ny, col, 0, 0, -1, 2), i2 = gv(X - nx, y, Y - ny, col, 0, 0, 1, 2);
        G.i.push(i0, i2, i1, i0, i3, i2); i0 = i1; i3 = i2; } }
  };
  /* the site: a ground pad and a thin glowing outline in the category colour. Under construction: a solid line; planned: a
     dashed line. Status and colour come from info (R.status, R.cat) unless given. o = {status 'uc'|'planned', color, pad
     (true), padColor, feather, width (1.1 m), k (light), dash [7, 5], halo (.12)} */
  var SITE_STEP = 10;
  R.site = function (shape, o) {
    o = o || {}; var ring = toRing(shape), uc = (o.status || R.realStatus) === 'uc', col = o.color || R.cat, w = o.width || 1.1, y = .2;
    var pu = (o.status || R.status) === 'uc';   // the pad follows the form drawn (a finished design stands on finished ground), the outline the real status
    if (o.pad !== false) R.pad(offset(ring, 1.5), { color: isDay() ? (o.padColorDay || (pu ? '#9a8668' : '#8c8274')) : (o.padColor || (pu ? '#26221b' : '#1d1e22')), feather: o.feather, alpha: o.padAlpha == null ? (isDay() ? (pu ? .22 : .14) : null) : o.padAlpha });
    var L = R.L.light(col, o.k || 1.7), n = ring.length, dash = o.dash || [7, 5], per = dash[0] + dash[1], u = 0;
    var inner = offset(ring, w / 2), outer = offset(ring, -w / 2);
    for (var i = 0; i < n; i++) { var a = ring[i], b = ring[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      var ai = inner[i], bi = inner[(i + 1) % n], ao = outer[i], bo = outer[(i + 1) % n];
      var segs = [];   // a solid side in pieces of at most 10 m: in one piece a side of 100 to 560 m sank into uneven land and the line broke up
      if (uc) for (var c = sideCuts(l, SITE_STEP), sc = 0; sc < c; sc++) segs.push([sc / c, (sc + 1) / c]);
      if (!uc) { var s0 = (per - (u % per)) % per - per; for (var d = s0; d < l; d += per) { var t0 = Math.max(0, d) / l, t1 = Math.min(l, d + dash[0]) / l; if (t1 > t0 + Math.min(.01, .5 / l)) segs.push([t0, t1]); } }   // shortest dash half a metre: as a share of the side alone (.01) a side over 700 m lost every dash
      segs.forEach(function (sg) { var P = function (p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
        var A = P(ai, bi, sg[0]), B = P(ai, bi, sg[1]), C = P(ao, bo, sg[1]), D = P(ao, bo, sg[0]);
        var q0 = M.v(A[0], y, A[1], 0, 1, 0, 0, 0, L), q1 = M.v(B[0], y, B[1], 0, 1, 0, 1, 0, L), q2 = M.v(C[0], y, C[1], 0, 1, 0, 1, 1, L), q3 = M.v(D[0], y, D[1], 0, 1, 0, 0, 1, L);
        M.quad(q0, q1, q2, q3, 0, 1, 0); });
      u += l; }
    R.glowLine(ring, o.haloW || 9, .18, col, o.halo == null ? (uc ? .13 : .09) : o.halo, true, uc ? SITE_STEP : 0);
    R.siteRing = ring; return ring;
  };


  /* ---- finish ---- */
  /* LOD tier of a triangle: 0 always drawn; 1 hidden beyond K.lod.mid; 2 (small dressing) hidden beyond K.lod.near.
     Light sources that carry a model's look from afar (signs, LED, water, outlines, long lit strips) stay in tier 0. */
  function tierOf(k, e, th, flat) {
    if (k === KIND.CANVAS) return 2;
    if (k === KIND.SHELL) return 0;
    if (k === KIND.WATER || k === KIND.SIGN || k === KIND.LED || k === KIND.PAD || k === KIND.DECK || k === KIND.DECKTOP || k === KIND.ROOF ||
      k === KIND.ROAD || k === KIND.TURF || k === KIND.SEATS || k === KIND.HOARD) return 0;
    if (k === KIND.LIGHT && (e > 6 || flat)) return 0;
    if (k === KIND.PLANT) return e < 3.2 ? 2 : 1;
    if (e < 1.3) return 2;
    if (e < (CFG.lite ? 6 : 3.6)) return 1;
    if (th < (CFG.lite ? 2 : 1.25) && (!flat || k === KIND.TRIM) && !(k === KIND.LIGHT && e > 8)) return 1;
    return 0;
  }
  /* the model's name painted flat on a roof (off by default: the map has labels). R.roofName(ring, y, name) */
  R.roofName = function (ring, y, name, o) {
    o = o || {}; name = name || R.place.name; if (!ring || !name) return false;
    if (!ATL.map[String(name).toUpperCase().trim()] && ATL.n >= Math.floor(ATL.H / ATL.row) * 2 - 1) return false;
    var uv = K.nameUV(name), b = obb(ring), w = Math.min(b.w * .8, b.d * .8 * uv.aspect), h = w / uv.aspect; if (h < (o.min || 2.6)) return false;
    var L = R.L.sign(o.color || '#fff3e2', o.k || 1.15), c = Math.cos(b.rot), s = Math.sin(b.rot), yy = y + .3;
    var P = function (u, v) { return [b.cx + u * c - v * s, b.cy + u * s + v * c]; }, A = P(-w / 2, -h / 2), B = P(w / 2, -h / 2), Cc = P(w / 2, h / 2), D = P(-w / 2, h / 2);
    var a = M.v(A[0], yy, A[1], 0, 1, 0, uv.u0, uv.v0, L), bb = M.v(B[0], yy, B[1], 0, 1, 0, uv.u1, uv.v0, L), e = M.v(Cc[0], yy, Cc[1], 0, 1, 0, uv.u1, uv.v1, L), f = M.v(D[0], yy, D[1], 0, 1, 0, uv.u0, uv.v1, L);
    M.quad(a, bb, e, f, 0, 1, 0); return true;
  };
  R.muted = function (fn) { fn(); };   // Guide API kept for copied code: no overview muting here
  /* R.finish() -> {group, body, glow, update(t), setHover(on), setDim(k), state, offset, bounds:{r, h, x, z}, stats, spill, site}
     group holds 2 meshes (body + glow/ground), in local metres: X east, Y up, Z south (Z = -north). */
  /* the one sign of work (design first): an Under Construction model whose buildings stand over 30 m gets ONE tower crane beside
     its tallest part, its mast on open ground (or the lowest roof next to it), its jib above the top, so it never cuts through
     the model. Placed away from the west face the map looks at. Nothing for low models, for renovations (archetype), for
     models that draw a crane of their own, or when K.noCrane[id] is set. Returns the crane's spot or null. */
  K.noCrane = K.noCrane || {};
  R.workSign = function () {
    if (!R.designFirst || R.realStatus !== 'uc' || R._nCrane || K.noCrane[place.id] || /renovation/i.test(info._arch || '')) return null;   // a renovation keeps the building that stands: no crane over it
    var M0 = R.M, P = M0.p, KK = M0.k, I = M0.i, nv = M0.cnt, v, k, top = 0;
    var skip = {}; [KIND.LIGHT, KIND.LATTICE, KIND.LEAF, KIND.SIGN, KIND.CANVAS, KIND.SCAFFOLD, KIND.HOARD, KIND.PAD, KIND.ROAD, KIND.WATER, KIND.LAWN, KIND.TURF].forEach(function (q) { skip[q] = 1; });
    for (v = 0; v < nv; v++) { k = Math.round(KK[v * 4]); if (skip[k]) continue; if (P[v * 3 + 1] > top) top = P[v * 3 + 1]; }
    if (top < 30) return null;
    var b = [1e9, 1e9, -1e9, -1e9];   // the tall part, data space (x east, y north)
    for (v = 0; v < nv; v++) { k = Math.round(KK[v * 4]); if (skip[k] || P[v * 3 + 1] < top * .6) continue; var px = P[v * 3], py = -P[v * 3 + 2];
      if (px < b[0]) b[0] = px; if (py < b[1]) b[1] = py; if (px > b[2]) b[2] = px; if (py > b[3]) b[3] = py; }
    var tris = [], X0 = b[0] - 36, X1 = b[2] + 36, Y0 = b[1] - 36, Y1 = b[3] + 36;   // everything solid over 1.5 m near the tall part, to find the ground under a mast spot
    for (var t = 0; t < I.length; t += 3) { var a = I[t], bb = I[t + 1], c = I[t + 2]; k = Math.round(KK[a * 4]); if (skip[k] || k === KIND.PLANT) continue;
      var h = Math.max(P[a * 3 + 1], P[bb * 3 + 1], P[c * 3 + 1]); if (h < 1.5) continue;
      if (Math.max(P[a * 3], P[bb * 3], P[c * 3]) < X0 || Math.min(P[a * 3], P[bb * 3], P[c * 3]) > X1 || -Math.min(P[a * 3 + 2], P[bb * 3 + 2], P[c * 3 + 2]) < Y0 || -Math.max(P[a * 3 + 2], P[bb * 3 + 2], P[c * 3 + 2]) > Y1) continue;
      tris.push(P[a * 3], -P[a * 3 + 2], P[bb * 3], -P[bb * 3 + 2], P[c * 3], -P[c * 3 + 2], h); }
    function under(x, y, rr) { var m = 0; for (var i = 0; i < tris.length; i += 7) { if (tris[i + 6] <= m) continue;
      var ax = tris[i], ay = tris[i + 1], bx = tris[i + 2], by = tris[i + 3], cx = tris[i + 4], cy = tris[i + 5];
      if (Math.max(ax, bx, cx) < x - rr || Math.min(ax, bx, cx) > x + rr || Math.max(ay, by, cy) < y - rr || Math.min(ay, by, cy) > y + rr) continue;
      var d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(d) < 1e-6) continue;
      for (var q = 0; q < 5; q++) { var X = x + (q === 1 ? rr : q === 2 ? -rr : 0), Y = y + (q === 3 ? rr : q === 4 ? -rr : 0);
        var l1 = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / d, l2 = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / d;
        if (l1 >= -.01 && l2 >= -.01 && l1 + l2 <= 1.01) { m = tris[i + 6]; break; } } }
      return m; }
    var cx0 = (b[0] + b[2]) / 2, cy0 = (b[1] + b[3]) / 2, hw = (b[2] - b[0]) / 2, hd = (b[3] - b[1]) / 2, rot0 = (+info._rot || 0) * PI / 180, best = null;
    [6, 11, 18, 28].forEach(function (gap) {
      for (var i = 0; i < 8; i++) { var dx = [1, 1, 0, -1, -1, -1, 0, 1][i], dy = [0, 1, 1, 1, 0, -1, -1, -1][i];
        var x = cx0 + dx * (hw + gap), y = cy0 + dy * (hd + gap), base = under(x, y, 2.5);
        if (base > top - 18) continue;
        var wa = Math.atan2(dy, dx) + rot0, west = -Math.cos(wa);   // 1 = the crane would stand in front of the west face the map looks at
        var sc = base * 1.5 + gap * .8 + (west > .3 ? 40 * west : 0) + (dx && dy ? 3 : 0);
        if (!best || sc < best.sc) best = { sc: sc, x: x, y: y, base: base }; } });
    if (!best) return null;
    var jx = cx0 - best.x, jy = cy0 - best.y, reach = Math.hypot(jx, jy) + Math.max(hw, hd) * .7 + 4, jib = Math.max(30, Math.min(62, reach));
    var H = top + Math.max(7, top * .07) - best.base;
    M0.ao = 0; M0.cor = null;
    R.crane(best.x, best.y, { y0: best.base, h: H, jib: jib, rot: Math.atan2(jy, jx) });
    return best;
  };
  R.finish = function () {
    try { R.workSign(); } catch (e) { console.error('DevKit ' + place.id + ': sign of work: ' + e.message); }
    if (R._autoHoist && !R._nHoist) R._autoHoist.forEach(function (h) { R.hoist(h[0], h[1], h[2], h[3], h[4], { _auto: true }); });
    var M2 = R.M, nv = M2.cnt, g = new T.BufferGeometry(), P = M2.p, I = M2.i, KK = M2.k;
    if (!nv) { R.box(0, 0, 0, .01, .01, .01, 0, R.L.light('#000', 0)); nv = M2.cnt; }
    var tiers = [[], [], []];
    for (var t = 0; t < I.length; t += 3) {
      var a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      var e = Math.max(Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]), Math.hypot(P[b] - P[c], P[b + 1] - P[c + 1], P[b + 2] - P[c + 2]), Math.hypot(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]));
      var ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      var ar2 = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), th = ar2 / Math.max(e, 1e-6);
      tiers[tierOf(Math.round(KK[I[t] * 4]), e, th, Math.abs(M2.n[I[t] * 3 + 1]) > .9)].push(I[t], I[t + 1], I[t + 2]);
    }
    var idx = tiers[0].concat(tiers[1], tiers[2]), i;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
    // normals as floats: three's geometry.translate / rotate / applyMatrix4 (which models call after finish) rewrite normals as
    // unit floats, and an 8-bit normal array truncates every sloped normal to zero (black faces)
    var nn = new Float32Array(nv * 3); for (i = 0; i < nv * 3; i++) nn[i] = M2.n[i];
    g.setAttribute('normal', new T.BufferAttribute(nn, 3));
    g.setAttribute('aUv', new T.BufferAttribute(new Float32Array(M2.u), 2));
    g.setAttribute('aCor', new T.BufferAttribute(new Float32Array(M2.e), 2));
    g.setAttribute('aK', new T.BufferAttribute(new Float32Array(KK), 4));
    var cc = new Uint8Array(nv * 3); for (i = 0; i < nv * 3; i++) cc[i] = Math.round(Math.max(0, Math.min(1, M2.c[i])) * 255);
    g.setAttribute('aCol', new T.BufferAttribute(cc, 3, true));
    var aa = new Uint8Array(nv * 4); for (i = 0; i < nv * 4; i++) aa[i] = Math.round(Math.max(0, Math.min(1, M2.a[i])) * 255);
    g.setAttribute('aAlb', new T.BufferAttribute(aa, 4, true));
    g.setAttribute('aRid', new T.BufferAttribute(new Uint8Array(nv), 1));
    g.setAttribute('aRf', new T.BufferAttribute(new Uint8Array(M2.rfa.slice(0, nv)), 1));
    g.setIndex(new T.BufferAttribute(nv > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    g.userData.lod = [tiers[0].length, tiers[0].length + tiers[1].length, idx.length]; g.userData.r0 = g.boundingSphere.radius;
    var acc = new T.Color(R.hex).convertSRGBToLinear(), st = new T.Vector4(acc.r, acc.g, acc.b, 0), off = new T.Vector4(0, 0, 0, 0);
    var body = new T.Mesh(g, bodyFor([st], [off])); body.name = place.id + ':body'; body.onBeforeRender = lodHook; body.userData.noPick = true;
    var group = new T.Group(); group.name = 'devmodel:' + place.id; group.add(body);
    var gmesh = null, G = R.G;
    if (G.cnt) {
      var gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(new Float32Array(G.p), 3));
      gg.setAttribute('aG', new T.BufferAttribute(new Float32Array(G.g), 4)); gg.setAttribute('aQ', new T.BufferAttribute(new Float32Array(G.q), 2));
      gg.setAttribute('aM', new T.BufferAttribute(new Float32Array(G.m), 1)); gg.setAttribute('aRid', new T.BufferAttribute(new Uint8Array(G.cnt), 1));
      gg.setIndex(new T.BufferAttribute(new Uint32Array(G.i), 1)); gg.computeBoundingSphere();
      gmesh = new T.Mesh(gg, glowFor([st], [off])); gmesh.renderOrder = 2; gmesh.name = place.id + ':glow'; gmesh.userData.noPick = true; group.add(gmesh);
    }
    var bb = g.boundingBox, bx = (bb.min.x + bb.max.x) / 2, bz = (bb.min.z + bb.max.z) / 2, rr = 0, pp = g.attributes.position.array;
    for (i = 0; i < pp.length; i += 3) rr = Math.max(rr, Math.hypot(pp[i] - bx, pp[i + 2] - bz));
    return {
      id: place.id, group: group, body: body, glow: gmesh, state: st, lift: off, spill: R.spill, site: R.siteRing || null, pools: R.pools,
      update: function (tt) { SHARED.uTime.value = tt; },
      setHover: function (on) { stateSet(st, on ? 1 : 0, null); },
      setDim: function (k) { stateSet(st, null, Math.max(0, Math.min(1, +k || 0))); },
      bounds: { r: Math.max(20, rr), h: bb.max.y, x: bx, z: bz },
      stats: { calls: 1 + (gmesh ? 1 : 0), tris: I.length / 3 + G.i.length / 3, verts: nv, lod: g.userData.lod.map(function (n) { return n / 3; }) }
    };
  };
  return R;
};

/* the scene's ground light map, if a host hands one over: DevKit.lightMap(texture, Vector4(x0, z0, x1, z1)) */
var LMU = { uLM: { value: null }, uLMBox: { value: new T.Vector4(0, 0, 1, 1) }, uLMOn: { value: 0 }, uLite: { value: 0 } };
K.lightMap = function (tex, box) { if (tex && box) { LMU.uLM.value = tex; LMU.uLMBox.value = box; LMU.uLMOn.value = 1; } };
/* Window textures, baked once (the Guide's): rgb = lit room light, a = glass coverage. */
var WIN = null;
function winTextures() {
  if (WIN) return WIN; var r = rng(911), pal = [[255, 150, 70], [255, 170, 95], [255, 190, 125], [255, 214, 170], [235, 228, 215], [150, 175, 255]];
  function roomCol() { var t = r(), c = t < .5 ? pal[0] : t < .72 ? pal[1] : t < .86 ? pal[2] : t < .94 ? pal[3] : t < .985 ? pal[4] : pal[5], b = .38 + .62 * r() * r() + .15 * r();
    return 'rgba(' + Math.round(c[0] * b) + ',' + Math.round(c[1] * b) + ',' + Math.round(c[2] * b) + ',1)'; }
  function lit(cx, cy) { var cl = Math.sin(cx * .9 + cy * 1.7) * .5 + .5; return r() < .2 + .16 * cl; }
    function mk(draw) { var c = document.createElement('canvas'); c.width = c.height = 1024; var g = c.getContext('2d'); g.clearRect(0, 0, 1024, 1024); draw(g);
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.generateMipmaps = true; return t; }
  var stone = mk(function (g) {
    for (var fy = 0; fy < 32; fy++) for (var bx = 0; bx < 32; bx++) { var x = bx * 32, y = (31 - fy) * 32;
      g.fillStyle = 'rgba(0,0,0,1)'; g.fillRect(x + 7, y + 3, 18, 18);
      if (lit(bx, fy)) { var cw = r() < .3 ? 18 : 8 + Math.floor(r() * 10), cx0 = x + 7 + Math.floor((18 - cw) * r()); g.fillStyle = roomCol(); g.fillRect(cx0, y + 3, cw, 18); } }
  });
  var glass = mk(function (g) {
    for (var fy = 0; fy < 32; fy++) { var y = (31 - fy) * 32;
      g.fillStyle = 'rgba(0,0,0,1)'; g.fillRect(0, y, 1024, 23);
      for (var m = 0; m < 64; m++) g.clearRect(m * 16, y, 1, 23);
      for (var rx = 0; rx < 16; rx++) if (lit(rx * 3, fy) && r() < .85) { var w = r() < .4 ? 63 : 18 + Math.floor(r() * 40), x0 = rx * 64 + 1 + Math.floor((63 - w) * r()); g.fillStyle = roomCol(); g.fillRect(x0, y, w, 23); for (var m2 = rx * 4; m2 < rx * 4 + 4; m2++) g.clearRect(m2 * 16, y, 1, 23); }
    }
  });
  WIN = { stone: stone, glass: glass }; return WIN;
}
/* uniforms every model shares (textures, time, light map); each material adds its own uRes / uOff arrays */
var SU = null;
function sharedU() {
  if (SU) return SU;
  SU = { uWinS: { value: winTextures().stone }, uWinG: { value: winTextures().glass }, uTime: SHARED.uTime, uAtlas: { value: atlas().tex }, uLM: LMU.uLM, uLMBox: LMU.uLMBox, uLMOn: LMU.uLMOn, uLite: LMU.uLite };
  LMU.uLite.value = CFG.lite ? 1 : 0;
  var g = CFG.ground;
  if (g && g.lm && g.ao && g.box) { K.lightMap(g.lm, g.box); SU.uAO = { value: g.ao }; SU.uLMS = { value: g.lms || 3 }; SU.uAmb = { value: g.amb || new T.Vector3(.12, .135, .18) }; }
  return SU;
}
function bodyFor(states, offs) { return bodyMaterial(Object.assign({}, sharedU(), { uRes: { value: slotArr(states) }, uOff: { value: slotArr(offs) } })); }
function glowFor(states, offs) { return glowMaterial({ uTime: SHARED.uTime, uRes: { value: slotArr(states) }, uOff: { value: slotArr(offs) } }); }
var _lv = new T.Vector3();
function lodHook(renderer, scene, cam) {
  var g = this.geometry, L = g.userData.lod; if (!L) return; var bs = g.boundingSphere;
  _lv.copy(bs.center).applyMatrix4(this.matrixWorld); var d = Math.max(0, _lv.distanceTo(cam.position) - Math.min(g.userData.r0 || bs.radius, 900)) / (K.lod.scale || 1);
  g.drawRange.count = (d > K.lod.mid || cam.userData.lod0) ? L[0] : d > K.lod.near ? L[1] : L[2];
}
K.lodHook = lodHook;

/* merge finished models into a few draw calls (optional, for the engine): list = [{r: finish() result, matrix: Matrix4}]
   (matrix defaults to r.group.matrixWorld: where the model stands). Models are grouped NB at most (o.per, default 8) per
   mesh by position; each keeps hover, dim and its own height (the matrix's y translation goes to uOff, so vH stays the
   height above the model's base). Returns a Group (add it to the scene); the models' own meshes are removed and freed. */
K.merge = function (list, o) {
  o = o || {}; var per = Math.min(NB, o.per || 8), out = new T.Group(); out.name = 'devmodels';
  var items = list.filter(function (x) { return x && x.r && x.r.body; }).map(function (x) {
    if (!x.matrix) x.r.group.updateMatrixWorld(true); var m = (x.matrix || x.r.group.matrixWorld).clone(); return { r: x.r, m: m, x: m.elements[12], z: m.elements[14] }; });
  items.sort(function (a, b) { return a.z - b.z || a.x - b.x; });
  var bands = Math.max(1, Math.round(Math.sqrt(items.length / per))), rows = [];
  for (var bi = 0; bi < bands; bi++) rows.push(items.slice(Math.floor(bi * items.length / bands), Math.floor((bi + 1) * items.length / bands)).sort(function (a, b) { return a.x - b.x; }));
  rows.forEach(function (row) {
    for (var s0 = 0; s0 < row.length; s0 += per) {
      var ch = row.slice(s0, s0 + per), sts = ch.map(function (c) { return c.r.state; }), ofs = ch.map(function (c) { c.r.lift.x = c.m.elements[13]; return c.r.lift; });
      var bg = mergeGeos(ch.map(function (c) { return c.r.body.geometry; }), ch.map(function (c) { return c.m; }), ['position', 'normal', 'aUv', 'aK', 'aCol', 'aAlb', 'aRid', 'aCor', 'aRf'], true);
      bg.userData.r0 = bg.boundingSphere.radius; var bm = new T.Mesh(bg, bodyFor(sts, ofs)); bm.onBeforeRender = lodHook; bm.name = 'devmodels:' + ch.map(function (c) { return c.r.id; }).join(','); out.add(bm);
      var gl = ch.filter(function (c) { return c.r.glow; });
      if (gl.length) { var ggm = mergeGeos(gl.map(function (c) { return c.r.glow.geometry; }), gl.map(function (c) { return c.m; }), ['position', 'aG', 'aQ', 'aM', 'aRid'], false, gl.map(function (c) { return ch.indexOf(c); }));
        var gm = new T.Mesh(ggm, glowFor(sts, ofs)); gm.renderOrder = 2; gm.name = bm.name + ':glow'; out.add(gm); }
    }
  });
  items.forEach(function (x) { [x.r.body, x.r.glow].forEach(function (m) { if (m) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); } }); });
  return out;
};
function mergeGeos(geos, mats, names, lod, ridOf) {
  var nv = 0, tiers = [[], [], []], v3 = new T.Vector3(), nm = new T.Matrix3(); geos.forEach(function (g) { nv += g.attributes.position.count; });
  var g = new T.BufferGeometry(), off = 0;
  names.forEach(function (n) {
    var a0 = geos[0].attributes[n], Arr = n === 'normal' ? Float32Array : a0.array.constructor, arr = new Arr(nv * a0.itemSize), o = 0;
    geos.forEach(function (q, gi) { var src = q.attributes[n].array, cnt = q.attributes.position.count, m = mats[gi];
      if (n === 'position') { var me = m.clone(); me.elements[13] = 0; for (var i = 0; i < cnt; i++) { v3.set(src[i * 3], src[i * 3 + 1], src[i * 3 + 2]).applyMatrix4(me); arr[o + i * 3] = v3.x; arr[o + i * 3 + 1] = v3.y; arr[o + i * 3 + 2] = v3.z; } }
      else if (n === 'normal') { nm.getNormalMatrix(m); var dv = q.attributes.normal.normalized ? 127 : 1; for (var j = 0; j < cnt; j++) { v3.set(src[j * 3] / dv, src[j * 3 + 1] / dv, src[j * 3 + 2] / dv).applyMatrix3(nm).normalize(); arr[o + j * 3] = v3.x; arr[o + j * 3 + 1] = v3.y; arr[o + j * 3 + 2] = v3.z; } }
      else if (n === 'aRid') { for (var k = 0; k < cnt; k++) arr[o + k] = ridOf ? ridOf[gi] : gi; }
      else arr.set(src, o);
      o += src.length; });
    g.setAttribute(n, new T.BufferAttribute(arr, a0.itemSize, n === 'normal' ? false : a0.normalized));
  });
  geos.forEach(function (q) {
    var ix = q.index.array, L = lod && q.userData.lod ? q.userData.lod : [ix.length, ix.length, ix.length];
    for (var t = 0; t < ix.length; t++) { var k = t < L[0] ? 0 : t < L[1] ? 1 : 2; tiers[k].push(ix[t] + off); }
    off += q.attributes.position.count;
  });
  var idx = tiers[0].concat(tiers[1], tiers[2]);
  g.setIndex(new T.BufferAttribute(nv > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
  if (lod) g.userData.lod = [tiers[0].length, tiers[0].length + tiers[1].length, idx.length];
  g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}

function mixHex(a, b, t) { var c = new T.Color(a).lerp(new T.Color(b), t); return '#' + c.getHexString(); }
K.mixHex = mixHex;
K.version = 1;

/* ============================ the model registry ============================ */
/* one file per project, app/models/p-<id>.js:
     VDMModels.define('<id>', { name, archetype, status, clear, rot, note, build: function (K, info) { var R = K.begin(info); ...; return R.finish(); } })
   VDMModels.build(id, info) runs it. info (from app/data/projects.json): id, name, category, status, description; color is
   filled from the category. The result is finish()'s object plus def, rot (degrees, the placer turns the group by it),
   clear (metres of ground to clear of ordinary city around the map point) and ms (build time). */
var VM = window.VDMModels = window.VDMModels || {};
VM.defs = VM.defs || {};
VM.define = function (id, def) { def = def || {}; def.id = String(id); VM.defs[def.id] = def; return def; };
VM.has = function (id) { return !!VM.defs[String(id)]; };
VM.file = function (id) { return 'p-' + String(id) + '.js'; };
VM.build = function (id, info) {
  var d = VM.defs[String(id)]; if (!d || typeof d.build !== 'function') return null;
  info = Object.assign({ id: String(id), name: d.name || '', status: d.status || 'Planned' }, info || {});
  info._rot = d.rot || 0; info._arch = d.archetype || '';   // the turn the placer gives the model, so the kit's sign of work can keep off the face the map looks at
  if (!info.color) info.color = CAT[info.category] || CAT[d.category] || '#5ba727';
  var t0 = (window.performance ? performance.now() : 0), r;
  try { r = d.build(K, info); } catch (e) { console.error('VDMModels ' + id + ' failed: ' + (e && e.stack || e)); return null; }
  if (!r || !r.group) { console.error('VDMModels ' + id + ': build did not return R.finish()'); return null; }
  r.def = d; r.rot = d.rot || 0; r.clear = d.clear != null ? d.clear : Math.round(r.bounds.r); r.ms = (window.performance ? performance.now() : 0) - t0;
  /* placement: offset [east, north] metres from the record's map point, in true map directions whatever rot is (the placer
     turns the model's parent group by rot; the model's own group is moved so the turn happens about the model, then it
     stands at the offset), and scale (1). r.offset and r.scale report them; r.group.matrixWorld includes both once placed. */
  var off = d.offset || [0, 0], sc = d.scale || 1;
  if (off[0] || off[1] || sc !== 1) {
    var pv = new T.Vector3(+off[0] || 0, 0, -(+off[1] || 0)).applyAxisAngle(new T.Vector3(0, 1, 0), -r.rot * Math.PI / 180);
    r.group.position.copy(pv); r.group.scale.setScalar(sc); r.group.updateMatrix();
  }
  r.offset = [+off[0] || 0, +off[1] || 0]; r.scale = sc;
  r.group.userData.devmodel = String(id);
  return r;
};
})();

