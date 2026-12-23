/*
 * resortkit.js - a small kit for modelling Las Vegas resorts from real OSM footprints.
 * Plain script, three.js r128 global THREE. Defines window.ResortKit. No lights, cameras or DOM.
 *
 * ---------------------------------------------------------------------------------------------
 * HOW IT WORKS
 *   A builder (see js/resorts-centre.js) calls R = ResortKit.begin(ctx, opts), adds parts with R.*,
 *   and returns R.finish(). Everything a resort adds goes into ONE merged opaque mesh (a single
 *   MeshStandardMaterial whose shader picks the look per vertex: floodlit stone, tinted glass, LED,
 *   podium, roofs, plant, pools, decks, signs...) plus ONE additive "glow" mesh (light pools on the
 *   ground). So every resort costs 2 draw calls, whatever you add. All resorts share one shader
 *   program and one name-sign atlas texture; each resort has its own small uniform set (hover, dim).
 *
 *   Coordinates: pass DATA space (x east, y north, metres) and heights in metres. The kit writes
 *   SCENE WORLD space (X = x, Y = up, Z = -y). Rotations "rot" are radians, counter-clockwise
 *   from east seen from above (same sense as the contract's degrees).
 *
 * ---------------------------------------------------------------------------------------------
 * API (R = ResortKit.begin(ctx, {color:'#hex'}))
 *   footprints  R.fps             every footprint of the place: {i, o:ring(CCW), h:[holes CW], b, t, kind, roof, c:[cx,cy], area}
 *               R.at(x, y)        the footprint containing (x,y) (tallest), else nearest within 30 m, else null
 *               R.byIndex(i)      footprint by its original index in data.buildings
 *               R.ground(fp)      height of whatever this footprint stands on (0, or the roof under a b>0 part)
 *   masses      R.mass(fp, o)     extrude a footprint and dress it. o (all optional):
 *                 facade: 'stone'|'glass'|'led'|'podium'|'parking'|'plain'   (default from fp.kind/height)
 *                 color: accent hex for this mass (default the place colour)   lit: share of lit windows (.32)
 *                 top, base: override heights.   crown: height of the lit crown zone (towers ~ 6 to 12 m)
 *                 parapet: m (default 1.2 towers, .9 low).  cornice: true | {h, out}  projecting lit cornice
 *                 setbacks: [{at: y, inset: m}, ...]   podium: {h: m, facade: 'podium'}  (lower floors differ)
 *                 roof: 'flat' (membrane + plant) | 'none' | {type:'slope'|'mansard', h, inset, color, dormers, pattern}
 *                 plant: density (1 = normal), clear: [[x,y,r],...] keep plant out, skylights: count, helipad: true
 *               R.autoAll()       build every footprint not used yet with sensible defaults (domes, canopies,
 *                                 parking decks, podiums, towers). ALWAYS call this last so nothing goes missing.
 *               R.use(fp)         mark a footprint as handled by your own code (skipped by autoAll)
 *   roofs       R.slope(ring, y, h, inset, look)        sloped band (hip / mansard / pavilion roofs)
 *               R.mansard(ring, y, h, inset, {color, dormers:true})
 *               R.hip(cx,cy,w,d,rot,y,h,look)  R.gable(cx,cy,len,w,rot,y,h,look,{pediment:look})
 *               R.dome(x,y,r,y0,h,look)  R.cone(x,y,r,y0,h,look)  R.cupola(x,y,r,y0,{drum,dome,color})
 *               R.barrel(cx,cy,len,w,rot,y0,h,look)    R.temple(cx,cy,w,d,rot,y0,colH,{cols})
 *               R.plant(ring, holes, y, {density, clear}) R.helipad(x,y,r,y)
 *   grounds     R.pool(ring, y)   R.deck(ring, holes, y)   R.lawn(ring, holes, y)   R.loungers(poolRing, y)
 *               R.cabanas(x,y,rot,n,y0)  R.hedge(points, y)  R.canopy(ring, y0, y1)  (porte-cochere + light pool)
 *               R.drive(points, w, y)    R.jets(x,y,r,y0,n)  (fountain jets)
 *   signs       R.pylon(x,y,rot,{h,w,name})   R.wallSign(ring, yTop, [dx,dy], {h})   R.roofSign(x,y,y0,rot,w,h)
 *   glow        R.glow(x,y,y0, rx,ry,rot, hex, k)   soft additive light pool
 *   primitives  R.box(cx,cy,y0,w,d,h,rot,look,topLook)  R.cyl(x,y,r,y0,y1,seg,look,capLook)
 *               R.lathe(x,y,[[r,y],...],seg,look)  R.walls(ring,y0,y1,look,vBase)  R.cap(ring,holes,y,look)
 *   looks       R.look(kind, hex, p1, p2, p3)   kinds in ResortKit.KIND; shortcuts R.L.trim(k,hex), R.L.tile(hex,pattern),
 *               R.L.light(hex,k), R.L.glassRoof(hex), R.L.roof(), R.L.plant(), R.L.led(mode,hex), R.L.canvas(hex)
 *               R.facade(type, {H, crown, lit, color})  facade look for custom walls
 *   finish      R.finish() -> {group, update(t,dt), setHover(on), setDim(k), bounds:{r,h,x,z}, stats:{calls,tris}}
 *
 * LIGHT LEVELS (linear, before ACES; bloom threshold .78 on tone-mapped output)
 *   floodlit stone peaks ~.6 at the base and under the crown, ~.2 between; lit windows ~.8;
 *   trims/cornice lines, LED, pools, signs 1.0 to 2.0 (true light sources). Roofs stay dark matte.
 *
 * WORKED EXAMPLE (a resort with one tower, a casino podium, a pool and a sign)
 *   StripResorts.builders['my-resort'] = function (ctx) {
 *     var R = ResortKit.begin(ctx, {color: '#f3b847'});
 *     var tower = R.at(120, -280);                          // footprint under this point
 *     if (tower) R.mass(tower, {facade:'stone', crown:8, cornice:true,
 *                               roof:{type:'mansard', h:9, inset:3, color:ResortKit.C.slate, dormers:true}});
 *     var casino = R.at(60, -330);
 *     if (casino) R.mass(casino, {facade:'podium', clear:[[30,-281,45]]});   // keep plant away from a hero
 *     var deckRing = [[150,-345],[216,-345],[216,-385],[150,-385]];
 *     R.deck(deckRing, [], 9.05);
 *     R.pool(ResortKit.rect(183,-365,30,12,0), 9.05); R.loungers(ResortKit.rect(183,-365,30,12,0), 9.05);
 *     R.pylon(-10, -380, Math.PI/2, {h:26, name:ctx.place.name});
 *     R.autoAll();                                          // everything else, so nothing is missing
 *     return R.finish();
 *   };
 *
 * HELPERS on ResortKit: rect(cx,cy,w,d,rot) -> ring; circle(cx,cy,r,n) -> ring; offset(ring,d) (+ = inward
 *   for CCW rings); obb(ring) -> {cx,cy,w,d,rot}; inRing(pt,ring); area(ring); C (palette hex strings); KIND.
 * ---------------------------------------------------------------------------------------------
 */
(function () {
'use strict';
if (!window.THREE) return;
var T = THREE, PI = Math.PI, TAU = PI * 2;
var K = window.ResortKit = {};

var KIND = K.KIND = { ROOF: 0, TRIM: 1, PLANT: 2, STONE: 3, GLASS: 4, LED: 5, PODIUM: 6, LIGHT: 7, WATER: 8, DECK: 9,
  TILE: 10, GLASSROOF: 11, LAWN: 12, PAD: 13, PARKING: 14, SIGN: 15, DECKTOP: 16, PLAIN: 17, CANVAS: 18 };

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
function triangulate(outer, holes) {
  var c = outer.map(function (p) { return new T.Vector2(p[0], p[1]); });
  var hs = (holes || []).map(function (h) { return h.map(function (p) { return new T.Vector2(p[0], p[1]); }); });
  var f; try { f = T.ShapeUtils.triangulateShape(c, hs); } catch (e) { return []; }
  var all = c.concat.apply(c, hs), out = [];
  f.forEach(function (t) { var A = all[t[0]], B = all[t[1]], D = all[t[2]]; if (A && B && D) out.push([[A.x, A.y], [B.x, B.y], [D.x, D.y]]); });
  return out;
}
K.rect = rect; K.circle = circle; K.offset = offset; K.obb = obb; K.inRing = inRing; K.area = function (r) { return Math.abs(area(r)); };
K.centroid = centroid; K.clean = clean; K.orient = orient; K.triangulate = triangulate;

/* small seeded rng */
function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/* ============================ name-sign atlas (shared) ============================ */
/* the shared name atlas: 2 columns of 96 px rows. 4096 tall on desktop (84 names), 2048 on phones (42, minor roof names skipped there).
   The last cell stays black: a name registered past capacity gets it (no text) instead of overwriting an earlier name. */
var ATL = { W: 2048, H: (window.VX && VX.LITE) ? 2048 : 4096, row: 96, col: 1024, canvas: null, ctx: null, tex: null, n: 0, map: {} };
function atlas() {
  if (ATL.tex) return ATL;
  var c = document.createElement('canvas'); c.width = ATL.W; c.height = ATL.H;
  var g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, ATL.W, ATL.H);
  ATL.canvas = c; ATL.ctx = g; ATL.tex = new T.CanvasTexture(c); ATL.tex.anisotropy = 8; ATL.tex.minFilter = T.LinearMipmapLinearFilter;
  return ATL;
}
/* draws the text once in plain neutral type; returns {u0,v0,u1,v1,aspect} */
/* places renamed since the data: their painted, wall and pylon text is left blank */
K.noSignText = { cromwell: 1 };
K.nameUV = function (text) {
  text = String(text || '').toUpperCase().trim(); var A = atlas();
  if (A.map[text]) return A.map[text];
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
  A.map[text] = r; return r;
};

/* ============================ shared uniforms and shaders ============================ */
var MAXR = 64;
var SHARED = { uTime: { value: 0 }, uRes: { value: [] }, uGrow: { value: [] }, uShift: { value: [] }, uWide: { value: 0 }, slot: 0 };
for (var si = 0; si < MAXR; si++) { SHARED.uRes.value.push(new T.Vector4(.8, .7, .5, 0)); SHARED.uGrow.value.push(new T.Vector4(0, 0, 1, 1)); SHARED.uShift.value.push(new T.Vector4(0, 0, 0, 0)); }
/* LEGIBLE OVERVIEW: as the camera pulls back (VX.wide 0..1) each property grows about its own ground centre (footprint S, height H)
   and its edges sharpen; properties that are not among the Strip's named resorts are muted instead. One table, tuned by eye. */
var GROW = K.GROW = {   // [footprint, height]; west side (near row from the overview) grows little and slides back from the Blvd
  'bellagio': [1.12, 1.18], 'excalibur': [1.15, 1.2], 'caesars-palace': [1.12, 1.18], 'luxor': [1.1, 1.15], 'treasure-island': [1.12, 1.2],
  'park-mgm': [1.1, 1.15], 'new-york-new-york': [1.12, 1.2], 'cosmopolitan': [1.08, 1.12], 'aria': [1.08, 1.12], 'mandalay-bay': [1.1, 1.18],
  'resorts-world': [1.08, 1.15], 'circus-circus': [1.15, 1.25], 'trump': [1.08, 1.15],
  'paris': [1.2, 1.75], 'planet-hollywood': [1.18, 1.65], 'flamingo': [1.2, 1.75], 'linq': [1.3, 2.0], 'harrahs': [1.3, 2.0], 'horseshoe': [1.3, 1.95],
  'sahara': [1.2, 1.9], 'mgm-grand': [1.12, 1.55], 'venetian': [1.14, 1.55], 'palazzo': [1.1, 1.45], 'wynn': [1.1, 1.4], 'encore': [1.1, 1.4],
  'fontainebleau': [1.1, 1.35], 'strat': [1.15, 1.4]
};
var WEST = { 'bellagio': 1, 'excalibur': 1, 'caesars-palace': 1, 'luxor': 1, 'treasure-island': 1, 'park-mgm': 1, 'new-york-new-york': 1, 'cosmopolitan': 1,
  'aria': 1, 'mandalay-bay': 1, 'resorts-world': 1, 'circus-circus': 1, 'trump': 1 };
var GROW_DEF = [1, 1], MUTED_MARK = 10;  // uGrow.w = H + 10 when the property is muted at wide zoom
K.wide = function () { return SHARED.uWide.value; };
/* per-resort state lives in one shared uniform array (accent rgb, w = dim + 2*hover), indexed per vertex by aRid,
   so any number of resorts can be merged into a few draw calls and still hover and dim one by one */
function slotSet(i, acc, hov, dim) { var v = SHARED.uRes.value[i]; if (acc) v.set(acc.r, acc.g, acc.b, v.w); if (hov != null || dim != null) {
  var h = hov != null ? hov : (v.w >= 1.5 ? 1 : 0), d = dim != null ? dim : v.w - (v.w >= 1.5 ? 2 : 0); v.w = d + 2 * h; } }
/* distance LOD: triangles of small dressing are sorted to the end of the index; the body draws fewer of them far away */
K.lod = { near: 520, mid: 1350, scale: 1 };
/* light spill from screens onto the ground: {x,y,r,c,k}; the scene paints these into its ground light map */
K.spill = [];
/* every pool ring drawn by any builder in this page (see R.pool); the scene draws only water nobody drew */
K.poolReg = [];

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
  'uniform sampler2D uWinS;uniform sampler2D uWinG;uniform float uTime;uniform sampler2D uAtlas;uniform float uLMOn;uniform float uLite;uniform float uWide;varying float vMute;varying vec2 vCor;varying vec4 vRes;',
  '__GROUND__',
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
  '#ifdef K_SKYREFL\nvec3 kAmb(vec3 N){return skyLight(N)*.4;}\n#else\n',
  'vec3 kAmb(vec3 N){vec3 s=kSky();vec3 a=s*mix(vec3(.17,.165,.16),vec3(.36,.36,.4),max(N.y,0.));return mix(a,s*vec3(.32,.24,.15),max(-N.y,0.));}',
  '#endif',
  // night environment seen in glass: dusk sky above, the lit city below (the ground light map seen in the mirror)
  'vec3 kBounce(vec2 p){vec3 l=kLM(p);return mix(vec3(dot(l,vec3(.3,.5,.2)))*vec3(1.,.8,.62),l,.12);}',
  'vec3 kEnv(vec3 R){float y=R.y;',
  ' vec3 sky=mix(vec3(.11,.16,.32),vec3(.025,.05,.15),smoothstep(0.,.55,y));',
  '#ifdef K_SKYREFL\n sky=skyRefl(R);\n#endif\n',
  ' sky+=vec3(.12,.06,.03)*exp(-max(y,0.)*9.)*(.3+.7*smoothstep(-.6,.9,-R.x));',
  ' float t=min(clamp(vWP.y,1.,400.)/max(-y,.03),700.);vec2 g=vec2(vWP.x+R.x*t,-(vWP.z+R.z*t));',
  ' vec3 gnd=vec3(.008,.007,.007)+vec3(.05,.03,.012)*exp(min(y,0.)*7.)+kSky()*vec3(.08,.075,.07)*(.4+.6*exp(min(y,0.)*2.5))*(1.+1.6*exp(-vWP.y/70.))+(kBounce(g)+kBounce(g+R.xz*vec2(60.,-60.)))*.4;',
  ' return mix(gnd,sky,smoothstep(-.02,.02,y));}',
  // ---------------- hotel rooms ----------------
  // occupancy: clustered (three bays by two floors), a per-floor bias, a per-room draw; thresholded to the lit share
  'float kThr(float s){return .5+.377*(.5-s);}',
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
  ' float bay=3.7+.7*fract(seed*7.13),fl=3.08+.22*fract(seed*3.71),g0=fb>1.?fb+.6:6.6,top=H-cz;',
  ' vec2 g=vec2(u/bay,(v-g0)/fl);vec2 fw=fwidth(g);vec2 id=floor(g),f=fract(g);float mf=max(fw.x,fw.y);',
  ' float blank=step(1.01,share),zone=step(g0,v)*step(v,top-.4)*(1.-blank);',
  ' float pn=4.+floor(fract(seed*5.3)*3.),pier=step(pn-.5,mod(id.x+floor(seed*11.),pn))*step(.4,fract(seed*2.9));',
  // style 1, Bellagio (photos): two bays of windows, then a broad pier, so the lower floors read as tall vertical stripes; a pale
  // cornice band on a floor line about two thirds up, lit from under it; above the band wider windows with no piers, arched on
  // the top floor; panel to panel the stucco varies a little and darkens in a streak under each sill
  ' float bU=0.,bB=0.,vb=1e5,arch=0.,pv=1.;',
  ' if(sty>.5){vb=g0+floor((top-g0)*.7/fl+.5)*fl;bU=step(vb+1.9,v);float pu=u/(3.*bay);pier=kband(fract(pu),.6667,.9999,fwidth(pu))*(1.-bU);',
  '  bB=kband(v,vb,vb+1.9,fwidth(v));zone*=1.-step(vb-.15,v)*step(v,vb+2.05);arch=step(top-fl,v)*bU;',
  '  pv=mix(.93+.14*kh(vec2(floor(pu),floor((v-g0)/(fl*5.)))+seed*3.1),1.,smoothstep(.25,.7,mf));}',
  ' float det=1.-smoothstep(.07,.16,mf),mid=smoothstep(.2,.5,mf);',
  ' float vv=max(v-fb,0.),S=8.+3.*fract(seed*9.7),fu=u/S,i0=floor(fu),d0=(fu-i0)*S,d1=S-d0,sp=.9+vv*.3;',
  ' float bm=((.55+.9*kh(vec2(i0,seed*31.)))*exp(-d0*d0/(sp*sp))+(.55+.9*kh(vec2(i0+1.,seed*31.)))*exp(-d1*d1/(sp*sp)))*S/(sp*1.772);',
  ' bm=mix(min(bm,3.),1.,smoothstep(.12,.4,fwidth(fu)));',
  ' float wash=(.36/(1.+vv*vv/420.))*mix(1.,bm*(.85+.3*kh(vec2(i0,seed*5.))),exp(-vv/32.))*step(fb-.3,v);',
  ' float cw=cz>.5?.34*smoothstep(top-15.,top-.5,v)*(1.-.35*smoothstep(top,H,v))*mix(.7+.6*kh(vec2(floor(u/6.),seed*7.)),1.,smoothstep(.15,.45,fwidth(u/6.))):0.;',
  ' float ao=(1.-.5*exp(-vv/2.4))*(1.-.45*cao);',
  ' vec3 lt=L*(wash+cw)*wk*(1.-.35*cao)+(kAmb(N)+kBounce(vec2(vWP.x,-vWP.z))*.35*exp(-vWP.y/18.))*ao;',
  ' vec3 wall=alb*lt*(1.+(sty>.5?.2:.12)*pier)*pv;',
  ' if(sty>.5){wall*=1.+.3*bB;wall+=alb*L*wk*.22*smoothstep(vb-9.,vb-.2,v)*step(v,vb);}',
  ' wall*=1.-.22*kline(f.y-.985,.045,fw.y)*det*zone;',
  ' vec2 lo=vec2(.21,.33),hi=vec2(.79,.9);if(bU>.5){lo.x=.12;hi.x=.88;}vec2 glo=lo+vec2(.035,.03),ghi=hi-vec2(.035,.06);',
  ' float op=kbox(f,lo,hi,fw)*zone*(1.-pier),gl=kbox(f,glo,ghi,fw),head=kband(f.y,ghi.y,hi.y,fw.y);',
  ' if(arch>.5){float ar=1.-smoothstep(1.-fw.x*4.,1.+fw.x*4.,length(vec2((f.x-.5)/(hi.x-.5),max(f.y-(hi.y-.3),0.)/.3)));op*=ar;gl*=ar;}',
  ' if(sty>.5){wall*=1.-.1*det*(1.-pier)*zone*step(f.y,lo.y)*(1.-smoothstep(0.,.28,lo.y-f.y));}',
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
  ' float zT=zone*(1.-step(.5,sty)*pier);vec3 texE=wsh*(1.-wt.a*zT)+(wall*.1+refl+vec3(.003))*wt.a*zT+wt.rgb*wt.rgb*1.15*zT;',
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
  ' float md=1.5,fl=3.15+.2*fract(seed*3.7),g0=fb>1.?fb+.6:6.6,top=H-cz;',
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
  ' float wsh=.24/(1.+vv*vv/500.)+(cz>.5?.3*smoothstep(top-14.,top-.5,v):0.);',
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
  ' vec3 texE=mix(spdE,mix(spdE,refl+surf*.45+tr*vec3(.003),wg.a)+tr*wg.rgb*wg.rgb*1.05,zone);',
  ' vec3 E=mix(nearE,texE,max(smoothstep(.05,.18,mf),uWide));',
  ' if(fb<1.){float lb=step(v,g0)*step(.5,v);vec2 a=vec2(u/6.,v/g0);vec2 fa=fwidth(a);float ar=kbox(fract(a),vec2(.04,.02),vec2(.96,.85),fa);ar=mix(ar,.8,kfar(fa));E=mix(E,refl+vec3(1.,.72,.45)*.4,ar*lb);}',
  ' float fwv=fwidth(v);E+=L*(.25*kline(v-(H-.4),.35,fwv)+.6*kline(v-top,.3,fwv)*step(.5,cz));',
  ' float wz=smoothstep(1400.,3400.,length(vWP-cameraPosition));if(wz>0.){float ct=cz>.5?top:H-5.;',
  '  E+=wz*(mix(tn,vec3(dot(tn,vec3(.3,.5,.2))),.3)*kSky()*(.22+.38*smoothstep(fb,H,v))*(.6+.5*coat)*(1.-.6*coat)+L*.55*kband(v,ct-3.5,ct+.6,fwv)+mix(L,vec3(1.),.6)*.35*kband(v,H-1.6,H,fwv));}',
  ' return E;}',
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
  ' vec3 lt=(kAmb(N)+kBounce(vec2(vWP.x,-vWP.z)+vec2(N.x,-N.z)*6.)*.07*exp(-vWP.y/10.))*ao+vec3(1.,.74,.5)*(.06+.55*front)*exp(-max(v-sfH,0.)/2.5)*tall+L*.06*front*exp(-(H-v)/3.5);',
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
  ' vec3 wall=alb*(kAmb(N)+kBounce(vec2(vWP.x,-vWP.z)+vec2(N.x,-N.z)*6.)*.07*exp(-vWP.y/10.));',
  ' vec3 E=mix(mix(wall,ins*(1.-colm*.85),open),mix(wall,ins*.92,.54*step(1.,v)*step(v,H-1.4)),far);',
  ' return E+L*.05*kline(v-(H-.3),.25,fwidth(v));}',
  // ---------------- plain back-of-house wall (and parapet inner faces) ----------------
  'vec3 kPlain(float u,float v,float H,float seed,vec3 L,vec3 alb,float cao,vec3 N){',
  ' vec2 g=vec2(u/4.,v/3.6);vec2 fw=fwidth(g);vec2 id=floor(g);float far=kfar(fw);',
  ' float w=kbox(fract(g),vec2(.3,.3),vec2(.7,.75),fw)*step(.88,kh(id+seed*3.))*step(3.,H);',
  ' float ao=(1.-.5*exp(-v/1.6))*(1.-.45*cao);',
  ' vec3 wall=alb*((kAmb(N)+kBounce(vec2(vWP.x,-vWP.z)+vec2(N.x,-N.z)*6.)*.07*exp(-vWP.y/10.))*ao+L*.06*exp(-v/3.));',
  ' return wall+vec3(1.,.72,.42)*mix(w*.45,.0,far)+L*.05*kline(v-(H-.3),.2,fwidth(v));}',
  ''
].join('\n');

/* the body material: MeshStandardMaterial (so scene lights and fog apply) with the look chosen per vertex */
function bodyMaterial(u) {
  var m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9, metalness: 0 });
  m.userData.u = u;
  m.onBeforeCompile = function (sh) {
    Object.keys(u).forEach(function (k) { sh.uniforms[k] = u[k]; });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aK;attribute vec3 aCol;attribute vec4 aAlb;attribute vec2 aUv;attribute vec2 aCor;varying vec2 vCor;attribute float aRid;uniform vec4 uRes[' + MAXR + '];\nvarying vec4 vK;varying vec3 vCol;varying vec4 vAlb;varying vec2 vKu;varying vec3 vWP;varying vec3 vWN;varying vec4 vRes;uniform vec4 uGrow[' + MAXR + '];uniform vec4 uShift[' + MAXR + '];uniform float uWide;varying float vMute;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 gw=uGrow[int(aRid+.5)];float gM=step(' + (MUTED_MARK - .5) + ',gw.w);float gS=1.+(gw.z-1.)*uWide,gH=1.+(gw.w-gM*' + MUTED_MARK + '.-1.)*uWide;transformed=vec3(gw.x,0.,gw.y)+(transformed-vec3(gw.x,0.,gw.y))*vec3(gS,gH,gS)+vec3(uShift[int(aRid+.5)].x,0.,uShift[int(aRid+.5)].y)*uWide;vMute=gM*uWide;vCor=aCor*gS;\nvRes=uRes[int(aRid+.5)];vK=aK;vCol=pow(aCol,vec3(2.2));vAlb=vec4(pow(aAlb.rgb,vec3(2.2)),aAlb.a);vKu=aUv;vWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL_SCREEN + '\n' + GLSL_COMMON.replace('__GROUND__', groundGLSL()) + '\n' + GLSL_SHADE)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 kD;vec3 kE;float kR;float kM;kitShade(kD,kE,kR,kM);diffuseColor.rgb=kD;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kR;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=kM;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=kE;');
  };
  m.customProgramCacheKey = function () { return 'resortkit-body-7' + (window.VX && VX.ground ? 'g' : ''); };
  return m;
}

/* the scene's ground lighting interface (VX.ground from strip.js: light map, AO map, box, scale, GLSL gLight/gAO).
   Resort wall bases take the same pavement light and contact darkening as the ground they stand on. Fallback (no
   VX.ground): the kit's own light-map uniforms, found by walking the scene (findLM), and no contact occlusion. */
var GLSL_GROUND_FALLBACK = 'uniform sampler2D uLM;uniform vec4 uLMBox;\n' +
  'vec3 kLM(vec2 p){vec2 sz=uLMBox.zw-uLMBox.xy;vec2 uv=(p-uLMBox.xy)/sz;vec2 e=min(uv,1.-uv)*sz;float fe=smoothstep(0.,100.,min(e.x,e.y));vec3 t=texture2D(uLM,clamp(uv,0.,1.)).rgb;return t*t*fe*uLMOn;}\n' +
  'vec3 kGL(vec2 p){return kLM(p)*3.;}\nfloat kAOg(vec2 p){return 0.;}\nvec3 kSky(){return vec3(.12,.135,.18);}\n';
function groundGLSL() {
  var g = window.VX && VX.ground;
  if (!g || !g.glsl || !g.lm || !g.ao) return GLSL_GROUND_FALLBACK;
  var sk = window.VX && VX.sky && VX.sky.glsl && VX.sky.glsl.indexOf('vec3 skyRefl(') >= 0 ? '#define K_SKYREFL\n' + VX.sky.glsl + '\n' : '';
  return g.glsl + '\n' + sk + 'vec3 kSky(){return uAmb;}\nvec3 kLM(vec2 p){return gLight(p)/uLMS*uLMOn;}\nvec3 kGL(vec2 p){return gLight(p)*uLMOn;}\nfloat kAOg(vec2 p){return gAO(p).r*uLMOn;}\n';
}

var GLSL_SHADE = [
  'void kitShade(out vec3 D,out vec3 E,out float rough,out float metal){',
  ' float k=floor(vK.x+.5);float p1=vK.y,p2=vK.z,p3=vK.w;vec3 col=vCol;vec3 alb=vAlb.rgb;float cao=vAlb.a;',
  ' float uHover=step(1.5,vRes.w);float uDim=vRes.w-2.*uHover;',
  ' vec3 N=normalize(vWN);vec3 V=normalize(vWP-cameraPosition);vec3 T=normalize(vec3(N.z,0.,-N.x)+vec3(1e-5,0.,0.));vec2 wp=vec2(vWP.x,-vWP.z);',
  // facade parameters: p1 = H + 1024 * round(10 * wash/coat), p2 = 16384 * style + 32 * floor base + crown, p3 = 100 * lit share + seed
  ' float fH=mod(p1,1024.),fwk=floor(p1/1024.+.001)/10.,fsty=floor(p2/16384.+.001);p2-=fsty*16384.;float ffb=floor(p2/32.+.001),fcz=p2-ffb*32.;',
  ' D=alb*.04;E=vec3(0.);rough=.88;metal=0.;float fac=0.;float fb=0.;',
  ' if(k<.5){', // ROOF: what real roofs show from the air at night, lit by a neutral sky glow (not navy): white or grey
  // single-ply membrane with sheet laps, gravel ballast, dark bitumen, repaired and ponding patches; big low roofs
  // (casinos, malls) carry rows of skylights lit warm from inside
  '  float an=p2;vec2 q=vec2(cos(an)*wp.x+sin(an)*wp.y,-sin(an)*wp.x+cos(an)*wp.y);float rid=fract(p1*7.31+.13);',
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
  '  float edge=p3>.5?mix(.5,1.,smoothstep(0.,2.6,vKu.y)):1.;',
  '  vec3 sky=kSky()*vec3(.27,.285,.32)*(.8+.2*max(N.y,0.));',
  '  vec3 bl=vec3(min(dot(kBounce(wp),vec3(.3,.5,.2)),1.2))*vec3(1.,.86,.7);D=a*.012;E=a*(sky+bl*.13)*edge;',
  '  if(vWP.y<40.&&N.y>.9&&ty<2.5&&rid>.18){',
  '   vec2 cs=vec2(36.,26.)+8.*rid,cq=q/cs;vec2 cid=floor(cq);float on=step(.55,kh(cid+p1*13.));',
  '   vec2 sf=(fract(cq)-.5)*cs;vec2 hb=vec2(5.5+4.*kh(cid+2.),2.2+1.2*kh(cid+5.));',
  '   vec2 sfw=vec2(fq);float cov=kbox(sf,-hb,hb,sfw)*on;',
  '   vec2 mq=sf/vec2(1.5,1.1);vec2 mfw=fwidth(mq);float mul=max(kline(fract(mq.x)-.5,.08,mfw.x),kline(fract(mq.y)-.5,.08,mfw.y))*(1.-kfar(mfw*.6));',
  '   vec3 inside=vec3(1.,.74,.46)*(.1+.08*kh(cid+9.))*(1.-.6*mul);',
  '   float avg=on*4.*hb.x*hb.y/(cs.x*cs.y);cov=mix(cov,avg,smoothstep(.12,.4,fq/hb.y));',
  '   E=mix(E,inside+vec3(.004),cov);D=mix(D,vec3(.004),cov);}',
  // mechanical yards: fenced patches of chillers / air handlers on a gravel pad, units with dark fan discs; each yard and
  // each unit settles to its average cover when small, so big roofs show plant from the opening view without geometry
  '  if(N.y>.9&&p3<.5){',
  '   vec2 ys=vec2(52.,40.),yq=(q+vec2(17.,11.))/ys;vec2 yid=floor(yq);float yon=step(.58,kh(yid+p1*23.+.5));',
  '   vec2 yf=(fract(yq)-.5)*ys;vec2 yb=vec2(7.+6.*kh(yid+3.3),4.5+4.*kh(yid+4.4));float yc=kbox(yf,-yb,yb,vec2(fq))*yon;',
  '   vec2 uq=yf/vec2(3.4,2.6);vec2 ufw=fwidth(uq);vec2 uf=fract(uq);float ufar=smoothstep(.3,.8,max(ufw.x,ufw.y));',
  '   float unit=kbox(uf,vec2(.12,.15),vec2(.88,.85),ufw);float fan=(1.-smoothstep(.2,.3,length((uf-.5)*vec2(1.3,1.))))*unit;',
  '   unit=mix(unit,.49,ufar);fan=mix(fan,.07,ufar);',
  '   vec3 ya=mix(vec3(.15,.15,.16),vec3(.5,.51,.53),unit)*(1.-.55*fan);',
  '   yc=mix(yc,yon*4.*yb.x*yb.y/(ys.x*ys.y),smoothstep(.12,.4,fq/yb.y));',
  '   E=mix(E,ya*(sky+kBounce(wp)*.06)*1.1,yc);}',
  ' }else if(k<1.5){', // TRIM: precast / coping / column, lit in a colour at strength p1, plus sky glow
  '  D=alb*.05;E=alb*(col*p1*1.35+kAmb(N)*.55);fac=.6;fb=.6;',
  ' }else if(k<2.5){', // PLANT: galvanised equipment, sky-lit tops brighter than sides, fan openings on top faces
  '  vec3 a=alb*(.82+.36*kh(vec2(p2*13.,3.)));',
  '  if(N.y>.5&&p1>.5){vec2 q=vec2(vKu.x*p1,vKu.y);vec2 f=fract(q)-.5;vec2 fq=fwidth(q);float d=length(f);float fwd=max(fq.x,fq.y);',
  '   float disc=1.-smoothstep(.36-fwd,.36+fwd,d);a*=mix(1.,.3,disc*(1.-kfar(fq*.5)));}',
  '  D=a*.05;E=a*(kAmb(N)*mix(.75,1.2,max(N.y,0.))+kBounce(wp)*.08);',
  ' }else if(k<3.5){', // STONE facade
  '  E=kStone(vKu.x,vKu.y,fH,fcz,ffb,fwk>0.?fwk:1.,fract(p3),floor(p3)/100.,col,alb,cao,V,N,T,fsty);fac=1.;fb=1.;',
  ' }else if(k<4.5){', // GLASS facade
  '  D=alb*.015;rough=.2;metal=.5;E=kGlass(vKu.x,vKu.y,fH,fcz,ffb,fwk,fract(p3),floor(p3)/100.,col,alb,cao,V,N,T);fac=1.;fb=1.;',
  ' }else if(k<5.5){', // LED
  '  D=vec3(.01);E=kLed(vKu.x,vKu.y,fract(p3),p1,col)*(p2>0.?p2:1.);fac=.5;',
  ' }else if(k<6.5){', // PODIUM
  '  D=alb*.04;E=kPodium(vKu.x,vKu.y,fH,fract(p3),col,alb,cao,N,p2);fac=1.;fb=.45;',
  ' }else if(k<7.5){', // LIGHT: pure emissive
  '  D=vec3(.02);E=col*p1;fac=.5;',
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
  '  D=base*.2;E=base*(.03+p1+kAmb(N)*.25+kBounce(wp)*.1+kGL(wp)*.05)+vec3(1.,.7,.4)*.004;',
  ' }else if(k<10.5){', // TILE: shaped roofs (slate courses, ribbed copper, terracotta rows), uplit from below
  '  float per=p1>1.5?.45:(p1>.5?1.8:.8);float c=p1>.5&&p1<1.5?vKu.x:vKu.y;float g=c/per;float fg=fwidth(g);',
  '  float ln=kline(fract(g)-.5,.12,fg);ln=mix(ln,.12,smoothstep(.3,.8,fg));',
  '  D=col*.5*(1.-.35*ln);rough=p1>.5&&p1<1.5?.5:.8;metal=p1>.5&&p1<1.5?.25:0.;',
  '  float up=exp(-max(vKu.y,0.)/4.);E=col*(.05+p2*.24*up)*(1.-.3*ln)+col*kAmb(N)*.6;fac=.4;',
  ' }else if(k<11.5){', // GLASSROOF: skylights / conservatory / vaults, mullions glowing from inside
  '  vec2 g=vKu/vec2(2.4,1.6);vec2 fw=fwidth(g);float far=kfar(fw);',
  '  float gr=max(kline(fract(g.x)-.5,.05,fw.x),kline(fract(g.y)-.5,.05,fw.y));gr=mix(gr,.08,far);',
  '  vec2 rq=vKu/vec2(4.8,3.2);vec2 fr2=fwidth(rq);float rv=mix(.8+.4*kh(floor(rq)+floor(p1*97.)),1.,smoothstep(.35,.9,max(fr2.x,fr2.y)));',
  '  float fl=kline(fract(rq.y)-.5,.07,fr2.y)*(1.-smoothstep(.3,.8,fr2.y));',
  '  D=vec3(.008,.01,.013);rough=.2;metal=.3;E=col*p1*rv*(1.-.45*fl)*kTex(vKu*1.4,floor(p1*31.))*(1.-.7*gr)+vec3(.004,.0045,.006)*gr;fac=.6;fb=1.;',
  ' }else if(k<12.5){', // LAWN
  '  float n=kh(floor(wp/5.));D=col*.5*(.85+.3*n);E=col*(.05+kBounce(wp)*.2);',
  ' }else if(k<13.5){', // PAD: helipad (uv -1..1)
  '  vec2 q=vKu;float fw=max(fwidth(q.x),fwidth(q.y));float d=length(q);',
  '  float ring=kline(d-.82,.06,fw);float hh=max(kband(q.x,-.42,-.3,fw)*kband(q.y,-.5,.5,fw),max(kband(q.x,.3,.42,fw)*kband(q.y,-.5,.5,fw),kband(q.x,-.42,.42,fw)*kband(q.y,-.06,.06,fw)));',
  '  vec3 a=vec3(.25,.26,.27);D=a*.05;E=a*kAmb(N)+vec3(.9,.95,1.)*(ring*.35+hh*.28)+vec3(.2,1.,.4)*kline(d-.97,.03,fw)*.8;',
  ' }else if(k<14.5){', // PARKING facade
  '  D=alb*.04;E=kParking(vKu.x,vKu.y,fH,col,alb,N);',
  ' }else if(k<15.5){', // SIGN from the name atlas
  '  float a=texture2D(uAtlas,vKu).r;D=vec3(.01);E=col*p1*a+col*.012;fac=.5;',
  ' }else if(k<16.5){', // DECKTOP: open parking deck: asphalt, bay stripes, lamp pools
  // evenly lit (overlapping pole pools settle to their mean), stall paint, rows of parked cars that become bands far off
  '  vec2 fq2=fwidth(wp);float fwq=max(fq2.x,fq2.y);vec3 a=vec3(.12,.12,.125)*(.92+.16*kvn(wp/9.));',
  '  float y=mod(wp.y,16.);float row=y<5.?1.:(y>11.?2.:0.);float cx=floor(wp.x/2.6+.5);float fx=wp.x-cx*2.6;',
  '  float pnt=step(.5,row)*kline(abs(fx)-1.3,.07,fq2.x);pnt=mix(pnt,.03,smoothstep(.45,1.3,fwq));a=mix(a,vec3(.5,.5,.47),pnt);',
  '  vec2 cell=vec2(cx,floor(wp.y/16.)*2.+row);float has=step(.5,row)*step(kh(cell+3.7),.62);vec2 f=vec2(fx,y-(row<1.5?2.5:13.5));',
  '  float cov=kbox(f,vec2(-.85,-2.15),vec2(.85,2.15),fq2)*has*(1.-smoothstep(.5,1.3,fwq));',
  '  float ct=kh(cell+5.1);vec3 cb=ct<.35?vec3(.7,.7,.68):ct<.6?vec3(.05):ct<.82?vec3(.32,.33,.35):vec3(.42,.1,.08);a=mix(a,cb,cov);',
  '  float fy=max(fq2.y,1e-3);float rwm=clamp((2.5-abs(y-2.5))/fy+.5,0.,1.)+clamp((2.5-abs(y-13.5))/fy+.5,0.,1.);rwm=mix(min(rwm,1.),.625,smoothstep(.25,.7,fy/16.));',
  '  a=mix(a,mix(a,vec3(.22,.22,.23),rwm*.4),smoothstep(.5,1.3,fwq));',
  '  vec2 c=(fract(wp/vec2(26.,32.))-.5)*vec2(26.,32.);float pool=exp(-dot(c,c)/260.);pool=mix(pool,.36,smoothstep(.08,.35,fwq/26.));',
  '  D=a*.04;E=a*(kAmb(N)+kBounce(wp)*.12+vec3(.95,.93,.88)*(.08+.07*pool));',
  ' }else if(k<17.5){', // PLAIN
  '  D=alb*.04;E=kPlain(vKu.x,vKu.y,fH,fract(p3),col,alb,cao,N);',
  ' }else{', // CANVAS: cabana tops, umbrellas, softly lit fabric
  '  D=col*.3;E=col*p1;',
  ' }',
  // ground light and contact occlusion where walls meet the lit pavement (same light map and AO as the ground)
  ' float wall=(1.-abs(N.y))*(step(2.5,k)*step(k,4.5)+step(5.5,k)*step(k,6.5)+step(13.5,k)*step(k,14.5)+step(16.5,k)*step(k,17.5)+step(.5,k)*step(k,1.5));',
  ' if(wall>0.&&vWP.y<30.){vec2 gp=wp+vec2(N.x,-N.z)*1.2;float hy=max(vWP.y,0.),ga=kAOg(gp);',
  '  E+=max(alb,vec3(.05))*kGL(gp)*.16*exp(-hy/4.)*wall*(1.-.55*ga);E*=1.-.4*ga*exp(-hy/2.5)*wall;}',
  ' if(wall>0.&&vWP.y<70.){vec2 gq=wp+vec2(N.x,-N.z)*14.;vec3 bl=kGL(gq);E+=max(alb,vec3(.08))*bl*vec3(1.,.9,.75)*.07*exp(-max(vWP.y,0.)/22.)*wall;}',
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
  ' E*=1.+uHover*(.5*fac+.22);E+=uAcc*uHover*.012;',
  ' E*=1.-.6*uDim;D*=1.-.45*uDim;',
  '}'
].join('\n');

function glowMaterial(u) {
  return new T.ShaderMaterial({
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {}]), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: true,
    vertexShader: '#include <fog_pars_vertex>\nattribute vec4 aG;attribute vec2 aQ;attribute float aRid;uniform vec4 uRes[' + MAXR + '];uniform vec4 uGrow[' + MAXR + '];uniform vec4 uShift[' + MAXR + '];uniform float uWide;varying vec4 vG;varying vec2 vQ;varying float vHov;varying float vDim;void main(){vG=aG;vQ=aQ;vec4 r=uRes[int(aRid+.5)];vHov=step(1.5,r.w);vDim=r.w-2.*vHov;vec4 gw=uGrow[int(aRid+.5)];float gM=step(' + (MUTED_MARK - .5) + ',gw.w);float gS=1.+(gw.z-1.)*uWide,gH=1.+(gw.w-gM*' + MUTED_MARK + '.-1.)*uWide;vec3 ps=vec3(gw.x,0.,gw.y)+(position-vec3(gw.x,0.,gw.y))*vec3(gS,gH,gS)+vec3(uShift[int(aRid+.5)].x,0.,uShift[int(aRid+.5)].y)*uWide;vG.rgb*=1.-.8*gM*uWide;vec4 mvPosition=modelViewMatrix*vec4(ps,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: '#include <fog_pars_fragment>\nvarying vec4 vG;varying vec2 vQ;varying float vHov;varying float vDim;void main(){float d=length(vQ);float a=1.-smoothstep(0.,1.,d);a*=a;' +
      'vec3 c=vG.rgb*a*(1.+.45*vHov)*(1.-.6*vDim);gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n}'
  });
}

/* ============================ mesh builder ============================ */
function MB() { this.p = []; this.n = []; this.u = []; this.k = []; this.c = []; this.a = []; this.i = []; this.cnt = 0; this.ao = 0; this.sl = []; this.slot = -1; this.e = []; this.cor = null; }
/* per vertex: position, normal, uv, look (kind + 3 params), light colour, albedo + corner occlusion (this.ao) */
MB.prototype.v = function (x, h, y, nx, ny, nz, u, v, L) {
  this.p.push(x, h, -y); this.n.push(nx, ny, nz); this.u.push(u, v); this.k.push(L.k, L.p1, L.p2, L.p3); this.c.push(L.r, L.g, L.b);
  this.a.push(L.ar == null ? .5 : L.ar, L.ag == null ? .5 : L.ag, L.ab == null ? .5 : L.ab, this.ao); this.sl.push(this.slot); var cr = this.cor; this.e.push(cr ? cr[0] : 1e4, cr ? cr[1] : 1e4); return this.cnt++;
};
MB.prototype.tri = function (a, b, c, nx, ny, nz) {
  var P = this.p, ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
  var ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az;
  var cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
  if (cx * cx + cy * cy + cz * cz < 1e-10) return;
  if (cx * nx + cy * ny + cz * nz < 0) this.i.push(a, c, b); else this.i.push(a, b, c);
};
MB.prototype.quad = function (a, b, c, d, nx, ny, nz) { this.tri(a, b, c, nx, ny, nz); this.tri(a, c, d, nx, ny, nz); };

function GB() { this.p = []; this.g = []; this.q = []; this.i = []; this.cnt = 0; }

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
  'bellagio': { stone: '#ecdcc2', light: '#ffe3bc', podium: '#cdbb9e' },   // warmer cream stucco under a gold-cream flood (photos, 2026-12-17)
  'caesars-palace': { stone: '#e4e0d8', light: '#eef0ff', podium: '#d8d2c6' },
  'paris': { stone: '#dccaa8', light: '#ffd9a0', podium: '#c9b694' },
  'flamingo': { stone: '#e8dccc', light: '#ffdcd4', podium: '#d6c8b8' },   // cream stucco; the pink lives in the neon bands
  'horseshoe': { stone: '#dcdcd8', light: '#eef2ff', podium: '#c4c2bc' },
  'cromwell': { stone: '#d4c2a0', light: '#ffd394', podium: '#bfae90' },
  'planet-hollywood': { stone: '#dcd8d0', light: '#fff0d8', podium: '#bdb6aa' },
  'linq': { stone: '#dddbd6', light: '#e6f0ff', podium: '#c2c0bc' },
  'harrahs': { stone: '#dcd6cc', light: '#f2ecff', podium: '#c9bca8' },
  'casino-royale': { stone: '#d8c4a6', light: '#ffb070', podium: '#c8ae8c' },
  'venetian': { stone: '#dcc4a0', light: '#ffd7a4', podium: '#d0b49c' },
  'palazzo': { stone: '#e2d2b4', light: '#ffe2b8', podium: '#cbb894' },
  'treasure-island': { stone: '#d6a08a', light: '#ffd0b0', podium: '#c8ae90' },
  'excalibur': { stone: '#d2cabe', light: '#ffdcb8', podium: '#c8beb0' },
  'new-york-new-york': { stone: '#d2c4ac', light: '#ffd9a0', podium: '#c0b298' },
  'park-mgm': { stone: '#d0ccc4', light: '#f2ece2', podium: '#bfb4a2' },
  'circus-circus': { stone: '#ebe0d6', light: '#ffc0d0', podium: '#d8c8bc' },
  'sahara': { stone: '#dfd9ce', light: '#c8eef4', podium: '#c8c2b8' },
  'westgate': { stone: '#d8cfba', light: '#ffe4b0', podium: '#c4baa4' },
  'strat': { stone: '#dcd8d4', light: '#efe6ff', podium: '#c4c0bc' },
  'virgin-hotels': { stone: '#d4d0ca', light: '#ffd8cc', podium: '#bcb8b2' },
  'four-seasons': { stone: '#d8c8a8', light: '#ffd9a0', glass: '#b08a40', coat: .8 },
  'mgm-grand': { stone: '#cfd2c8', light: '#b4ecc8', glass: '#1d4a36', coat: .5, podium: '#c6c2b4' },   // dark emerald glass, a soft green wash
  'rio': { stone: '#d0c8c8', light: '#ff6a9a', glass: '#7c2846', coat: .55, podium: '#c0b8b8' },
  'palms': { stone: '#d8cfc6', light: '#d6b0ff', glass: '#5e5a66', coat: .3, podium: '#c4bcb4' },
  'luxor': { glass: '#3a3632', coat: .4, light: '#ffd9a8' },
  'elara': { glass: '#7a6644', coat: .45, light: '#ffe0aa' },
  'waldorf-astoria': { glass: '#3c3a38', coat: .25, light: '#ffe2b4' },
  'aria': { glass: '#8a9299', coat: .4, light: '#eaeef2', podium: '#c2c4c6' },
  'vdara': { glass: '#8e98a4', coat: .4, light: '#eaeef4', podium: '#c6c8ca' },
  'cosmopolitan': { glass: '#2c4262', coat: .3, light: '#7aa2ff', podium: '#b8b4ae' },
  'mandalay-bay': { glass: '#b88e3e', coat: .85, light: '#ffcf70', podium: '#cbb894' },
  'w-las-vegas': { glass: '#a8864e', coat: .7, light: '#ffd9a0', stone: '#cfc6b6' },
  'wynn': { glass: '#8a5c34', coat: .6, light: '#ffc27a', podium: '#cdb898' },
  'encore': { glass: '#8a5c34', coat: .6, light: '#ffc27a', podium: '#cdb898' },
  'trump': { glass: '#d8aa44', coat: .95, light: '#ffdc80' },
  'resorts-world': { glass: '#4e2a30', coat: .4, light: '#ff5060', podium: '#b8aca8' },
  'fontainebleau': { glass: '#4a7092', coat: .35, light: '#a8e4ff', podium: '#c4c6c8' },
  'hard-rock-site': { glass: '#4a4640', coat: .2, light: '#c8ccd4' },
  'crystals': { stone: '#c4c6ca', light: '#dfe7f5', podium: '#bcbec2' },
  'forum-shops': { stone: '#ded2bc', light: '#ffe0b0', podium: '#d8cab0' }
};
/* a believable floodlight colour from an accent: keep the hue, never paint-saturated */
function lightOf(hex) { var c = new T.Color(hex), h = {}; c.getHSL(h); c.setHSL(h.h, Math.min(h.s, .9), Math.max(h.l, .68)); return '#' + c.getHexString(); }
K.lightOf = lightOf;

/* the Boulevard's centre lines (segments), for street frontage: walls facing it within ~90 m get shopfronts, entries, LED fascia */
var BLVD = { data: null, seg: [] };
function blvdSegs(data) {
  if (BLVD.data === data) return BLVD.seg; BLVD.data = data; BLVD.seg = [];
  ((data && data.roads) || []).forEach(function (r) { if (!r || !r.p || !/las vegas (boulevard|blvd)/i.test(r.name || '')) return;
    for (var i = 0; i < r.p.length - 1; i++) { var a = r.p[i], b = r.p[i + 1]; if (a && b) BLVD.seg.push([a[0], a[1], b[0], b[1]]); } });
  return BLVD.seg;
}
function blvdNear(x, y) {
  var best = null, bd = 1e18, S = BLVD.seg;
  for (var i = 0; i < S.length; i++) { var q = S[i], dx = q[2] - q[0], dy = q[3] - q[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - q[0]) * dx + (y - q[1]) * dy) / l)) : 0;
    var px = q[0] + dx * t - x, py = q[1] + dy * t - y, d = px * px + py * py; if (d < bd) { bd = d; best = [px, py]; } }
  if (!best) return null; var d = Math.sqrt(bd) || 1; return { d: d, dx: best[0] / d, dy: best[1] / d };
}

/* VDM: phones: a finished model's number lists (as plain numbers, about four times the size of the finished shape) were kept for the
   whole visit by the model's own functions; nothing reads them after finish() */
K.letGo = function (R) { [R && R.M, R && R.G].forEach(function (m) { if (m) Object.keys(m).forEach(function (k) { if (Array.isArray(m[k])) m[k].length = 0; }); }); };
/* ============================ the resort builder ============================ */
K.begin = function (ctx, opts) {
  opts = opts || {};
  var place = ctx.place || {}, hex = opts.color || place.color || '#e9c88f';
  var R = { ctx: ctx, place: place, hex: hex, M: new MB(), G: new GB(), used: {}, fps: [], pools: [], rand: rng(hashStr(place.id || 'resort')), slot: (SHARED.slot++) % MAXR, front: 0 };
  blvdSegs(ctx.data);
  var mt = Object.assign({}, MAT[place.id] || {}, opts.material || {});
  R.mat = { stone: mt.stone || '#d8ccb6', glass: mt.glass || '#3c4858', coat: mt.coat == null ? .3 : mt.coat, light: mt.light || lightOf(hex), hasLight: !!mt.light, podium: mt.podium || mt.stone || '#bcb2a2' };
  slotSet(R.slot, new T.Color(hex).convertSRGBToLinear(), 0, 0);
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
    roof: function (shade, rot, edge) { return look(KIND.ROOF, '#000', shade == null ? R.rand() : shade, rot || 0, edge ? 1 : 0); },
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
    decktop: function () { return look(KIND.DECKTOP, '#888'); }
  };
  /* facade look: type stone|glass|led|podium|parking|plain; H = facade top above its ground; crown = lit crown zone height.
     o.color = the light that washes it (default the resort's flood colour); o.albedo = its material colour (default the
     resort's); o.fb = height (above its ground) of what it stands on, where its floodlights sit; o.wash = flood strength
     (stone, default 1); o.coat = glass coating (default the resort's) */
  R.facade = function (type, o) {
    o = o || {}; var H = o.H || 30, cz = Math.min(31, o.crown || 0), share = o.lit == null ? .32 : (o.lit === 'blank' ? 1.01 : o.lit), seed = R.rand() * .98;
    var p3 = Math.round(share * 100) + seed, fb = Math.max(0, Math.min(400, Math.round(o.fb || 0))), p2 = fb * 32 + cz + 16384 * (o.style | 0);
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
          if (fr > .5 && e[2] > 12 && K.spill.length < 700) K.spill.push({ x: mx + e[0] * 8, y: my + e[1] * 8, r: Math.min(60, e[2] * .6 + 12), c: '#ffc890', k: .45 * fr }); }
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
    var pe = o.pediment || L; facePoly([[B, y], [Cc, y], [r1, y + h]], pe); facePoly([[D, y], [A, y], [r0, y + h]], pe);
  };
  /* planar polygon [[ [x,y], h ], ...] with a computed normal facing up/outward from its own centre */
  function facePoly(pts, L) {
    var P3 = pts.map(function (q) { return [q[0][0], q[1], -q[0][1]]; });
    var ux = P3[1][0] - P3[0][0], uy = P3[1][1] - P3[0][1], uz = P3[1][2] - P3[0][2], vx = P3[2][0] - P3[0][0], vy = P3[2][1] - P3[0][1], vz = P3[2][2] - P3[0][2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    if (ny < -1e-3) { nx = -nx; ny = -ny; nz = -nz; }
    var o0 = pts[0], ids = pts.map(function (q, k) { var d = Math.hypot(q[0][0] - o0[0][0], q[0][1] - o0[0][1]); return M.v(q[0][0], q[1], q[0][1], nx, ny, nz, d, q[1] - pts[0][1], L); });
    for (var k = 1; k < ids.length - 1; k++) M.tri(ids[0], ids[k], ids[k + 1], nx, ny, nz);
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
    var sb = obb(ring); K.spill.push({ x: sb.cx, y: sb.cy, r: Math.max(sb.w, sb.d) * .5 + 22, c: o.color || '#fff0d8', k: .28 });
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
    var L = R.facade(type, { H: H + par, crown: cz, lit: o.lit, color: col, fb: fb, albedo: o.albedo, wash: o.wash, coat: o.coat, light: o.light, style: o.style });
    var front0 = R.front; R.front = o.frontage || 0;
    // a floodlit tower's wash spills onto the paving and the podium roof at its foot (ground light map)
    if ((type === 'stone' || type === 'glass') && H > 30 && K.spill.length < 400) { var sbx = obb(ring); K.spill.push({ x: sbx.cx, y: sbx.cy, r: Math.max(sbx.w, sbx.d) * .5 + 26, c: type === 'glass' ? mixHex(lc, '#ffe2c0', .75) : lc, k: type === 'stone' ? .3 : .12 }); }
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
    for (var pi = 0; pi < K.poolReg.length; pi++) { var q = K.poolReg[pi]; if (inRing(pc, q.ring) && inRing(q.c, ring)) return ring; }
    K.poolReg.push({ ring: ring, c: pc, id: R.place.id }); R.pools.push(ring);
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
    if (!(o.ground > 1)) K.spill.push({ x: bb.cx, y: bb.cy, r: Math.max(bb.w, bb.d) * .9 + 20, c: '#ffc98a', k: .95 });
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
    K.spill.push({ x: x, y: y, r: w * 1.6, c: mixHex(col, '#ffe6cc', .6), k: .55 });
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
    R.box(x, y, y0, w + .6, .5, h + .8, rot, look(KIND.LIGHT, '#0b0b10', .02));
    signQuad(x, y, y0 + .4, w, h, rot, uv, R.L.sign(o.color, o.k), .27); signQuad(x, y, y0 + .4, w, h, rot + PI, uv, R.L.sign(o.color, o.k), .27);
    for (var i = 0; i < 3; i++) R.box(x + Math.cos(rot) * (i - 1) * w * .4, y + Math.sin(rot) * (i - 1) * w * .4, y0 - .01, .3, 1.4, .4, rot, R.L.plant(0));
  };

  /* ---- additive glow decals ---- */
  R.glow = function (x, y, h, rx, ry, rot, hexc, k) {
    var G = R.G, c = new T.Color(hexc || hex).convertSRGBToLinear().multiplyScalar(k == null ? .2 : k), cs = Math.cos(rot || 0), sn = Math.sin(rot || 0);
    var base = G.cnt;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var u = q[0] * rx, v = q[1] * ry; G.p.push(x + u * cs - v * sn, h, -(y + u * sn + v * cs)); G.g.push(c.r, c.g, c.b, 1); G.q.push(q[0], q[1]); G.cnt++; });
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
    R.cap(inn, fp.h.map(function (h) { return offset(h, .35); }), top, R.L.decktop());
    var bb = obb(fp.o), c = Math.cos(bb.rot), s = Math.sin(bb.rot);
    [[-.5, -.5], [.5, .5]].forEach(function (q) { var u = q[0] * (bb.w - 8), v = q[1] * (bb.d - 8), px = bb.cx + u * c - v * s, py = bb.cy + u * s + v * c;
      if (inRing([px, py], inn)) R.box(px, py, top, 5, 6, 4.2, bb.rot, R.facade('plain', { H: 4.2 }), R.L.roof(.8)); });
    for (var u = -bb.w / 2 + 12; u < bb.w / 2 - 6; u += 26) for (var v = -bb.d / 2 + 12; v < bb.d / 2 - 6; v += 26) {
      var px = bb.cx + u * c - v * s, py = bb.cy + u * s + v * c; if (!inRing([px, py], inn)) continue;
      if ((Math.round(u / 26) + Math.round(v / 26)) % 2) continue; R.box(px, py, top, .25, .25, 6, bb.rot, R.L.plant(0)); R.box(px, py, top + 6, 1.2, .5, .25, bb.rot, R.L.light('#eef0ff', .95));
    }
  };

  /* ---- finish ---- */
  /* LOD tier of a triangle: 0 always drawn; 1 hidden beyond K.lod.mid; 2 (small dressing) hidden beyond K.lod.near.
     Light sources that carry a resort's look from afar (signs, LED, water, big trims) stay in tier 0. */
  function tierOf(k, e, th, flat) {
    if (k === KIND.CANVAS) return 2;
    if (k === KIND.WATER || k === KIND.SIGN || k === KIND.LED || k === KIND.PAD || k === KIND.DECK || k === KIND.DECKTOP || k === KIND.ROOF) return 0;
    if (k === KIND.PLANT) return e < 3.2 ? 2 : 1;
    if (e < 1.3) return 2;
    if (e < (K.lite ? 6 : 3.6)) return 1;
    // thin strips (parapets, cornices, ledges, coping, fins): sub-pixel from afar, where the facade shader draws the lines
    if (th < (K.lite ? 2 : 1.25) && (!flat || k === KIND.TRIM) && !(k === KIND.LIGHT && e > 8)) return 1;
    return 0;
  }
  /* the property's name painted flat on its tallest roof, reading left to right for the opening heading (looking east, north
     on the left): the text runs north to south and its letters stand toward the east. Plain neutral type from the shared atlas. */
  R.roofName = function (ring, y, name, o) {
    o = o || {}; name = name || R.place.name; if (!ring || !name) return false;
    // the shared name atlas holds floor(H / row) x 2 names and then wraps over the first ones (garbled roofs): never be the one that wraps it
    if (!ATL.map[String(name).toUpperCase().trim()] && ATL.n >= Math.floor(ATL.H / ATL.row) * 2 - 1) return false;
    if (R.place && (R.place.id === 'linq' || K.noSignText[R.place.id])) return false;                            // its roof is crowded with plant and signs that break the name up
    if ((K.lite || (window.VX && VX.LITE)) && R.place && R.place.rank > 1) return false;                      // phones: the smaller atlas keeps its room for the major names
    var uv = K.nameUV(name), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, d, up;
    ring.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    // the largest name that fits: text running north to south, or along the roof's long axis when that is within ~55 degrees of it
    // (still reading left to right from the opening heading); centres: the centroid and a 7 x 7 grid (wings, curves, Y plans)
    var dirs = [[0, -1]], ob = obb(ring), ax = [Math.cos(ob.rot), Math.sin(ob.rot)]; if (ax[1] > 0) ax = [-ax[0], -ax[1]]; if (-ax[1] > .57) dirs.push(ax);
    var span = Math.max(x1 - x0, y1 - y0);
    function fit(cx, cy, dd) { if (!inRing([cx, cy], ring)) return 0; var uu = [-dd[1], dd[0]]; if (uu[0] < 0) uu = [-uu[0], -uu[1]]; var w = Math.min(span * .9, span * .7 * uv.aspect);
      for (var it = 0; it < 16; it++) { var h = w / uv.aspect;
        // the whole name must lie on the roof: a dense 13 x 5 grid over its box (a notch in a Y or U plan would split it)
        var ok = true; for (var a = 0; a <= 12 && ok; a++) for (var b = 0; b <= 4 && ok; b++) { var qa = a / 6 - 1, qb = b / 2 - 1; ok = inRing([cx + dd[0] * qa * w / 2 + uu[0] * qb * h / 2, cy + dd[1] * qa * w / 2 + uu[1] * qb * h / 2], ring); }
        // VDM: never under a rooftop box the builder listed in R.roofClear ([x, y, radius]): it hid the X of LUXOR
        for (var ci = 0; ci < (R.roofClear || []).length && ok; ci++) { var rc = R.roofClear[ci], ex = rc[0] - cx, ey = rc[1] - cy; ok = Math.abs(ex * dd[0] + ey * dd[1]) > w / 2 + rc[2] || Math.abs(ex * uu[0] + ey * uu[1]) > h / 2 + rc[2]; }
        if (ok) return w;
        w *= .86; } return 0; }
    var c0 = centroid(ring), cs = c0, w = 0, h;
    dirs.forEach(function (dd, di) {
      var cand = [c0]; for (var gi = 1; gi < 8; gi++) for (var gj = 1; gj < 8; gj++) cand.push([x0 + (x1 - x0) * gi / 8, y0 + (y1 - y0) * gj / 8]);
      cand.forEach(function (q) { var ww = fit(q[0], q[1], dd) * (di ? .92 : 1); if (ww > w * 1.05) { w = ww; cs = q; d = dd; } });
    });
    if (!d) return false; up = [-d[1], d[0]]; if (up[0] < 0) up = [-up[0], -up[1]];
    h = w / uv.aspect; if (h < (o.min || 2.6)) return false;
    var L = R.L.sign(o.color || '#fff3e2', o.k || 1.15), yy = y + .3;
    var P = function (s, t) { return [cs[0] + d[0] * s + up[0] * t, cs[1] + d[1] * s + up[1] * t]; };
    var A = P(-w / 2, -h / 2), B = P(w / 2, -h / 2), Cc = P(w / 2, h / 2), D = P(-w / 2, h / 2);
    var a = M.v(A[0], yy, A[1], 0, 1, 0, uv.u0, uv.v0, L), b = M.v(B[0], yy, B[1], 0, 1, 0, uv.u1, uv.v0, L), e = M.v(Cc[0], yy, Cc[1], 0, 1, 0, uv.u1, uv.v1, L), f = M.v(D[0], yy, D[1], 0, 1, 0, uv.u0, uv.v1, L);
    M.quad(a, b, e, f, 0, 1, 0); return true;
  };
  /* build part of the property under a slot of its own, muted at wide zoom (no growth, no edge light) but hovering with the rest */
  R.extra = [];
  R.muted = function (fn) { var sl = (SHARED.slot++) % MAXR; R.extra.push(sl); SHARED.uGrow.value[sl].set(0, 0, 1, 1 + MUTED_MARK);
    slotSet(sl, new T.Color(hex).convertSRGBToLinear(), 0, 0); var prev = R.M.slot; R.M.slot = sl; try { fn(); } finally { R.M.slot = prev; } };
  R.finish = function () {
    if (R._tall && K.roofNames !== false && R.place.name && !R.noRoofName) R.roofName(R._tall.ring, R._tall.y);
    var M2 = R.M, nv = M2.cnt, g = new T.BufferGeometry(), P = M2.p, I = M2.i, KK = M2.k;
    // sort triangles into LOD tiers (core first)
    var tiers = [[], [], []];
    for (var t = 0; t < I.length; t += 3) {
      var a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      var e = Math.max(Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]), Math.hypot(P[b] - P[c], P[b + 1] - P[c + 1], P[b + 2] - P[c + 2]), Math.hypot(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]));
      var ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      var ar2 = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), th = ar2 / Math.max(e, 1e-6);
      var tl = tiers[tierOf(Math.round(KK[I[t] * 4]), e, th, Math.abs(M2.n[I[t] * 3 + 1]) > .9)]; tl.push(I[t], I[t + 1], I[t + 2]);
    }
    var idx = tiers[0].concat(tiers[1], tiers[2]);
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
    var nn = new Int8Array(nv * 3); for (var i = 0; i < nv * 3; i++) nn[i] = Math.max(-127, Math.min(127, Math.round(M2.n[i] * 127)));
    g.setAttribute('normal', new T.BufferAttribute(nn, 3, true));
    g.setAttribute('aUv', new T.BufferAttribute(new Float32Array(M2.u), 2));
    g.setAttribute('aCor', new T.BufferAttribute(new Float32Array(M2.e), 2));
    g.setAttribute('aK', new T.BufferAttribute(new Float32Array(KK), 4));
    var cc = new Uint8Array(nv * 3); for (i = 0; i < nv * 3; i++) cc[i] = Math.round(M2.c[i] * 255);
    g.setAttribute('aCol', new T.BufferAttribute(cc, 3, true));
    var aa = new Uint8Array(nv * 4); for (i = 0; i < nv * 4; i++) aa[i] = Math.round(Math.max(0, Math.min(1, M2.a[i])) * 255);
    g.setAttribute('aAlb', new T.BufferAttribute(aa, 4, true));
    var rid = new Uint8Array(nv); for (i = 0; i < nv; i++) rid[i] = M2.sl[i] >= 0 ? M2.sl[i] : R.slot; g.setAttribute('aRid', new T.BufferAttribute(rid, 1));
    g.setIndex(new T.BufferAttribute(nv > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    g.userData.lod = [tiers[0].length, tiers[0].length + tiers[1].length, idx.length];
    var body = new T.Mesh(g, sharedBody()); body.userData.noPick = true; body.name = (R.place.id || 'resort') + ':body';
    body.onBeforeRender = lodHook;
    var group = new T.Group(); group.name = 'resort:' + (R.place.id || ''); group.userData.noPick = true; group.add(body);
    var gmesh = null, G = R.G;
    if (G.cnt) {
      var gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(new Float32Array(G.p), 3));
      gg.setAttribute('aG', new T.BufferAttribute(new Float32Array(G.g), 4)); gg.setAttribute('aQ', new T.BufferAttribute(new Float32Array(G.q), 2));
      var grid = new Uint8Array(G.cnt); grid.fill(R.slot); gg.setAttribute('aRid', new T.BufferAttribute(grid, 1));
      gg.setIndex(new T.BufferAttribute(new Uint32Array(G.i), 1)); gg.computeBoundingSphere();
      gmesh = new T.Mesh(gg, sharedGlow()); gmesh.renderOrder = 2; gmesh.userData.noPick = true; gmesh.name = (R.place.id || 'resort') + ':glow'; group.add(gmesh);
    }
    // bounds: plan radius around the footprint cluster (outliers > 1 km from the anchor ignored)
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, top = 0;
    R.fps.forEach(function (f) { if (f.far) return; f.o.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); top = Math.max(top, f.t); });
    if (x0 > x1) { x0 = x1 = +R.place.x || 0; y0 = y1 = +R.place.y || 0; }
    var bcx = (x0 + x1) / 2, bcy = (y0 + y1) / 2, rr = 0;
    R.fps.forEach(function (f) { if (f.far) return; f.o.forEach(function (p) { rr = Math.max(rr, Math.hypot(p[0] - bcx, p[1] - bcy)); }); });
    var bb = g.boundingBox; top = Math.max(top, bb ? bb.max.y : 0);
    var slot = R.slot, gf = GROW[R.place.id], named = !!gf || !R.place.name; gf = gf || GROW_DEF;
    SHARED.uGrow.value[slot].set(bcx, -bcy, gf[0], gf[1] + (named ? 0 : MUTED_MARK));
    var shx = 0, shy = 0; if (WEST[R.place.id]) { var bn = blvdNear(bcx, bcy); if (bn) { shx = -bn.dx * 40; shy = -bn.dy * 40; } }
    SHARED.uShift.value[slot].set(shx, -shy, 0, 0);
    K.growOf = K.growOf || {}; K.growOf[R.place.id] = { x: bcx, y: bcy, S: gf[0], H: gf[1], dx: shx, dy: shy };
    g.userData.r0 = g.boundingSphere.radius; if (gf[1] > 1) { g.boundingSphere.radius = g.boundingSphere.radius * gf[0] + (top * (gf[1] - 1)); }
    var res = {
      group: group, body: body, glow: gmesh, slot: slot, pools: R.pools,
      update: function (t) { SHARED.uTime.value = t; },
      pylons: R.nPylon || 0, canopies: R.nCanopy || 0,
      setHover: function (on) { [slot].concat(R.extra).forEach(function (s2) { slotSet(s2, null, on ? 1 : 0, null); }); },
      setDim: function (k) { [slot].concat(R.extra).forEach(function (s2) { slotSet(s2, null, null, Math.max(0, Math.min(1, +k || 0))); }); },
      bounds: { r: Math.max(30, rr), h: top, x: bcx, z: -bcy },
      stats: { calls: 1 + (gmesh ? 1 : 0), tris: I.length / 3 + G.i.length / 3, verts: nv, lod: g.userData.lod.map(function (n) { return n / 3; }) }
    };
    if (window.VX && VX.SAVE) K.letGo(R);   // VDM: phones
    return res;
  };
  return R;
};

var BODY = null, GLOW = null;
/* the scene's ground light map (roads, frontages, pools) lights the facades from below and shows in the glass; found
   on the scene's own overlay material the first frames we render (or handed over with ResortKit.lightMap) */
var LMU = { uLM: { value: null }, uLMBox: { value: new T.Vector4(0, 0, 1, 1) }, uLMOn: { value: 0 }, uLite: { value: 0 }, tries: 0, frame: -1 };
K.lightMap = function (tex, box) { if (tex && box) { LMU.uLM.value = tex; LMU.uLMBox.value = box; LMU.uLMOn.value = 1; } };
function findLM(renderer, scene) {
  LMU.uLite.value = K.lite ? 1 : 0;
  if (LMU.uLMOn.value > 0 || LMU.tries > 40 || !scene) return;
  var f = renderer && renderer.info ? renderer.info.render.frame : 0; if (f === LMU.frame) return; LMU.frame = f; LMU.tries++;
  scene.traverse(function (o) { if (LMU.uLMOn.value > 0) return; var m = o.material, u = m && m.uniforms;
    if (u && u.uLM && u.uLM.value && u.uLMBox && u.uLMBox.value) K.lightMap(u.uLM.value, u.uLMBox.value); });
}
/* Window textures, baked once and sampled with mip-maps + anisotropy so window rows stay crisp and stable at any
   distance and converge to their true mean. rgb = lit room light (0 where unlit or wall), a = glass coverage.
   Stone: 32 bays x 32 floors (32 x 32 px cells, pane like the near shader's). Glass: 16 rooms (4 x 16 px modules) x 32 floors. */
var WIN = null;
function winTextures() {
  if (WIN) return WIN; var r = rng(911), pal = [[255, 150, 70], [255, 170, 95], [255, 190, 125], [255, 214, 170], [235, 228, 215], [150, 175, 255]];
  function roomCol() { var t = r(), c = t < .5 ? pal[0] : t < .72 ? pal[1] : t < .86 ? pal[2] : t < .94 ? pal[3] : t < .985 ? pal[4] : pal[5], b = .38 + .62 * r() * r() + .15 * r();
    return 'rgba(' + Math.round(c[0] * b) + ',' + Math.round(c[1] * b) + ',' + Math.round(c[2] * b) + ',1)'; }
  function lit(cx, cy) { var cl = Math.sin(cx * .9 + cy * 1.7) * .5 + .5; return r() < .2 + .16 * cl; }   // ~28%, a mild pull to clusters
  function mk(draw) { var c = document.createElement('canvas'); c.width = c.height = 1024; var g = c.getContext('2d'); g.clearRect(0, 0, 1024, 1024); draw(g);
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.generateMipmaps = true; return t; }
  var stone = mk(function (g) {
    for (var fy = 0; fy < 32; fy++) for (var bx = 0; bx < 32; bx++) { var x = bx * 32, y = (31 - fy) * 32;    // canvas top-down, floor 0 at the bottom
      g.fillStyle = 'rgba(0,0,0,1)'; g.fillRect(x + 7, y + 3, 18, 18);
      if (lit(bx, fy)) { var cw = r() < .3 ? 18 : 8 + Math.floor(r() * 10), cx0 = x + 7 + Math.floor((18 - cw) * r()); g.fillStyle = roomCol(); g.fillRect(cx0, y + 3, cw, 18); } }
  });
  var glass = mk(function (g) {
    for (var fy = 0; fy < 32; fy++) { var y = (31 - fy) * 32;
      g.fillStyle = 'rgba(0,0,0,1)'; g.fillRect(0, y, 1024, 23);                                            // vision glass above the spandrel band
      for (var m = 0; m < 64; m++) g.clearRect(m * 16, y, 1, 23);                                            // mullions
      for (var rx = 0; rx < 16; rx++) if (lit(rx * 3, fy) && r() < .85) { var w = r() < .4 ? 63 : 18 + Math.floor(r() * 40), x0 = rx * 64 + 1 + Math.floor((63 - w) * r()); g.fillStyle = roomCol(); g.fillRect(x0, y, w, 23); for (var m2 = rx * 4; m2 < rx * 4 + 4; m2++) g.clearRect(m2 * 16, y, 1, 23); }
    }
  });
  WIN = { stone: stone, glass: glass }; return WIN;
}
function sharedBody() {
  if (BODY) return BODY;
  var u = { uWinS: { value: winTextures().stone }, uWinG: { value: winTextures().glass }, uTime: SHARED.uTime, uRes: SHARED.uRes, uGrow: SHARED.uGrow, uShift: SHARED.uShift, uWide: SHARED.uWide, uAtlas: { value: atlas().tex }, uLM: LMU.uLM, uLMBox: LMU.uLMBox, uLMOn: LMU.uLMOn, uLite: LMU.uLite };
  var g = window.VX && VX.ground;
  if (g && g.lm && g.ao && g.box) { // explicit interface: no scene walk needed
    K.lightMap(g.lm, g.box); u.uAO = { value: g.ao }; u.uLMS = { value: g.lms || 3 }; u.uAmb = { value: g.amb || new T.Vector3(.12, .135, .18) };
  }
  BODY = bodyMaterial(u); return BODY;
}
function sharedGlow() { if (!GLOW) { GLOW = glowMaterial(); GLOW.uniforms.uRes = SHARED.uRes; GLOW.uniforms.uGrow = SHARED.uGrow; GLOW.uniforms.uShift = SHARED.uShift; GLOW.uniforms.uWide = SHARED.uWide; } return GLOW; }
var _lv = new T.Vector3();
function wideNow(cam) {
  var V = window.VX, w;
  if (V && typeof V.wide === 'number') w = V.wide;
  else { var d = V && V.rig && V.rig.dist ? V.rig.dist : (cam ? cam.position.y * 1.35 : 0); w = Math.max(0, Math.min(1, (d - 1700) / 1700)); w = w * w * (3 - 2 * w); }
  SHARED.uWide.value = isFinite(w) ? w : 0;
}
K.wideScale = function (id) { var g = K.growOf && K.growOf[id], w = SHARED.uWide.value; if (!g) return null;
  return { x: g.x + g.dx * w, y: g.y + g.dy * w, s: 1 + (g.S - 1) * w, h: 1 + (g.H - 1) * w }; };
/* VX.wideScale chain: resorts answer here, every other id goes to whatever was registered before (landmarks.js loads first) */
(function () { var V = window.VX = window.VX || {}, prev = typeof V.wideScale === 'function' ? V.wideScale : null;
  V.wideScale = function (id) { return K.wideScale(id) || (prev ? prev(id) : null); }; })();
function lodHook(renderer, scene, cam) {
  findLM(renderer, scene); wideNow(cam);
  var g = this.geometry, L = g.userData.lod; if (!L) return; var bs = g.boundingSphere;
  _lv.copy(bs.center).applyMatrix4(this.matrixWorld); var d = Math.max(0, _lv.distanceTo(cam.position) - Math.min(g.userData.r0 || bs.radius, 900)) / (K.lod.scale || 1);
  g.drawRange.count = (d > K.lod.mid || SHARED.uWide.value > .55 || cam.userData.lod0) ? L[0] : d > K.lod.near ? L[1] : L[2];   // overview: dressing (plant, fins, furniture) off; so in the lake's mirror (js/core.js), where it never shows
}
K.lodHook = lodHook;
/* merge finished resorts into a few draw calls: bodies grouped into spatial clusters (each keeps its LOD tiers and
   frustum culling), all glow decals in one mesh. Each resort keeps hovering and dimming on its own (per-vertex slot). */
K.merge = function (list, o) {
  o = o || {}; var per = o.per || 6, out = new T.Group(); out.name = 'resorts'; out.userData.noPick = true;
  var bodies = list.filter(function (r) { return r && r.body; }).map(function (r) { var c = r.body.geometry.boundingSphere.center; return { r: r, x: c.x, z: c.z }; });
  // spatial clusters (k-means on centres) so each draw call covers a compact patch: culling and LOD stay effective.
  // Bodies spread over the whole box (the scene's own pools) get a mesh of their own.
  var wide = bodies.filter(function (b) { return b.r.body.geometry.boundingSphere.radius > 900; });
  bodies = bodies.filter(function (b) { return wide.indexOf(b) < 0; });
  bodies.sort(function (a, b) { return a.z - b.z; });
  var k = Math.max(1, Math.ceil(bodies.length / per)), cs = [];
  for (var i = 0; i < k; i++) { var b0 = bodies[Math.floor((i + .5) * bodies.length / k)]; cs.push([b0.x, b0.z]); }
  var asg = [];
  for (var it = 0; it < 12; it++) {
    bodies.forEach(function (b, j) { var best = 0, bd = 1e18; cs.forEach(function (c, ci) { var d = (b.x - c[0]) * (b.x - c[0]) + (b.z - c[1]) * (b.z - c[1]); if (d < bd) { bd = d; best = ci; } }); asg[j] = best; });
    cs = cs.map(function (c, ci) { var x = 0, z = 0, n = 0; bodies.forEach(function (b, j) { if (asg[j] === ci) { x += b.x; z += b.z; n++; } }); return n ? [x / n, z / n] : c; });
  }
  var chunks = cs.map(function (c, ci) { return bodies.filter(function (b, j) { return asg[j] === ci; }); }).filter(function (ch) { return ch.length; });
  wide.forEach(function (b) { chunks.push([b]); });
  chunks.forEach(function (ch) {
    var geos = ch.map(function (b) { return b.r.body.geometry; });
    var g = mergeGeos(geos, ['position', 'normal', 'aUv', 'aK', 'aCol', 'aAlb', 'aRid', 'aCor'], true);
    g.userData.r0 = g.boundingSphere.radius; g.boundingSphere.radius = g.boundingSphere.radius * 1.3 + 160;
    var m = new T.Mesh(g, sharedBody()); m.onBeforeRender = lodHook; m.userData.noPick = true; m.name = 'resorts:' + ch.map(function (b) { return b.r.slot; }).join(','); out.add(m);
  });
  var gl = list.filter(function (r) { return r && r.glow; }).map(function (r) { return r.glow.geometry; });
  if (gl.length) { var gg = mergeGeos(gl, ['position', 'aG', 'aQ', 'aRid'], false); gg.boundingSphere.radius = gg.boundingSphere.radius * 1.3 + 160; var gm = new T.Mesh(gg, sharedGlow()); gm.renderOrder = 2; gm.userData.noPick = true; gm.name = 'resorts:glow'; out.add(gm); }
  list.forEach(function (r) { if (!r || !r.group) return; [r.body, r.glow].forEach(function (x) { if (x) { r.group.remove(x); x.geometry.dispose(); } }); });
  if (window.VX && VX.SAVE) list.forEach(function (r) { if (r) [r.body, r.glow].forEach(function (x) { if (x) x.geometry = new T.BufferGeometry(); }); });   // VDM: phones: the unmerged shapes
  return out;
};
function mergeGeos(geos, names, lod) {
  var nv = 0, tiers = [[], [], []]; geos.forEach(function (g) { nv += g.attributes.position.count; });
  var g = new T.BufferGeometry(), off = 0;
  names.forEach(function (n) {
    var a0 = geos[0].attributes[n], Arr = a0.array.constructor, arr = new Arr(nv * a0.itemSize), o = 0;
    geos.forEach(function (q) { arr.set(q.attributes[n].array, o); o += q.attributes[n].array.length; });
    g.setAttribute(n, new T.BufferAttribute(arr, a0.itemSize, a0.normalized));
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
K.version = 2;
})();
